# Current verification

**Date:** 3 December 2026. **Candidate:** Afterword 1.0.8, Android versionCode 10 and iOS build 10. This is a local engineering pilot. It has not passed hosted CI, representative real-meeting accuracy review, physical-device validation, or institute approval.

## Source and automated checks

- `npm run typecheck` passed.
- `npm test -- --runInBand` passed 4/4 project tests.
- `npx expo-doctor` passed 20/20 checks.
- `npm audit --omit=dev` reported 0 vulnerabilities.
- `git diff --check` passed.

## Android

- v1.0.8 Release APK built after clean Expo native generation, installed and launched on Android 16/API 36 emulator. Package `com.afterword.meetings`, versionCode 10, minimum API 24. APK v2 signature verifies with the established pilot certificate SHA-256 `abd1d014fcaa16027475109368b15e4821deb93ad8b67eac9bea7be563e6d411`.
- The bundled offline smoke passed on API 36: short English clip 0% WER, 1 speaker, 11 timed words; two-speaker English meeting 24% WER, 2 speakers, 130 timed words. These are synthetic fixtures, not an accuracy benchmark.
- The earlier v1.0.7 regression check exercised a backgrounded recording with biometric lock on Android 16/API 36. Current v1.0.8 build was not used for a new long physical capture test.
- The focused accessibility review checked Android TalkBack hierarchy and 200% system font scale. Primary controls expose readable labels and decorative icons are hidden; see [ACCESSIBILITY.md](ACCESSIBILITY.md). Spoken traversal was not fully evaluated.

## iOS

- Clean Expo native generation, CocoaPods install, and Xcode Release Simulator build succeeded with code signing disabled.
- Version 1.0.8/build 10 installed and launched on iPhone 18 Pro Simulator (iOS 27.2). Bundled offline smoke passed: short English clip 0% WER, 1 speaker, 11 timed words; two-speaker English meeting 15% WER, 2 speakers, 128 timed words.
- This is a Simulator archive only. It is not installable on a physical iPhone.

## Artifacts

- Android APK: `outputs/v1.0.8/Afterword-Android-v1.0.8.apk`, SHA-256 `bcec4432f89d120053bcbc21edaebf21b0acf1e29b580c4ca69e98fc5e4ea123`.
- iOS Simulator archive: `outputs/v1.0.8/Afterword-iOS-v1.0.8-Simulator.zip`, SHA-256 `d80a2a09361f556f4224f8ff605f0a3fea1440521b9475cf4aca2a3eefa3224a`.
- Android run evidence and screenshot: `outputs/v1.0.8/android-api36-smoke/`.
- Published assets must be checked against `outputs/v1.0.8/SHA256SUMS` after upload.

## Not verified / required before production use

- Physical Android and iPhone recording/playback, interruption and screen-lock behavior, recovery after process death, battery, heat, notifications, and accessibility services. Current iOS delivery is simulator-only.
- Representative, consented institute recordings in English, Hindi, and Hinglish against agreed transcription and speaker-attribution acceptance limits. Synthetic English accuracy must not be generalized to institute meetings.
- Institute sign-off on participant notice and consent, data retention/deletion, backup, sharing, account/device access, and signing-key custody.
- Hosted CI/release. GitHub Actions run [47085201723](https://github.com/dgexplores/afterword-meeting-recorder/actions/runs/47085201723) for the previous source commit failed before runner startup; no workflow steps ran. The local candidate is not hosted-CI verified.
- Institute identity, shared workspace, cross-device sync, centralized deletion, and account recovery. App data remains local to the device; uninstall removes local data.

Treat v1.0.8 as a private engineering pilot for synthetic demos and controlled evaluation. Do not use it to record real institute meetings until the institute approves the process and the device and accuracy checks above pass.
