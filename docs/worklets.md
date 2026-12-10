# Worklets

## What this is

`bare-ui-kit` can run an app's code without its UI in an iOS app extension. A worklet is a Bare instance with a bundle of its own, no windows and no views. The first supported extension point is the notification service.

This document describes the runtime contract. The packaging options belong to `bare-build` and are not implemented there yet.

## The model

An app has its main bundle and any number of named worklets. Each worklet has its own entry point, such as `push.js`, packed as `<name>.bundle` in the containing app.

Every trigger starts a fresh Bare instance. Instances share one JavaScript platform, so V8 starts only once per extension process. Requests are serialized within that process.

Before loading the bundle, the extension publishes a worklet handle as `bare.ios.worklet.v1`. The worklet learns why it started and reports completion through this handle.

A worklet does not talk to the running app. It shares data with the app through the app group container exposed as `storage.path`.

## The worklet API

Worklet code uses `bare-ui-kit/worklet`:

```js
const { trigger, finish } = require('bare-ui-kit/worklet')

const content = trigger.request.content

finish({
  content: {
    title: `${content.title} [worklet]`
  }
})
```

Requiring this module outside a worklet throws `ERR_WORKLET_UNAVAILABLE`.

### `trigger`

A plain, JSON-compatible snapshot of the extension request. The extension point defines its shape.

For a notification service extension:

```js
{
  extensionPoint: 'com.apple.usernotifications.service',
  request: {
    identifier,
    content: {
      title,
      subtitle,
      body,
      badge,
      userInfo
    }
  }
}
```

### `finish(result?)`

Answers the host request and ends the worklet instance. The shared platform and extension process stay alive.

For a notification service extension, `result` can contain a `content` object. Its `title`, `subtitle`, `body`, `badge` and `userInfo` fields replace the corresponding fields of the original content. Other fields are left alone.

With no result, or when the extension reaches its deadline, the host receives the best available content. A timeout stops the instance before answering.

A second call throws `ERR_WORKLET_FINISHED`. A result that is not JSON-compatible, or one the extension point rejects, throws `ERR_WORKLET_RESULT`; the request stays open and `finish()` may be called again.

### `storage.path`

The path of the app group container shared with the containing app. The extension reads the group identifier from `BareApplicationGroupIdentifier` in its `Info.plist` and resolves it with `containerURLForSecurityApplicationGroupIdentifier:`.

A missing or unavailable group throws `ERR_WORKLET_STORAGE`. No other directory is substituted.

### `_run(load)`

The internal runner for a wrapped worklet bundle. It initializes the worklet before user code, reports uncaught errors, and marks an exit without `finish()` as unfinished.

`bare-build` generates the wrapper when packing a worklet:

```js
require('bare-ui-kit/worklet')._run(() => require('./push.js'))
```

User code remains a normal entry module.

## The extension program

The runtime ships a second executable, `bare-extension`, for each iOS prebuild target. It enters through `NSExtensionMain`.

Apple selects an extension's principal class by name before any JavaScript runs. Each supported extension point therefore has a small principal class compiled into this program. The class adapts the platform request to the generic worklet machinery; it contains no feature logic. Features ship JavaScript worklets, not principal classes.

The notification service point is registered as:

```js
extension.points = {
  'com.apple.usernotifications.service': 'BareNotificationService'
}
```

The extension reads `BareWorkletName` from its own `Info.plist` and loads `<name>.bundle` from the containing app. Worklet bundles are not copied into the `.appex`.

The program links the same JavaScript engine and exported symbols as the app runtime. Addons load from the containing app's `Frameworks` directory, so the extension ships no addon copies and cannot mix JavaScript engines.

The process uses a one-thread libuv pool and `optimize_for_memory`. Each instance starts with an 8 MiB JavaScript heap limit, which still needs validation against real extension memory use.

## Packaging with `bare-build`

The proposed configuration is:

```js
module.exports = {
  worklets: {
    push: './push.js'
  },
  ios: {
    extensions: [
      {
        name: 'push',
        extensionPoint: 'com.apple.usernotifications.service',
        worklet: 'push',
        entitlements: './push.entitlements',
        provisioningProfile: './push.mobileprovision'
      }
    ]
  }
}
```

For each worklet, `bare-build` packs `<name>.bundle`, adds the `_run()` wrapper, and links its addons together with the app's.

For each extension, it:

- Copies the runtime's `bare-extension` prebuild into `PlugIns/<name>.appex`.
- Writes `NSExtensionPointIdentifier`, the mapped `NSExtensionPrincipalClass`, and `BareWorkletName` to the extension's `Info.plist`.
- Uses `<app identifier>.<extension name>` as the extension's bundle identifier.
- Shares one app group between the app and its extensions and writes `BareApplicationGroupIdentifier` to their plists.
- Applies each extension's own entitlements and provisioning profile.
- Signs every extension before signing the containing app.

Apple treats an extension as a separate program inside the app. Its bundle identifier must be covered by its own provisioning profile, even though it ships in the same app.
