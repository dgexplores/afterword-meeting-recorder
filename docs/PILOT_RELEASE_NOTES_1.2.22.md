# Afterword 1.2.22 · engineering candidate

This candidate adds an iOS file-protection attribute to the active recording file before audio capture starts. It retains the app's device-only data model and existing finalized-audio encryption. If applying OS file protection fails, recording does not start.

The Android APK and iOS Simulator archive are statically verified; the iPhoneOS arm64 target compiles unsigned. No emulator or Simulator was launched, and no physical devices were available. Use synthetic data only. This is not an institute-approved release for real meetings.

See [candidate verification](CANDIDATE_1.2.22.md), [privacy and security](PRIVACY_AND_SECURITY.md), [data lifecycle](DATA_LIFECYCLE.md), and [organization pilot readiness](ORG_PILOT_READINESS.md).
