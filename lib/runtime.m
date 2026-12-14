#import <assert.h>
#import <bare.h>
#import <stdbool.h>
#import <js.h>
#import <path.h>
#import <rlimit.h>
#import <signal.h>
#import <unistd.h>
#import <uv.h>

#import <UIKit/UIKit.h>

#import "platform.h"

static uv_loop_t *bare__loop;
static uv_async_t bare__shutdown;
static bare_t *bare;

static dispatch_source_t bare__poll;
static dispatch_source_t bare__timer;

static bool bare__exited;
static bool bare__running;

static void
bare__on_shutdown(uv_async_t *handle) {
  uv_close((uv_handle_t *) handle, NULL);
}

static void
bare__run(void) {
  int err;

  if (bare__running) return;

  bare__running = true;

  err = bare_run(bare, UV_RUN_NOWAIT);
  assert(err >= 0);

  bare__running = false;

  if (bare__exited) return;

  int timeout = uv_backend_timeout(bare__loop);

  if (timeout == 0) {
    dispatch_async(dispatch_get_main_queue(), ^{
      bare__run();
    });
  } else if (timeout < 0) {
    dispatch_source_set_timer(
      bare__timer,
      DISPATCH_TIME_FOREVER,
      DISPATCH_TIME_FOREVER,
      0
    );
  } else {
    uint64_t nanoseconds = (uint64_t) timeout * NSEC_PER_MSEC;

    dispatch_source_set_timer(
      bare__timer,
      dispatch_time(DISPATCH_TIME_NOW, nanoseconds),
      DISPATCH_TIME_FOREVER,
      0
    );
  }
}

static void
bare__launch(void) {
  int err;

  size_t len;

  char bin[4096];
  len = sizeof(bin);

  err = uv_exepath(bin, &len);
  assert(err == 0);

  char entry[4096];
  len = 4096;

  err = path_join(
    (const char *[]) {bin, "..", "app.bundle", NULL},
    entry,
    &len,
    path_behavior_system
  );
  assert(err == 0);

  err = bare_load(bare, entry, NULL, NULL);
  (void) err;

  dispatch_queue_t queue = dispatch_get_main_queue();

  bare__poll = dispatch_source_create(DISPATCH_SOURCE_TYPE_READ, bare__loop->backend_fd, 0, queue);

  bare__timer = dispatch_source_create(DISPATCH_SOURCE_TYPE_TIMER, 0, 0, queue);

  dispatch_source_set_event_handler(bare__poll, ^{
    bare__run();
  });

  dispatch_source_set_event_handler(bare__timer, ^{
    bare__run();
  });

  dispatch_resume(bare__poll);
  dispatch_resume(bare__timer);

  bare__run();
}

static void
bare__terminate(void) {
  int err;

  dispatch_source_cancel(bare__poll);
  dispatch_source_cancel(bare__timer);

  err = uv_async_send(&bare__shutdown);
  assert(err == 0);

  if (!bare__exited) {
    err = bare_terminate(bare);
    assert(err == 0);

    err = bare_run(bare, UV_RUN_DEFAULT);
    assert(err == 0);
  }

  int exit_code;
  err = bare_teardown(bare, UV_RUN_DEFAULT, &exit_code);
  assert(err == 0);

  err = uv_loop_close(bare__loop);
  assert(err == 0);

  bare_platform_stop();

  if (exit_code != 0) _exit(exit_code);
}

static void
bare__on_exit(bare_t *bare, void *data) {
  bare__exited = true;

  dispatch_async(dispatch_get_main_queue(), ^{
    bare__terminate();

    exit(0);
  });
}

static void
bare__background(void) {
  int err;
  err = bare_suspend(bare, 0);
  assert(err == 0);
}

static void
bare__foreground(void) {
  int err;
  err = bare_resume(bare);
  assert(err == 0);
}

// From iOS 26 an app that does not adopt the scene lifecycle traps on launch,
// so the scene is the entry point. Its window only exists once it connects, so
// the bundle is loaded here.
@interface BareSceneDelegate : NSObject <UIWindowSceneDelegate>

@end

@implementation BareSceneDelegate

- (void)scene:(UIScene *)scene willConnectToSession:(UISceneSession *)session options:(UISceneConnectionOptions *)options {
  static bool launched = false;

  if (launched) return;

  launched = true;

  bare__launch();
}

- (void)sceneDidEnterBackground:(UIScene *)scene {
  bare__background();
}

- (void)sceneWillEnterForeground:(UIScene *)scene {
  bare__foreground();
}

@end

@interface BareApp : UIApplication <UIApplicationDelegate>

@end

@implementation BareApp

- (UISceneConfiguration *)application:(UIApplication *)application configurationForConnectingSceneSession:(UISceneSession *)session options:(UISceneConnectionOptions *)options {
  UISceneConfiguration *configuration = [UISceneConfiguration
    configurationWithName:@"Default"
             sessionRole:session.role];

  configuration.delegateClass = BareSceneDelegate.class;

  return configuration;
}

- (void)applicationWillTerminate:(UIApplication *)application {
  bare__terminate();
}

@end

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

  err = bare_platform_start(NULL);
  assert(err == 0);

  bare__loop = uv_default_loop();

  size_t len;

  char bin[4096];
  len = sizeof(bin);

  err = uv_exepath(bin, &len);
  assert(err == 0);

  char preflight[4096];
  len = 4096;

  err = path_join(
    (const char *[]) {bin, "..", "preflight.bundle", NULL},
    preflight,
    &len,
    path_behavior_system
  );
  assert(err == 0);

  uv_fs_t fs;
  err = uv_fs_access(bare__loop, &fs, preflight, R_OK, NULL);

  if (err == 0) {
    err = bare_setup(bare__loop, bare_platform_get(), NULL, argc, (const char **) argv, NULL, &bare);
    assert(err == 0);

    err = bare_load(bare, preflight, NULL, NULL);
    (void) err;

    err = bare_run(bare, UV_RUN_DEFAULT);
    assert(err == 0);

    int exit_code;
    err = bare_teardown(bare, UV_RUN_DEFAULT, &exit_code);
    assert(err == 0);

    if (exit_code != 0) _exit(exit_code);
  }

  err = uv_async_init(bare__loop, &bare__shutdown, bare__on_shutdown);
  assert(err == 0);

  err = bare_setup(bare__loop, bare_platform_get(), NULL, argc, (const char **) argv, NULL, &bare);
  assert(err == 0);

  err = bare_on_exit(bare, bare__on_exit, NULL);
  assert(err == 0);

  @autoreleasepool {
    return UIApplicationMain(argc, argv, @"BareApp", @"BareApp");
  }
}
