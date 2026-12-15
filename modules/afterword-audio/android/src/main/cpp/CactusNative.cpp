#include <jni.h>
#include <string>
#include <stdexcept>
#include "CactusAudioCore.hpp"

namespace {
std::string jstringToUtf8(JNIEnv* env, jstring value) {
  if (!value) return {};
  const char* utf8 = env->GetStringUTFChars(value, nullptr);
  if (!utf8) throw std::runtime_error("Could not read a Shruti input path.");
  std::string result(utf8);
  env->ReleaseStringUTFChars(value, utf8);
  return result;
}

}

extern "C" JNIEXPORT jstring JNICALL
Java_expo_modules_afterwordaudio_ShrutiNative_transcribe(JNIEnv* env, jobject, jstring modelPath, jstring wavPath, jstring language) {
  try {
    return env->NewStringUTF(afterword::transcribeShrutiWav(jstringToUtf8(env, modelPath), jstringToUtf8(env, wavPath), jstringToUtf8(env, language)).c_str());
  } catch (const std::exception& issue) {
    jclass exceptionClass = env->FindClass("java/lang/RuntimeException");
    if (exceptionClass) env->ThrowNew(exceptionClass, issue.what());
    return nullptr;
  }
}

extern "C" JNIEXPORT jboolean JNICALL
Java_expo_modules_afterwordaudio_ShrutiNative_isSupported(JNIEnv*, jobject) {
  return JNI_TRUE;
}
