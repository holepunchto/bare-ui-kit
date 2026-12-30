#include <assert.h>
#include <stdio.h>
#include <uv.h>

#include "../../lib/worklet.h"

static uv_sem_t bare_test__exited;

static uv_sem_t bare_test__destroyed;

static int bare_test__step = 0;

static int bare_test__trigger;

static void
bare_test__on_exit(bare_worklet_t *worklet, void *data) {
  assert(data == &bare_test__trigger);
  assert(bare_test__step == 0);

  bare_test__step = 1;

  uv_sem_post(&bare_test__exited);
}

static void
bare_test__on_destroy(const char *key, void *value) {
  assert(value == &bare_test__trigger);
  assert(bare_test__step == 1);

  bare_test__step = 2;

  uv_sem_post(&bare_test__destroyed);
}

int
main(int argc, char *argv[]) {
  int e;

  e = uv_sem_init(&bare_test__exited, 0);
  assert(e == 0);

  e = uv_sem_init(&bare_test__destroyed, 0);
  assert(e == 0);

  char bundle[4096];
  snprintf(bundle, sizeof(bundle), "%s/exit.js", argv[1]);

  e = bare_worklet_init(bundle);
  assert(e == 0);

  bare_worklet_t *worklet;
  e = bare_worklet_start(&bare_test__trigger, bare_test__on_destroy, bare_test__on_exit, &bare_test__trigger, &worklet);
  assert(e == 0);

  uv_sem_wait(&bare_test__exited);

  uv_sleep(500);

  // The trigger outlives the exit for as long as the host holds the handle.
  assert(bare_test__step == 1);

  bare_worklet_destroy(worklet);

  uv_sem_wait(&bare_test__destroyed);

  assert(bare_test__step == 2);
}
