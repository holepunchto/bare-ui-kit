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
    lib/worklet.m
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

# The app extension program. It knows no extension point: the principal class
# of a point ships with the feature that owns it and links into this program.
# It links the same engine and exports as the app runtime so the app's addons
# bind to it, and resolves their frameworks through the containing app's
# `Frameworks` directory instead of shipping copies of its own. The rpath
# assumes the executable sits at the root of the .appex.
add_executable_target(
  bare_extension
  SOURCES
    lib/extension.m
    lib/worklet.m
  LINK
    $<LINK_LIBRARY:WHOLE_ARCHIVE,bare::static>
    bare::exports
    rlimit::static
    "-framework Foundation"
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
