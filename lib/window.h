#import <assert.h>
#import <bare.h>
#import <js.h>

#import <UIKit/UIKit.h>

#import "bridging.h"

@interface BareWindow : UIWindow <BareEventTarget> {
@public
  js_env_t *env;
  js_ref_t *ctx;

  int32_t mask;
}

@end

@implementation BareWindow

- (void)dealloc {
  int err;

  err = js_delete_reference(env, ctx);
  assert(err == 0);

  [super dealloc];
}

- (int32_t)eventMask {
  return mask;
}

- (void)setEventMask:(int32_t)value {
  mask = value;
}

@end

static js_value_t *
bare_ui_kit_window_init(js_env_t *env, js_callback_info_t *info) {
  int err;

  size_t argc = 2;
  js_value_t *argv[2];

  bare_ui_kit_state_t *state;
  err = js_get_callback_info(env, info, &argc, argv, NULL, (void **) &state);
  assert(err == 0);

  assert(argc == 2);

  id scene;
  if (!bare_ui_kit__read_object(env, state, argv[0], "windowScene", [UIWindowScene class], &scene)) return NULL;

  js_value_t *result;

  @autoreleasepool {
    BareWindow *handle = [[[BareWindow alloc] initWithWindowScene:scene] autorelease];

    result = bare_foundation_bridge(env, state->registry, handle);

    handle->env = env;

    // Weak, so the native object does not keep its own wrapper alive. Events
    // are dropped once the wrapper is collected.
    err = js_create_reference(env, argv[1], 0, &handle->ctx);
    assert(err == 0);
  }

  return result;
}

static js_value_t *
bare_ui_kit_window_window_scene(js_env_t *env, js_callback_info_t *info) {
  int err;

  size_t argc = 2;
  js_value_t *argv[2];

  bare_ui_kit_state_t *state;
  err = js_get_callback_info(env, info, &argc, argv, NULL, (void **) &state);
  assert(err == 0);

  assert(argc == 1 || argc == 2);

  void *handle;
  if (bare_foundation_read_tag(env, state->registry, argv[0], "handle", &handle) < 0) return NULL;

  js_value_t *result = NULL;

  @autoreleasepool {
    UIWindow *window = (__bridge UIWindow *) handle;

    if (argc == 1) {
      result = bare_foundation_bridge(env, state->registry, window.windowScene);
    } else {
      id value;
      if (!bare_ui_kit__read_nullable_object(env, state, argv[1], "windowScene", [UIWindowScene class], &value)) return NULL;

      window.windowScene = value;
    }
  }

  return result;
}

static js_value_t *
bare_ui_kit_window_root_view_controller(js_env_t *env, js_callback_info_t *info) {
  int err;

  size_t argc = 2;
  js_value_t *argv[2];

  bare_ui_kit_state_t *state;
  err = js_get_callback_info(env, info, &argc, argv, NULL, (void **) &state);
  assert(err == 0);

  assert(argc == 1 || argc == 2);

  void *handle;
  if (bare_foundation_read_tag(env, state->registry, argv[0], "handle", &handle) < 0) return NULL;

  js_value_t *result = NULL;

  @autoreleasepool {
    UIWindow *window = (__bridge UIWindow *) handle;

    if (argc == 1) {
      result = bare_foundation_bridge(env, state->registry, window.rootViewController);
    } else {
      id value;
      if (!bare_ui_kit__read_nullable_object(env, state, argv[1], "rootViewController", [UIViewController class], &value)) return NULL;

      window.rootViewController = value;
    }
  }

  return result;
}

static js_value_t *
bare_ui_kit_window_make_key_window(js_env_t *env, js_callback_info_t *info) {
  int err;

  size_t argc = 1;
  js_value_t *argv[1];

  bare_ui_kit_state_t *state;
  err = js_get_callback_info(env, info, &argc, argv, NULL, (void **) &state);
  assert(err == 0);

  assert(argc == 1);

  void *handle;
  if (bare_foundation_read_tag(env, state->registry, argv[0], "handle", &handle) < 0) return NULL;

  @autoreleasepool {
    UIWindow *window = (__bridge UIWindow *) handle;

    [window makeKeyWindow];
  }

  return NULL;
}

static js_value_t *
bare_ui_kit_window_make_key_and_visible(js_env_t *env, js_callback_info_t *info) {
  int err;

  size_t argc = 1;
  js_value_t *argv[1];

  bare_ui_kit_state_t *state;
  err = js_get_callback_info(env, info, &argc, argv, NULL, (void **) &state);
  assert(err == 0);

  assert(argc == 1);

  void *handle;
  if (bare_foundation_read_tag(env, state->registry, argv[0], "handle", &handle) < 0) return NULL;

  @autoreleasepool {
    UIWindow *window = (__bridge UIWindow *) handle;

    [window makeKeyAndVisible];
  }

  return NULL;
}

static js_value_t *
bare_ui_kit_window_key_window(js_env_t *env, js_callback_info_t *info) {
  int err;

  size_t argc = 1;
  js_value_t *argv[1];

  bare_ui_kit_state_t *state;
  err = js_get_callback_info(env, info, &argc, argv, NULL, (void **) &state);
  assert(err == 0);

  assert(argc == 1);

  void *handle;
  if (bare_foundation_read_tag(env, state->registry, argv[0], "handle", &handle) < 0) return NULL;

  js_value_t *result;

  @autoreleasepool {
    UIWindow *window = (__bridge UIWindow *) handle;

    err = js_get_boolean(env, window.keyWindow, &result);
    assert(err == 0);
  }

  return result;
}
