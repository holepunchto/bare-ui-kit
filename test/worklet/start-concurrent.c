#include <assert.h>
#include <stdio.h>
#include <uv.h>

#include "../../lib/worklet.h"

#define BARE_TEST_WORKLETS 8

static uv_sem_t bare_test__destroyed;

static int bare_test__triggers[BARE_TEST_WORKLETS];

static void
bare_test__on_exit(bare_worklet_t *worklet, void *data) {
  bare_worklet_destroy(worklet);
}

static void
bare_test__on_destroy(const char *key, void *value) {
  uv_sem_post(&bare_test__destroyed);
}

int
main(int argc, char *argv[]) {
  int e;

  e = uv_sem_init(&bare_test__destroyed, 0);
  assert(e == 0);

  char bundle[4096];
  snprintf(bundle, sizeof(bundle), "%s/exit.js", argv[1]);

  e = bare_worklet_init(bundle);
  assert(e == 0);

  // Started back to back, so the instances set up, load and tear down at the
  // same time.
  for (int i = 0; i < BARE_TEST_WORKLETS; i++) {
    bare_worklet_t *worklet;
    e = bare_worklet_start(&bare_test__triggers[i], bare_test__on_destroy, bare_test__on_exit, NULL, &worklet);
    assert(e == 0);
  }

  for (int i = 0; i < BARE_TEST_WORKLETS; i++) {
    uv_sem_wait(&bare_test__destroyed);
  }
}
