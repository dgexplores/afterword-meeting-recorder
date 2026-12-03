# Current verification

**Date:** 3 December 2026. **Source:** privacy update in the working tree on `main` commit `71a6f26`; Android versionCode 3 and iOS build number 3 are set in `app.json`. The change removes cross-meeting voice-profile enrollment and drops the legacy `voice_profiles` table at app startup. Build and smoke evidence below is local, using emulators and Simulator.

## Checks passed

- `npm run typecheck` passed.
- `npm test`: 4/4 existing tests passed.
- `npx expo-doctor`: 20/20 checks passed.
- `npm audit --omit=dev`: 0 vulnerabilities.
- Clean Android CNG and Release build succeeded. The updated APK is about 382 MB, package `com.afterword.meetings`, versionName 1.0.1/versionCode 3, min API 24, target API 36. APK integrity and v2 signature verification passed. Its pilot signing certificate SHA-256 is `abd1d014fcaa16027475109368b15e4821deb93ad8b67eac9bea7be563e6d411`. It installed as an in-place update over the prior pilot-key build.
- Updated Android APK installed and launched on an ARM64 Android 9/API 28 emulator. Bundled synthetic offline speech smoke passed: short English 0% WER, 1 speaker, 11 timed words; two-speaker English 24% WER, 2 speakers, 131 timed words.
- Clean iOS CNG, CocoaPods install, and Xcode Release Simulator build succeeded with code signing disabled. App metadata is version 1.0.1/build 3. The updated app installed and launched on an iPhone 18 Pro Simulator (iOS 27.2). Bundled synthetic offline speech smoke passed: short English 0% WER, 1 speaker, 11 timed words; two-speaker English 15% WER, 2 speakers, 128 timed words.
- Updated local artifacts and evidence are in the sibling workspace `outputs/`: `Afterword-Android-pilot-v1.0.1-privacy-update.apk` with checksum, screenshot, logcat and smoke record; `Afterword-iOS-v1.0.1-privacy-update-Simulator.zip` with checksum, screenshot and smoke record.

## Accuracy and scope

The speech checks use bundled synthetic English clips. Errors are plainly present in the two-speaker transcript; these results show that local inference, diarization and word timing execute, not acceptable real-meeting accuracy. No consented natural English, Hindi or Hinglish meeting set was evaluated against an agreed accuracy threshold. All shared notes require human review.

Cross-meeting voice-profile enrollment was removed. Startup drops the legacy SQLite `voice_profiles` table so upgraded installations delete saved embeddings. I exercised the migration in the iOS Simulator by seeding one legacy profile row, launching Afterword, terminating it to flush SQLite WAL, and verifying the table was absent. The Simulator database was restored from its pre-test copy afterward. Per-meeting diarization still uses embeddings transiently to label turns. The private Android signing key still needs institute-approved custody/escrow.

## Still required for an institute-ready release

- Get hosted CI running from the current pushed source. Workflow [47060573692](https://github.com/dgexplores/afterword-meeting-recorder/actions/runs/47060573692) failed before any steps ran: required jobs have no runner and zero steps; downstream build/smoke/release jobs were skipped.
- Validate physical Android recording, permissions, background/lock-screen behavior, notifications, pause/resume/stop, interruptions, save/recovery, playback, sharing, heat, battery and Reduce Motion on representative phones.
- Validate physical iPhone recording and playback. This environment has no Apple signing identity or connected iPhone; the current artifact is Simulator-only.
- Evaluate consented English, Hindi and Hinglish meetings on representative devices against an agreed transcription and speaker attribution acceptance bar.
- Obtain institute approval for recording notice/consent, retention, deletion, backup, sharing, device access and Android signing-key custody.

- Decide whether the local device-only library is sufficient. There is no authenticated institute account, cross-device sync, shared access control or recovery after uninstall.

## GitHub status

The current source through `9c950e8` is pushed to `origin/main`. GitHub Actions run [47060573692](https://github.com/dgexplores/afterword-meeting-recorder/actions/runs/47060573692) failed before executing any steps: both required jobs have no runner/steps, and all downstream build/smoke/release jobs were skipped. The private pilot prerelease predates the current source. No new tag or release was created.
