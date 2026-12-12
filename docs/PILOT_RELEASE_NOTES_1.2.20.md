# Afterword 1.2.20 · engineering candidate

This update makes the recording storage timeline clearer before users start a meeting. The app explains that audio is temporarily a plaintext file in Afterword's private storage while recording and until saving completes; finalized audio is encrypted separately. Playback and offline processing temporarily decrypt audio into app cache.

The Android APK and signed iOS Simulator archive are engineering candidates for synthetic-data review. The iPhoneOS target compiles for arm64 but is unsigned. No emulator or Simulator was launched for this update, and neither platform has runtime verification for this build. Do not use it for real institute meetings until the institute approves the data lifecycle and device checks pass.

See [candidate verification](CANDIDATE_1.2.20.md), [privacy and security](PRIVACY_AND_SECURITY.md), [data lifecycle](DATA_LIFECYCLE.md), and [organization pilot readiness](ORG_PILOT_READINESS.md).
