# Worklets

## What this is

`bare-ui-kit` can run an app's code without its UI in an iOS app extension. A worklet is a Bare instance with a bundle of its own, no windows and no views.

This document describes the runtime contract.

## The model

An app has its main bundle and any number of named worklets. Each worklet has its own entry point, packed as `<name>.bundle` in the containing app.

Every trigger starts a fresh Bare instance. Instances share one JavaScript platform, so V8 starts only once per extension process. Requests are serialized within that process.

Before loading the bundle, the extension publishes a worklet handle as `bare.ios.worklet.v1`. The worklet learns why it started and reports completion through this handle.

A worklet does not talk to the running app.

## The worklet API

```js
const { trigger, finish } = require('bare-ui-kit/worklet')

finish()
```

Requiring this module outside a worklet throws `ERR_WORKLET_UNAVAILABLE`.

### `trigger`

The trigger supplied by the extension point. The package that owns the extension point defines its API, following [the binding conventions](conventions.md). The worklet runtime does not define a serialized representation of its own.

### `finish(result?)`

Answers the host request and ends the worklet instance. The shared platform and extension process stay alive.

The extension point defines the accepted result and how it is applied, using the same bindings and conventions as the trigger. With no result, the extension point provides its default answer. If the extension reaches its deadline, it stops the instance and completes the host request through the extension point's timeout path.

A second call throws `ERR_WORKLET_FINISHED`. If the extension point rejects the result, `finish()` throws `ERR_WORKLET_RESULT`; the request stays open and `finish()` may be called again.

## The extension program

The runtime ships a second executable, `bare-extension`, for each iOS prebuild target. It enters through `NSExtensionMain`.

Apple selects an extension's principal class by name before any JavaScript runs. Each supported extension point therefore has a small principal class compiled into this program. The class adapts the platform request to the generic worklet machinery; it contains no feature logic. Features ship JavaScript worklets, not principal classes.

The runtime exposes the supported points and their classes:

```js
extension.points = {
  '<extension point identifier>': '<principal class>'
}
```

The extension reads `BareWorkletName` from its own `Info.plist` and loads `<name>.bundle` from the containing app. Worklet bundles are not copied into the `.appex`.

The program links the same JavaScript engine and exported symbols as the app runtime. Addons load from the containing app's `Frameworks` directory, so the extension ships no addon copies and cannot mix JavaScript engines.

The process uses a one-thread libuv pool and `optimize_for_memory`. Each instance starts with an 8 MiB JavaScript heap limit, which still needs validation against real extension memory use.

## Packaging with `bare-build`

The configuration is:

```js
module.exports = {
  worklets: {
    example: './worklet.js'
  },
  ios: {
    extensions: [
      {
        name: 'example',
        extensionPoint: '<extension point identifier>',
        worklet: 'example',
        entitlements: './extension.entitlements',
        provisioningProfile: './extension.mobileprovision'
      }
    ]
  }
}
```

For each worklet, `bare-build` packs `<name>.bundle`, wraps the entry so failures and an exit without `finish()` are reported, and links its addons together with the app's.
