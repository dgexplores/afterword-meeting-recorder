import ExpoModulesCore
import AVFoundation

public class AfterwordAudioConverterModule: Module {
  public func definition() -> ModuleDefinition {
    Name("AfterwordAudioConverter")
    AsyncFunction("isOfflineSmokeRequested") { () -> Bool in
      ProcessInfo.processInfo.arguments.contains("--afterword-offline-smoke")
    }
    AsyncFunction("convertToMonoWav") { (inputPath: String, outputPath: String, sampleRate: Int) throws in
      let inputUrl = Self.fileUrl(inputPath)
      let outputUrl = Self.fileUrl(outputPath)
      let input = try AVAudioFile(forReading: inputUrl)
      guard let outputFormat = AVAudioFormat(commonFormat: .pcmFormatInt16, sampleRate: Double(sampleRate), channels: 1, interleaved: true) else {
        throw NSError(domain: "AfterwordAudioConverter", code: 1, userInfo: [NSLocalizedDescriptionKey: "Could not create mono PCM audio format."])
      }
      guard let converter = AVAudioConverter(from: input.processingFormat, to: outputFormat) else {
        throw NSError(domain: "AfterwordAudioConverter", code: 2, userInfo: [NSLocalizedDescriptionKey: "Could not convert this recording format."])
      }
      try? FileManager.default.removeItem(at: outputUrl)
      let output = try AVAudioFile(forWriting: outputUrl, settings: outputFormat.settings, commonFormat: .pcmFormatInt16, interleaved: true)
      let inputCapacity: AVAudioFrameCount = 16_384
      while input.framePosition < input.length {
        let remainingFrames = input.length - input.framePosition
        let frameCount = AVAudioFrameCount(min(Int64(inputCapacity), remainingFrames))
        if frameCount == 0 { break }
        guard let inputBuffer = AVAudioPCMBuffer(pcmFormat: input.processingFormat, frameCapacity: inputCapacity) else { break }
        // Do not ask AVAudioFile for more than the exact remaining frames.
        // On iOS that can throw an AVFAudio EOF error for AAC/M4A recordings
        // instead of returning a zero-length buffer.
        try input.read(into: inputBuffer, frameCount: frameCount)
        if inputBuffer.frameLength == 0 { break }
        let ratio = Double(sampleRate) / input.processingFormat.sampleRate
        let capacity = AVAudioFrameCount(ceil(Double(inputBuffer.frameLength) * ratio) + 2048)
        guard let outputBuffer = AVAudioPCMBuffer(pcmFormat: outputFormat, frameCapacity: capacity) else { throw NSError(domain: "AfterwordAudioConverter", code: 3) }
        var supplied = false
        var conversionError: NSError?
        let status = converter.convert(to: outputBuffer, error: &conversionError) { _, outStatus in
          if supplied { outStatus.pointee = .noDataNow; return nil }
          supplied = true
          outStatus.pointee = .haveData
          return inputBuffer
        }
        if let conversionError { throw conversionError }
        if status == .error { throw NSError(domain: "AfterwordAudioConverter", code: 4, userInfo: [NSLocalizedDescriptionKey: "Audio conversion failed."]) }
        if outputBuffer.frameLength > 0 { try output.write(from: outputBuffer) }
      }
    }
  }

  private static func fileUrl(_ value: String) -> URL {
    if let url = URL(string: value), url.isFileURL { return url }
    return URL(fileURLWithPath: value)
  }
}
