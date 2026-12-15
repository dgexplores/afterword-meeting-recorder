#include <jni.h>

extern "C" JNIEXPORT jstring JNICALL
Java_expo_modules_afterwordaudio_ShrutiNative_transcribe(JNIEnv* env, jobject, jstring, jstring, jstring) {
  jclass exceptionClass = env->FindClass("java/lang/UnsupportedOperationException");
  if (exceptionClass) env->ThrowNew(exceptionClass, "On-device Hindi speech uses the multilingual fallback on this processor architecture.");
  return nullptr;
}

extern "C" JNIEXPORT jboolean JNICALL
Java_expo_modules_afterwordaudio_ShrutiNative_isSupported(JNIEnv*, jobject) {
  return JNI_FALSE;
}
