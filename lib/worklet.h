#ifndef BARE_UI_KIT_WORKLET_H
#define BARE_UI_KIT_WORKLET_H

#ifdef __cplusplus
extern "C" {
#endif

#import <bare.h>
#import <js.h>
#import <stdbool.h>

/**
 * One extension request running as a worklet. Published as
 * `bare.ios.worklet.v1` by the extension program before the first
 * `bare_load()` of its instance.
 *
 * The handle owns the trigger snapshot, the completion callback with its
 * captured state, and the `bare_t *` of its instance. It is allocated when the
 * request arrives and freed by the context destructor of the instance, which
 * runs on the instance's thread after JavaScript teardown and releases the
 * trigger and the completion without ever calling into either JavaScript or
 * the completion. `bare_ios_worklet_destroy()` frees a handle that was never
 * published. Freeing one any other way, or twice, is fatal.
 *
 * `finish()` answers the host request and then ends the instance's `bare_t`
 * alone, never the shared platform and never the process. The host is
 * answered exactly once: `bare_ios_worklet_respond()`,
 * `bare_ios_worklet_complete()` and `bare_ios_worklet_expire()` race and the
 * first one wins, so the completion may run on whichever thread won. It runs
 * with the handle lock held and must not call back into the handle. A
 * host-side call must not race teardown of the instance, which the extension
 * keeps apart by only ever timing out a request that has yet to be answered.
 */
typedef struct bare_ios_worklet_s bare_ios_worklet_t;

/**
 * The completion answers the host request. `result` is the JSON text of the
 * `finish()` argument, or `NULL` for "best available". Returns 0 once the host
 * is answered, -1 when `result` cannot be applied - in which case the host is
 * NOT answered and the caller reports the failure to JavaScript.
 */
typedef int (^bare_ios_worklet_completion_t)(const char *result);

/**
 * Allocate a handle for one request. `trigger` is its snapshot as JSON text,
 * a plain, structured-cloneable object whose shape is the extension point's;
 * the completion captures whatever platform state answers the host. Returns
 * -1 if nothing could be allocated, in which case the caller must answer the
 * host request itself.
 */
int
bare_ios_worklet_create(const char *trigger, bare_ios_worklet_completion_t completion, bare_ios_worklet_t **result);

/**
 * Free `worklet` while it was never published. Fatal once published, as the
 * context destructor is what frees a published handle.
 */
void
bare_ios_worklet_destroy(bare_ios_worklet_t *worklet);

/**
 * Publish `worklet` as `bare.ios.worklet.v1` on `bare` and record `bare` as
 * its owning instance. Call on the instance's own thread, after
 * `bare_setup()` and before the first `bare_load()`. Returns -1 if the entry
 * could not be published.
 */
int
bare_ios_worklet_publish(bare_ios_worklet_t *worklet, bare_t *bare);

/**
 * Answer the host request with `result`, the JSON text of the `finish()`
 * argument, or `NULL` for the best available answer. Answers exactly once and
 * is idempotent: 0 means this call or an earlier one answered the host, -1
 * means the completion rejected `result` and the host is still waiting, so
 * `finish()` may be called again. Any thread.
 */
int
bare_ios_worklet_respond(bare_ios_worklet_t *worklet, const char *result);

/**
 * Answer the host request with the best available answer, which is what an
 * unfinished exit, a load failure and `bare_ios_worklet_expire()` leave. Any
 * thread.
 */
void
bare_ios_worklet_complete(bare_ios_worklet_t *worklet);

/**
 * Stop the owning instance and answer as `bare_ios_worklet_complete()`. The
 * deadline hook of whichever extension point owns the request calls this.
 * Any thread.
 */
void
bare_ios_worklet_expire(bare_ios_worklet_t *worklet);

/**
 * Whether the host request has been answered. Any thread.
 */
bool
bare_ios_worklet_finished(bare_ios_worklet_t *worklet);

/**
 * JavaScript binding, registered by `binding.m`. Each throws instead of
 * returning a missing value: `workletTrigger()` and `workletFinish()` throw
 * `ERR_WORKLET_UNAVAILABLE` when no worklet is published for the instance,
 * `workletFinish()` throws `ERR_WORKLET_RESULT` when the result is not a
 * string or null and when the completion rejects it, and
 * `workletStoragePath()` throws `ERR_WORKLET_STORAGE` when the app group of
 * `BareApplicationGroupIdentifier` is missing or unavailable.
 */
js_value_t *
bare_ui_kit_worklet_trigger(js_env_t *env, js_callback_info_t *info);

js_value_t *
bare_ui_kit_worklet_finish(js_env_t *env, js_callback_info_t *info);

js_value_t *
bare_ui_kit_worklet_storage_path(js_env_t *env, js_callback_info_t *info);

#ifdef __cplusplus
}
#endif

#endif // BARE_UI_KIT_WORKLET_H
