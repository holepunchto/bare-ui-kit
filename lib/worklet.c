#include <assert.h>
#include <bare.h>
#include <js.h>
#include <rlimit.h>
#include <signal.h>
#include <stdbool.h>
#include <stdlib.h>
#include <string.h>
#include <uv.h>

#include "worklet.h"

#define BARE_WORKLET_KEY "bare.ios.worklet.v1"

static char *bare_worklet__bundle = NULL;

static js_platform_options_t bare_worklet__platform_options = {
  .version = 1,
};

static bare_options_t bare_worklet__options = {
  .version = 0,
};

// Held while an instance sets up and loads its bundle, so starts are
// serialized.
static uv_mutex_t bare_worklet__starting;

// The platform of the process, started by the first worklet and shared by
// every instance after it, each driving a loop of its own.
static uv_once_t bare_worklet__platform_guard = UV_ONCE_INIT;
static uv_thread_t bare_worklet__platform_thread;
static uv_async_t bare_worklet__platform_shutdown;
static uv_barrier_t bare_worklet__platform_ready;
static js_platform_t *bare_worklet__platform;

struct bare_worklet_s {
  void *trigger;
  bare_context_destroy_cb destroy;
  bare_worklet_exit_cb exit;
  void *data;

  uv_thread_t thread;
  uv_loop_t loop;

  // Guards the fields below: `bare_worklet_terminate()` reads them from any
  // thread while the thread of the instance writes them.
  uv_mutex_t lock;
  bare_t *bare;
  bool terminated;
  bool exited;

  // Posted by `bare_worklet_destroy()`: the thread of the instance holds the
  // handle, and the instance behind it, until the host lets go of it.
  uv_sem_t released;
};

static void
bare_worklet__on_platform_shutdown(uv_async_t *handle) {
  uv_close((uv_handle_t *) handle, NULL);
}

static void
bare_worklet__on_platform_thread(void *data) {
  int err;

  uv_setup_args(0, NULL);

  uv_loop_t loop;
  err = uv_loop_init(&loop);
  assert(err == 0);

  err = uv_async_init(&loop, &bare_worklet__platform_shutdown, bare_worklet__on_platform_shutdown);
  assert(err == 0);

  err = js_create_platform(&loop, &bare_worklet__platform_options, &bare_worklet__platform);
  assert(err == 0);

  uv_barrier_wait(&bare_worklet__platform_ready);

  err = uv_run(&loop, UV_RUN_DEFAULT);
  assert(err == 0);

  err = js_destroy_platform(bare_worklet__platform);
  assert(err == 0);

  err = uv_run(&loop, UV_RUN_DEFAULT);
  assert(err == 0);

  err = uv_loop_close(&loop);
  assert(err == 0);
}

static void
bare_worklet__on_platform_init(void) {
  int err;

  err = uv_barrier_init(&bare_worklet__platform_ready, 2);
  assert(err == 0);

  err = uv_thread_create(&bare_worklet__platform_thread, bare_worklet__on_platform_thread, NULL);
  assert(err == 0);

  uv_barrier_wait(&bare_worklet__platform_ready);

  uv_barrier_destroy(&bare_worklet__platform_ready);
}

