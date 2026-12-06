# Privacy and security boundary

## Data and flows

- A device display name, contacts entered in the app, meetings, speaker names, transcript, brief, and follow-up state are stored in the app's SQLite database under its private Documents directory. The app does not collect institute names or email addresses; older profile entries are migrated to retain only the display name.
- Meeting audio is stored as AES-GCM encrypted files in the app's private Documents directory. Playback and offline transcription decrypt to app cache; transcription may also write a temporary WAV there. Job cleanup and startup recovery remove owned temporary audio and selected-text export files.
- Offline transcription and summarization run on the device. Android Release builds remove the `INTERNET` permission; the app contains no remote processor call path. Debug builds retain network access for the Metro development server. iOS App Transport Security rejects cleartext HTTP, including local-network and localhost exceptions; HTTPS remains available to native system features such as opening model-source links. The app contains no remote processor call path and does not upload recordings to an Afterword server. Sharing is explicit: the user chooses a text export and a destination in the operating system share sheet; audio is not included.
- The optional Python processor in `server/` is a legacy, separately operated service and is not part of the current in-app processing flow. If an institute later reintroduces remote processing, it must receive explicit user consent, use institute-managed HTTPS/authentication, and follow approved retention and deletion rules.

## Implemented controls

- The current candidate encrypts the SQLite meeting library with SQLCipher. Its random database key is stored with platform SecureStore (iOS Keychain / Android Keystore-backed storage). Existing plaintext database rows are copied and verified before the legacy database files are removed. The migration keeps the legacy database if export or verification fails. Saved audio is encrypted separately with AES-GCM and a different SecureStore-managed key; each chunk is authenticated, and the plaintext original is retained until the encrypted file verifies and the database reference updates. Playback and transcription temporarily decrypt to app cache; app-owned temporary files and abandoned encrypted partials are cleaned up at job completion and startup.
- Android declares `allowBackup: false`, blocks shared-storage read/write permissions, and removes the `INTERNET` permission from the Release manifest; app data remains in Android's private application sandbox. SQLCipher secure deletion is enabled for row updates and removals.
- iOS startup marks the Documents directory excluded from device backups. File sharing and opening Documents in place are explicitly disabled in the app configuration. Apple describes the exclusion attribute as guidance to the backup system, not a guarantee, and notes that some file operations can reset it. Validate the attribute after recording, database writes, updates, restore, and on a physical iPhone before relying on this control. See [Apple's backup guidance](https://developer.apple.com/documentation/foundation/optimizing-your-app-s-data-for-icloud-backup).
- The optional app lock uses the device's native biometric/passcode prompt and locks the UI when the app leaves the foreground, except during active recording. It is an access screen, not application-level encryption.
- Microphone permission is requested only when the user starts recording. The app does not request system contacts, camera, or location access.
- The repository and GitHub prereleases are private; Android builds use the established pilot signing key. Hosted Actions runs failed before any steps started, so release provenance must identify the local-build fallback. See current run evidence in [verification](VERIFICATION.md).

## Risks and release limits

- SQLCipher and AES-GCM app-level encryption protect the local database and saved audio. Temporary decrypted cache files still rely on platform file protection and cleanup; physical-device lifecycle, backup, and restore behavior have not been verified. A user who can access the unlocked phone may access the app.
- The ad hoc signed iOS Simulator candidate passes encrypted audio round-trip and offline speech checks. An unsigned simulator cannot access Keychain. SQLCipher and audio-key migration, update, reopen, and recovery still require verification on signed physical iPhone hardware.
- iOS backup exclusion has not been validated against an actual iCloud/Finder backup or restore on a physical device. Backups made before a policy update may still contain older app data.
- OS share destinations can retain the text the user explicitly shares. Deletion inside Afterword cannot revoke a recipient's copy.
- The app has no institute identity, server-side authorization, remote wipe, centralized retention enforcement, cross-device sync, or account recovery.
- Synthetic English checks do not establish transcript accuracy or diarization quality for real English, Hindi, or Hinglish meetings.

Before real institute use, approve consent and retention policy, verify physical-device backup and deletion behavior, provide managed devices and passcodes, and define ownership of signing keys and private repository access. Encryption is implemented, but this candidate has not had an independent security review and is not institute-approved or production-certified.
