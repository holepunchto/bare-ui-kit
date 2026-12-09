#pragma once

#import <assert.h>
#import <js.h>
#import <stdlib.h>
#import <utf.h>

#import <CoreGraphics/CoreGraphics.h>
#import <Foundation/Foundation.h>
#import <UIKit/UIKit.h>

#import "registry.h"

// What the addon keeps between calls. It belongs to one instantiation, because
// an addon can be loaded more than once in a process. Bindings reach it through
// their data pointer.
typedef struct {
  bare_foundation_registry_t *registry;
} bare_ui_kit_state_t;

static void
bare_ui_kit__on_state_release(js_env_t *env, void *data, void *finalize_hint) {
  bare_ui_kit_state_t *state = data;

  bare_foundation_registry_release(state->registry);

  free(state);
}

static bare_ui_kit_state_t *
bare_ui_kit_state_create(js_env_t *env, js_value_t *exports) {
  int err;

  bare_ui_kit_state_t *state = calloc(1, sizeof(bare_ui_kit_state_t));

  state->registry = bare_foundation_registry_create(env, exports);

  // The registry gives up its first reference when `exports` is finalized, so
  // the state takes one of its own to give back in turn.
  bare_foundation_registry_retain(state->registry);

  err = js_add_finalizer(env, exports, state, bare_ui_kit__on_state_release, NULL, NULL);
  assert(err == 0);

  return state;
}

@protocol BareEventTarget

- (int32_t)eventMask;
- (void)setEventMask:(int32_t)mask;

@end

// These throw a JavaScript error for a value of the wrong type. Without them,
// V8 would abort the whole process.
static bool
bare_ui_kit__read_number(js_env_t *env, js_value_t *value, const char *name) {
  int err;

  js_value_type_t type;
  err = js_typeof(env, value, &type);
  assert(err == 0);

  if (type == js_number) return true;

  err = js_throw_type_errorf(env, NULL, "Expected a number for '%s'", name);
  assert(err == 0);

  return false;
}

static bool
bare_ui_kit__read_bool(js_env_t *env, js_value_t *value, const char *name, bool *result) {
  int err;

  js_value_type_t type;
  err = js_typeof(env, value, &type);
  assert(err == 0);

  if (type != js_boolean) {
    err = js_throw_type_errorf(env, NULL, "Expected a boolean for '%s'", name);
    assert(err == 0);

    return false;
  }

  err = js_get_value_bool(env, value, result);
  assert(err == 0);

  return true;
}

static bool
bare_ui_kit__read_int32(js_env_t *env, js_value_t *value, const char *name, int32_t *result) {
  if (!bare_ui_kit__read_number(env, value, name)) return false;

  int err = js_get_value_int32(env, value, result);
  assert(err == 0);

  return true;
}

static bool
bare_ui_kit__read_uint32(js_env_t *env, js_value_t *value, const char *name, uint32_t *result) {
  if (!bare_ui_kit__read_number(env, value, name)) return false;

  int err = js_get_value_uint32(env, value, result);
  assert(err == 0);

  return true;
}

static bool
bare_ui_kit__read_double(js_env_t *env, js_value_t *value, const char *name, double *result) {
  if (!bare_ui_kit__read_number(env, value, name)) return false;

  int err = js_get_value_double(env, value, result);
  assert(err == 0);

  return true;
}

// Building a JavaScript object is the most expensive thing a binding does, and
// a typed callback cannot do it. So the caller passes a buffer and the values
// are written into it. Reading the buffer needs no handle scope.
static bool
bare_ui_kit__buffer(js_env_t *env, js_value_t *value, uint32_t offset, uint32_t count, double **result) {
  int err;

  bool is_arraybuffer;
  err = js_is_arraybuffer(env, value, &is_arraybuffer);
  assert(err == 0);

  if (!is_arraybuffer) return false;

  void *data;
  size_t len;
  err = js_get_arraybuffer_info(env, value, &data, &len);
  assert(err == 0);

  if ((uint64_t) offset + (uint64_t) count * sizeof(double) > len) return false;

  *result = (double *) ((uint8_t *) data + offset);

  return true;
}

static js_value_t *
bare_ui_kit__from_string(js_env_t *env, NSString *string) {
  int err;

  js_value_t *result;

  if (string == nil) {
    err = js_get_null(env, &result);
    assert(err == 0);
  } else {
    err = js_create_string_utf8(env, (const utf8_t *) [string UTF8String], -1, &result);
    assert(err == 0);
  }

  return result;
}

