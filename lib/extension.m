#import <assert.h>
#import <dlfcn.h>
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
  assert(value != nil);

  return value;
}

__attribute__((constructor)) static void
bare_extension__init(void) {
  int err;

  uv_setup_args(0, NULL);

  @autoreleasepool {
    NSString *name = bare_extension__info(@"BareWorkletName");
    NSString *framework = bare_extension__info(@"BareExtensionFramework");

    NSURL *app = [[[[NSBundle mainBundle] bundleURL] URLByDeletingLastPathComponent] URLByDeletingLastPathComponent];

    NSURL *bundle = [app URLByAppendingPathComponent:[name stringByAppendingPathExtension:@"bundle"]];

    BOOL reachable = [bundle checkResourceIsReachableAndReturnError:NULL];
    assert(reachable);

    // Resolved through the runpath, like any addon of the app.
    void *handle = dlopen(framework.UTF8String, RTLD_NOW | RTLD_GLOBAL);
    assert(handle != NULL);

    err = bare_worklet_optimize_for_memory(true);
    assert(err == 0);

    err = bare_worklet_memory_limit(24 * 1024 * 1024);
    assert(err == 0);

    err = bare_worklet_init(bundle.fileSystemRepresentation);
    assert(err == 0);
  }
}
