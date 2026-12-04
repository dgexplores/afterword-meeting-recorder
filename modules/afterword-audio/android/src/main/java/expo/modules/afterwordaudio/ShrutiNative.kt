package expo.modules.afterwordaudio

internal object ShrutiNative {
  init {
    System.loadLibrary("afterword_shruti")
  }

  external fun transcribe(modelPath: String, wavPath: String, language: String): String
  external fun isSupported(): Boolean
}
