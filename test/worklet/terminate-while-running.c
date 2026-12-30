#include <assert.h>
#include <stdio.h>
#include <uv.h>

#include "../../lib/worklet.h"

static uv_sem_t bare_test__exited;

static void
bare_test__on_exit(bare_worklet_t *worklet, void *data) {
  uv_sem_post(&bare_test__exited);
}

int
main(int argc, char *argv[]) {
  int e;

  e = uv_sem_init(&bare_test__exited, 0);
  assert(e == 0);

  char bundle[4096];
  snprintf(bundle, sizeof(bundle), "%s/never-exits.js", argv[1]);

  e = bare_worklet_init(bundle);
  assert(e == 0);

  bare_worklet_t *worklet;
  e = bare_worklet_start(NULL, NULL, bare_test__on_exit, NULL, &worklet);
  assert(e == 0);

  uv_sleep(500);

  e = uv_sem_trywait(&bare_test__exited);
  assert(e == UV_EAGAIN);

  bare_worklet_terminate(worklet);

  uv_sem_wait(&bare_test__exited);
}
