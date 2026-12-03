# Afterword 1.2.3 engineering candidate

**Status:** private pilot preview candidate, not a production release. This patch closes decrypted playback, transcription, and processor-cache copies when a meeting is deleted.

## Included

- Meeting deletion removes the meeting transcript record, original/encrypted recording files, and decrypted audio cache files associated with the meeting.
- The offline smoke now creates a synthetic meeting and playback/transcription/upload cache files, deletes that meeting, and verifies its copies are gone while a neighboring meeting cache remains.
- SQLCipher meeting storage, AES-GCM saved-audio encryption, offline transcription, source-linked briefs, speaker-labelled transcripts, follow-ups, and manual speaker naming.

## Verified

- Android 1.2.3 / versionCode 16 Release APK installed over the existing Android 16/API 36 emulator app with its data preserved. Offline speech checks passed: short English 0% WER; two-speaker English 24% WER, 130 timed words. Encrypted audio round-trip, abandoned encrypted-partial recovery, and per-meeting cache deletion checks passed.
- iOS 1.2.3 / build 16 Release Simulator app built, ad hoc signed, installed, and launched on the iPhone 18 Pro Simulator. Offline speech checks passed: short English 0% WER; two-speaker English 15% WER, 128 timed words. Encrypted audio round-trip, abandoned encrypted-partial recovery, and per-meeting cache deletion checks passed.
- TypeScript typecheck, 4/4 server tests, Expo Doctor (20/20), production dependency audit (0 vulnerabilities), diff check, Android APK signature verification, and iOS Simulator archive validation passed.

## Still required before production use

- Physical Android and iPhone recording/playback, interruption, background and lock-screen behavior, long-session recovery, backup/restore, battery, heat, and accessibility checks.
- Representative consented English, Hindi, and Hinglish evaluation against institute-approved accuracy limits.
- Institute approval of consent, retention/deletion, backup, sharing, device access, and signing-key custody.
- Successful hosted CI/release jobs. GitHub Actions currently fail before runner startup because an account billing/spending-limit restriction prevents jobs from starting; local checks and builds were used.
- Cross-device workspace, institute identity, remote deletion, and account recovery are not provided; data remains on-device.

Use synthetic samples only until those gates pass. Emulator checks do not establish physical-device production readiness.
