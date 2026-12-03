# Current verification

**Date:** 3 December 2026. **Candidate:** Afterword 1.0.9 (Android versionCode 11; iOS build 11). This is a local engineering pilot. It has not passed hosted CI, representative real-meeting accuracy review, physical-device validation, or institute approval.

## Source and automated checks

- `npm run typecheck` passed.
- `npm test` passed 4/4 project tests.
- `npx expo-doctor` passed 20/20 checks.
- `npm audit --omit=dev` reported 0 vulnerabilities.
- `git diff --check` passed.

## iOS

- Clean Expo native generation and CocoaPods install succeeded. Xcode Release Simulator build succeeded with code signing disabled.
- Version 1.0.9/build 11 installed and launched on iPhone 18 Pro Simulator (iOS 27.2). Bundled offline smoke passed: short English clip 0% WER, 1 speaker, 11 timed words; two-speaker English meeting 15% WER, 2 speakers, 128 timed words.
- The simulator's app `Documents` directory has the `com.apple.MobileBackup` resource attribute after launch. `UIFileSharingEnabled` and `LSSupportsOpeningDocumentsInPlace` are `false` in the built app.
- These checks confirm app configuration and simulator filesystem state only. They do not confirm physical iPhone backup/restore behavior; Apple describes the exclusion attribute as guidance, not a guarantee.

## Android

- Clean Expo native generation and Android Release build succeeded. VersionCode 11 APK installed over v1.0.8 on Android 16/API 36; device reports versionCode 11. APK signature verification matches the established pilot certificate SHA-256 `abd1d014fcaa16027475109368b15e4821deb93ad8b67eac9bea7be563e6d411`.
- Bundled offline smoke passed on API 36: short English clip 0% WER, 1 speaker, 11 timed words; two-speaker English meeting 24% WER, 2 speakers, 130 timed words. The generic launch script's `uiautomator` dumps conflicted with the emulator accessibility service and its own fatal-error filter caught the test tool crash; the app itself completed the speech run. Repeating clean launch and the same smoke without UI dumps passed with no application `FATAL EXCEPTION`. Evidence is in `outputs/v1.0.9/android-api36-runtime/` and `android-api36-smoke/`.

## Not verified / required before production use

- Physical Android and iPhone recording/playback, interruption and screen-lock behavior, backup/restore, recovery after process death, battery, heat, notifications, and accessibility services. Current iOS delivery is simulator-only.
- Representative, consented institute recordings in English, Hindi, and Hinglish against agreed transcription and speaker-attribution acceptance limits.
- Institute sign-off on participant notice and consent, data retention/deletion, backup, sharing, account/device access, and signing-key custody.
- Hosted CI/release. GitHub Actions runs for recent commits fail before runner startup; no workflow steps execute. The local candidate is not hosted-CI verified.
- Institute identity, shared workspace, cross-device sync, centralized deletion, and account recovery. App data remains local to the device; uninstall removes local data.

Treat v1.0.9 as a private engineering pilot for synthetic demos and controlled evaluation. Do not use it to record real institute meetings until the institute approves the process and the device and accuracy checks above pass.
