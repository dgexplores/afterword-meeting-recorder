#include "CactusAudioCore.hpp"
#include "cactus.h"

#include <algorithm>
#include <cstdint>
#include <fstream>
#include <iterator>
#include <mutex>
#include <stdexcept>
#include <vector>

namespace afterword {
namespace {
std::mutex cactusMutex;

uint16_t read16(const unsigned char* value) {
  return static_cast<uint16_t>(value[0]) | static_cast<uint16_t>(value[1]) << 8;
}

uint32_t read32(const unsigned char* value) {
  return static_cast<uint32_t>(value[0]) |
    static_cast<uint32_t>(value[1]) << 8 |
    static_cast<uint32_t>(value[2]) << 16 |
    static_cast<uint32_t>(value[3]) << 24;
}

struct WavInfo {
  std::streamoff dataOffset;
  uint32_t dataSize;
  uint32_t sampleRate;
  uint16_t channels;
  uint16_t bitsPerSample;
  uint16_t format;
};

WavInfo readWavHeader(std::ifstream& wav) {
  unsigned char header[12];
  wav.read(reinterpret_cast<char*>(header), sizeof(header));
  if (!wav || std::string(reinterpret_cast<char*>(header), 4) != "RIFF" ||
      std::string(reinterpret_cast<char*>(header + 8), 4) != "WAVE") {
    throw std::runtime_error("Shruti input is not a WAV recording.");
  }

  WavInfo info{};
  bool hasFormat = false;
  bool hasData = false;
  while (wav && !(hasFormat && hasData)) {
    unsigned char chunk[8];
    wav.read(reinterpret_cast<char*>(chunk), sizeof(chunk));
    if (!wav) break;
    const uint32_t size = read32(chunk + 4);
    const std::streamoff chunkData = wav.tellg();
    const std::string id(reinterpret_cast<char*>(chunk), 4);
    if (id == "fmt " && size >= 16) {
      unsigned char format[16];
      wav.read(reinterpret_cast<char*>(format), sizeof(format));
      if (!wav) throw std::runtime_error("Shruti WAV format header is incomplete.");
      info.format = read16(format);
      info.channels = read16(format + 2);
      info.sampleRate = read32(format + 4);
      info.bitsPerSample = read16(format + 14);
      hasFormat = true;
    } else if (id == "data") {
      info.dataOffset = chunkData;
      info.dataSize = size;
      hasData = true;
    }
    wav.clear();
    wav.seekg(chunkData + size + (size & 1U), std::ios::beg);
  }

  if (!hasFormat || !hasData) throw std::runtime_error("Shruti WAV is missing audio data or format information.");
  if (info.format != 1 || info.channels != 1 || info.sampleRate != 16000 || info.bitsPerSample != 16 || info.dataSize < 2) {
    throw std::runtime_error("Shruti requires 16 kHz mono PCM audio.");
  }
  return info;
}
}

std::string transcribeShrutiWav(const std::string& modelPath, const std::string& wavPath, const std::string& language) {
  std::ifstream model(modelPath, std::ios::binary);
  if (!model) throw std::runtime_error("The bundled Shruti model could not be opened.");
  std::vector<unsigned char> weights((std::istreambuf_iterator<char>(model)), {});
  if (weights.empty()) throw std::runtime_error("The bundled Shruti model is empty.");

  std::ifstream wav(wavPath, std::ios::binary);
  if (!wav) throw std::runtime_error("The converted meeting audio could not be opened.");
  const WavInfo info = readWavHeader(wav);
  const uint64_t totalSamples = std::min<uint64_t>(info.dataSize / 2, (UINT64_C(1) << 32) - 1);
  constexpr uint64_t windowSamples = 30 * 16000;
  constexpr uint64_t overlapSamples = 2 * 16000;
  constexpr uint64_t strideSamples = windowSamples - overlapSamples;
  std::vector<unsigned char> pcmBytes(windowSamples * 2);
  std::vector<float> samples(windowSamples);
  std::vector<char> output(1024 * 1024);

  std::lock_guard<std::mutex> guard(cactusMutex);
  cactus_reset();
  if (cactus_load(weights.data(), weights.size()) != 0) {
    const char* reason = cactus_last_error();
    const std::string message = reason ? reason : "Shruti model initialization failed.";
    cactus_reset();
    throw std::runtime_error(message);
  }
  cactus_set_threads(2);

  std::string json = "[";
  bool first = true;
  try {
    for (uint64_t start = 0; start < totalSamples; start += strideSamples) {
      const uint64_t count = std::min(windowSamples, totalSamples - start);
      wav.clear();
      wav.seekg(info.dataOffset + static_cast<std::streamoff>(start * 2), std::ios::beg);
      wav.read(reinterpret_cast<char*>(pcmBytes.data()), static_cast<std::streamsize>(count * 2));
      if (wav.gcount() != static_cast<std::streamsize>(count * 2)) throw std::runtime_error("Shruti could not read all converted audio samples.");
      for (uint64_t i = 0; i < count; ++i) {
        const int16_t sample = static_cast<int16_t>(read16(pcmBytes.data() + i * 2));
        samples[i] = static_cast<float>(sample) / 32768.0f;
      }

      std::fill(output.begin(), output.end(), '\0');
      const char* languageTag = language.empty() ? nullptr : language.c_str();
      const int result = cactus_transcribe(samples.data(), static_cast<int>(count), languageTag, nullptr, 1, output.data(), static_cast<int>(output.size()));
      if (result <= 0 || output[0] != '{') {
        const char* reason = cactus_last_error();
        throw std::runtime_error(reason ? reason : "Shruti could not transcribe this audio window.");
      }
      if (!first) json += ',';
      first = false;
      json += "{\"start\":" + std::to_string(static_cast<double>(start) / 16000.0) + ",\"result\":" + output.data() + "}";
    }
    json += ']';
  } catch (...) {
    cactus_reset();
    throw;
  }
  cactus_reset();
  return json;
}
}
