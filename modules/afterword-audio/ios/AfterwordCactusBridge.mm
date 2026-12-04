#import "AfterwordCactusBridge.h"
#include "common/CactusAudioCore.hpp"

NSString * _Nullable AfterwordCactusTranscribe(
  NSString *modelPath,
  NSString *wavPath,
  NSString *language,
  NSError * _Nullable * _Nullable error
) {
  try {
    const char *modelFile = modelPath.fileSystemRepresentation;
    const char *wavFile = wavPath.fileSystemRepresentation;
    const char *languageTag = language.UTF8String;
    if (!modelFile || !wavFile) throw std::runtime_error("The saved speech model or audio path is invalid.");
    const std::string result = afterword::transcribeShrutiWav(modelFile, wavFile, languageTag ? languageTag : "");
    NSString *json = [NSString stringWithUTF8String:result.c_str()];
    if (!json) throw std::runtime_error("Shruti returned invalid transcript data.");
    return json;
  } catch (const std::exception& issue) {
    if (error) {
      NSString *message = [NSString stringWithUTF8String:issue.what()] ?: @"Offline Hindi transcription failed.";
      *error = [NSError errorWithDomain:@"AfterwordShruti" code:1 userInfo:@{ NSLocalizedDescriptionKey: message }];
    }
    return nil;
  }
}
