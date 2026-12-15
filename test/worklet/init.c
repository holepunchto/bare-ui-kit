#include <assert.h>

#include "../../lib/worklet.h"

static void
bare_test__on_exit(bare_worklet_t *worklet, void *data) {}

int
main(int argc, char *argv[]) {
  int e;

  bare_worklet_t *worklet;
  e = bare_worklet_start(NULL, NULL, bare_test__on_exit, NULL, &worklet);
  assert(e == -1);

  e = bare_worklet_init(argv[1]);
  assert(e == 0);

  e = bare_worklet_init(argv[1]);
  assert(e == -1);
}
