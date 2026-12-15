# Afterword 1.2.43 engineering candidate

Hindi processing now reports when the Android Hindi engine is unavailable and preserves the recording for a later attempt. It avoids silently selecting the poorly performing Whisper Hindi fallback. The transcript review behavior from v1.2.42 remains in place.

The demo builds passed static checks and the unsigned iPhoneOS target compiled. No app was launched. Physical-device testing, institute signing and approval remain open. See [build provenance](BUILD_PROVENANCE_1.2.43.md) and [verification](VERIFICATION.md).