static NSString *
bare_ui_kit__to_string(js_env_t *env, js_value_t *value) {
  int err;

  js_value_type_t type;
  err = js_typeof(env, value, &type);
  assert(err == 0);

  if (type == js_null || type == js_undefined) return nil;

  size_t len;
  err = js_get_value_string_utf8(env, value, NULL, 0, &len);
  assert(err == 0);

  len += 1 /* NULL */;

  char *data = malloc(len);

  err = js_get_value_string_utf8(env, value, (utf8_t *) data, len, &len);
  assert(err == 0);

  NSString *result = [NSString stringWithUTF8String:data];

  free(data);

  return result;
}

static bool
bare_ui_kit__is_nullish(js_env_t *env, js_value_t *value) {
  js_value_type_t type;
  int err = js_typeof(env, value, &type);
  assert(err == 0);

  return type == js_null || type == js_undefined;
}

static bool
bare_ui_kit__read_string(js_env_t *env, js_value_t *value, const char *name, NSString **result) {
  int err;

  js_value_type_t type;
  err = js_typeof(env, value, &type);
  assert(err == 0);

  if (type != js_string) {
    err = js_throw_type_errorf(env, NULL, "Expected a string for '%s'", name);
    assert(err == 0);

    return false;
  }

  *result = bare_ui_kit__to_string(env, value);

  return true;
}

// A string, or `nil` for `null` and `undefined`.
static bool
bare_ui_kit__read_nullable_string(js_env_t *env, js_value_t *value, const char *name, NSString **result) {
  if (!bare_ui_kit__is_nullish(env, value)) return bare_ui_kit__read_string(env, value, name, result);

  *result = nil;

  return true;
}

static bool
bare_ui_kit__read_array(js_env_t *env, js_value_t *value, const char *name, uint32_t *len) {
  int err;

  bool is;
  err = js_is_array(env, value, &is);
  assert(err == 0);

  if (!is) {
    err = js_throw_type_errorf(env, NULL, "Expected an array for '%s'", name);
    assert(err == 0);

    return false;
  }

  err = js_get_array_length(env, value, len);
  assert(err == 0);

  return true;
}

static js_value_t *
bare_ui_kit__element(js_env_t *env, js_value_t *array, uint32_t index) {
  js_value_t *result;
  int err = js_get_element(env, array, index, &result);
  assert(err == 0);

  return result;
}

// An object that is a `type`.
static bool
bare_ui_kit__read_object(js_env_t *env, bare_ui_kit_state_t *state, js_value_t *value, const char *name, Class type, id *result) {
  void *object;
  if (bare_foundation_read_type(env, state->registry, value, name, type, &object) < 0) return false;

  *result = (__bridge id) object;

  return true;
}

// An object that is a `type`, or `nil` for `null` and `undefined`.
static bool
bare_ui_kit__read_nullable_object(js_env_t *env, bare_ui_kit_state_t *state, js_value_t *value, const char *name, Class type, id *result) {
  if (!bare_ui_kit__is_nullish(env, value)) return bare_ui_kit__read_object(env, state, value, name, type, result);

  *result = nil;

  return true;
}

// A class, by its name, as `NSClassFromString()` finds it.
static bool
bare_ui_kit__read_class(js_env_t *env, js_value_t *value, const char *name, Class *result) {
  NSString *string;
  if (!bare_ui_kit__read_string(env, value, name, &string)) return false;

  Class type = NSClassFromString(string);

  if (type == nil) {
    int err = js_throw_type_errorf(env, NULL, "Expected a class name for '%s', not '%s'", name, string.UTF8String);
    assert(err == 0);

    return false;
  }

  *result = type;

  return true;
}

static js_value_t *
bare_ui_kit__from_rect(js_env_t *env, CGRect rect) {
  int err;

  js_value_t *result;
  err = js_create_object(env, &result);
  assert(err == 0);

#define V(name, n) \
  { \
    js_value_t *val; \
    err = js_create_double(env, n, &val); \
    assert(err == 0); \
    err = js_set_named_property(env, result, name, val); \
    assert(err == 0); \
  }

  V("x", rect.origin.x)
  V("y", rect.origin.y)
  V("width", rect.size.width)
  V("height", rect.size.height)
#undef V

  return result;
}

