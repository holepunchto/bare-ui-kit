cmake_minimum_required(VERSION 4.0)

find_package(cmake-bare REQUIRED PATHS node_modules/cmake-bare)
find_package(cmake-bare-bundle REQUIRED PATHS node_modules/cmake-bare-bundle)
find_package(cmake-fetch REQUIRED PATHS node_modules/cmake-fetch)
find_package(cmake-prelude REQUIRED PATHS node_modules/cmake-prelude)

project(bare_ui_kit C OBJC)

fetch_package("github:holepunchto/bare@1.40.0")
fetch_package("github:holepunchto/libpath#a68d099")

add_bare_module(
  bare_ui_kit
  SOURCES
    binding.m
  LINK
    "-framework UIKit"
)

target_include_directories(
  ${bare_ui_kit}
  PRIVATE
    node_modules/bare-foundation-registry/lib
)

bare_target(target)

# The runtime a worklet runs its bundle through, embedded in every program
# that starts worklets.
add_bare_bundle(
  bare_worklet_bundle
  ENTRY lib/worklet.js
  OUT lib/worklet.bundle.h
  BUILTINS lib/builtins.json
)

add_executable_target(
  bare_runtime
  SOURCES
    lib/platform.c
    lib/runtime.m
  LINK
    $<LINK_LIBRARY:WHOLE_ARCHIVE,bare::static>
    bare::exports
    rlimit::static
    path::static
    "-framework UIKit"
  RPATH
    Frameworks
  DESTINATION ${target}
  OUTPUT_DIRECTORY bin
  EXPORT OFF
)

set_target_properties(
  bare_runtime_executable
  PROPERTIES
  OUTPUT_NAME bare
)

add_executable_target(
  bare_extension
  SOURCES
    lib/extension.m
    lib/platform.c
    lib/worklet.bundle.h
    lib/worklet.c
  LINK
    $<LINK_LIBRARY:WHOLE_ARCHIVE,bare::static>
    bare::exports
    rlimit::static
    "-framework Foundation"
    "-Wl,-e,_NSExtensionMain"
  EXPORTS
    bare_worklet_start
    bare_worklet_terminate
  RPATH
    ../../Frameworks
  DESTINATION ${target}
  OUTPUT_DIRECTORY bin
  EXPORT OFF
)

set_target_properties(
  bare_extension_executable
  PROPERTIES
  OUTPUT_NAME bare-extension
)

# The end-to-end worklet test: the app runtime with a host in
# `test/fixtures/host.m`, and the bundle it runs.
add_executable_target(
  bare_test
  SOURCES
    lib/platform.c
    lib/runtime.m
    lib/worklet.bundle.h
    lib/worklet.c
    test/fixtures/host.m
  LINK
    $<LINK_LIBRARY:WHOLE_ARCHIVE,bare::static>
    bare::exports
    rlimit::static
    path::static
    "-framework UIKit"
  RPATH
    Frameworks
  DESTINATION ../test/fixtures/prebuilds/${target}
  OUTPUT_DIRECTORY bin
  EXPORT OFF
)

set_target_properties(
  bare_test_executable
  PROPERTIES
  OUTPUT_NAME bare-test
)

add_custom_command(
  OUTPUT ${CMAKE_CURRENT_SOURCE_DIR}/test/fixtures/worklet.bundle
  COMMAND npx bare-pack --linked --host ios-arm64 --host ios-arm64-simulator --host ios-x64-simulator --out test/fixtures/worklet.bundle test/fixtures/worklet.js
  DEPENDS test/fixtures/worklet.js
  WORKING_DIRECTORY ${CMAKE_CURRENT_SOURCE_DIR}
)

add_custom_target(
  bare_test_worklet ALL
  DEPENDS ${CMAKE_CURRENT_SOURCE_DIR}/test/fixtures/worklet.bundle
)
