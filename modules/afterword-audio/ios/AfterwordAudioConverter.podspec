Pod::Spec.new do |s|
  s.name           = 'AfterwordAudioConverter'
  s.version        = '1.0.0'
  s.summary        = 'On-device audio conversion and offline transcription for Afterword.'
  s.description    = 'Converts recordings to mono PCM WAV and provides local Shruti speech transcription for the Afterword mobile app.'
  s.author         = 'Afterword'
  s.homepage       = 'https://github.com/dgexplores/afterword-meeting-recorder'
  s.license        = { :type => 'MIT', :file => '../LICENSE' }
  s.source         = { :path => '.' }
  s.platform       = :ios, '16.4'
  s.static_framework = true
  s.pod_target_xcconfig = { 'DEFINES_MODULE' => 'YES', 'CLANG_CXX_LANGUAGE_STANDARD' => 'c++17' }

  s.dependency 'ExpoModulesCore'
  s.source_files = "**/*.{h,m,mm,swift,hpp,cpp}"
  s.exclude_files = ['AfterwordCactusBridge.mm', 'common/CactusAudioCore.cpp', 'common/CactusAudioCore.hpp', 'AfterwordCactusBridge.h']
end
