import ExpoModulesCore
import AVFoundation

public class AfterwordAudioConverterModule: Module {
  public func definition() -> ModuleDefinition {
    Name("AfterwordAudioConverter")
    AsyncFunction("isOfflineSmokeRequested") { () -> Bool in
      ProcessInfo.processInfo.arguments.contains("--afterword-offline-smoke")
    }
    AsyncFunction("convertToMonoWav") { (inputPath: String, outputPath: String, sampleRate: Int, maxDurationSeconds: Double?) throws in
      let requestedInputUrl = Self.fileUrl(inputPath)
      let inputUrl = Self.resolveInputUrl(requestedInputUrl)
      let requestedOutputUrl = Self.fileUrl(outputPath)
      let outputUrl = Self.resolveOutputUrl(requestedOutputUrl)
      let input: AVAudioFile
      do {
        input = try AVAudioFile(forReading: inputUrl)
      } catch {
        throw NSError(domain: "AfterwordAudioConverter", code: 10, userInfo: [NSLocalizedDescriptionKey: Self.audioFailure("open source", requested: requestedInputUrl, resolved: inputUrl, error: error)])
      }
      guard let outputFormat = AVAudioFormat(commonFormat: .pcmFormatInt16, sampleRate: Double(sampleRate), channels: 1, interleaved: true) else {
        throw NSError(domain: "AfterwordAudioConverter", code: 1, userInfo: [NSLocalizedDescriptionKey: "Could not create mono PCM audio format."])
      }
      guard let converter = AVAudioConverter(from: input.processingFormat, to: outputFormat) else {
        throw NSError(domain: "AfterwordAudioConverter", code: 2, userInfo: [NSLocalizedDescriptionKey: "Could not convert this recording format."])
      }
      try? FileManager.default.removeItem(at: outputUrl)
      let output: AVAudioFile
      do {
        output = try AVAudioFile(forWriting: outputUrl, settings: outputFormat.settings, commonFormat: .pcmFormatInt16, interleaved: true)
      } catch {
        throw NSError(domain: "AfterwordAudioConverter", code: 11, userInfo: [NSLocalizedDescriptionKey: "Could not create mono WAV output: \(error.localizedDescription)"])
      }
      let inputCapacity: AVAudioFrameCount = 16_384
      let durationFrames = maxDurationSeconds.map { Int64(Double($0) * input.processingFormat.sampleRate) } ?? input.length
      let frameLimit = min(input.length, max(0, durationFrames))
      while input.framePosition < frameLimit {
        let remainingFrames = frameLimit - input.framePosition
        let frameCount = AVAudioFrameCount(min(Int64(inputCapacity), remainingFrames))
        if frameCount == 0 { break }
        guard let inputBuffer = AVAudioPCMBuffer(pcmFormat: input.processingFormat, frameCapacity: inputCapacity) else { break }
        // Do not ask AVAudioFile for more than the exact remaining frames.
        // On iOS that can throw an AVFAudio EOF error for AAC/M4A recordings
        // instead of returning a zero-length buffer.
        do {
          try input.read(into: inputBuffer, frameCount: frameCount)
        } catch {
          throw NSError(domain: "AfterwordAudioConverter", code: 12, userInfo: [NSLocalizedDescriptionKey: "Could not decode audio at frame \(input.framePosition)/\(input.length): \(error.localizedDescription)"])
        }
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
        if outputBuffer.frameLength > 0 {
          do {
            try output.write(from: outputBuffer)
          } catch {
            throw NSError(domain: "AfterwordAudioConverter", code: 13, userInfo: [NSLocalizedDescriptionKey: "Could not write mono WAV: \(error.localizedDescription)"])
          }
        }
      }
    }
    AsyncFunction("isShrutiSupported") { () -> Bool in true }
    AsyncFunction("transcribeShruti") { (modelPath: String, wavPath: String, language: String) throws -> String in
      var bridgeError: NSError?
      guard let transcript = afterwordCactusTranscribe(modelPath, wavPath, language, error: &bridgeError) else {
        throw bridgeError ?? NSError(domain: "AfterwordShruti", code: 1, userInfo: [NSLocalizedDescriptionKey: "Offline Hindi transcription failed."])
      }
      return transcript
    }
  }

  private static func fileUrl(_ value: String) -> URL {
    if let url = URL(string: value), url.isFileURL { return url }
    return URL(fileURLWithPath: value)
  }

  private static func resolveInputUrl(_ requested: URL) -> URL {
    let fileManager = FileManager.default
    if fileManager.fileExists(atPath: requested.path) { return requested }
    guard let documents = fileManager.urls(for: .documentDirectory, in: .userDomainMask).first else { return requested }
    let documentCopy = documents.appendingPathComponent(requested.lastPathComponent)
    return fileManager.fileExists(atPath: documentCopy.path) ? documentCopy : requested
  }

  private static func resolveOutputUrl(_ requested: URL) -> URL {
    let fileManager = FileManager.default
    if fileManager.fileExists(atPath: requested.deletingLastPathComponent().path) { return requested }
    guard let caches = fileManager.urls(for: .cachesDirectory, in: .userDomainMask).first else { return requested }
    return caches.appendingPathComponent(requested.lastPathComponent)
  }

  private static func audioFailure(_ stage: String, requested: URL, resolved: URL, error: Error) -> String {
    guard ProcessInfo.processInfo.arguments.contains("--afterword-offline-smoke") else {
      return "The saved recording could not be read. It is still saved; try processing again."
    }
    let fileManager = FileManager.default
    let documents = fileManager.urls(for: .documentDirectory, in: .userDomainMask).first?.path ?? "unavailable"
    let documentCopy = URL(fileURLWithPath: documents).appendingPathComponent(requested.lastPathComponent)
    return "Audio diagnostic (\(stage)): requested=\(requested.path), resolved=\(resolved.path), exists=\(fileManager.fileExists(atPath: resolved.path)), documents=\(documents), matchingDocumentExists=\(fileManager.fileExists(atPath: documentCopy.path)); \(error.localizedDescription)"
  }
}
