#import <assert.h>
#import <dlfcn.h>
#import <signal.h>
#import <stdlib.h>
#import <uv.h>

#import <Foundation/Foundation.h>

#import "worklet.h"

// The generic extension program. Its entry point is `NSExtensionMain`, as
// App Store Connect requires of every extension, so the setup runs from a
// constructor before it. The program knows no extension point: Apple selects
// the principal class by name, so the framework that holds it is loaded here.
// The principal class is the host and starts the worklet named by
// `BareWorkletName`, whose bundle lives in the containing app.

static NSString *
bare_extension__info(NSString *key) {
  NSString *value = [[NSBundle mainBundle] objectForInfoDictionaryKey:key];

  if (value == nil) {
    NSLog(@"bare-extension: %@ is missing from Info.plist", key);

    exit(1);
  }

  return value;
}

__attribute__((constructor)) static void
bare_extension__init(void) {
  int err;

  signal(SIGPIPE, SIG_IGN);

  @autoreleasepool {
    NSString *name = bare_extension__info(@"BareWorkletName");
    NSString *framework = bare_extension__info(@"BareExtensionFramework");

    NSURL *app = [[[[NSBundle mainBundle] bundleURL] URLByDeletingLastPathComponent] URLByDeletingLastPathComponent];

    NSURL *bundle = [app URLByAppendingPathComponent:[name stringByAppendingPathExtension:@"bundle"]];

    if (![bundle checkResourceIsReachableAndReturnError:NULL]) {
      NSLog(@"bare-extension: no worklet bundle at %@", bundle.path);

      exit(1);
    }

    // Resolved through the runpath, like any addon of the app.
    if (dlopen(framework.UTF8String, RTLD_NOW | RTLD_GLOBAL) == NULL) {
      NSLog(@"bare-extension: cannot load %@ (%s)", framework, dlerror());

      exit(1);
    }

    err = bare_worklet_optimize_for_memory(true);
    assert(err == 0);

    err = bare_worklet_init(bundle.fileSystemRepresentation);
    assert(err == 0);
  }
}
