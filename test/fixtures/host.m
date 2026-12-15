#import <assert.h>
#import <stdlib.h>

#import <UIKit/UIKit.h>

#import "../../lib/worklet.h"

// The host of the end-to-end worklet test: a UIKit shell with no runtime of
// its own, which runs the test bundle as a worklet. The test asserts from
// inside the worklet, and the process ends with it.

static void
bare_test__on_exit(bare_worklet_t *worklet, void *data) {
  exit(0);
}

@interface BareTestSceneDelegate : NSObject <UIWindowSceneDelegate>

@end

@implementation BareTestSceneDelegate

- (void)scene:(UIScene *)scene willConnectToSession:(UISceneSession *)session options:(UISceneConnectionOptions *)options {
  int err;

  NSURL *bundle = [[NSBundle mainBundle] URLForResource:@"app" withExtension:@"bundle"];
  assert(bundle != nil);

  err = bare_worklet_init(bundle.fileSystemRepresentation);
  assert(err == 0);

  bare_worklet_t *worklet;
  err = bare_worklet_start(NULL, NULL, bare_test__on_exit, NULL, &worklet);
  assert(err == 0);
}

@end

@interface BareTestApp : UIApplication <UIApplicationDelegate>

@end

@implementation BareTestApp

- (UISceneConfiguration *)application:(UIApplication *)application configurationForConnectingSceneSession:(UISceneSession *)session options:(UISceneConnectionOptions *)options {
  UISceneConfiguration *configuration = [UISceneConfiguration
    configurationWithName:@"Default"
             sessionRole:session.role];

  configuration.delegateClass = BareTestSceneDelegate.class;

  return configuration;
}

@end

int
main(int argc, char *argv[]) {
  @autoreleasepool {
    return UIApplicationMain(argc, argv, @"BareTestApp", @"BareTestApp");
  }
}