static void
bare_worklet__on_thread(void *data) {
  int err;

  bare_worklet_t *worklet = (bare_worklet_t *) data;

  err = uv_loop_init(&worklet->loop);
  assert(err == 0);

  uv_mutex_lock(&bare_worklet__starting);

  const char *argv[] = {bare_worklet__bundle};

  bare_t *bare;
  err = bare_setup(&worklet->loop, bare_worklet__platform, NULL, 1, argv, &bare_worklet__options, &bare);
  assert(err == 0);

  err = bare_context_set(bare, BARE_WORKLET_KEY, worklet->trigger, worklet->destroy);
  assert(err == 0);

  uv_mutex_lock(&worklet->lock);
  worklet->bare = bare;
  bool terminated = worklet->terminated;
  uv_mutex_unlock(&worklet->lock);

  // A worklet terminated before its bundle loaded never runs it.
  if (!terminated) {
    err = bare_load(bare, bare_worklet__bundle, NULL, NULL);
    (void) err;
  }

  uv_mutex_unlock(&bare_worklet__starting);

  err = bare_run(bare, UV_RUN_DEFAULT);
  assert(err == 0);

  uv_mutex_lock(&worklet->lock);
  worklet->exited = true;
  uv_mutex_unlock(&worklet->lock);

  // Before the teardown, which runs the destroy callback of the trigger: the
  // host may still need it to answer.
  worklet->exit(worklet, worklet->data);

  uv_sem_wait(&worklet->released);

  int exit_code;
  err = bare_teardown(bare, UV_RUN_DEFAULT, &exit_code);
  assert(err == 0);

  err = uv_loop_close(&worklet->loop);
  assert(err == 0);

  uv_sem_destroy(&worklet->released);

  uv_mutex_destroy(&worklet->lock);

  free(worklet);
}

int
bare_worklet_optimize_for_memory(bool enabled) {
  int err;
  err = uv_os_setenv("UV_THREADPOOL_SIZE", enabled ? "1" : "4");
  assert(err == 0);

  bare_worklet__platform_options.optimize_for_memory = enabled;

  return 0;
}

int
bare_worklet_memory_limit(size_t limit) {
  bare_worklet__options.memory_limit = limit;

  return 0;
}

int
bare_worklet_init(const char *bundle) {
  int err;

  if (bare_worklet__bundle != NULL) return -1;

  signal(SIGPIPE, SIG_IGN);

  err = rlimit_set(rlimit_open_files, rlimit_infer);
  assert(err == 0);

  err = uv_mutex_init(&bare_worklet__starting);
  assert(err == 0);

  bare_worklet__bundle = strdup(bundle);

  return 0;
}

int
bare_worklet_start(void *trigger, bare_context_destroy_cb destroy, bare_worklet_exit_cb exit, void *data, bare_worklet_t **result) {
  int err;

  *result = NULL;

  if (bare_worklet__bundle == NULL) return -1;

  uv_once(&bare_worklet__platform_guard, bare_worklet__on_platform_init);

  bare_worklet_t *worklet = calloc(1, sizeof(bare_worklet_t));

  if (worklet == NULL) return -1;

  worklet->trigger = trigger;
  worklet->destroy = destroy;
  worklet->exit = exit;
  worklet->data = data;

  err = uv_mutex_init(&worklet->lock);
  assert(err == 0);

  err = uv_sem_init(&worklet->released, 0);
  assert(err == 0);

  // The handle is handed out before the thread exists: `exit` may fire before
  // this function returns, and the host must already hold the handle by then.
  *result = worklet;

  err = uv_thread_create(&worklet->thread, bare_worklet__on_thread, worklet);

  if (err < 0) {
    *result = NULL;

    uv_sem_destroy(&worklet->released);

    uv_mutex_destroy(&worklet->lock);

    free(worklet);

    return err;
  }

  err = uv_thread_detach(&worklet->thread);
  assert(err == 0);

  return 0;
}

void
bare_worklet_terminate(bare_worklet_t *worklet) {
  int err;

  uv_mutex_lock(&worklet->lock);

  worklet->terminated = true;

  // An instance that has not set up yet sees the flag before it loads; one
  // that has exited takes no more transitions.
  if (worklet->bare != NULL && !worklet->exited) {
    err = bare_terminate(worklet->bare);
    assert(err == 0);
  }

  uv_mutex_unlock(&worklet->lock);
}

void
bare_worklet_destroy(bare_worklet_t *worklet) {
  bare_worklet_terminate(worklet);

  // Last: the thread of the instance may free the handle from here on.
  uv_sem_post(&worklet->released);
}
