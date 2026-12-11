# Worklets

## What this is

`bare-ui-kit` can run an app's code without its UI in an iOS app extension. A worklet is a Bare instance with a bundle of its own, no windows and no views.

This document describes the runtime contract.

## The model

An app has its main bundle and any number of named worklets. Each worklet has its own entry point, packed as `<name>.bundle` in the containing app.

Every trigger starts a fresh Bare instance. Instances share one JavaScript platform, so V8 starts only once per extension process. Requests are serialized within that process.

The principal class passes itself to `bare_extension_start()`. Before loading the bundle, the extension program publishes that instance as `bare.ios.worklet.v1`, so a binding such as `NotificationServiceExtension.current` references the same instance.

A worklet does not talk to the running app.

## Writing a worklet

There is no generic worklet API. The module that provides the principal class defines the worklet's API.

For example, `bare-user-notifications` can define its own current extension and events:

```js
const { NotificationServiceExtension } = require('bare-user-notifications')

const extension = NotificationServiceExtension.current

extension.on('didReceiveNotificationRequest', (request, contentHandler) => {
  const content = request.content.mutableCopy()

  decrypt(content.userInfo.data).then(
    (message) => {
      content.title = message.sender
      content.body = message.text
      contentHandler(content)
    },
    () => contentHandler(request.content)
  )
})

extension.on('serviceExtensionTimeWillExpire', () => {})
```

`NotificationServiceExtension.current` follows the [extension convention](conventions.md#extensions). The events are specific to `bare-user-notifications`; worklets do not have to use this API shape.

The principal class also decides how its API answers the host and ends the instance. The runtime only manages the instance.

## The extension program

The runtime provides a generic extension program. It enters through `NSExtensionMain` and contains no extension-point code and no UI bindings.

Apple selects an extension's principal class by name before any JavaScript runs. The package that provides the principal class also provides its native adapter and JavaScript bindings. `bare-build` includes them when it builds the extension; they are not loaded from the app's UI addon at runtime.

A package describes an extension in a dedicated module, such as `bare-user-notifications/notification-service-extension`:

```js
exports.extensionPoint = 'com.apple.usernotifications.service'

exports.principalClass = 'BareNotificationServiceExtension'
```

`bare-build` reads both values from this module. The app's configuration names the module rather than repeating them.

The extension reads `BareWorkletName` from its own `Info.plist` and loads `<name>.bundle` from the containing app. Worklet bundles are not copied into the `.appex`.

The program uses the same JavaScript engine and exported symbols as the app runtime. Addons load from the containing app's `Frameworks` directory, so the extension ships no addon copies and cannot mix JavaScript engines.

The process uses a one-thread libuv pool and `optimize_for_memory`. Each instance starts with an 8 MiB JavaScript heap limit, which still needs validation against real extension memory use.

## Packaging with `bare-build`

The configuration is:

```js
module.exports = {
  worklets: {
    push: './push.js'
  },
  ios: {
    extensions: [
      {
        name: 'push',
        extension: 'bare-user-notifications/notification-service-extension',
        worklet: 'push',
        entitlements: './extension.entitlements',
        provisioningProfile: './push.mobileprovision'
      }
    ]
  }
}
```

For each worklet, `bare-build` packs `<name>.bundle`, wraps the entry so failures and unfinished exits are reported, and links its addons together with the app's.

For each extension, `bare-build` combines the generic program with the principal class and bindings selected by `extension`.