static js_value_t *
bare_ui_kit__from_range(js_env_t *env, NSRange range) {
  int err;

  js_value_t *result;
  err = js_create_object(env, &result);
  assert(err == 0);

#define V(name, n) \
  { \
    js_value_t *val; \
    err = js_create_int32(env, (int32_t) n, &val); \
    assert(err == 0); \
    err = js_set_named_property(env, result, name, val); \
    assert(err == 0); \
  }

  V("location", range.location)
  V("length", range.length)
#undef V

  return result;
}

static js_value_t *
bare_ui_kit__from_size(js_env_t *env, CGSize size) {
  int err;

  js_value_t *result;
  err = js_create_object(env, &result);
  assert(err == 0);

#define V(name, n) \
  { \
    js_value_t *val; \
    err = js_create_double(env, n, &val); \
    assert(err == 0); \
    err = js_set_named_property(env, result, name, val); \
    assert(err == 0); \
  }

  V("width", size.width)
  V("height", size.height)
#undef V

  return result;
}

static js_value_t *
bare_ui_kit__from_point(js_env_t *env, CGPoint point) {
  int err;

  js_value_t *result;
  err = js_create_object(env, &result);
  assert(err == 0);

#define V(name, n) \
  { \
    js_value_t *val; \
    err = js_create_double(env, n, &val); \
    assert(err == 0); \
    err = js_set_named_property(env, result, name, val); \
    assert(err == 0); \
  }

  V("x", point.x)
  V("y", point.y)
#undef V

  return result;
}

// The attributes that cross, by the name of their constant, the kind of their
// The attribute keys that UIKit declares, by the name of their constant.
#define BARE_UI_KIT_ATTRIBUTE_KEYS(V) \
  V(FONT, NSFontAttributeName) \
  V(PARAGRAPH_STYLE, NSParagraphStyleAttributeName) \
  V(FOREGROUND_COLOR, NSForegroundColorAttributeName) \
  V(BACKGROUND_COLOR, NSBackgroundColorAttributeName) \
  V(UNDERLINE_COLOR, NSUnderlineColorAttributeName) \
  V(STRIKETHROUGH_COLOR, NSStrikethroughColorAttributeName) \
  V(STROKE_COLOR, NSStrokeColorAttributeName) \
  V(LIGATURE, NSLigatureAttributeName) \
  V(KERN, NSKernAttributeName) \
  V(STRIKETHROUGH_STYLE, NSStrikethroughStyleAttributeName) \
  V(UNDERLINE_STYLE, NSUnderlineStyleAttributeName) \
  V(STROKE_WIDTH, NSStrokeWidthAttributeName) \
  V(BASELINE_OFFSET, NSBaselineOffsetAttributeName) \
  V(OBLIQUENESS, NSObliquenessAttributeName) \
  V(EXPANSION, NSExpansionAttributeName) \
  V(TEXT_EFFECT, NSTextEffectAttributeName) \
  V(LINK, NSLinkAttributeName)

static js_value_t *
bare_ui_kit__from_objects(js_env_t *env, bare_ui_kit_state_t *state, NSArray *objects) {
  int err;

  js_value_t *result;
  err = js_create_array_with_length(env, objects.count, &result);
  assert(err == 0);

  for (NSUInteger i = 0, n = objects.count; i < n; i++) {
    err = js_set_element(env, result, (uint32_t) i, bare_foundation_bridge(env, state->registry, objects[i]));
    assert(err == 0);
  }

  return result;
}

static bool
bare_ui_kit__handler(js_env_t *env, js_value_t *receiver, const char *name, js_value_t **result) {
  int err = js_get_named_property(env, receiver, name, result);
  assert(err == 0);

  js_value_type_t type;
  err = js_typeof(env, *result, &type);
  assert(err == 0);

  return type == js_function;
}

static void
bare_ui_kit__emit(js_env_t *env, js_ref_t *ctx, const char *name) {
  int err;

  js_handle_scope_t *scope;
  err = js_open_handle_scope(env, &scope);
  assert(err == 0);

  js_value_t *receiver;
  err = js_get_reference_value(env, ctx, &receiver);
  assert(err == 0);

  // The context is weak, so it is empty once the wrapper has been collected.
  js_value_t *fn;

  if (receiver != NULL && bare_ui_kit__handler(env, receiver, name, &fn)) {
    err = js_call_function(env, receiver, fn, 0, NULL, NULL);
    (void) err;
  }

  err = js_close_handle_scope(env, scope);
  assert(err == 0);
}

