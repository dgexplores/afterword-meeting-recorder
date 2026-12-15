#pragma once

#include <string>

namespace afterword {
std::string transcribeShrutiWav(const std::string& modelPath, const std::string& wavPath, const std::string& language);
}
