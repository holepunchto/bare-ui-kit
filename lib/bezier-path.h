#import <assert.h>
#import <bare.h>
#import <js.h>

#import <UIKit/UIKit.h>

#import "bridging.h"

static js_value_t *
bare_ui_kit_bezier_path_init(js_env_t *env, js_callback_info_t *info) {
  int err;

  bare_ui_kit_state_t *state;
  err = js_get_callback_info(env, info, NULL, NULL, NULL, (void **) &state);
  assert(err == 0);

  js_value_t *result;

  @autoreleasepool {
    result = bare_foundation_bridge(env, state->registry, [UIBezierPath bezierPath]);
  }

  return result;
}

#define V(name, expr) \
  static js_value_t * \
  bare_ui_kit_bezier_path_##name(js_env_t *env, js_callback_info_t *info) { \
    int err; \
    size_t argc = 3; \
    js_value_t *argv[3]; \
    bare_ui_kit_state_t *state; \
    err = js_get_callback_info(env, info, &argc, argv, NULL, (void **) &state); \
    assert(err == 0); \
    assert(argc == 3); \
    void *handle; \
    if (bare_foundation_read_tag(env, state->registry, argv[0], "handle", &handle) < 0) return NULL; \
    double x, y; \
    if (!bare_ui_kit__read_double(env, argv[1], "x", &x)) return NULL; \
    if (!bare_ui_kit__read_double(env, argv[2], "y", &y)) return NULL; \
    @autoreleasepool { \
      UIBezierPath *path = (__bridge UIBezierPath *) handle; \
      [path expr:CGPointMake(x, y)]; \
    } \
    return NULL; \
  }

V(move_to, moveToPoint)
V(line_to, addLineToPoint)
#undef V

static js_value_t *
bare_ui_kit_bezier_path_curve_to(js_env_t *env, js_callback_info_t *info) {
  int err;

  size_t argc = 7;
  js_value_t *argv[7];

  bare_ui_kit_state_t *state;
  err = js_get_callback_info(env, info, &argc, argv, NULL, (void **) &state);
  assert(err == 0);

  assert(argc == 7);

  void *handle;
  if (bare_foundation_read_tag(env, state->registry, argv[0], "handle", &handle) < 0) return NULL;

  static const char *names[6] = {"x", "y", "x1", "y1", "x2", "y2"};

  double values[6];

  for (int i = 0; i < 6; i++) {
    if (!bare_ui_kit__read_double(env, argv[i + 1], names[i], &values[i])) return NULL;
  }

  @autoreleasepool {
    UIBezierPath *path = (__bridge UIBezierPath *) handle;

    [path addCurveToPoint:CGPointMake(values[0], values[1])
            controlPoint1:CGPointMake(values[2], values[3])
            controlPoint2:CGPointMake(values[4], values[5])];
  }

  return NULL;
}

static js_value_t *
bare_ui_kit_bezier_path_add_arc(js_env_t *env, js_callback_info_t *info) {
  int err;

  size_t argc = 7;
  js_value_t *argv[7];

  bare_ui_kit_state_t *state;
  err = js_get_callback_info(env, info, &argc, argv, NULL, (void **) &state);
  assert(err == 0);

  assert(argc == 7);

  void *handle;
  if (bare_foundation_read_tag(env, state->registry, argv[0], "handle", &handle) < 0) return NULL;

  static const char *names[5] = {"x", "y", "radius", "startAngle", "endAngle"};

  double values[5];

  for (int i = 0; i < 5; i++) {
    if (!bare_ui_kit__read_double(env, argv[i + 1], names[i], &values[i])) return NULL;
  }

  bool clockwise;
  if (!bare_ui_kit__read_bool(env, argv[6], "clockwise", &clockwise)) return NULL;

  @autoreleasepool {
    UIBezierPath *path = (__bridge UIBezierPath *) handle;

    [path addArcWithCenter:CGPointMake(values[0], values[1])
                    radius:values[2]
                startAngle:values[3]
                  endAngle:values[4]
                 clockwise:clockwise];
  }

  return NULL;
}

static js_value_t *
bare_ui_kit_bezier_path_close(js_env_t *env, js_callback_info_t *info) {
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
    [(__bridge UIBezierPath *) handle closePath];
  }

  return NULL;
}

// The path is a Core Graphics object, which crosses as a tag for
// `bare-core-graphics` to wrap.
static js_value_t *
bare_ui_kit_bezier_path_cg_path(js_env_t *env, js_callback_info_t *info) {
  int err;

  size_t argc = 2;
  js_value_t *argv[2];

  bare_ui_kit_state_t *state;
  err = js_get_callback_info(env, info, &argc, argv, NULL, (void **) &state);
  assert(err == 0);

  bare_foundation_registry_t *registry = state->registry;

  assert(argc == 1 || argc == 2);

  void *handle;
  if (bare_foundation_read_tag(env, registry, argv[0], "handle", &handle) < 0) return NULL;

  js_value_t *result = NULL;

  @autoreleasepool {
    UIBezierPath *bezier_path = (__bridge UIBezierPath *) handle;

    if (argc == 1) {
      result = bare_foundation_bridge(env, registry, (__bridge id) bezier_path.CGPath);
    } else {
      void *path;
      if (bare_foundation_read_tag(env, registry, argv[1], "CGPath", &path) < 0) return NULL;

      if (CFGetTypeID((CFTypeRef) path) != CGPathGetTypeID()) {
        err = js_throw_type_error(env, NULL, "Expected 'CGPath' to be a path");
        assert(err == 0);

        return NULL;
      }

      bezier_path.CGPath = (CGPathRef) path;
    }
  }

  return result;
}
