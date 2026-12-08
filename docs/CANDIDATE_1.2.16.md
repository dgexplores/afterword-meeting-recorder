# Afterword 1.2.16 engineering candidate

Version 1.2.16 / Android versionCode 29 / iOS build 29 adds cooperative cancellation to on-device transcription. Cancellation is checked between native processing stages, temporary decrypted and converted files continue to be cleaned in `finally`, and the review screen explains that an active native step may take time to finish. The original encrypted recording remains saved.

This is an engineering candidate. TypeScript checking and Android and iOS Release builds pass. Android APK: `Afterword-Android-1.2.16.apk`. iOS Simulator app: `Afterword-iOS-Simulator-1.2.16.zip`; unsigned iPhoneOS arm64 app: `Afterword-iOS-Device-Unsigned-1.2.16.zip`. Checksums are in `SHA256SUMS.txt`. Android package metadata, pilot signing certificate, alignment, and Release permissions were verified. Six unit tests pass, including normal and aborted cancellation checkpoint behavior. The home header was adjusted for large Dynamic Type and verified in the iOS Simulator at accessibility-extra-extra-large; further assistive-technology verification remains open. The Simulator app passed iPhone 18 Pro Simulator/iOS 27.2 offline smoke: adaptive language ID en; English meeting 15% WER/two speakers/128 timed words; short English 9% WER/11 timed words; Hindi read-speech 23% WER/one timing window; encrypted audio, partial recovery, and deletion/cache checks passed. The iPhoneOS binary targets iOS 16.4 but is not signed for installation. Do not use this build for real institute meetings until the device and institute approval gates below pass.

## Current verification limits

- Android API 36 emulator smoke passed (adaptive English en; two-speaker English 24% WER/130 timed words; short English 9% WER/11 words; pinned Hindi Cactus read-speech 30% WER/32 words; encrypted audio, partial recovery, and deletion/cache checks passed). The emulator is shut down. No physical Android or iPhone was connected; latest USB ADB query showed no attached device.
- The institute has not configured its HTTPS processing endpoint; this candidate processes locally. The app has no required remote-processing path.
- Hosted GitHub Actions remain unavailable due the repository account's payment or spending restriction.
- Institute privacy, consent, retention, model rights, and deployment approval are outstanding.
- No physical iPhone was available, so recording, playback, data persistence, performance, and cancellation remain unverified on iOS hardware. The cancellation-specific path has not been directly exercised on either platform. iPhone distribution still requires Apple signing and an approved install route.

See [verification](VERIFICATION.md), [Android distribution](ANDROID_DISTRIBUTION.md), and [release procedure](RELEASING.md) for current status and required gates.
