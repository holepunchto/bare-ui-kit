cmake_minimum_required(VERSION 4.0)

find_package(cmake-bare REQUIRED PATHS node_modules/cmake-bare)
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

add_executable_target(
  bare_runtime
  SOURCES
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
    lib/worklet.c
  LINK
    $<LINK_LIBRARY:WHOLE_ARCHIVE,bare::static>
    bare::exports
    rlimit::static
    "-framework Foundation"
    "-Wl,-e,_NSExtensionMain"
  EXPORTS
    bare_worklet_destroy
    bare_worklet_memory_limit
    bare_worklet_optimize_for_memory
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

enable_testing()

list(APPEND tests
  destroy-after-exit
  destroy-before-load
  destroy-while-running
  exit-before-destroy
  init
  start
  start-concurrent
  terminate-before-load
  terminate-from-exit
  terminate-while-running
)

foreach(test IN LISTS tests)
  add_executable(worklet_${test} test/worklet/${test}.c lib/worklet.c)

  target_link_libraries(
    worklet_${test}
    PRIVATE
      $<LINK_LIBRARY:WHOLE_ARCHIVE,bare::static>
      rlimit::static
      "-framework Foundation"
  )

  add_test(
    NAME ${test}
    COMMAND xcrun simctl spawn booted $<TARGET_FILE:worklet_${test}> ${CMAKE_CURRENT_SOURCE_DIR}/test/worklet/fixtures
  )

  set_tests_properties(
    ${test}
    PROPERTIES
    TIMEOUT 120
  )
endforeach()
