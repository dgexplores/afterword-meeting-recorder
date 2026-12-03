# Current verification

**Date:** 3 December 2026. **Source:** pushed `main` commit `f5daae7`, version 1.0.6 (Android versionCode 8; iOS build 8). The build adds a synchronous active-recording guard so biometric auto-lock does not race the native recorder start. It also includes the participant consent acknowledgement and native 60-minute duration cap.

## Checks passed

- `npm run typecheck`, `npm test` (4/4), `npx expo-doctor` (20/20), and `npm audit --omit=dev` (0 vulnerabilities).
- Clean Android CNG and Release build. Package `com.afterword.meetings`, v1.0.6/versionCode 8, minimum API 24 and target API 36. APK v2 signature verification passed; signer certificate SHA-256 is `abd1d014fcaa16027475109368b15e4821deb93ad8b67eac9bea7be563e6d411`, matching the established pilot key. Installed on an Android 9/API 28 emulator and both bundled synthetic clips passed offline ASR, speaker separation and timed-word checks: short clip 0% WER, 1 speaker, 11 timed words; two-speaker clip 24% WER, 2 speakers, 131 timed words. This is synthetic accuracy only.
- The same APK was installed on Android 16/API 36. Both bundled offline speech cases passed with the same metrics. After profile setup and granting microphone plus notification permissions, a 1:28 capture continued after sending the app to background and finalized to `Ready to process` on return.
- On a clean Android 9/API 28 emulator install, created a local profile, acknowledged the recording consent prompt, allowed microphone access, recorded 48 seconds with a visible live timer/waveform, stopped capture, and saw the saved item in the meeting list labeled `Audio saved`. A separate capture continued while the app was backgrounded with the Home button: on return the timer showed 00:28, and stopping reached `Ready to process`. The same flow worked on Android 16/API 36: after granting microphone and notification permissions, a backgrounded capture resumed at 00:49 and finalized at 01:28 with `Ready to process`. Screenshots are in `outputs/v1.0.6/android-recording-active.png`, `android-record-saved.png`, `android-background-recording-return.png`, `android-background-recording-saved.png`, `android-api36-recording-active.png`, `android-api36-background-return.png` and `android-api36-record-save.png`. This verifies basic capture, save and app-background continuation on these emulators; interruption, pause/resume, screen lock, biometric lock during capture, recovery after process death and physical-device behavior remain open.
- Clean iOS CNG, CocoaPods install and Xcode Release Simulator build succeeded with signing disabled. Version 1.0.6/build 8 installed on iPhone 18 Pro Simulator (iOS 27.2). Offline smoke passed: short clip 0% WER, 1 speaker, 11 timed words; two-speaker clip 15% WER, 2 speakers, 128 timed words.
- Local deliverables are in the sibling workspace `outputs/v1.0.6/`: Android APK, iOS Simulator zip, Android smoke logs/window hierarchy and simulator screenshot. SHA-256: Android `a9b4fd4a873892e03e0a39246ad2ed6b2d57af6b9052f1bfe5b0d6ce5d3d83ea`; iOS Simulator zip `4378fdb31070175c9496c7d9bc2f4b57cd59ec398e6d9c8e3cb8578d8c4dc95e`.

## Not verified / still required

- Physical Android pause/resume, screen-locked capture, biometric lock while recording, recovery after process death, playback, notifications, heat and battery. App-background continuation passed on the API 28 emulator; biometric-lock behavior has not been verified. Do not generalize emulator results to physical devices.
- Physical iPhone recording/playback, because no physical iPhone or Apple signing identity is available. The simulator archive is not installable on physical iPhone.
- Representative, consented institute recordings in English, Hindi and Hinglish against agreed transcript and speaker-attribution acceptance limits. Synthetic English results do not establish production accuracy.
- Institute approval for consent notice, recording permission, retention, deletion, backups, sharing and signing-key custody.
- Hosted CI/release. Latest GitHub Actions run [47075831559](https://github.com/dgexplores/afterword-meeting-recorder/actions/runs/47075831559) for `157d8b9` failed before runner startup: both initial jobs have zero steps and runner ID 0; all native build, emulator smoke and release jobs were skipped. No hosted build or test ran. The source is pushed to private `main`, but no binary release is published.
- A signed iOS device install and Android key custody/recovery plan.

## Product boundary

This is a local-only institute evaluation build, not an institute-approved production release. It has no institute sign-in, shared workspace, cross-device sync, centralized deletion enforcement or recovery after uninstall. Recordings and transcripts remain on one device unless the user explicitly shares selected text. Human review is required before acting on or sharing generated transcript and brief content.
