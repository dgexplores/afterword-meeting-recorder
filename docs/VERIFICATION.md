# Current verification

**Date:** 3 December 2026. **Source:** local `main` commit `8ea644f` plus the uncommitted changes listed below. At this check, `main` is three commits ahead of `origin/main`; the dependency/version/documentation changes remain uncommitted. GitHub Actions was blocked before runner steps started. Evidence below is local, using emulators and Simulator.

## Checks passed

- Clean `npm ci`; 0 reported vulnerabilities.
- `npx expo-doctor`: 20/20.
- `npm run typecheck`: passed.
- `npm test`: 4/4 existing tests passed.
- `npm audit --omit=dev`: 0 vulnerabilities.
- Clean `npx expo prebuild --clean --platform android`; Android `assembleRelease` succeeded.
- Android APK archive integrity and APK v2 signature verification passed. The signed APK is ~382 MB, package `com.afterword.meetings`, versionName 1.0.1/versionCode 2, min API 24, target API 36. It is signed by the existing pilot upload key (certificate SHA-256 `abd1d014fcaa16027475109368b15e4821deb93ad8b67eac9bea7be563e6d411`). APK integrity and signature verification passed. It installed as an in-place update over version 1.0.0 signed by the same key. This validates package/key/version update compatibility, not institute key custody or device acceptance.
- The exact newly built Android APK installed and launched on an ARM64 Android 9/API 28 emulator. Bundled synthetic offline test: short English 0% WER, 1 speaker, 11 timed words; two-speaker English 24% WER, 2 speakers, 131 timed words.
- Clean iOS CNG, CocoaPods install, and Xcode Release Simulator build succeeded with code signing disabled. The current app metadata is version 1.0.1/build 2. The exact app installed and launched on an iPhone 18 Pro Simulator (iOS 27.2). Bundled synthetic offline test: short English 0% WER, 1 speaker, 11 timed words; two-speaker English 15% WER, 2 speakers, 128 timed words.
- Current local artifacts and evidence are in the sibling workspace `outputs/` directory: `Afterword-Android-pilot-v1.0.1.apk`, its `.sha256`, API28 screenshot/logcat and smoke record, plus `Afterword-iOS-current-source-Simulator-2026-12-03.zip`, its `.sha256`, smoke record and screenshot.

## Accuracy and scope

The speech checks use bundled synthetic English clips. Errors are plainly present in the two-speaker transcript; these results show that local inference, diarization and word timing execute, not acceptable real-meeting accuracy. No consented natural English, Hindi or Hinglish meeting set was evaluated against an agreed accuracy threshold. All shared notes require human review.

The Android APK now has the established pilot signing certificate and a higher versionCode; in-place update was verified against the prior pilot APK. The private key still needs institute-approved custody/escrow before wider distribution. The Android voice-profile feature has not been validated for accuracy, consent flows, secure biometric-data storage or physical devices. Do not use voice suggestions as proof of identity. Institute approval is still required for participant consent, biometric handling, retention, deletion, backup and sharing.

## Still required for an institute-ready release

- Run hosted CI from the current pushed source. GitHub Actions runs failed before runner startup with no job steps, consistent with the account billing/spending-limit block; Android/iOS CI build and release gates therefore did not run.
- Obtain institute approval for the pilot signing key and its custody/escrow; build/install testing with the existing key and incremented versionCode has passed locally.
- Test physical Android phones at the lowest supported memory/API levels: permission, recording, locked-screen/background service, notification controls, pause/resume/stop, interruptions, save/recovery, playback, sharing, heat, battery and Reduce Motion.
- Test the physical iPhone recording and playback flows. No Apple signing identity is available in this environment; the current iOS artifact is Simulator-only. A physical-device release needs an Apple team and approved distribution method.
- Evaluate consented English, Hindi and Hinglish meetings on representative devices, with an agreed transcription and speaker attribution acceptance bar.
- Obtain institute approval for recording notice/consent, retention, deletion, backup, sharing, device access and (if retained) voice-profile/biometric processing.
- Decide whether the local device-only library is sufficient. There is no authenticated institute account, cross-device sync, shared access control or recovery after uninstall.

## GitHub status

The latest retried workflow, run [46717450866](https://github.com/dgexplores/afterword-meeting-recorder/actions/runs/46717450866), failed before executing any steps; downstream build/smoke/release jobs were skipped. Three local commits and the current uncommitted changes are not on `origin/main`, so this run does not validate the current checkout. The private pilot prerelease currently available in GitHub predates the current source. No tag or release was created.
