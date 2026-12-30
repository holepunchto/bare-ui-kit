# Worklets

## What this is

A worklet is a Bare instance with a bundle of its own, no windows and no views. Native code starts one to run an app's code without its UI, for example from an app extension.

This document describes the runtime contract.

## The model

An app has its main bundle and any number of named worklets. Each worklet has its own entry point, packed as `<name>.bundle` in the containing app.

A host is the native code that starts a worklet. It hands the worklet a trigger, an opaque pointer to whatever made it start, and decides when the worklet ends. The principal class of an app extension is one kind of host.

The runtime knows nothing about the trigger. It runs the instance, publishes the trigger to it, and tells the host when the instance exits.

Every start runs a fresh Bare instance on a thread of its own. Instances share one JavaScript platform, so V8 starts only once per process. Starts are serialized within that process.

A worklet does not talk to the running app.

## The host API

```c
typedef struct bare_worklet_s bare_worklet_t;

// Called once the instance has exited, on its own or after
// bare_worklet_terminate().
typedef void (*bare_worklet_exit_cb)(bare_worklet_t *worklet, void *data);

// Trade speed for memory: V8 keeps less, and the libuv pool has one thread.
// Before the first start.
int
bare_worklet_optimize_for_memory(bool enabled);

// The memory limit of the JavaScript heap of each instance. By default it is
// inferred from the memory of the device. Before the first start.
int
bare_worklet_memory_limit(size_t limit);

// Start a worklet. trigger is published to the instance as
// bare.ios.worklet.v1 before its bundle loads, and destroy releases it
// when the instance is torn down. exit is called with data. The handle is
// the host's until bare_worklet_destroy().
int
bare_worklet_start(
  void *trigger,
  bare_context_destroy_cb destroy,
  bare_worklet_exit_cb exit,
  void *data,
  bare_worklet_t **result
);

// Ask the instance to exit. Any thread.
void
bare_worklet_terminate(bare_worklet_t *worklet);

// Give the handle back, once. Asks the instance to exit if it has not, and
// never blocks. Any thread, exit included.
void
bare_worklet_destroy(bare_worklet_t *worklet);
```

The runtime has no deadline and no notion of an answer. A host that owes its caller an answer gives it, then calls `bare_worklet_destroy()`. If the instance exits first, the host answers from `exit`.

The instance is torn down, and the trigger destroyed, only after both `exit` and `bare_worklet_destroy()` have run, in either order. Until then the handle is valid from any thread, so a host needs no lock of its own to call `bare_worklet_terminate()`.

## Reaching JavaScript

There is no generic worklet API in JavaScript. The module that owns the trigger defines it: its addon reads `bare.ios.worklet.v1` and wraps the trigger, so JavaScript and the host share the same object.

JavaScript calls the host through the addon, as for any binding.

The host calls JavaScript from any thread, so it cannot call it directly. The addon creates a thread-safe function and attaches it to the trigger, and detaches it in a teardown callback:

```c
BareNotificationServiceExtension *service = /* from bare.ios.worklet.v1 */;

js_threadsafe_function_t *emit;
js_create_threadsafe_function(env, argv[0], 0, 1, NULL, NULL, NULL, bare_user_notifications__on_emit, &emit);

js_add_teardown_callback(env, bare_user_notifications__on_teardown, (__bridge void *) service);

[service attach:emit];
```

The host keeps the function behind a lock, takes that lock to emit, and the teardown callback clears it under the same lock. That is what makes an emit before attach or after teardown do nothing:

```objc
- (void)emit:(NSString *)name with:(id)arg {
  @synchronized (self) {
    if (_emit == NULL) return;

    js_call_threadsafe_function(_emit, (__bridge_retained void *) @[name, arg ?: NSNull.null], js_threadsafe_function_nonblocking);
  }
}
```

The call does not block: an emit never waits for the instance. The payload is retained for the call, and the function's callback releases it once it has made JavaScript values of it, on the instance's thread. The worklet starts after whatever triggered it, so the host emits that first event when the function is attached.

## Extensions

`bare-ui-kit` builds a generic extension program. It enters through `NSExtensionMain`, exposes the host API, and contains no extension-point code and no UI bindings.

Apple selects an extension's principal class by name before any JavaScript runs. The module that binds the base class of the extension point, such as `UNNotificationServiceExtension` in `bare-user-notifications`, provides the principal class, its addon and its JavaScript bindings. `bare-build` includes them when it builds the extension; they are not loaded from the app's UI addon at runtime.

A module describes an extension in a dedicated entry, such as `bare-user-notifications/notification-service-extension`:

```js
exports.extensionPoint = 'com.apple.usernotifications.service'

exports.principalClass = 'BareNotificationServiceExtension'
```

`bare-build` reads both values from this module. The app's configuration names the module rather than repeating them.

The principal class is the host, and passes itself as the trigger:

```objc
@implementation BareNotificationServiceExtension

+ (void)initialize {
  bare_worklet_optimize_for_memory(true);
  bare_worklet_memory_limit(24 * 1024 * 1024);
}

- (void)didReceiveNotificationRequest:(UNNotificationRequest *)request
                   withContentHandler:(void (^)(UNNotificationContent *))contentHandler {
  _request = request;
  _contentHandler = contentHandler;

  bare_worklet_start((__bridge_retained void *) self, bare__release, bare__on_exit, (__bridge void *) self, &_worklet);
}

- (void)attach:(js_threadsafe_function_t *)emit {
  @synchronized (self) {
    _emit = emit;
  }

  [self emit:@"didReceiveNotificationRequest" with:_request];
}

- (void)serviceExtensionTimeWillExpire {
  [self emit:@"serviceExtensionTimeWillExpire" with:nil];
}

- (void)answer:(UNNotificationContent *)content {
  if (_answered) return;
  _answered = YES;

  _contentHandler(content);

  bare_worklet_destroy(_worklet);
}

@end

static void
bare__on_exit(bare_worklet_t *worklet, void *data) {
  BareNotificationServiceExtension *service = (__bridge BareNotificationServiceExtension *) data;

  [service answer:service.request.content];
}
```

The worklet sees it as `NotificationServiceExtension.current`:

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

`current` follows the [extension convention](conventions.md#extensions). The events are specific to `bare-user-notifications`; other hosts do not have to use this API shape.

The extension program reads `BareWorkletName` from its own `Info.plist` and loads `<name>.bundle` from the containing app. Worklet bundles are not copied into the `.appex`.

It also reads `BareExtensionFramework`, the framework that holds the principal class, and loads it before the extension starts. The value is resolved through the runpath, such as `@rpath/<name>.framework/<name>`.

The program uses the same JavaScript engine and exported symbols as the app runtime. Addons load from the containing app's `Frameworks` directory, so the extension ships no addon copies and cannot mix JavaScript engines.

An extension shares files with its app through an app group. The worklet reaches it through a binding of `containerURLForSecurityApplicationGroupIdentifier:`; the runtime has no storage API of its own.

The runtime sets no memory options of its own. The principal class sets them before its first start, as `+initialize` does above.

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

For each worklet, `bare-build` packs `<name>.bundle` and links its addons together with the app's.

For each extension, `bare-build` combines the generic program with the principal class and bindings selected by `extension`.
