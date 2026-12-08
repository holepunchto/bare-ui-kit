#import <assert.h>
#import <stdbool.h>
#import <stdlib.h>
#import <string.h>

#import <utf.h>

#import <Foundation/Foundation.h>

#import "worklet.h"

static const char *const bare_ios_worklet__key = "bare.ios.worklet.v1";

struct bare_ios_worklet_s {
  // The trigger snapshot as JSON text, fixed at `create()`.
  char *trigger;
  bare_ios_worklet_completion_t completion;
  bare_t *bare;

  // Whether the host request has been answered. With `lock`, it guards the
  // single answer and everything read or released across threads.
  bool finished;

  uv_mutex_t lock;
};

// The single answer. The lock is held across the completion, which is what
// makes `respond()` and `expire()` answer exactly once whatever thread wins;
// the completion must not call back into the handle. A rejected `result`
// answers nothing and leaves the handle unfinished, so `finish()` may be
// called again.
static int
bare_ios_worklet__answer(bare_ios_worklet_t *worklet, const char *result) {
  uv_mutex_lock(&worklet->lock);

  if (worklet->finished) {
    uv_mutex_unlock(&worklet->lock);

    return 0;
  }

  int err = worklet->completion(result);

  if (err == 0) worklet->finished = true;

  uv_mutex_unlock(&worklet->lock);

  return err;
}

// The completion is deliberately untouched: nothing may call into it once the
// instance is gone.
static void
bare_ios_worklet__free(bare_ios_worklet_t *worklet) {
  uv_mutex_lock(&worklet->lock);

  free(worklet->trigger);
  [worklet->completion release];

  uv_mutex_unlock(&worklet->lock);

  uv_mutex_destroy(&worklet->lock);

  free(worklet);
}

// Runs after JavaScript teardown and after every thread of the instance has
// joined.
static void
bare_ios_worklet__on_destroy(const char *key, void *value) {
  bare_ios_worklet__free(value);
}

int
bare_ios_worklet_create(const char *trigger, bare_ios_worklet_completion_t completion, bare_ios_worklet_t **result) {
  int err;

  bare_ios_worklet_t *worklet = calloc(1, sizeof(bare_ios_worklet_t));

  if (worklet == NULL) return -1;

  err = uv_mutex_init(&worklet->lock);
  assert(err == 0);

  worklet->trigger = strdup(trigger);

  if (worklet->trigger == NULL) {
    uv_mutex_destroy(&worklet->lock);

    free(worklet);

    return -1;
  }

  worklet->completion = [completion copy];

  *result = worklet;

  return 0;
}

void
bare_ios_worklet_destroy(bare_ios_worklet_t *worklet) {
  assert(worklet->bare == NULL);

  bare_ios_worklet__free(worklet);
}

int
bare_ios_worklet_publish(bare_ios_worklet_t *worklet, bare_t *bare) {
  uv_mutex_lock(&worklet->lock);

  worklet->bare = bare;

  uv_mutex_unlock(&worklet->lock);

  return bare_context_set(bare, bare_ios_worklet__key, worklet, bare_ios_worklet__on_destroy);
}

int
bare_ios_worklet_respond(bare_ios_worklet_t *worklet, const char *result) {
  return bare_ios_worklet__answer(worklet, result);
}

void
bare_ios_worklet_complete(bare_ios_worklet_t *worklet) {
  bare_ios_worklet__answer(worklet, NULL);
}

void
bare_ios_worklet_expire(bare_ios_worklet_t *worklet) {
  uv_mutex_lock(&worklet->lock);

  bare_t *bare = worklet->bare;

  uv_mutex_unlock(&worklet->lock);

  if (bare) bare_terminate(bare);

  bare_ios_worklet__answer(worklet, NULL);
}

bool
bare_ios_worklet_finished(bare_ios_worklet_t *worklet) {
  uv_mutex_lock(&worklet->lock);

  bool finished = worklet->finished;

  uv_mutex_unlock(&worklet->lock);

  return finished;
}

static bare_ios_worklet_t *
bare_ios_worklet__current(js_env_t *env) {
  void *value;

  int err = bare_context_get(bare_ios_worklet__key, &value);

  if (err == -1) {
    js_throw_error(env, "ERR_WORKLET_UNAVAILABLE", "No worklet is published for this instance");
    return NULL;
  }

  if (err == -2) {
    js_throw_error(env, "ERR_WORKLET_UNAVAILABLE", "No Bare instance is running on this thread");
    return NULL;
  }

  assert(err == 0);

  return value;
}

js_value_t *
bare_ui_kit_worklet_trigger(js_env_t *env, js_callback_info_t *info) {
  int err;

  bare_ios_worklet_t *worklet = bare_ios_worklet__current(env);

  if (worklet == NULL) return NULL;

  js_value_t *result;

  err = js_create_string_utf8(env, (const utf8_t *) worklet->trigger, -1, &result);
  assert(err == 0);

  return result;
}

js_value_t *
bare_ui_kit_worklet_finish(js_env_t *env, js_callback_info_t *info) {
  int err;

  size_t argc = 1;
  js_value_t *argv[1];

  err = js_get_callback_info(env, info, &argc, argv, NULL, NULL);
  assert(err == 0);

  assert(argc == 1);

  bare_ios_worklet_t *worklet = bare_ios_worklet__current(env);

  if (worklet == NULL) return NULL;

  char *result = NULL;

  bool is_null;
  err = js_is_null(env, argv[0], &is_null);
  assert(err == 0);

  if (!is_null) {
    bool is_string;
    err = js_is_string(env, argv[0], &is_string);
    assert(err == 0);

    if (!is_string) {
      js_throw_type_error(env, "ERR_WORKLET_RESULT", "Expected a string or null for 'result'");
      return NULL;
    }

    size_t len;
    err = js_get_value_string_utf8(env, argv[0], NULL, 0, &len);
    assert(err == 0);

    len += 1 /* NULL */;

    result = malloc(len);

    err = js_get_value_string_utf8(env, argv[0], (utf8_t *) result, len, NULL);
    assert(err == 0);
  }

  err = bare_ios_worklet_respond(worklet, result);

  free(result);

  // A rejected result answers nothing and leaves `finish()` unspent, so user
  // code may correct the result and try again.
  if (err == -1) {
    js_throw_error(env, "ERR_WORKLET_RESULT", "Worklet result was rejected");
    return NULL;
  }

  return NULL;
}

js_value_t *
bare_ui_kit_worklet_storage_path(js_env_t *env, js_callback_info_t *info) {
  int err;

  js_value_t *result = NULL;

  @autoreleasepool {
    NSString *group = [[NSBundle mainBundle] objectForInfoDictionaryKey:@"BareApplicationGroupIdentifier"];

    if (group == nil) {
      js_throw_error(env, "ERR_WORKLET_STORAGE", "Missing 'BareApplicationGroupIdentifier' in Info.plist");
      return NULL;
    }

    NSURL *container = [[NSFileManager defaultManager] containerURLForSecurityApplicationGroupIdentifier:group];

    if (container == nil) {
      js_throw_errorf(env, "ERR_WORKLET_STORAGE", "No app group container for '%s'", [group UTF8String]);
      return NULL;
    }

    err = js_create_string_utf8(env, (const utf8_t *) [[container path] UTF8String], -1, &result);
    assert(err == 0);
  }

  return result;
}
