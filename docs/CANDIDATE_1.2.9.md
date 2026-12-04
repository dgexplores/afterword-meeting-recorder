# Afterword 1.2.9 engineering candidate

Version 1.2.9 is a private synthetic-data evaluation candidate, not an institute-approved production release.

## Changes

- Corrected Speech & processing settings so Adaptive mode accurately describes language identification near the start of longer recordings and one recognizer processing the full meeting.
- Added an in-app Model sources & licences panel with upstream links and a clear notice that the Hinglish training-corpus licence review is still outstanding before public or commercial distribution.
- Added [model governance notes](MODEL_GOVERNANCE.md) and included the same attribution and corpus-review boundary in the generated offline model pack.
- Android versionCode and iOS build number are 22; app version is 1.2.9.

## Local verification

- Android 16/API 36 Release APK is signed with the established pilot key (certificate SHA-256 `abd1d014fcaa16027475109368b15e4821deb93ad8b67eac9bea7be563e6d411`). The clean emulator install/update smoke passed: Adaptive synthetic English identified as `en`, 24% WER, 2 speakers and 130 timed words; short English was 0% WER with 11 timed words. Encrypted audio integrity, interrupted encrypted-partial recovery, and meeting-deletion cache checks passed.
- iPhone 18 Pro Simulator / iOS 27.2 signed Release build 22 passed: Adaptive synthetic English identified as `en`, 15% WER, 2 speakers and 128 timed words; short English was 0% WER with 11 timed words. Encrypted audio integrity, interrupted encrypted-partial recovery, and meeting-deletion cache checks passed. This is a Simulator build, not an installable iPhone build.
- TypeScript typecheck, all 4 server tests, Expo Doctor (20/20), production dependency audit (0 vulnerabilities), clean Expo prebuild, Android Release build, iOS Simulator Release build and `git diff --check` passed locally.

## Still required before institute use

- Physical Android and iPhone recording/playback, interruptions, backgrounding, lock-screen, process-death, thermal/battery, backup/deletion and accessibility checks.
- Representative consented institute recordings in the expected languages, scored against agreed transcript and speaker-attribution thresholds.
- Institute approval for participant consent, retention/deletion, device management, device-only recovery, sharing and signing-key custody.
- Restore hosted GitHub Actions runner access and obtain physical iOS signing/distribution credentials.
- Complete review of the Hinglish model's third-party training-corpus licences before public, commercial or app-store distribution.

Do not use this candidate for real institute meetings until the institute approves the workflow and the device and accuracy gates pass.
