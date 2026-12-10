#import <assert.h>
#import <bare.h>
#import <js.h>

#import <UIKit/UIKit.h>

#import "bridging.h"

static js_value_t *
bare_ui_kit_label_init(js_env_t *env, js_callback_info_t *info) {
  int err;

  size_t argc = 4;
  js_value_t *argv[4];

  bare_ui_kit_state_t *state;
  err = js_get_callback_info(env, info, &argc, argv, NULL, (void **) &state);
  assert(err == 0);

  assert(argc == 4);

  double x;
  if (!bare_ui_kit__read_double(env, argv[0], "x", &x)) return NULL;

  double y;
  if (!bare_ui_kit__read_double(env, argv[1], "y", &y)) return NULL;

  double width;
  if (!bare_ui_kit__read_double(env, argv[2], "width", &width)) return NULL;

  double height;
  if (!bare_ui_kit__read_double(env, argv[3], "height", &height)) return NULL;

  js_value_t *result;

  @autoreleasepool {
    UILabel *handle = [[[UILabel alloc]
      initWithFrame:CGRectMake(x, y, width, height)] autorelease];

    result = bare_foundation_bridge(env, state->registry, handle);
  }

  return result;
}

static js_value_t *
bare_ui_kit_label_text(js_env_t *env, js_callback_info_t *info) {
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
    UILabel *label = (__bridge UILabel *) handle;

    if (argc == 1) {
      result = bare_ui_kit__from_string(env, label.text);
    } else {
      NSString *text;
      if (!bare_ui_kit__read_nullable_string(env, argv[1], "text", &text)) return NULL;

      label.text = text;
    }
  }

  return result;
}

static js_value_t *
bare_ui_kit_label_font(js_env_t *env, js_callback_info_t *info) {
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
    UILabel *label = (__bridge UILabel *) handle;

    if (argc == 1) {
      result = bare_foundation_bridge(env, state->registry, label.font);
    } else {
      id value;
      if (!bare_ui_kit__read_nullable_object(env, state, argv[1], "font", [UIFont class], &value)) return NULL;

      label.font = value;
    }
  }

  return result;
}

static js_value_t *
bare_ui_kit_label_text_color(js_env_t *env, js_callback_info_t *info) {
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
    UILabel *label = (__bridge UILabel *) handle;

    if (argc == 1) {
      result = bare_foundation_bridge(env, state->registry, label.textColor);
    } else {
      id value;
      if (!bare_ui_kit__read_nullable_object(env, state, argv[1], "textColor", [UIColor class], &value)) return NULL;

      label.textColor = value;
    }
  }

  return result;
}

static js_value_t *
bare_ui_kit_label_text_alignment(js_env_t *env, js_callback_info_t *info) {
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
    UILabel *label = (__bridge UILabel *) handle;

    if (argc == 1) {
      err = js_create_int32(env, (int32_t) label.textAlignment, &result);
      assert(err == 0);
    } else {
      int32_t text_alignment;
      if (!bare_ui_kit__read_int32(env, argv[1], "text_alignment", &text_alignment)) return NULL;

      label.textAlignment = text_alignment;
    }
  }

  return result;
}

static void
bare_ui_kit_label_text_alignment_typed(js_value_t *receiver, int32_t bare_tag, int32_t text_alignment, js_typed_callback_info_t *info) {
  int err;

  bare_ui_kit_state_t *state;
  err = js_get_typed_callback_info(info, NULL, (void **) &state);
  assert(err == 0);

  id bare_object = bare_foundation_object(state->registry, bare_tag);

  if (bare_object == nil) return;

  @autoreleasepool {
    UILabel *label = (UILabel *) bare_object;

    label.textAlignment = text_alignment;
  }
}

static js_value_t *
bare_ui_kit_label_number_of_lines(js_env_t *env, js_callback_info_t *info) {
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
    UILabel *label = (__bridge UILabel *) handle;

    if (argc == 1) {
      err = js_create_int32(env, (int32_t) label.numberOfLines, &result);
      assert(err == 0);
    } else {
      int32_t number_of_lines;
      if (!bare_ui_kit__read_int32(env, argv[1], "number_of_lines", &number_of_lines)) return NULL;

      label.numberOfLines = number_of_lines;
    }
  }

  return result;
}

static void
bare_ui_kit_label_number_of_lines_typed(js_value_t *receiver, int32_t bare_tag, int32_t number_of_lines, js_typed_callback_info_t *info) {
  int err;

  bare_ui_kit_state_t *state;
  err = js_get_typed_callback_info(info, NULL, (void **) &state);
  assert(err == 0);

  id bare_object = bare_foundation_object(state->registry, bare_tag);

  if (bare_object == nil) return;

  @autoreleasepool {
    UILabel *label = (UILabel *) bare_object;

    label.numberOfLines = number_of_lines;
  }
}

static js_value_t *
bare_ui_kit_label_line_break_mode(js_env_t *env, js_callback_info_t *info) {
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
    UILabel *label = (__bridge UILabel *) handle;

    if (argc == 1) {
      err = js_create_int32(env, (int32_t) label.lineBreakMode, &result);
      assert(err == 0);
    } else {
      int32_t line_break_mode;
      if (!bare_ui_kit__read_int32(env, argv[1], "line_break_mode", &line_break_mode)) return NULL;

      label.lineBreakMode = line_break_mode;
    }
  }

  return result;
}

static void
bare_ui_kit_label_line_break_mode_typed(js_value_t *receiver, int32_t bare_tag, int32_t line_break_mode, js_typed_callback_info_t *info) {
  int err;

  bare_ui_kit_state_t *state;
  err = js_get_typed_callback_info(info, NULL, (void **) &state);
  assert(err == 0);

  id bare_object = bare_foundation_object(state->registry, bare_tag);

  if (bare_object == nil) return;

  @autoreleasepool {
    UILabel *label = (UILabel *) bare_object;

    label.lineBreakMode = line_break_mode;
  }
}

static js_value_t *
bare_ui_kit_label_attributed_text(js_env_t *env, js_callback_info_t *info) {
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
    UILabel *label = (__bridge UILabel *) handle;

    if (argc == 1) {
      result = bare_foundation_bridge(env, state->registry, label.attributedText);
    } else {
      id value;
      if (!bare_ui_kit__read_nullable_object(env, state, argv[1], "attributedText", [NSAttributedString class], &value)) return NULL;

      label.attributedText = value;
    }
  }

  return result;
}
