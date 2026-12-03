# Afterword 1.2.1 engineering candidate

**Status:** private pilot preview candidate; not a production release. It fixes startup cleanup for abandoned encrypted-audio partial files and includes that recovery path in the on-device smoke.

## Included

- SQLCipher encryption for the meeting library, with checked migration from plaintext metadata.
- AES-GCM encrypted saved audio with a separate SecureStore key, authenticated chunks, verified saves, and recovery for interrupted saves.
- Startup cleanup of abandoned `.m4a.enc.partial` files. The encryption flow keeps the original audio until the encrypted copy verifies and the database reference updates.
- Local offline transcription, source-linked brief, speaker-labelled transcript, and follow-ups.

## Verified

- TypeScript typecheck, 4/4 project tests, Expo Doctor (20/20), production dependency audit (0 vulnerabilities), and diff check passed.
- Android Release APK built with the established pilot key and installed as an update on Android 16/API 36. Existing meeting files remained encrypted. Offline speech checks: short English 0% WER; two-speaker English 24% WER. The expanded smoke exercises abandoned encrypted-partial cleanup.
- iOS version 14 Release Simulator build completed and launched under ad hoc signing. Offline smoke passed: short English 0% WER; two-speaker English 15% WER, 128 timed words; abandoned encrypted partial removed; encrypted audio integrity and decrypt round-trip passed. No partial files remained and the SQLite file did not have a plaintext SQLite header. The private [release](https://github.com/dgexplores/afterword-meeting-recorder/releases/tag/pilot-v1.2.1) includes the simulator archive and smoke evidence.
- Android API 36 smoke passed from a cold launch: short English 0% WER; two-speaker English 24% WER, 130 timed words; abandoned encrypted partial removed; encrypted audio integrity and decrypt round-trip passed. Existing saved recordings remained `.m4a.enc`. The release APK installs over the prior pilot build with the established signing certificate. The private [release](https://github.com/dgexplores/afterword-meeting-recorder/releases/tag/pilot-v1.2.1) includes the APK and smoke evidence.

## Still required before production use

- Physical Android and iPhone recording/playback, interruptions, background and lock-screen behavior, long-session recovery, backup/restore, battery, heat, and accessibility checks.
- Representative consented English, Hindi, and Hinglish evaluation against institute-approved accuracy limits.
- Institute approval of consent, retention/deletion, backup, sharing, device access, and signing-key custody.
- Successful hosted CI/release jobs. Current GitHub runs fail before runner startup, so this candidate is locally built and verified. The Android UI hierarchy helper itself can crash on this API 36 emulator; the app's direct cold-launch smoke passed, and the helper now distinguishes its own crash from an Afterword crash.
- Cross-device workspace, institute identity, remote deletion, and account recovery are not provided; data remains on-device.

Use synthetic samples only until those gates pass. These emulator checks do not establish physical-device production readiness.
