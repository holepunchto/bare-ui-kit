#ifndef BARE_UI_KIT_PLATFORM_H
#define BARE_UI_KIT_PLATFORM_H

#ifdef __cplusplus
extern "C" {
#endif

#include <js.h>

// The JavaScript platform of the process. V8 starts once per process, so every
// instance in it shares this platform, each driving a loop of its own. The
// platform drives its own loop on a thread of its own.

// Start the platform and wait until it is ready. Once per process.
int
bare_platform_start(const js_platform_options_t *options);

// The platform started by `bare_platform_start()`.
js_platform_t *
bare_platform_get(void);

// Stop the platform and wait until its thread has exited. Every instance must
// have been torn down.
void
bare_platform_stop(void);

#ifdef __cplusplus
}
#endif

#endif // BARE_UI_KIT_PLATFORM_H
