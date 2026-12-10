#import <assert.h>
#import <bare.h>
#import <js.h>

#import <UIKit/UIKit.h>

#import "bridging.h"

static js_value_t *
bare_ui_kit_touch_phase(js_env_t *env, js_callback_info_t *info) {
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
    UITouch *object = (__bridge UITouch *) handle;

    err = js_create_int32(env, (int32_t) object.phase, &result);
    assert(err == 0);
  }

  return result;
}

static js_value_t *
bare_ui_kit_touch_tap_count(js_env_t *env, js_callback_info_t *info) {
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
    UITouch *object = (__bridge UITouch *) handle;

    err = js_create_int32(env, (int32_t) object.tapCount, &result);
    assert(err == 0);
  }

  return result;
}

static js_value_t *
bare_ui_kit_touch_timestamp(js_env_t *env, js_callback_info_t *info) {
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
    UITouch *object = (__bridge UITouch *) handle;

    err = js_create_double(env, object.timestamp, &result);
    assert(err == 0);
  }

  return result;
}

static js_value_t *
bare_ui_kit_touch_type(js_env_t *env, js_callback_info_t *info) {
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
    UITouch *object = (__bridge UITouch *) handle;

    err = js_create_int32(env, (int32_t) object.type, &result);
    assert(err == 0);
  }

  return result;
}

static js_value_t *
bare_ui_kit_touch_view(js_env_t *env, js_callback_info_t *info) {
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
    UITouch *object = (__bridge UITouch *) handle;

    result = bare_foundation_bridge(env, state->registry, object.view);
  }

  return result;
}

static js_value_t *
bare_ui_kit_touch_window(js_env_t *env, js_callback_info_t *info) {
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
    UITouch *object = (__bridge UITouch *) handle;

    result = bare_foundation_bridge(env, state->registry, object.window);
  }

  return result;
}

static js_value_t *
bare_ui_kit_touch_location_in_view(js_env_t *env, js_callback_info_t *info) {
  int err;

  size_t argc = 2;
  js_value_t *argv[2];

  bare_ui_kit_state_t *state;
  err = js_get_callback_info(env, info, &argc, argv, NULL, (void **) &state);
  assert(err == 0);

  assert(argc == 2);

  void *handle;
  if (bare_foundation_read_tag(env, state->registry, argv[0], "handle", &handle) < 0) return NULL;

  id view;
  if (!bare_ui_kit__read_nullable_object(env, state, argv[1], "view", [UIView class], &view)) return NULL;

  js_value_t *result;

  @autoreleasepool {
    result = bare_ui_kit__from_point(env, [(__bridge UITouch *) handle locationInView:view]);
  }

  return result;
}

static js_value_t *
bare_ui_kit_touch_previous_location_in_view(js_env_t *env, js_callback_info_t *info) {
  int err;

  size_t argc = 2;
  js_value_t *argv[2];

  bare_ui_kit_state_t *state;
  err = js_get_callback_info(env, info, &argc, argv, NULL, (void **) &state);
  assert(err == 0);

  assert(argc == 2);

  void *handle;
  if (bare_foundation_read_tag(env, state->registry, argv[0], "handle", &handle) < 0) return NULL;

  id view;
  if (!bare_ui_kit__read_nullable_object(env, state, argv[1], "view", [UIView class], &view)) return NULL;

  js_value_t *result;

  @autoreleasepool {
    result = bare_ui_kit__from_point(env, [(__bridge UITouch *) handle previousLocationInView:view]);
  }

  return result;
}
