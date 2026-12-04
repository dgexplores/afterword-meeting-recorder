Pod::Spec.new do |s|
  s.name           = 'AfterwordAudioConverter'
  s.version        = '1.0.0'
  s.summary        = 'A sample project summary'
  s.description    = 'A sample project description'
  s.author         = ''
  s.homepage       = 'https://docs.expo.dev/modules/'
  s.platforms      = {
    :ios => '16.4',
    :tvos => '16.4'
  }
  s.source         = { git: '' }
  s.static_framework = true
  s.vendored_frameworks = 'vendor/cactus/CactusRuntime.xcframework'
  s.pod_target_xcconfig = { 'DEFINES_MODULE' => 'YES', 'CLANG_CXX_LANGUAGE_STANDARD' => 'c++17' }

  s.dependency 'ExpoModulesCore'

  # Swift/Objective-C compatibility

  s.source_files = "**/*.{h,m,mm,swift,hpp,cpp}"
  s.public_header_files = 'AfterwordCactusBridge.h'
end
