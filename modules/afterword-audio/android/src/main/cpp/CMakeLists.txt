cmake_minimum_required(VERSION 3.22.1)
project(afterword_shruti LANGUAGES CXX)

if(CMAKE_ANDROID_ARCH_ABI STREQUAL "arm64-v8a")
  add_library(cactus STATIC IMPORTED GLOBAL)
  set_target_properties(cactus PROPERTIES
    IMPORTED_LOCATION "${CMAKE_CURRENT_LIST_DIR}/cactus/vendor/libcactus.a"
    INTERFACE_INCLUDE_DIRECTORIES "${CMAKE_CURRENT_LIST_DIR}/cactus/vendor"
  )
  add_library(afterword_shruti SHARED
    CactusNative.cpp
    "${CMAKE_CURRENT_LIST_DIR}/../../../../ios/common/CactusAudioCore.cpp"
  )
  target_include_directories(afterword_shruti PRIVATE "${CMAKE_CURRENT_LIST_DIR}/../../../../ios/common")
  find_library(android-log log)
  find_library(android-lib m)
  target_link_libraries(afterword_shruti PRIVATE cactus ${android-log} ${android-lib})
else()
  # Shruti's Apache-2.0 native engine is published for Android ARM64. Other
  # ABIs retain the Whisper multilingual fallback, so English-only emulators
  # and legacy devices still launch and remain useful.
  add_library(afterword_shruti SHARED CactusUnsupported.cpp)
endif()

target_compile_features(afterword_shruti PRIVATE cxx_std_17)
target_compile_options(afterword_shruti PRIVATE -Wall -Wextra -Werror)
