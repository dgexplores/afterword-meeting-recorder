# Current verification

**Date:** 3 December 2026. **Source:** working tree based on `main` commit `5103fee`; this update raises both platforms to version 1.0.2/build 4 and automatically finishes recordings at the processor's 60-minute limit. The earlier privacy update removes cross-meeting voice-profile enrollment and drops the legacy `voice_profiles` table at app startup. Builds and speech checks use local emulators and Simulator.

## Checks passed

- `npm run typecheck` passed; `npm test`: 4/4 existing tests passed; `npx expo-doctor`: 20/20 checks passed; `npm audit --omit=dev`: 0 vulnerabilities. These checks ran before the 1.0.2 packaging-only duration and version updates; TypeScript and mobile builds were rerun for 1.0.2.
- Clean Android CNG and Release build succeeded. APK package `com.afterword.meetings`, versionName 1.0.2/versionCode 4, min API 24, target API 36. APK integrity and v2 signature verification passed. Pilot signing certificate SHA-256 is `abd1d014fcaa16027475109368b15e4821deb93ad8b67eac9bea7be563e6d411`. It installed as an in-place update over the prior pilot-key build and passed offline ASR, two-speaker diarization, and timed-word smoke checks on an ARM64 Android 9/API 28 emulator.
- Clean iOS CNG, CocoaPods install, and Xcode Release Simulator build succeeded with code signing disabled. App metadata is version 1.0.2/build 4. It installed and launched on iPhone 18 Pro Simulator (iOS 27.2). Bundled offline speech smoke passed: short English clip 0% WER, 1 speaker, 11 timed words; two-speaker English clip 15% WER, 2 speakers, 128 timed words.
- Artifacts are in the sibling workspace `outputs/`: Android `Afterword-Android-pilot-v1.0.2.apk` with checksum, screenshot, logcat and smoke record; iOS `Afterword-iOS-v1.0.2-Simulator.zip` with checksum, screenshot and smoke record. They are local files, not repository attachments.

## Accuracy and scope

Speech checks use bundled synthetic English clips. Errors are plainly present in the two-speaker transcript; results establish that local inference, diarization and word timing execute, not acceptable real-meeting accuracy. No consented natural English, Hindi or Hinglish meeting set was evaluated against an agreed accuracy threshold. Shared notes require human review.

Cross-meeting voice-profile enrollment was removed. Startup drops the legacy SQLite `voice_profiles` table so upgraded installations delete saved embeddings. I exercised the migration in iOS Simulator by seeding one legacy profile row, launching Afterword, terminating it to flush SQLite WAL, and verifying the table was absent. The Simulator database was restored from its pre-test copy afterward. Per-meeting diarization still uses embeddings transiently to label turns. The private Android signing key still needs institute-approved custody/escrow.

## Still required before an institute production release

- Get hosted CI running from the pushed source. The latest recorded Actions run, [47060968826](https://github.com/dgexplores/afterword-meeting-recorder/actions/runs/47060968826), failed before any steps ran because required jobs had no runner; downstream release jobs were skipped.
- Validate physical Android recording, permissions, background/lock-screen behavior, notifications, pause/resume/stop, interruptions, save/recovery, playback, sharing, heat, battery and Reduce Motion on representative phones.
- Validate physical iPhone recording and playback. No physical iPhone or Apple signing identity is available; the current iOS package is Simulator-only.
- Evaluate consented English, Hindi and Hinglish meetings on representative devices against an agreed transcription and speaker attribution acceptance bar.
- Obtain institute approval for recording notice/consent, retention, deletion, backup, sharing, device access and Android signing-key custody.
- Decide whether the local device-only library is sufficient. There is no authenticated institute account, cross-device sync, shared access control or recovery after uninstall.

## GitHub status

The 1.0.2 source update is not yet pushed. The last pushed source is commit `5103fee`. No new tag or release was created. Do not distribute the pilot artifacts as an institute-approved production release.
