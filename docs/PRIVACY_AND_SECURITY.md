# Privacy and security boundary

## Data and flows

- A local profile, contacts entered in the app, meetings, speaker names, transcript, brief, and follow-up state are stored in the app's SQLite database under its private Documents directory.
- Meeting audio is stored in the app's private Documents directory. During offline transcription a temporary WAV is written to the OS cache and deleted in the normal completion and error paths.
- At startup, Afterword removes abandoned temporary transcription WAVs and selected-text export files that match its owned cache filename patterns. This covers process termination before normal cleanup; it does not remove persisted meeting audio or notes.
- Offline transcription and summarization run on the device. The app does not upload recordings to an Afterword server. Sharing is explicit: the user chooses a text export and a destination in the operating system share sheet; audio is not included.
- The optional Python processor in `server/` is a legacy, separately operated service and is not part of the current in-app processing flow. If an institute later reintroduces remote processing, it must receive explicit user consent, use institute-managed HTTPS/authentication, and follow approved retention and deletion rules.

## Implemented controls

- Candidate 1.2.0 encrypts the SQLite meeting library with SQLCipher. Its random database key is stored with platform SecureStore (iOS Keychain / Android Keystore-backed storage). Existing plaintext database rows are copied and verified before the legacy database files are removed. The migration keeps the legacy database if export or verification fails. This protection applies to SQLite metadata and transcript content; saved audio files remain separate and are not app-level encrypted.
- Android declares `allowBackup: false`; app data remains in Android's private application sandbox.
- iOS startup marks the Documents directory excluded from device backups. File sharing and opening Documents in place are explicitly disabled in the app configuration. Apple describes the exclusion attribute as guidance to the backup system, not a guarantee, and notes that some file operations can reset it. Validate the attribute after recording, database writes, updates, restore, and on a physical iPhone before relying on this control. See [Apple's backup guidance](https://developer.apple.com/documentation/foundation/optimizing-your-app-s-data-for-icloud-backup).
- The optional app lock uses the device's native biometric/passcode prompt and locks the UI when the app leaves the foreground, except during active recording. It is an access screen, not application-level encryption.
- Microphone permission is requested only when the user starts recording. The app does not request system contacts, camera, or location access.
- The repository and GitHub prereleases are private; Android builds use the established pilot signing key. Hosted Actions currently fail before steps start, so release provenance must identify the local-build fallback.

## Risks and release limits

- Candidate 1.2.0's SQLite database uses app-level encryption. Audio files remain separate files in the private app container and rely on platform storage protection and device security settings; Afterword does not encrypt them separately. Apple documents its default iOS data-protection class as encrypted at rest and accessible after first unlock, including while subsequently locked. Device lock and platform protection still depend on OS state, passcode configuration, and institute management. A user who can access the unlocked phone may access the app. [Apple file-protection guidance](https://developer.apple.com/documentation/uikit/encrypting-your-app-s-files)
- iOS SQLCipher migration has not been verified on signed physical hardware. An unsigned simulator cannot access the required Keychain entitlement, so the iOS candidate must not be described as verified for encrypted storage until that device check passes.
- iOS backup exclusion has not been validated against an actual iCloud/Finder backup or restore on a physical device. Backups made before a policy update may still contain older app data.
- OS share destinations can retain the text the user explicitly shares. Deletion inside Afterword cannot revoke a recipient's copy.
- The app has no institute identity, server-side authorization, remote wipe, centralized retention enforcement, cross-device sync, or account recovery.
- Synthetic English checks do not establish transcript accuracy or diarization quality for real English, Hindi, or Hinglish meetings.

Before real institute use, approve consent and retention policy, verify physical-device backup and deletion behavior, provide managed devices and passcodes, and define ownership of signing keys and private repository access. Do not describe this pilot as encrypted, institute-approved, or production-certified.
