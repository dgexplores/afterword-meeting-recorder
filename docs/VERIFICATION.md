# Current verification

**Date:** 3 December 2026. **Current candidate:** Afterword 1.2.0 (Android versionCode 13; iOS build 13). This is a locally built engineering candidate, not an approved production release. It has not passed hosted CI, representative real-meeting accuracy review, physical-device validation, or institute approval.

## Source and automated checks

- `npm run typecheck` passed.
- `npm test` passed 4/4 project tests.
- `npx expo-doctor` passed 20/20 checks.
- `npm audit --omit=dev` reported 0 vulnerabilities.
- `git diff --check` passed.

## Android

- Candidate 1.2.0 Release APK built and installed over the existing 1.1.0 app on Android 16/API 36. The established pilot signing certificate is unchanged. The app opened the existing profile and recordings after upgrade. The local database migrated to `afterword-secure.db`; the plaintext database and sidecars were removed only after exact meeting, preference, and contact row verification. A pulled database file was not readable as plaintext SQLite. Encrypted database reopen and offline smoke then passed: short English clip 0% WER, 1 speaker, 11 timed words; two-speaker English meeting 24% WER, 2 speakers, 130 timed words. Evidence: `outputs/v1.2.0/android-api36-migration/` and `outputs/v1.2.0/Afterword-Android-v1.2.0.apk` (local, not yet published).
- The final privacy-copy APK was reinstalled over the migrated app, reopened the encrypted database, and passed the same offline smoke. The database directory contained `afterword-secure.db` and encrypted SQLite sidecars only. Android's emulator evidence does not replace physical-device checks.
- The candidate stores its SQLCipher key in platform SecureStore and configures SQLite with SQLCipher. Upgrade migration preserves existing meeting metadata, preferences, and contacts. Audio files remain separate app-sandbox files and are not encrypted by this database change.
- Latest Android audio-protection run encrypts saved recordings with AES-GCM and a separate SecureStore key. On Android 16/API 36, encrypted round-trip plus offline transcription passed for both bundled samples (0% and 24% WER); all existing emulator recordings were `.m4a.enc` after migration, with no plaintext meeting audio left in app files. This is emulator evidence only.

- Clean Expo native generation and Release build succeeded. VersionCode 12 installed over v1.0.9 on Android 16/API 36. APK v2 signature matches the established pilot certificate SHA-256 `abd1d014fcaa16027475109368b15e4821deb93ad8b67eac9bea7be563e6d411`.
- Startup cache recovery removed a synthetic abandoned WAV, stale offline-check result, and selected-text export while preserving an unrelated file. Bundled offline smoke passed on API 36: short English clip 0% WER, 1 speaker, 11 timed words; two-speaker English meeting 24% WER, 2 speakers, 130 timed words. The generic UI hierarchy smoke helper also triggered a test-service crash on the configured accessibility emulator; the exact app build completed its speech check, and a clean-launch retry without UI hierarchy dumps passed with no application `FATAL EXCEPTION`. Evidence is in `outputs/v1.1.0/android-api36-runtime/`.

## iOS

- Candidate 1.2.0 Release Simulator build was produced, but migration is **not verified on iOS**. The unsigned simulator build cannot access the required Keychain entitlement; it displayed the SecureStore entitlement error before migration, and the existing plaintext database remained intact. A physical signed iPhone and signing team are unavailable in this environment. Do not distribute this candidate as an iOS-ready build until a signed-device migration and reopen check passes.
- The current source also compiles for generic `iphoneos` arm64 with code signing disabled. This verifies target compilation/linkage only; it does not test Keychain access, migration, or runtime behavior.

- Clean Expo native generation and CocoaPods install succeeded. Xcode Release Simulator build succeeded with code signing disabled.
- Version 1.1.0/build 12 installed and launched on iPhone 18 Pro Simulator (iOS 27.2). Startup cache recovery removed a synthetic abandoned WAV, stale offline-check result, and selected-text export while preserving an unrelated file. Bundled offline smoke passed: short English clip 0% WER, 1 speaker, 11 timed words; two-speaker English meeting 15% WER, 2 speakers, 128 timed words.
- The simulator's app `Documents` directory has the `com.apple.MobileBackup` resource attribute. `UIFileSharingEnabled` and `LSSupportsOpeningDocumentsInPlace` are false in the built app. These checks confirm simulator state only. Apple describes backup exclusion as guidance, not a guarantee.

## Not verified / required before production use

- Physical Android and iPhone recording/playback, interruption and screen-lock behavior, backup/restore, recovery after process death, battery, heat, notifications, and accessibility services. Current iOS delivery is simulator-only.
- Representative, consented institute recordings in English, Hindi, and Hinglish against agreed transcription and speaker-attribution acceptance limits.
- Institute sign-off on participant notice and consent, data retention/deletion, backup, sharing, account/device access, and signing-key custody.
- Hosted CI/release. GitHub Actions runs for recent commits fail before runner startup; no workflow steps execute. This build is not hosted-CI verified.
- Signed iOS SQLCipher/SecureStore and audio-key migration, update, reopen, and recovery behavior on a physical iPhone.
- Institute identity, shared workspace, cross-device sync, centralized deletion, and account recovery. App data remains local to the device; uninstall removes local data.

Treat v1.1.0 as a private engineering pilot for synthetic demos and controlled evaluation. Do not use it to record real institute meetings until the institute approves the process and the device and accuracy checks above pass.
