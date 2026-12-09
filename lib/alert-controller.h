#import <assert.h>
#import <bare.h>
#import <js.h>

#import <UIKit/UIKit.h>

#import "bridging.h"

static js_value_t *
bare_ui_kit_alert_action_init(js_env_t *env, js_callback_info_t *info) {
  int err;

  size_t argc = 3;
  js_value_t *argv[3];

  bare_ui_kit_state_t *state;
  err = js_get_callback_info(env, info, &argc, argv, NULL, (void **) &state);
  assert(err == 0);

  assert(argc == 3);

  NSString *title;
  if (!bare_ui_kit__read_nullable_string(env, argv[0], "title", &title)) return NULL;

  int32_t style;
  if (!bare_ui_kit__read_int32(env, argv[1], "style", &style)) return NULL;

  js_value_t *result;

  @autoreleasepool {
    BareFunction *handler = nil;

    if (!bare_ui_kit__is_nullish(env, argv[2])) {
      handler = bare_ui_kit__function(env, argv[2], "handler");

      if (handler == nil) return NULL;
    }

    UIAlertAction *action = [UIAlertAction actionWithTitle:title
                                                     style:(UIAlertActionStyle) style
                                                   handler:handler == nil ? nil : ^(UIAlertAction *selected) {
                                                     bare_ui_kit__call(handler->env, handler->ref, 1, ^(js_value_t *argv[]) {
                                                       argv[0] = bare_foundation_bridge(handler->env, state->registry, selected);
                                                     });
                                                   }];

    result = bare_foundation_bridge(env, state->registry, action);
  }

  return result;
}

static js_value_t *
bare_ui_kit_alert_action_title(js_env_t *env, js_callback_info_t *info) {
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
    UIAlertAction *action = (__bridge UIAlertAction *) handle;

    result = bare_ui_kit__from_string(env, action.title);
  }

  return result;
}

static js_value_t *
bare_ui_kit_alert_action_style(js_env_t *env, js_callback_info_t *info) {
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
    UIAlertAction *action = (__bridge UIAlertAction *) handle;

    err = js_create_int32(env, (int32_t) action.style, &result);
    assert(err == 0);
  }

  return result;
}

static js_value_t *
bare_ui_kit_alert_controller_init(js_env_t *env, js_callback_info_t *info) {
  int err;

  size_t argc = 3;
  js_value_t *argv[3];

  bare_ui_kit_state_t *state;
  err = js_get_callback_info(env, info, &argc, argv, NULL, (void **) &state);
  assert(err == 0);

  assert(argc == 3);

  NSString *title;
  if (!bare_ui_kit__read_nullable_string(env, argv[0], "title", &title)) return NULL;

  NSString *message;
  if (!bare_ui_kit__read_nullable_string(env, argv[1], "message", &message)) return NULL;

  int32_t style;
  if (!bare_ui_kit__read_int32(env, argv[2], "preferredStyle", &style)) return NULL;

  js_value_t *result;

  @autoreleasepool {
    UIAlertController *controller = [UIAlertController alertControllerWithTitle:title
                                                                        message:message
                                                                 preferredStyle:(UIAlertControllerStyle) style];

    result = bare_foundation_bridge(env, state->registry, controller);
  }

  return result;
}

static js_value_t *
bare_ui_kit_alert_controller_add_action(js_env_t *env, js_callback_info_t *info) {
  int err;

  size_t argc = 2;
  js_value_t *argv[2];

  bare_ui_kit_state_t *state;
  err = js_get_callback_info(env, info, &argc, argv, NULL, (void **) &state);
  assert(err == 0);

  assert(argc == 2);

  void *handle;
  if (bare_foundation_read_tag(env, state->registry, argv[0], "handle", &handle) < 0) return NULL;

  void *action;
  if (bare_foundation_read_type(env, state->registry, argv[1], "action", [UIAlertAction class], &action) < 0) return NULL;

  @autoreleasepool {
    UIAlertController *controller = (__bridge UIAlertController *) handle;

    [controller addAction:(__bridge UIAlertAction *) action];
  }

  return NULL;
}
