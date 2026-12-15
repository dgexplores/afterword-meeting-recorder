package expo.modules.afterwordaudio

import android.media.MediaCodec
import android.media.MediaExtractor
import android.media.MediaFormat
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import com.k2fsa.sherpa.onnx.OfflineStream
import com.k2fsa.sherpa.onnx.SpokenLanguageIdentification
import com.k2fsa.sherpa.onnx.SpokenLanguageIdentificationConfig
import com.k2fsa.sherpa.onnx.SpokenLanguageIdentificationWhisperConfig
import java.io.File
import java.io.RandomAccessFile
import java.nio.ByteBuffer
import java.nio.ByteOrder
import kotlin.math.roundToInt

class AfterwordAudioConverterModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("AfterwordAudioConverter")
    AsyncFunction("isOfflineSmokeRequested") {
      appContext.currentActivity?.intent?.getBooleanExtra("afterword.offlineSmoke", false) == true
    }
    AsyncFunction("convertToMonoWav") { inputPath: String, outputPath: String, sampleRate: Int, maxDurationSeconds: Double? ->
      require(sampleRate in 8000..48000) { "Unsupported output sample rate." }
      require(maxDurationSeconds == null || maxDurationSeconds > 0) { "Duration limit must be positive." }
      convert(inputPath, outputPath, sampleRate, maxDurationSeconds)
    }
    AsyncFunction("isShrutiSupported") { ShrutiNative.isSupported() }
    AsyncFunction("transcribeShruti") { modelPath: String, wavPath: String, language: String ->
      ShrutiNative.transcribe(modelPath, wavPath, language)
    }
    AsyncFunction("identifyLanguageFromMonoWav") { wavPath: String, encoderPath: String, decoderPath: String ->
      identifyLanguage(wavPath, encoderPath, decoderPath)
    }
  }

  private fun identifyLanguage(wavPath: String, encoderPath: String, decoderPath: String): String {
    val file = File(wavPath.removePrefix("file://"))
    require(file.isFile && file.length() >= 44) { "Language sample WAV is missing or incomplete." }
    val samples: FloatArray
    RandomAccessFile(file, "r").use { input ->
      val header = ByteArray(44)
      input.readFully(header)
      val view = ByteBuffer.wrap(header).order(ByteOrder.LITTLE_ENDIAN)
      require(String(header, 0, 4, Charsets.US_ASCII) == "RIFF" && String(header, 8, 4, Charsets.US_ASCII) == "WAVE") { "Language sample is not a WAV file." }
      require(view.getShort(22).toInt() == 1 && view.getInt(24) == 16000 && view.getShort(34).toInt() == 16) { "Language sample must be 16 kHz mono PCM." }
      val dataBytes = view.getInt(40).toLong() and 0xffffffffL
      val sampleCount = minOf(dataBytes / 2, (input.length() - 44) / 2, 20L * 16000).toInt()
      require(sampleCount > 0) { "Language sample contains no audio." }
      val pcm = ByteArray(sampleCount * 2)
      input.seek(44)
      input.readFully(pcm)
      val pcmView = ByteBuffer.wrap(pcm).order(ByteOrder.LITTLE_ENDIAN).asShortBuffer()
      val floats = FloatArray(sampleCount)
      for (index in floats.indices) floats[index] = pcmView.get(index) / 32768.0f
      samples = floats
    }
    val recognizer = SpokenLanguageIdentification(config = SpokenLanguageIdentificationConfig(
      whisper = SpokenLanguageIdentificationWhisperConfig(encoder = encoderPath, decoder = decoderPath),
      numThreads = 2, provider = "cpu",
    ))
    var stream: OfflineStream? = null
    try {
      stream = recognizer.createStream()
      stream.acceptWaveform(samples, 16000)
      return recognizer.compute(stream).trim()
    } finally {
      stream?.release()
      recognizer.release()
    }
  }

  private fun convert(input: String, output: String, targetRate: Int, maxDurationSeconds: Double?) {
    val inputFile = File(input.removePrefix("file://"))
    val outputFile = File(output.removePrefix("file://"))
    require(inputFile.isFile && inputFile.length() > 0) { "Recording file is missing or empty." }
    outputFile.parentFile?.mkdirs()
    val extractor = MediaExtractor()
    var decoder: MediaCodec? = null
    var outputStream: RandomAccessFile? = null
    try {
      extractor.setDataSource(inputFile.absolutePath)
      var track = -1
      var format: MediaFormat? = null
      for (index in 0 until extractor.trackCount) {
        val candidate = extractor.getTrackFormat(index)
        if (candidate.getString(MediaFormat.KEY_MIME)?.startsWith("audio/") == true) { track = index; format = candidate; break }
      }
      require(track >= 0 && format != null) { "No decodable audio track was found." }
      extractor.selectTrack(track)
      val sourceRate = format.getInteger(MediaFormat.KEY_SAMPLE_RATE)
      val channels = format.getInteger(MediaFormat.KEY_CHANNEL_COUNT)
      val mime = format.getString(MediaFormat.KEY_MIME)!!
      decoder = MediaCodec.createDecoderByType(mime)
      decoder.configure(format, null, null, 0)
      decoder.start()
      outputStream = RandomAccessFile(outputFile, "rw")
      outputStream.setLength(0)
      outputStream.write(ByteArray(44))
      val info = MediaCodec.BufferInfo()
      val timeout = 10_000L
      var inputEnded = false
      var outputEnded = false
      var resamplePosition = 0.0
      var previous = 0
      var hasPrevious = false
      var dataBytes = 0L
      val maximumOutputSamples = maxDurationSeconds?.let { (it * targetRate).toLong() }
      val frame = ByteArray(2)
      while (!outputEnded) {
        if (!inputEnded) {
          val index = decoder.dequeueInputBuffer(timeout)
          if (index >= 0) {
            val buffer = decoder.getInputBuffer(index)!!
            val size = extractor.readSampleData(buffer, 0)
            if (size < 0) { decoder.queueInputBuffer(index, 0, 0, 0, MediaCodec.BUFFER_FLAG_END_OF_STREAM); inputEnded = true }
            else {
              decoder.queueInputBuffer(index, 0, size, extractor.sampleTime, 0)
              extractor.advance()
            }
          }
        }
        val outIndex = decoder.dequeueOutputBuffer(info, timeout)
        if (outIndex >= 0) {
          val buffer = decoder.getOutputBuffer(outIndex)!!
          if (info.size > 0) {
            buffer.position(info.offset); buffer.limit(info.offset + info.size)
            val pcm = buffer.slice().order(ByteOrder.LITTLE_ENDIAN).asShortBuffer()
            val samples = ShortArray(pcm.remaining()); pcm.get(samples)
            val sourceFrames = samples.size / channels
            val mono = ShortArray(sourceFrames)
            for (n in 0 until sourceFrames) {
              var total = 0
              for (channel in 0 until channels) total += samples[n * channels + channel].toInt()
              mono[n] = (total / channels).coerceIn(Short.MIN_VALUE.toInt(), Short.MAX_VALUE.toInt()).toShort()
            }
            for (n in mono.indices) {
              val current = mono[n].toInt()
              if (!hasPrevious) { previous = current; hasPrevious = true; resamplePosition = 0.0 }
              while (resamplePosition < 1.0) {
                if (maximumOutputSamples != null && dataBytes / 2 >= maximumOutputSamples) break
                val value = (previous + (current - previous) * resamplePosition).roundToInt().coerceIn(-32768, 32767)
                frame[0] = value.toByte(); frame[1] = (value shr 8).toByte()
                outputStream.write(frame); dataBytes += 2
                resamplePosition += sourceRate.toDouble() / targetRate
              }
              if (maximumOutputSamples != null && dataBytes / 2 >= maximumOutputSamples) break
              resamplePosition -= 1.0
              previous = current
            }
          }
          outputEnded = (maximumOutputSamples != null && dataBytes / 2 >= maximumOutputSamples) ||
            info.flags and MediaCodec.BUFFER_FLAG_END_OF_STREAM != 0
          decoder.releaseOutputBuffer(outIndex, false)
        }
      }
      require(dataBytes > 0 && dataBytes <= 0xffffffffL - 36) { "Converted recording is empty or too large for WAV." }
      outputStream.seek(0)
      val header = ByteBuffer.allocate(44).order(ByteOrder.LITTLE_ENDIAN)
      header.put("RIFF".toByteArray(Charsets.US_ASCII)); header.putInt((36 + dataBytes).toInt()); header.put("WAVEfmt ".toByteArray(Charsets.US_ASCII))
      header.putInt(16); header.putShort(1); header.putShort(1); header.putInt(targetRate); header.putInt(targetRate * 2); header.putShort(2); header.putShort(16); header.put("data".toByteArray(Charsets.US_ASCII)); header.putInt(dataBytes.toInt())
      outputStream.write(header.array())
    } catch (error: Throwable) {
      outputFile.delete()
      throw error
    } finally {
      try { decoder?.stop() } catch (_: Throwable) {}
      decoder?.release(); extractor.release(); outputStream?.close()
    }
  }
}