// A callback that throws while UIKit carries on must not leave an exception
// pending. It is reported like an uncaught exception from any other callback,
// and the return value says whether the call succeeded.
static bool
bare_ui_kit__settle(js_env_t *env, int err) {
  if (err == 0) return true;

  js_value_t *exception;
  err = js_get_and_clear_last_exception(env, &exception);
  assert(err == 0);

  if (exception != NULL) {
    err = js_fatal_exception(env, exception);
    assert(err == 0);
  }

  return false;
}

// Calls the method `name` of the wrapper of `ctx` with the arguments that
// `arguments` fills in, if the wrapper is still there.
static void
bare_ui_kit__emit_with(js_env_t *env, js_ref_t *ctx, const char *name, size_t argc, void (^arguments)(js_value_t *argv[])) {
  int err;

  js_handle_scope_t *scope;
  err = js_open_handle_scope(env, &scope);
  assert(err == 0);

  js_value_t *receiver;
  err = js_get_reference_value(env, ctx, &receiver);
  assert(err == 0);

  js_value_t *fn;

  if (receiver != NULL && bare_ui_kit__handler(env, receiver, name, &fn)) {
    js_value_t *argv[argc > 0 ? argc : 1];
    arguments(argv);

    err = js_call_function(env, receiver, fn, argc, argv, NULL);
    (void) err;
  }

  err = js_close_handle_scope(env, scope);
  assert(err == 0);
}

// Calls the method `name` of the wrapper of `ctx` within the current handle
// scope, for an answer. `false` if the wrapper is gone or the call threw.
static bool
bare_ui_kit__answer(js_env_t *env, js_ref_t *ctx, const char *name, size_t argc, js_value_t *argv[], js_value_t **result) {
  int err;

  js_value_t *receiver;
  err = js_get_reference_value(env, ctx, &receiver);
  assert(err == 0);

  js_value_t *fn;
  if (receiver == NULL || !bare_ui_kit__handler(env, receiver, name, &fn)) return false;

  err = js_call_function(env, receiver, fn, argc, argv, result);

  return bare_ui_kit__settle(env, err);
}

// An answer of the wrong type is reported as an exception that the answer threw
// would be, so that UIKit's own answer applies.
static bool
bare_ui_kit__answered(js_env_t *env, bool read) {
  return bare_ui_kit__settle(env, read ? 0 : -1);
}

// The answer of the wrapper of `ctx` as a boolean, or `fallback` if there is
// none.
static BOOL
bare_ui_kit__answer_boolean(js_env_t *env, js_ref_t *ctx, const char *name, size_t argc, js_value_t *argv[], BOOL fallback) {
  js_value_t *result;
  bool value;

  if (bare_ui_kit__answer(env, ctx, name, argc, argv, &result) && bare_ui_kit__answered(env, bare_ui_kit__read_bool(env, result, name, &value))) {
    return value;
  }

  return fallback;
}

// A completion block holds its function strongly until it has been called,
// once. `NULL` for `null` and `undefined`.
static bool
bare_ui_kit__read_completion(js_env_t *env, js_value_t *value, const char *name, js_ref_t **result) {
  int err;

  if (bare_ui_kit__is_nullish(env, value)) {
    *result = NULL;

    return true;
  }

  js_value_type_t type;
  err = js_typeof(env, value, &type);
  assert(err == 0);

  if (type != js_function) {
    err = js_throw_type_errorf(env, NULL, "Expected a function or null for '%s'", name);
    assert(err == 0);

    return false;
  }

  err = js_create_reference(env, value, 1, result);
  assert(err == 0);

  return true;
}

static void
bare_ui_kit__call(js_env_t *env, js_ref_t *ref, size_t argc, void (^arguments)(js_value_t *argv[])) {
  int err;

  js_handle_scope_t *scope;
  err = js_open_handle_scope(env, &scope);
  assert(err == 0);

  js_value_t *fn;
  err = js_get_reference_value(env, ref, &fn);
  assert(err == 0);

  js_value_t *global;
  err = js_get_global(env, &global);
  assert(err == 0);

  js_value_t *argv[argc > 0 ? argc : 1];
  arguments(argv);

  err = js_call_function(env, global, fn, argc, argv, NULL);
  bare_ui_kit__settle(env, err);

  err = js_close_handle_scope(env, scope);
  assert(err == 0);
}

static void
bare_ui_kit__complete(js_env_t *env, js_ref_t *ref, size_t argc, void (^arguments)(js_value_t *argv[])) {
  if (ref == NULL) return;

  bare_ui_kit__call(env, ref, argc, arguments);

  int err = js_delete_reference(env, ref);
  assert(err == 0);
}

