#ifndef BARE_UI_KIT_EXTENSION_H
#define BARE_UI_KIT_EXTENSION_H

#ifdef __cplusplus
extern "C" {
#endif

#import "worklet.h"

/**
 * Start `worklet` as the worklet named by `BareWorkletName` in the containing
 * app. The principal class of an extension point builds the handle and calls
 * this; the program knows the extension point's class only as a name in
 * `Info.plist`, never as code of its own. Takes ownership of `worklet`:
 * returns 0 once its instance is running, which frees the handle at teardown,
 * or -1 when the name is missing, the bundle is absent, or no thread could
 * start - the host request is then answered and the handle is freed, so the
 * caller must not use it again. Any thread.
 */
int
bare_extension_start(bare_ios_worklet_t *worklet);

#ifdef __cplusplus
}
#endif

#endif // BARE_UI_KIT_EXTENSION_H
