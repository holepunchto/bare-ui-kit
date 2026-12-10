#import <assert.h>
#import <bare.h>
#import <js.h>

#import <UIKit/UIKit.h>

#import "bridging.h"

static js_value_t *
bare_ui_kit_image_with_contents_of_file(js_env_t *env, js_callback_info_t *info) {
  int err;

  size_t argc = 1;
  js_value_t *argv[1];

  bare_ui_kit_state_t *state;
  err = js_get_callback_info(env, info, &argc, argv, NULL, (void **) &state);
  assert(err == 0);

  assert(argc == 1);

  js_value_t *result;

  @autoreleasepool {
    NSString *path;
    if (!bare_ui_kit__read_string(env, argv[0], "path", &path)) return NULL;

    result = bare_foundation_bridge(env, state->registry, [UIImage imageWithContentsOfFile:path]);
  }

  return result;
}

static js_value_t *
bare_ui_kit_image_named(js_env_t *env, js_callback_info_t *info) {
  int err;

  size_t argc = 1;
  js_value_t *argv[1];

  bare_ui_kit_state_t *state;
  err = js_get_callback_info(env, info, &argc, argv, NULL, (void **) &state);
  assert(err == 0);

  assert(argc == 1);

  js_value_t *result;

  @autoreleasepool {
    NSString *name;
    if (!bare_ui_kit__read_string(env, argv[0], "name", &name)) return NULL;

    result = bare_foundation_bridge(env, state->registry, [UIImage imageNamed:name]);
  }

  return result;
}

static js_value_t *
bare_ui_kit_image_size_into(js_env_t *env, js_callback_info_t *info) {
  int err;

  size_t argc = 3;
  js_value_t *argv[3];

  bare_ui_kit_state_t *state;
  err = js_get_callback_info(env, info, &argc, argv, NULL, (void **) &state);
  assert(err == 0);

  assert(argc == 3);

  void *handle;
  if (bare_foundation_read_tag(env, state->registry, argv[0], "handle", &handle) < 0) return NULL;

  uint32_t offset;
  if (!bare_ui_kit__read_uint32(env, argv[2], "offset", &offset)) return NULL;

  double *out;

  if (!bare_ui_kit__buffer(env, argv[1], offset, 2, &out)) {
    err = js_throw_type_error(env, NULL, "Expected an array buffer with room for 2 doubles");
    assert(err == 0);

    return NULL;
  }

  @autoreleasepool {
    UIImage *image = (__bridge UIImage *) handle;

    out[0] = image.size.width;
    out[1] = image.size.height;
  }

  return NULL;
}

static void
bare_ui_kit_image_size_into_typed(js_value_t *receiver, int32_t bare_tag, js_value_t *bare_buffer, uint32_t bare_offset, js_typed_callback_info_t *info) {
  int err;

  bare_ui_kit_state_t *state;

  js_env_t *env;
  err = js_get_typed_callback_info(info, &env, (void **) &state);
  assert(err == 0);

  id bare_object = bare_foundation_object(state->registry, bare_tag);

  if (bare_object == nil) return;

  double *out;

  if (!bare_ui_kit__buffer(env, bare_buffer, bare_offset, 2, &out)) return;

  @autoreleasepool {
    UIImage *image = (UIImage *) bare_object;

    out[0] = image.size.width;
    out[1] = image.size.height;
  }
}

static js_value_t *
bare_ui_kit_image_scale(js_env_t *env, js_callback_info_t *info) {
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
    UIImage *image = (__bridge UIImage *) handle;

    err = js_create_double(env, image.scale, &result);
    assert(err == 0);
  }

  return result;
}

static js_value_t *
bare_ui_kit_image_rendering_mode(js_env_t *env, js_callback_info_t *info) {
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
    UIImage *image = (__bridge UIImage *) handle;

    err = js_create_int32(env, image.renderingMode, &result);
    assert(err == 0);
  }

  return result;
}

static js_value_t *
bare_ui_kit_image_with_rendering_mode(js_env_t *env, js_callback_info_t *info) {
  int err;

  size_t argc = 2;
  js_value_t *argv[2];

  bare_ui_kit_state_t *state;
  err = js_get_callback_info(env, info, &argc, argv, NULL, (void **) &state);
  assert(err == 0);

  assert(argc == 2);

  void *handle;
  if (bare_foundation_read_tag(env, state->registry, argv[0], "handle", &handle) < 0) return NULL;

  int32_t rendering_mode;
  if (!bare_ui_kit__read_int32(env, argv[1], "rendering_mode", &rendering_mode)) return NULL;

  js_value_t *result;

  @autoreleasepool {
    UIImage *image = (__bridge UIImage *) handle;

    result = bare_foundation_bridge(env, state->registry, [image imageWithRenderingMode:rendering_mode]);
  }

  return result;
}
