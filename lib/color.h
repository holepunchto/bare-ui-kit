#import <assert.h>
#import <bare.h>
#import <js.h>

#import <UIKit/UIKit.h>

#import "bridging.h"

// The list every system colour is generated from: the ids below, the switch in
// `bare_ui_kit_color_system()`, and the constants in `binding.m`.
#define BARE_UI_KIT_COLORS(V) \
  V(BLACK, blackColor) \
  V(WHITE, whiteColor) \
  V(CLEAR, clearColor) \
  V(LABEL, labelColor) \
  V(SECONDARY_LABEL, secondaryLabelColor) \
  V(TERTIARY_LABEL, tertiaryLabelColor) \
  V(QUATERNARY_LABEL, quaternaryLabelColor) \
  V(PLACEHOLDER_TEXT, placeholderTextColor) \
  V(SEPARATOR, separatorColor) \
  V(OPAQUE_SEPARATOR, opaqueSeparatorColor) \
  V(LINK, linkColor) \
  V(SYSTEM_BACKGROUND, systemBackgroundColor) \
  V(SECONDARY_SYSTEM_BACKGROUND, secondarySystemBackgroundColor) \
  V(TERTIARY_SYSTEM_BACKGROUND, tertiarySystemBackgroundColor) \
  V(SYSTEM_GROUPED_BACKGROUND, systemGroupedBackgroundColor) \
  V(SYSTEM_FILL, systemFillColor) \
  V(TINT, tintColor) \
  V(SYSTEM_RED, systemRedColor) \
  V(SYSTEM_ORANGE, systemOrangeColor) \
  V(SYSTEM_YELLOW, systemYellowColor) \
  V(SYSTEM_GREEN, systemGreenColor) \
  V(SYSTEM_MINT, systemMintColor) \
  V(SYSTEM_TEAL, systemTealColor) \
  V(SYSTEM_CYAN, systemCyanColor) \
  V(SYSTEM_BLUE, systemBlueColor) \
  V(SYSTEM_INDIGO, systemIndigoColor) \
  V(SYSTEM_PURPLE, systemPurpleColor) \
  V(SYSTEM_PINK, systemPinkColor) \
  V(SYSTEM_BROWN, systemBrownColor) \
  V(SYSTEM_GRAY, systemGrayColor)

enum {
#define V(name, selector) bare_ui_kit_color_##name,
  BARE_UI_KIT_COLORS(V)
#undef V
};

static js_value_t *
bare_ui_kit_color_system(js_env_t *env, js_callback_info_t *info) {
  int err;

  size_t argc = 1;
  js_value_t *argv[1];

  bare_ui_kit_state_t *state;
  err = js_get_callback_info(env, info, &argc, argv, NULL, (void **) &state);
  assert(err == 0);

  assert(argc == 1);

  int32_t id;
  if (!bare_ui_kit__read_int32(env, argv[0], "id", &id)) return NULL;

  js_value_t *result;

  @autoreleasepool {
    UIColor *color = nil;

    switch (id) {
#define V(name, selector) \
  case bare_ui_kit_color_##name: \
    color = [UIColor selector]; \
    break;
      BARE_UI_KIT_COLORS(V)
#undef V
    }

    result = bare_foundation_bridge(env, state->registry, color);
  }

  return result;
}

static js_value_t *
bare_ui_kit_color_rgb(js_env_t *env, js_callback_info_t *info) {
  int err;

  size_t argc = 4;
  js_value_t *argv[4];

  bare_ui_kit_state_t *state;
  err = js_get_callback_info(env, info, &argc, argv, NULL, (void **) &state);
  assert(err == 0);

  assert(argc == 4);

  double red;
  if (!bare_ui_kit__read_double(env, argv[0], "red", &red)) return NULL;

  double green;
  if (!bare_ui_kit__read_double(env, argv[1], "green", &green)) return NULL;

  double blue;
  if (!bare_ui_kit__read_double(env, argv[2], "blue", &blue)) return NULL;

  double alpha;
  if (!bare_ui_kit__read_double(env, argv[3], "alpha", &alpha)) return NULL;

  js_value_t *result;

  @autoreleasepool {
    result = bare_foundation_bridge(env, state->registry, [UIColor colorWithRed:red green:green blue:blue alpha:alpha]);
  }

  return result;
}

