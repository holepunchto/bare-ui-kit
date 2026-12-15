#import <assert.h>
#import <uv.h>

#import <Foundation/Foundation.h>
#import <UIKit/UIKit.h>

#import "../../lib/worklet.h"

// The host of the end-to-end worklet test: the test app itself, which starts
// worklets from `worklet.bundle` once it has launched. The worklet and this
// host each leave a marker in the temporary directory, and `test/worklet.js`
// waits for them.

static NSString *
bare_test__marker(NSString *name) {
  return [NSTemporaryDirectory() stringByAppendingPathComponent:name];
}

static void
bare_test__mark(NSString *name) {
  BOOL ok = [[NSData data] writeToFile:bare_test__marker(name) atomically:YES];
  assert(ok);
}

static void
bare_test__on_terminated(bare_worklet_t *worklet, void *data) {
  bare_test__mark(@"worklet-terminated");
}

static void
bare_test__on_exit(bare_worklet_t *worklet, void *data) {
  int err;

  bare_test__mark(@"worklet-exited");

  // A second worklet, terminated as soon as it starts, to see `exit` fire
  // after `bare_worklet_terminate()`.
  bare_worklet_t *second;
  err = bare_worklet_start(NULL, NULL, bare_test__on_terminated, NULL, &second);
  assert(err == 0);

  bare_worklet_terminate(second);
}

static void
bare_test__on_launch(NSNotification *notification) {
  int err;

  // The container outlives the run, so markers of an earlier run go first.
  for (NSString *name in @[@"worklet-init-refused", @"worklet-ran", @"worklet-exited", @"worklet-terminated"]) {
    [NSFileManager.defaultManager removeItemAtPath:bare_test__marker(name) error:NULL];
  }

  NSURL *bundle = [[NSBundle mainBundle] URLForResource:@"worklet" withExtension:@"bundle" subdirectory:@"app/test/fixtures"];
  assert(bundle != nil);

  // The app runtime started the platform, so an option for it cannot apply.
  err = bare_worklet_optimize_for_memory(true);
  assert(err == 0);

  err = bare_worklet_init(bundle.fileSystemRepresentation);
  if (err == -1) bare_test__mark(@"worklet-init-refused");

  err = bare_worklet_optimize_for_memory(false);
  assert(err == 0);

  err = bare_worklet_init(bundle.fileSystemRepresentation);
  assert(err == 0);

  bare_worklet_t *worklet;
  err = bare_worklet_start(NULL, NULL, bare_test__on_exit, NULL, &worklet);
  assert(err == 0);
}

__attribute__((constructor)) static void
bare_test__install(void) {
  [NSNotificationCenter.defaultCenter addObserverForName:UIApplicationDidFinishLaunchingNotification
                                                  object:nil
                                                   queue:nil
                                              usingBlock:^(NSNotification *notification) {
                                                bare_test__on_launch(notification);
                                              }];
}
