#ifndef BARE_UI_KIT_WORKLET_H
#define BARE_UI_KIT_WORKLET_H

#ifdef __cplusplus
extern "C" {
#endif

#include <bare.h>
#include <js.h>
#include <stdbool.h>

// A worklet is a Bare instance with a bundle of its own, no windows and no
// views. A host starts one, hands it a trigger and decides when it ends.
//
// Every start runs a fresh instance on a thread of its own, on the platform
// of the process, which the first start creates. Starts are serialized within
// the process.
typedef struct bare_worklet_s bare_worklet_t;

// Called once the instance has exited, on its own or after
// `bare_worklet_terminate()`, from the thread of the instance and before the
// trigger is destroyed.
typedef void (*bare_worklet_exit_cb)(bare_worklet_t *worklet, void *data);

// Trade speed for memory: V8 keeps less, and the libuv pool has one thread.
// Before the first start.
int
bare_worklet_optimize_for_memory(bool enabled);

// The memory limit of the JavaScript heap of each instance. By default it is
// inferred from the memory of the device. Before the first start.
int
bare_worklet_memory_limit(size_t limit);

// Name the bundle every worklet of the process runs. Once per process, before
// the first start.
int
bare_worklet_init(const char *bundle);

// Start a worklet. `trigger` is published to the instance as
// `bare.ios.worklet.v1` before its bundle loads, and `destroy` releases it
// when the instance is torn down. `exit` is called with `data`. The handle
// is the host's until `bare_worklet_destroy()`. Returns -1 when no thread
// could start, in which case `trigger` was not taken and there is no handle.
int
bare_worklet_start(void *trigger, bare_context_destroy_cb destroy, bare_worklet_exit_cb exit, void *data, bare_worklet_t **result);

// Ask the instance to exit. Any thread.
void
bare_worklet_terminate(bare_worklet_t *worklet);

// Give the handle back, once. Asks the instance to exit if it has not, and
// never blocks. The instance is torn down, and the trigger destroyed, only
// after both this and `exit` have run, in either order. Any thread, `exit`
// included.
void
bare_worklet_destroy(bare_worklet_t *worklet);

#ifdef __cplusplus
}
#endif

#endif // BARE_UI_KIT_WORKLET_H
