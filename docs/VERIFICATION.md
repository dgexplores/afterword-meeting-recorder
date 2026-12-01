# Current verification

**Date:** 1 December 2026. **Source baseline:** `7ce9ad7` plus the offline-processing changes in this working tree. No real meeting audio was used.

## Verified on this working tree

- `npm run typecheck` passed.
- `npm test` passed (4/4 server tests).
- `npx expo-doctor` passed (20/20 checks).
- Both generated native projects were recreated with `npx expo prebuild --clean` for their platform. Fresh SDK 58 Release builds passed: Android `./gradlew assembleRelease` and iOS `xcodebuild` after CocoaPods installation.
- The current Android APK is a fresh CNG build. An equivalent APK built from this source was installed/launched on API 36 and reached the two-speaker processing step, but the emulator exited before the app saved a final smoke result. The fresh clean-CNG APK has not been installed because there is no running Android device. No latest Android WER or diarization result is available.
- The fresh CNG iOS Simulator Release app installed and launched on the iOS 27.2 iPhone 18 Pro simulator. The clean-generation home screen rendered. Bundled synthetic checks passed: the short English clip scored 0% word error (one speaker, 11 timed words); the two-speaker English sample scored 15% word error (two speakers, 128 timed words).

The latest decoder change runs ASR on overlapping 14-second windows, then aligns word timestamps to the diarization output. The iOS synthetic score is a useful regression check, not evidence that natural meeting transcripts are accurate. No Hindi/Hinglish holdout or representative institute recording was evaluated in this latest app run.

## Not verified / pilot blockers

- Re-run the latest Android smoke on an active API 36 emulator or Android phone. At the end of this pass, `adb devices` showed no connected device and the emulator process had exited. The Android Release build itself passed.
- Test the full recorder and settings flow on physical Android and iPhone devices, including lock-screen/background recording, interruptions, Reduce Motion, playback, notifications, storage pressure, heat and battery use. A simulator cannot establish those device behaviors.
- Android declares minimum API 24, but Android 9 / API 28 and other older devices have not been tested.
- Validate English, Hindi and Hinglish against consented representative speech with a human review and an agreed accuracy bar. The current tests use synthetic English audio only. Names, accents, code-switching, noise and longer meetings can change results; users should review and correct transcripts before sharing.
- A physical iPhone build requires an Apple signing team and a chosen distribution path. The provided iOS artifact is for Mac Simulator only.
- Institute approval is still needed for recording consent, retention, deletion, device custody and sharing. The pilot profile is local and is not sign-in; there is no account sync or organization authorization.
- The latest hosted GitHub Actions run for commit `b094a06` is [46690033833](https://github.com/dgexplores/afterword-meeting-recorder/actions/runs/46690033833). Both required jobs were rejected before runner startup because GitHub reports recent account payment failure or a spending limit that needs to be increased. No CI steps ran; this is an account billing blocker, not a code test result. Earlier successful runs are historical only.

## Artifact and storage notes

- Current Android Release APK: about 382 MB. The local test signing key differs from the older privately signed pilot APK; this build cannot update that older install.
- iOS Simulator archive: about 278 MB; it cannot be installed on a physical iPhone.
- Bundled speech pack: about 241 MB compressed and 363 MB extracted. Allow around 1 GB free on a phone for app installation, first model extraction, audio conversion and system overhead, plus recordings.
- Computer build tools, Xcode/Gradle caches and Android emulator images add separate disk use. The earlier 13 GB developer-tools total was not an app install-size measurement.

## Earlier evidence

GitHub Actions runs [46649774102](https://github.com/dgexplores/afterword-meeting-recorder/actions/runs/46649774102) and [46644563540](https://github.com/dgexplores/afterword-meeting-recorder/actions/runs/46644563540) built/tested earlier source revisions. They do not verify the current offline decoder changes or current APK.
