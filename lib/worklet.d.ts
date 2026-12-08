/** The worklet object for worklet code. Requiring this module outside a worklet instance throws `ERR_WORKLET_UNAVAILABLE`. */

/**
 * Why this instance started: a plain, JSON-compatible snapshot of the extension request. The extension point that created the instance defines its shape.
 */
export const trigger: Record<string, unknown>

/**
 * Answer the host request and end this instance, keeping its exit status zero. One-shot: a second call throws `ERR_WORKLET_FINISHED`.
 *
 * `result` is a JSON-compatible object that the extension point interprets; with none, the host gets its best available answer. Throws `ERR_WORKLET_RESULT` for a value that is not JSON-compatible or one the extension point rejects - the request then stays open and `finish()` may be called again.
 */
export function finish(result?: Record<string, unknown>): void

export const storage: {
  /** The app group container shared with the containing app. Throws `ERR_WORKLET_STORAGE` when the group is missing or unavailable. */
  readonly path: string
}

/**
 * Run `load`, the wrapped user entry of the bundle, as this worklet's user code. Uncaught errors and synchronous failures end the instance with a nonzero status; an exit without `finish()` is marked unfinished.
 */
export function _run(load: () => unknown): void
