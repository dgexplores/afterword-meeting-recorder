# Afterword 1.2.16 engineering candidate

Version 1.2.16 / Android versionCode 29 / iOS build 29 adds cooperative cancellation to on-device transcription. Cancellation is checked between native processing stages, temporary decrypted and converted files continue to be cleaned in `finally`, and the review screen explains that an active native step may take time to finish. The original encrypted recording remains saved.

This is an engineering candidate. TypeScript checking and Android and iOS Release builds pass. Android APK: `Afterword-Android-1.2.16.apk`. iOS Simulator app: `Afterword-iOS-Simulator-1.2.16.zip`; unsigned iPhoneOS arm64 app: `Afterword-iOS-Device-Unsigned-1.2.16.zip`. Checksums are in `SHA256SUMS.txt`. Android package metadata, pilot signing certificate, alignment, and Release permissions were verified. The Simulator app was installed and launched on iPhone 18 Pro Simulator/iOS 27.2; the empty meeting library displayed without startup errors. The iPhoneOS binary targets iOS 16.4 but is not signed for installation. Do not use this build for real institute meetings until the device and institute approval gates below pass.

## Current verification limits

- No physical Android or iPhone was connected during this build attempt. The latest USB ADB query showed no attached devices; the Android emulator is shut down.
- The institute has not configured its HTTPS processing endpoint; this candidate processes locally. The app has no required remote-processing path.
- Hosted GitHub Actions remain unavailable due the repository account's payment or spending restriction.
- Institute privacy, consent, retention, model rights, and deployment approval are outstanding.
- No physical iPhone was available, so recording, playback, data persistence, recovery, performance, and cancellation remain unverified on iOS hardware. iPhone distribution still requires Apple signing and an approved install route.

See [verification](VERIFICATION.md), [Android distribution](ANDROID_DISTRIBUTION.md), and [release procedure](RELEASING.md) for current status and required gates.
