#include <assert.h>
#include <js.h>
#include <stdbool.h>
#include <uv.h>

#include "platform.h"

static uv_barrier_t bare_platform__ready;
static uv_async_t bare_platform__shutdown;
static uv_thread_t bare_platform__thread;
static js_platform_t *bare_platform__platform = NULL;

static js_platform_options_t bare_platform__options;
static bool bare_platform__has_options = false;

static void
bare_platform__on_shutdown(uv_async_t *handle) {
  uv_close((uv_handle_t *) handle, NULL);
}

static void
bare_platform__on_thread(void *data) {
  int err;

  uv_loop_t loop;
  err = uv_loop_init(&loop);
  assert(err == 0);

  err = uv_async_init(&loop, &bare_platform__shutdown, bare_platform__on_shutdown);
  assert(err == 0);

  err = js_create_platform(&loop, bare_platform__has_options ? &bare_platform__options : NULL, &bare_platform__platform);
  assert(err == 0);

  uv_barrier_wait(&bare_platform__ready);

  err = uv_run(&loop, UV_RUN_DEFAULT);
  assert(err == 0);

  err = js_destroy_platform(bare_platform__platform);
  assert(err == 0);

  err = uv_run(&loop, UV_RUN_DEFAULT);
  assert(err == 0);

  err = uv_loop_close(&loop);
  assert(err == 0);
}

int
bare_platform_start(const js_platform_options_t *options) {
  int err;

  if (bare_platform__platform != NULL) return -1;

  if (options != NULL) {
    bare_platform__options = *options;
    bare_platform__has_options = true;
  }

  err = uv_barrier_init(&bare_platform__ready, 2);
  assert(err == 0);

  err = uv_thread_create(&bare_platform__thread, bare_platform__on_thread, NULL);
  if (err < 0) return err;

  uv_barrier_wait(&bare_platform__ready);

  uv_barrier_destroy(&bare_platform__ready);

  return 0;
}

js_platform_t *
bare_platform_get(void) {
  return bare_platform__platform;
}

void
bare_platform_stop(void) {
  int err;

  err = uv_async_send(&bare_platform__shutdown);
  assert(err == 0);

  err = uv_thread_join(&bare_platform__thread);
  assert(err == 0);

  bare_platform__platform = NULL;
}
