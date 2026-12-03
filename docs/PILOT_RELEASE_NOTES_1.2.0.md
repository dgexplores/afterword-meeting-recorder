# Afterword 1.2.0 private pilot preview

This private prerelease is for synthetic-data evaluation by institute collaborators. It is not an institute-approved production release. Do not use it for real meetings until the institute approves recording, consent, retention, sharing, and device policy and the physical-device and representative accuracy checks below pass.

## Builds

- **Android:** signed APK, version 1.2.0, versionCode 13, signed with the established Afterword pilot certificate. Install on Android 7/API 24 or later. Physical-device recording and playback have not been checked.
- **iOS:** ad hoc signed iOS Simulator archive for Mac testing. It is not installable on a physical iPhone. Physical iPhone signing requires an Apple development team and device validation.
- **Source:** the matching source snapshot is attached to this private release; the same source is in the release tag in this repository.

## Included

- SQLCipher encryption for meeting metadata, transcripts, contacts, and preferences, with checked migration from the earlier plaintext database.
- AES-GCM encryption for saved audio, using a separate platform SecureStore key, authenticated chunks, verified writes, and recovery for interrupted saves.
- On-device offline transcription, source-linked brief, speaker-labelled transcript, follow-ups, and manual speaker naming. The app does not require a processor endpoint.

## Verified locally

- Android 16/API 36 emulator: update, encrypted database reopen, existing-audio migration, encrypted audio round-trip, and offline smoke passed. Short English sample: 0% WER, 1 speaker, 11 timed words. Two-speaker English sample: 24% WER, 2 speakers, 130 timed words.
- iPhone 18 Pro Simulator: ad hoc signed app launched; encrypted audio round-trip and offline smoke passed. Short English sample: 0% WER, 1 speaker, 11 timed words. Two-speaker English sample: 15% WER, 2 speakers, 128 timed words. The SQLCipher file did not have a plaintext SQLite header.
- TypeScript typecheck, all 4 project tests, Expo Doctor 20/20, production dependency audit (0 vulnerabilities), Android Release APK signing verification, and local iOS Simulator Release build passed.

These synthetic English clips verify that the pipeline ran. They do not establish accuracy on real English, Hindi, Hinglish, accents, noisy rooms, or long meetings.

## Release limits

- GitHub Actions for this commit failed before runner startup; hosted CI did not execute. The build, tests, and smoke checks were run locally.
- Physical Android and iPhone recording/playback, interruption, background and screen-lock behavior, long-session recovery, backup/restore, battery, heat, and accessibility remain unverified.
- Representative, consented English, Hindi, and Hinglish evaluation against institute-approved transcription and speaker-attribution limits remains outstanding.
- Institute approval for consent, retention/deletion, backup, sharing, managed-device access, and signing-key custody remains outstanding.
- Data remains on one device. There is no institute login, shared workspace, sync, remote wipe, or account recovery.

Use the bundled synthetic meetings for evaluation. Review any transcript, speaker attribution, brief, and actions before sharing. Do not use the candidate for real institute meetings until the remaining gates pass.
