# Current verification

**Date:** 3 December 2026. **Source:** working tree based on pushed `main` commit `8111578`, pending the 1.0.3 commit. The update requires participants to confirm they were informed before each recording, and uses the native recorder duration limit to stop capture at 60 minutes. Earlier privacy work removed cross-meeting voice-profile enrollment and removes the legacy `voice_profiles` table on upgrade.

## Checks passed

- `npm run typecheck`, `npm test` (4/4 existing tests), `npx expo-doctor` (20/20 checks), and `npm audit --omit=dev` (0 vulnerabilities) passed with the consent UI and native duration option in source.
- Clean Android CNG and Release APK build succeeded. Package `com.afterword.meetings`, versionName 1.0.3/versionCode 5, min API 24, target API 36. APK v2 signature verification passed. Signing certificate SHA-256: `abd1d014fcaa16027475109368b15e4821deb93ad8b67eac9bea7be563e6d411`. It installed over the prior same-key build on an ARM64 Android 9/API 28 emulator. Both bundled synthetic offline speech cases passed: short clip 0% WER, 1 speaker, 11 timed words; two-speaker clip 24% WER, 2 speakers, 131 timed words. I also confirmed the consent prompt disables recording until acknowledged, then captured and saved a 54-second emulator recording. This did not use a real meeting.
- Clean iOS CNG, CocoaPods install, and Xcode Release Simulator build succeeded with code signing disabled. Version 1.0.3/build 5 installed and launched on the iPhone 18 Pro Simulator (iOS 27.2). Offline smoke passed: short English clip 0% WER, 1 speaker, 11 timed words; two-speaker English clip 15% WER, 2 speakers, 128 timed words.
- Local build artifacts and evidence are in the sibling workspace `outputs/`: `Afterword-Android-pilot-v1.0.3.apk` plus checksum, screenshots (including the consent gate and saved recording), logcat and smoke result; `Afterword-iOS-v1.0.3-Simulator.zip` plus checksum, screenshot and smoke result. These binaries are not committed or published.

## Accuracy and scope

Speech checks use bundled synthetic English clips. Errors are plainly present in the two-speaker transcript; results establish that local inference, diarization and word timing execute, not acceptable real-meeting accuracy. No consented natural English, Hindi or Hinglish meeting set was evaluated against an agreed accuracy threshold. Shared notes require human review.

Cross-meeting voice-profile enrollment was removed. A previous iOS Simulator migration test seeded one legacy profile row, launched Afterword, terminated it to flush SQLite WAL, and verified the table was absent; the Simulator database was restored after the test. Per-meeting diarization uses embeddings transiently to label turns. The Android signing key still needs institute-approved custody/escrow.

## Still required before an institute production release

- Run hosted CI from the new source. The latest attempt, [47062998954](https://github.com/dgexplores/afterword-meeting-recorder/actions/runs/47062998954), failed before any step ran. GitHub reported failed account payments or a spending limit that needs to be increased; no build, smoke, or release job executed.
- Validate physical Android recording, permissions, background/lock-screen behavior, notifications, pause/resume/stop, interruptions, save/recovery, playback, sharing, heat, battery, and Reduce Motion on representative phones.
- Validate physical iPhone recording and playback. The current iOS package is Simulator-only; no physical iPhone or Apple signing identity is available.
- Evaluate consented English, Hindi, and Hinglish meetings against an agreed transcript and speaker-attribution acceptance bar.
- Obtain institute approval for recording notice/consent, retention, deletion, backup, sharing, device access, and Android signing-key custody.
- Decide whether the device-only library is sufficient. There is no authenticated institute account, cross-device sync, shared access control, or recovery after uninstall.

## GitHub status

The 1.0.3 update is intended for the private `main` branch; no release tag or binary release was created. The current binaries are for local engineering evaluation and must not be represented as an institute-approved production release.