// Holds a function for a block that UIKit may call many times, and lets it go
// when the block is released.
@interface BareFunction : NSObject {
@public
  js_env_t *env;
  js_ref_t *ref;
}

@end

@implementation BareFunction

- (void)dealloc {
  int err = js_delete_reference(env, ref);
  assert(err == 0);

  [super dealloc];
}

@end

static BareFunction *
bare_ui_kit__function(js_env_t *env, js_value_t *value, const char *name) {
  int err;

  js_value_type_t type;
  err = js_typeof(env, value, &type);
  assert(err == 0);

  if (type != js_function) {
    err = js_throw_type_errorf(env, NULL, "Expected a function for '%s'", name);
    assert(err == 0);

    return nil;
  }

  BareFunction *function = [[[BareFunction alloc] init] autorelease];

  function->env = env;

  err = js_create_reference(env, value, 1, &function->ref);
  assert(err == 0);

  return function;
}

// Emit an edit before it happens, as the range it replaces and the new text.
static void
bare_ui_kit__emit_replacement(js_env_t *env, js_ref_t *ctx, const char *name, int32_t location, int32_t length, NSString *string) {
  int err;

  js_handle_scope_t *scope;
  err = js_open_handle_scope(env, &scope);
  assert(err == 0);

  js_value_t *receiver;
  err = js_get_reference_value(env, ctx, &receiver);
  assert(err == 0);

  js_value_t *fn;

  if (receiver != NULL && bare_ui_kit__handler(env, receiver, name, &fn)) {
    js_value_t *argv[3];

    err = js_create_int32(env, location, &argv[0]);
    assert(err == 0);

    err = js_create_int32(env, length, &argv[1]);
    assert(err == 0);

    argv[2] = bare_ui_kit__from_string(env, string);

    err = js_call_function(env, receiver, fn, 3, argv, NULL);
    (void) err;
  }

  err = js_close_handle_scope(env, scope);
  assert(err == 0);
}

static void
bare_ui_kit__emit_rect(js_env_t *env, js_ref_t *ctx, const char *name, CGRect rect) {
  int err;

  js_handle_scope_t *scope;
  err = js_open_handle_scope(env, &scope);
  assert(err == 0);

  js_value_t *receiver;
  err = js_get_reference_value(env, ctx, &receiver);
  assert(err == 0);

  js_value_t *fn;

  if (receiver != NULL && bare_ui_kit__handler(env, receiver, name, &fn)) {
    js_value_t *argv[4];

    err = js_create_double(env, rect.origin.x, &argv[0]);
    assert(err == 0);

    err = js_create_double(env, rect.origin.y, &argv[1]);
    assert(err == 0);

    err = js_create_double(env, rect.size.width, &argv[2]);
    assert(err == 0);

    err = js_create_double(env, rect.size.height, &argv[3]);
    assert(err == 0);

    err = js_call_function(env, receiver, fn, 4, argv, NULL);
    (void) err;
  }

  err = js_close_handle_scope(env, scope);
  assert(err == 0);
}

static void
bare_ui_kit__emit_point(js_env_t *env, js_ref_t *ctx, const char *name, double x, double y) {
  int err;

  js_handle_scope_t *scope;
  err = js_open_handle_scope(env, &scope);
  assert(err == 0);

  js_value_t *receiver;
  err = js_get_reference_value(env, ctx, &receiver);
  assert(err == 0);

  js_value_t *fn;

  if (receiver != NULL && bare_ui_kit__handler(env, receiver, name, &fn)) {
    js_value_t *argv[2];

    err = js_create_double(env, x, &argv[0]);
    assert(err == 0);

    err = js_create_double(env, y, &argv[1]);
    assert(err == 0);

    err = js_call_function(env, receiver, fn, 2, argv, NULL);
    (void) err;
  }

  err = js_close_handle_scope(env, scope);
  assert(err == 0);
}

static js_value_t *
bare_ui_kit_event_mask(js_env_t *env, js_callback_info_t *info) {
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
    id object = (__bridge id) handle;

    // An object of a plain UIKit class has nothing to report, so listening to
    // it does nothing.
    if (![object conformsToProtocol:@protocol(BareEventTarget)]) return NULL;

    id<BareEventTarget> target = object;

    if (argc == 1) {
      err = js_create_int32(env, target.eventMask, &result);
      assert(err == 0);
    } else {
      int32_t mask;
      if (!bare_ui_kit__read_int32(env, argv[1], "mask", &mask)) return NULL;

      target.eventMask = mask;
    }
  }

  return result;
}
