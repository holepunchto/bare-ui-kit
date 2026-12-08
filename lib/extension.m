#import <assert.h>
#import <bare.h>
#import <js.h>
#import <rlimit.h>
#import <signal.h>
#import <stdbool.h>
#import <stdlib.h>
#import <string.h>
#import <unistd.h>
#import <uv.h>

#import <Foundation/Foundation.h>

#import "extension.h"

// Foundation exports the extension entry point but declares it in no public
// header. The Info.plist selects the principal class before any JavaScript
// runs; that class ships with the feature that owns its extension point and
// links into this program. This file knows no extension point at all.
int NSExtensionMain(int argc, char *argv[]);

// The system starts an extension with little time and little memory, so every
// instance runs with a small heap and the platform trades speed for memory.
// The heap limit rides with each instance in the request thread; the
// threadpool size and the platform posture are process-wide and set in
// `main()`, before the first platform is created.
enum {
  bare_extension_memory_limit = 8 * 1024 * 1024
};

static js_platform_options_t bare_extension__platform_options = {
  .version = 1,
};

static uv_once_t bare_extension__platform_guard = UV_ONCE_INIT;
static uv_thread_t bare_extension__platform_thread;
static uv_async_t bare_extension__platform_shutdown;
static uv_barrier_t bare_extension__platform_ready;
static js_platform_t *bare_extension__platform;

// Requests are serialized: one worklet instance at a time per extension
// process, so successive triggers never run two heaps at once.
static uv_mutex_t bare_extension__lock;

typedef struct {
  bare_ios_worklet_t *worklet;
  char *name;
  char *entry;
} bare_extension_request_t;

static void
bare_extension__on_shutdown(uv_async_t *handle) {
  uv_close((uv_handle_t *) handle, NULL);
}

static void
bare_extension__on_platform_thread(void *data) {
  int err;

  uv_loop_t loop;
  err = uv_loop_init(&loop);
  assert(err == 0);

  err = uv_async_init(&loop, &bare_extension__platform_shutdown, bare_extension__on_shutdown);
  assert(err == 0);

  err = js_create_platform(&loop, &bare_extension__platform_options, &bare_extension__platform);
  assert(err == 0);

  uv_barrier_wait(&bare_extension__platform_ready);

  err = uv_run(&loop, UV_RUN_DEFAULT);
  assert(err == 0);

  err = js_destroy_platform(bare_extension__platform);
  assert(err == 0);

  err = uv_run(&loop, UV_RUN_DEFAULT);
  assert(err == 0);

  err = uv_loop_close(&loop);
  assert(err == 0);
}

static void
bare_extension__on_platform_init(void) {
  int err;

  err = uv_barrier_init(&bare_extension__platform_ready, 2);
  assert(err == 0);

  err = uv_thread_create(&bare_extension__platform_thread, bare_extension__on_platform_thread, NULL);
  assert(err == 0);

  uv_barrier_wait(&bare_extension__platform_ready);

  uv_barrier_destroy(&bare_extension__platform_ready);
}

// One request per call: a fresh `bare_t` on the shared platform, torn down
// alone whatever happened. The context destructor frees the worklet handle
// during teardown, so nothing touches it afterwards.
static void
bare_extension__on_request_thread(void *opaque) {
  int err;

  bare_extension_request_t *request = opaque;

  uv_once(&bare_extension__platform_guard, bare_extension__on_platform_init);

  uv_mutex_lock(&bare_extension__lock);

  @autoreleasepool {
    uv_loop_t loop;
    err = uv_loop_init(&loop);
    assert(err == 0);

    bare_t *bare;

    bare_options_t options = {
      .version = 0,
      .memory_limit = bare_extension_memory_limit,
    };

    err = bare_setup(&loop, bare_extension__platform, NULL, 0, NULL, &options, &bare);
    assert(err == 0);

    err = bare_ios_worklet_publish(request->worklet, bare);
    assert(err == 0);

    // A timeout may have answered the request before this instance got the
    // process; running the bundle then would answer nothing.
    if (!bare_ios_worklet_finished(request->worklet)) {
      err = bare_load(bare, request->entry, NULL, NULL);

      if (err != 0) {
        NSLog(@"bare-extension: cannot load '%s' (%d)", request->entry, err);
      } else {
        err = bare_run(bare, UV_RUN_DEFAULT);
        assert(err == 0);

        if (!bare_ios_worklet_finished(request->worklet)) NSLog(@"bare-extension: '%s' exited unfinished", request->name);
      }

      // A load failure and an unfinished exit both leave the host waiting.
      if (!bare_ios_worklet_finished(request->worklet)) bare_ios_worklet_complete(request->worklet);
    }

    int exit_code;
    err = bare_teardown(bare, UV_RUN_DEFAULT, &exit_code);
    assert(err == 0);

    if (exit_code != 0) NSLog(@"bare-extension: '%s' exited with status %d", request->name, exit_code);

    err = uv_loop_close(&loop);
    assert(err == 0);
  }

  uv_mutex_unlock(&bare_extension__lock);

  free(request->name);
  free(request->entry);
  free(request);
}

int
bare_extension_start(bare_ios_worklet_t *worklet) {
  int err;

  @autoreleasepool {
    NSString *name = [[NSBundle mainBundle] objectForInfoDictionaryKey:@"BareWorkletName"];

    // Worklet bundles live in the containing app, never in the .appex, and are
    // named `<name>.bundle` after the worklet they run.
    NSURL *app = [[[[NSBundle mainBundle] bundleURL] URLByDeletingLastPathComponent] URLByDeletingLastPathComponent];

    NSURL *entry = name == nil ? nil : [[NSBundle bundleWithURL:app] URLForResource:name withExtension:@"bundle"];

    if (entry == nil) {
      NSLog(@"bare-extension: no worklet bundle '%@' in %@", name, app);

      bare_ios_worklet_complete(worklet);
      bare_ios_worklet_destroy(worklet);

      return -1;
    }

    bare_extension_request_t *data = malloc(sizeof(bare_extension_request_t));

    data->worklet = worklet;
    data->name = strdup([name UTF8String]);
    data->entry = strdup([[entry path] UTF8String]);

    uv_thread_t thread;
    err = uv_thread_create(&thread, bare_extension__on_request_thread, data);

    if (err != 0) {
      NSLog(@"bare-extension: cannot start worklet '%@' (%d)", name, err);

      bare_ios_worklet_complete(worklet);
      bare_ios_worklet_destroy(worklet);

      free(data->name);
      free(data->entry);
      free(data);

      return -1;
    }

    err = uv_thread_detach(&thread);
    assert(err == 0);
  }

  return 0;
}

int
main(int argc, char *argv[]) {
  int err;

#ifdef SIGPIPE
  signal(SIGPIPE, SIG_IGN);
#endif

  err = rlimit_set(rlimit_open_files, rlimit_infer);
  assert(err == 0);

  uv_disable_stdio_inheritance();

  argv = uv_setup_args(argc, argv);

  err = uv_os_setenv("UV_THREADPOOL_SIZE", "1");
  assert(err == 0);

  bare_extension__platform_options.optimize_for_memory = true;

  err = uv_mutex_init(&bare_extension__lock);
  assert(err == 0);

  @autoreleasepool {
    return NSExtensionMain(argc, argv);
  }
}
