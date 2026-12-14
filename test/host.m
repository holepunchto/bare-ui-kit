#import <assert.h>
#import <uv.h>

#import <Foundation/Foundation.h>
#import <UIKit/UIKit.h>

#import "../lib/worklet.h"

// The host of the end-to-end worklet test: the test app itself, which starts
// worklets from `worklet.bundle` once it has launched. The worklet and this
// host each leave a marker in the temporary directory, and `test/worklet.js`
// waits for them.

static void
bare_test__mark(NSString *name) {
  NSString *path = [NSTemporaryDirectory() stringByAppendingPathComponent:name];

  BOOL ok = [[NSData data] writeToFile:path atomically:YES];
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

  NSURL *bundle = [[NSBundle mainBundle] URLForResource:@"worklet" withExtension:@"bundle" subdirectory:@"app/test"];
  assert(bundle != nil);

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
