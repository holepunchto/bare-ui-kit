#import <assert.h>
#import <bare.h>
#import <js.h>

#import <UIKit/UIKit.h>

#import "bridging.h"

// The controller lays its view out to fill the window, so this is where a size
// change is seen. Watching every view would report the same layout once per
// view.
enum {
  bare_ui_kit_view_controller_event_did_layout_subviews = 1 << 0,
  bare_ui_kit_view_controller_event_safe_area_insets_did_change = 1 << 1,
};

@interface BareViewController : UIViewController <BareEventTarget> {
@public
  js_env_t *env;
  js_ref_t *ctx;

  int32_t mask;
}

@end

@implementation BareViewController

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

- (void)viewDidLayoutSubviews {
  [super viewDidLayoutSubviews];

  if ((mask & bare_ui_kit_view_controller_event_did_layout_subviews) == 0) return;

  bare_ui_kit__emit(env, ctx, "_ondidlayoutsubviews");
}

- (void)viewSafeAreaInsetsDidChange {
  [super viewSafeAreaInsetsDidChange];

  if ((mask & bare_ui_kit_view_controller_event_safe_area_insets_did_change) == 0) return;

  bare_ui_kit__emit(env, ctx, "_onsafeareainsetsdidchange");
}

@end

static js_value_t *
bare_ui_kit_view_controller_init(js_env_t *env, js_callback_info_t *info) {
  int err;

  size_t argc = 1;
  js_value_t *argv[1];

  bare_ui_kit_state_t *state;
  err = js_get_callback_info(env, info, &argc, argv, NULL, (void **) &state);
  assert(err == 0);

  assert(argc == 1);

  js_value_t *result;

  @autoreleasepool {
    BareViewController *handle = [[[BareViewController alloc] init] autorelease];

    result = bare_foundation_bridge(env, state->registry, handle);

    handle->env = env;

    // Weak, so the native object does not keep its own wrapper alive. Events
    // are dropped once the wrapper is collected.
    err = js_create_reference(env, argv[0], 0, &handle->ctx);
    assert(err == 0);
  }

  return result;
}

static js_value_t *
bare_ui_kit_view_controller_present(js_env_t *env, js_callback_info_t *info) {
  int err;

  size_t argc = 4;
  js_value_t *argv[4];

  bare_ui_kit_state_t *state;
  err = js_get_callback_info(env, info, &argc, argv, NULL, (void **) &state);
  assert(err == 0);

  assert(argc == 4);

  void *handle;
  if (bare_foundation_read_tag(env, state->registry, argv[0], "handle", &handle) < 0) return NULL;

  id presented;
  if (!bare_ui_kit__read_object(env, state, argv[1], "viewControllerToPresent", [UIViewController class], &presented)) return NULL;

  bool animated;
  if (!bare_ui_kit__read_bool(env, argv[2], "animated", &animated)) return NULL;

  js_ref_t *completion;
  if (!bare_ui_kit__read_completion(env, argv[3], "completion", &completion)) return NULL;

  @autoreleasepool {
    UIViewController *controller = (__bridge UIViewController *) handle;

    [controller presentViewController:presented
                             animated:animated
                           completion:^{
                             bare_ui_kit__complete(env, completion, 0, ^(js_value_t *argv[]) {
                                                                    });
                           }];
  }

  return NULL;
}

static js_value_t *
bare_ui_kit_view_controller_dismiss(js_env_t *env, js_callback_info_t *info) {
  int err;

  size_t argc = 3;
  js_value_t *argv[3];

  bare_ui_kit_state_t *state;
  err = js_get_callback_info(env, info, &argc, argv, NULL, (void **) &state);
  assert(err == 0);

  assert(argc == 3);

  void *handle;
  if (bare_foundation_read_tag(env, state->registry, argv[0], "handle", &handle) < 0) return NULL;

  bool animated;
  if (!bare_ui_kit__read_bool(env, argv[1], "animated", &animated)) return NULL;

  js_ref_t *completion;
  if (!bare_ui_kit__read_completion(env, argv[2], "completion", &completion)) return NULL;

  @autoreleasepool {
    UIViewController *controller = (__bridge UIViewController *) handle;

    [controller dismissViewControllerAnimated:animated
                                   completion:^{
                                     bare_ui_kit__complete(env, completion, 0, ^(js_value_t *argv[]) {
                                                                            });
                                   }];
  }

  return NULL;
}

static js_value_t *
bare_ui_kit_view_controller_view(js_env_t *env, js_callback_info_t *info) {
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
    UIViewController *view_controller = (__bridge UIViewController *) handle;

    if (argc == 1) {
      result = bare_foundation_bridge(env, state->registry, view_controller.view);
    } else {
      id value;
      if (!bare_ui_kit__read_nullable_object(env, state, argv[1], "view", [UIView class], &value)) return NULL;

      view_controller.view = value;
    }
  }

  return result;
}

static js_value_t *
bare_ui_kit_view_controller_presented_view_controller(js_env_t *env, js_callback_info_t *info) {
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
    UIViewController *object = (__bridge UIViewController *) handle;

    result = bare_foundation_bridge(env, state->registry, object.presentedViewController);
  }

  return result;
}