static js_value_t *
bare_ui_kit_color_hsb(js_env_t *env, js_callback_info_t *info) {
  int err;

  size_t argc = 4;
  js_value_t *argv[4];

  bare_ui_kit_state_t *state;
  err = js_get_callback_info(env, info, &argc, argv, NULL, (void **) &state);
  assert(err == 0);

  assert(argc == 4);

  double hue;
  if (!bare_ui_kit__read_double(env, argv[0], "hue", &hue)) return NULL;

  double saturation;
  if (!bare_ui_kit__read_double(env, argv[1], "saturation", &saturation)) return NULL;

  double brightness;
  if (!bare_ui_kit__read_double(env, argv[2], "brightness", &brightness)) return NULL;

  double alpha;
  if (!bare_ui_kit__read_double(env, argv[3], "alpha", &alpha)) return NULL;

  js_value_t *result;

  @autoreleasepool {
    result = bare_foundation_bridge(env, state->registry, [UIColor colorWithHue:hue saturation:saturation brightness:brightness alpha:alpha]);
  }

  return result;
}

static js_value_t *
bare_ui_kit_color_white(js_env_t *env, js_callback_info_t *info) {
  int err;

  size_t argc = 2;
  js_value_t *argv[2];

  bare_ui_kit_state_t *state;
  err = js_get_callback_info(env, info, &argc, argv, NULL, (void **) &state);
  assert(err == 0);

  assert(argc == 2);

  double white;
  if (!bare_ui_kit__read_double(env, argv[0], "white", &white)) return NULL;

  double alpha;
  if (!bare_ui_kit__read_double(env, argv[1], "alpha", &alpha)) return NULL;

  js_value_t *result;

  @autoreleasepool {
    result = bare_foundation_bridge(env, state->registry, [UIColor colorWithWhite:white alpha:alpha]);
  }

  return result;
}

static js_value_t *
bare_ui_kit_color_with_alpha_component(js_env_t *env, js_callback_info_t *info) {
  int err;

  size_t argc = 2;
  js_value_t *argv[2];

  bare_ui_kit_state_t *state;
  err = js_get_callback_info(env, info, &argc, argv, NULL, (void **) &state);
  assert(err == 0);

  assert(argc == 2);

  void *handle;
  if (bare_foundation_read_tag(env, state->registry, argv[0], "handle", &handle) < 0) return NULL;

  double alpha;
  if (!bare_ui_kit__read_double(env, argv[1], "alpha", &alpha)) return NULL;

  js_value_t *result;

  @autoreleasepool {
    UIColor *color = (__bridge UIColor *) handle;

    result = bare_foundation_bridge(env, state->registry, [color colorWithAlphaComponent:alpha]);
  }

  return result;
}

static js_value_t *
bare_ui_kit_color_get_red_into(js_env_t *env, js_callback_info_t *info) {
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

  if (!bare_ui_kit__buffer(env, argv[1], offset, 4, &out)) {
    err = js_throw_type_error(env, NULL, "Expected an array buffer with room for 4 doubles");
    assert(err == 0);

    return NULL;
  }

  js_value_t *result;

  @autoreleasepool {
    UIColor *color = (__bridge UIColor *) handle;

    CGFloat red, green, blue, alpha;

    BOOL converted = [color getRed:&red green:&green blue:&blue alpha:&alpha];

    if (converted) {
      out[0] = red;
      out[1] = green;
      out[2] = blue;
      out[3] = alpha;
    }

    err = js_get_boolean(env, converted, &result);
    assert(err == 0);
  }

  return result;
}

// The color is a Core Graphics object, which crosses as a tag for
// `bare-core-graphics` to wrap.
static js_value_t *
bare_ui_kit_color_cg_color(js_env_t *env, js_callback_info_t *info) {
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
    result = bare_foundation_bridge(env, state->registry, (__bridge id) ((__bridge UIColor *) handle).CGColor);
  }

  return result;
}

static js_value_t *
bare_ui_kit_color_with_cg_color(js_env_t *env, js_callback_info_t *info) {
  int err;

  size_t argc = 1;
  js_value_t *argv[1];

  bare_ui_kit_state_t *state;
  err = js_get_callback_info(env, info, &argc, argv, NULL, (void **) &state);
  assert(err == 0);

  assert(argc == 1);

  void *color;
  if (bare_foundation_read_tag(env, state->registry, argv[0], "cgColor", &color) < 0) return NULL;

  if (CFGetTypeID((CFTypeRef) color) != CGColorGetTypeID()) {
    err = js_throw_type_error(env, NULL, "Expected 'cgColor' to be a color");
    assert(err == 0);

    return NULL;
  }

  js_value_t *result;

  @autoreleasepool {
    result = bare_foundation_bridge(env, state->registry, [UIColor colorWithCGColor:(CGColorRef) color]);
  }

  return result;
}
