# Afterword 1.2.0 engineering candidate

**Status:** private pilot prerelease, not a production release. Android and iOS Simulator artifacts are available in the local handoff; GitHub Actions could not start hosted release jobs because of the account runner/billing restriction.

## Included

- SQLCipher encrypted SQLite storage for meeting metadata, transcripts, preferences, and local contacts.
- A SecureStore-managed random database key, plus a checked migration from the previous plaintext database. Migration removes old database files only after comparing all meeting, preference, and contact rows against the encrypted copy.
- AES-GCM chunk encryption for saved audio, with a separate SecureStore-managed key, authenticated file headers and chunks, verified atomic completion, encrypted recording recovery, and temporary plaintext audio only in app cache during playback or processing.
- Android APK signed with the established pilot certificate and an ad hoc signed iOS Simulator archive. Both were later published in the private [v1.2.0 prerelease](https://github.com/dgexplores/afterword-meeting-recorder/releases/tag/pilot-v1.2.0). Additional migration evidence and artifact checksums were retained in the local engineering handoff.

## Verified

- APK built from the current source and installed over the existing 1.2.0 candidate on Android 16/API 36; Android accepted the update with the expected pilot signing certificate SHA-256 `abd1d014fcaa16027475109368b15e4821deb93ad8b67eac9bea7be563e6d411`.
- Final privacy-copy APK installed over the migrated app, reopened the existing encrypted database, and passed the same offline smoke. The database directory contained only `afterword-secure.db` and its WAL/SHM files.
- An earlier 1.1.0 installation migrated its existing profile and meeting library. The app reopened the encrypted database and passed the bundled offline smoke after migration.
- Current source compiled for generic iOS device (`iphoneos`, arm64) with code signing disabled. An ad hoc signed Release Simulator build also launched on iPhone 18 Pro Simulator and passed encrypted audio round-trip plus offline speech smoke: short sample 0% WER, two-speaker sample 15% WER with 128 timed words. The SQLCipher database file did not have a plaintext SQLite header. This does not establish physical iPhone Keychain behavior or device migration.
- Final candidate offline smoke: short English synthetic clip 0% WER, 1 speaker, 11 timed words; two-speaker English synthetic meeting 24% WER, 2 speakers, 130 timed words.
- Audio protection and offline processing smoke on Android 16/API 36: encrypted file round-trip and both bundled speech samples passed. Existing emulator recordings migrated to `.m4a.enc`; no plaintext `meeting-*.m4a` remained in the app files directory.
- Source checks: TypeScript typecheck passed; 4/4 project tests passed; Expo Doctor 20/20; production dependency audit reported 0 vulnerabilities; `git diff --check` passed.

Evidence is kept in the [private v1.2.0 prerelease](https://github.com/dgexplores/afterword-meeting-recorder/releases/tag/pilot-v1.2.0) and the local engineering handoff. Synthetic English checks establish only that this pipeline ran on these simulators; they do not establish real-meeting accuracy.

## Not verified / required before production use

- **iOS encrypted storage:** the unsigned Simulator build cannot access Keychain. Ad hoc signing makes the Simulator smoke runnable, but a signed physical iPhone migration, encrypted database and audio reopen, update, and recovery check is still required.
- Physical Android and iPhone recording/playback, interruptions, background and screen-lock behavior, long-session recovery, backup/restore, battery, heat, and accessibility checks.
- Representative, consented English, Hindi, and Hinglish recordings measured against institute-approved transcript and speaker-attribution acceptance limits.
- Hosted CI and release workflow. Recent GitHub Actions runs fail before runner startup; there is no successful hosted run for this candidate.
- Institute approval of consent, retention/deletion, backup, sharing, device access, and signing-key custody. The app remains local to one device with no institute login, shared access controls, remote wipe, or account recovery.
- Playback and transcription temporarily create plaintext audio in the app cache; startup and job cleanup remove owned temporary files, but mobile OS termination and filesystem behavior require physical-device recovery checks.

Keep the current private 1.1.0 release available until the iOS migration and remaining pilot gates pass. Do not describe 1.2.0 as production-ready or use it for real institute meetings without the approvals and checks above.
