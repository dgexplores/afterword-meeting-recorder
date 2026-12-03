# Current verification

**Date:** 3 December 2026. **Source:** pushed `main` commit `2115a89`, version 1.0.7 (Android versionCode 9; iOS build 9). The build fixes biometric auto-lock racing a recording startup by marking capture active before permission requests.

## Checks passed

- `npm run typecheck`, `npm test` (4/4), `npx expo-doctor` (20/20), and `npm audit --omit=dev` (0 vulnerabilities).
- Clean Android CNG and Release build succeeded for v1.0.7/versionCode 9. APK v2 signature verification passed; signer certificate SHA-256 is `abd1d014fcaa16027475109368b15e4821deb93ad8b67eac9bea7be563e6d411`, matching the established pilot key. v1.0.6's Android 9/API 28 synthetic offline ASR, speaker separation and timed-word checks passed: short clip 0% WER, 1 speaker, 11 timed words; two-speaker clip 24% WER, 2 speakers, 131 timed words. Synthetic accuracy only.
- The same APK was installed on Android 16/API 36. Both bundled offline speech cases passed with the same metrics. After profile setup and granting microphone plus notification permissions, a 1:28 capture continued after sending the app to background and finalized to `Ready to process` on return.
- On a clean Android 9/API 28 emulator install, created a local profile, acknowledged the recording consent prompt, allowed microphone access, recorded 48 seconds with a visible live timer/waveform, stopped capture, and saw the saved item in the meeting list labeled `Audio saved`. A separate capture continued while the app was backgrounded with the Home button: on return the timer showed 00:28, and stopping reached `Ready to process`. The same flow worked on Android 16/API 36: after granting microphone and notification permissions, a backgrounded capture resumed at 00:49 and finalized at 01:28 with `Ready to process`. Screenshots are in `outputs/v1.0.6/android-recording-active.png`, `android-record-saved.png`, `android-background-recording-return.png`, `android-background-recording-saved.png`, `android-api36-recording-active.png`, `android-api36-background-return.png` and `android-api36-record-save.png`. This verifies basic capture, save and app-background continuation on these emulators; interruption, pause/resume, screen lock, biometric lock during capture, recovery after process death and physical-device behavior remain open.
- Installed v1.0.7 over v1.0.6 on the Android 16/API 36 emulator with Afterword biometric lock enabled. A recording remained on the active capture screen after Home/background and relaunch; timer advanced from 00:04 to 00:18, and Stop & save reached `Ready to process`. This exercises the regression fix on an emulator only; physical-device behavior remains open.
- Clean iOS CNG, CocoaPods install and Xcode Release Simulator build succeeded with signing disabled. Version 1.0.7/build 9 installed on iPhone 18 Pro Simulator (iOS 27.2). Offline smoke passed: short clip 0% WER, 1 speaker, 11 timed words; two-speaker clip 15% WER, 2 speakers, 128 timed words.
- Android v1.0.7 APK is in sibling workspace `outputs/v1.0.7/Afterword-Android-v1.0.7.apk`, SHA-256 `e53ff2d3377295312fac1116d7983d831bbb9c74c233d4bbf5a4eedfc8943d18`. iOS Simulator v1.0.7 archive is `outputs/v1.0.7/Afterword-iOS-v1.0.7-Simulator.zip`, SHA-256 `e726301a664581c3d40c4e83fee577ed4e194389fb66fa8a91da2728bbf98619`. Both are local handoff files.

## Not verified / still required

- Physical Android pause/resume, screen-locked capture, recovery after process death, playback, notifications, heat and battery. App-background and biometric-lock continuation passed only on API 28/API 36 emulators; do not generalize these results to physical devices.
- Physical iPhone recording/playback, because no physical iPhone or Apple signing identity is available. The simulator archive is not installable on physical iPhone.
- Representative, consented institute recordings in English, Hindi and Hinglish against agreed transcript and speaker-attribution acceptance limits. Synthetic English results do not establish production accuracy.
- Institute approval for consent notice, recording permission, retention, deletion, backups, sharing and signing-key custody.
- Hosted CI/release. GitHub Actions run [47081566154](https://github.com/dgexplores/afterword-meeting-recorder/actions/runs/47081566154) for `2115a89` failed before runner startup: both initial jobs have zero steps; native build, smoke and release jobs were skipped. No hosted build or test ran, and no binary release is published.
- A signed iOS device install and Android key custody/recovery plan.

## Product boundary

This is a local-only institute evaluation build, not an institute-approved production release. It has no institute sign-in, shared workspace, cross-device sync, centralized deletion enforcement or recovery after uninstall. Recordings and transcripts remain on one device unless the user explicitly shares selected text. Human review is required before acting on or sharing generated transcript and brief content.
