# Afterword 1.2.2 engineering candidate

**Status:** private pilot preview candidate, not a production release. This patch corrects the user-facing description of saved-audio encryption and playback/processing cache behavior.

## Included

- SQLCipher encryption for the meeting library and AES-GCM encryption for saved audio using a separate SecureStore key.
- Clear consent and profile copy explaining that playback and processing temporarily decrypt audio into the app cache.
- Existing offline transcription, source-linked brief, speaker-labelled transcript, follow-ups, and manual speaker naming.

## Verified

- The 1.2.2 Android Release APK was installed over the existing emulator app and passed the offline smoke: short English 0% WER; two-speaker English 24% WER, 130 timed words; abandoned encrypted partial recovery and encrypted-audio integrity/decrypt round-trip passed.
- iOS 1.2.2 Release Simulator app built, installed, launched, and passed the offline smoke: short English 0% WER; two-speaker English 15% WER, 128 timed words; abandoned encrypted partial recovery and encrypted-audio integrity/decrypt round-trip passed.
- The iOS archive is ad hoc signed for Simulator only. The Android APK uses the established pilot signing certificate.
- TypeScript typecheck, 4/4 server tests, Expo Doctor (20/20), production dependency audit (0 vulnerabilities), and `git diff --check` passed for this source update.

## Still required before production use

- Physical Android and iPhone recording/playback, interruption, background and lock-screen behavior, long-session recovery, backup/restore, battery, heat, and accessibility checks.
- Representative consented English, Hindi, and Hinglish evaluation against institute-approved accuracy limits.
- Institute approval of consent, retention/deletion, backup, sharing, device access, and signing-key custody.
- Successful hosted CI/release jobs. GitHub Actions currently fail before runner startup because of an account billing/spending-limit restriction; local checks and builds were used.
- Cross-device workspace, institute identity, remote deletion, and account recovery are not provided; data remains on-device.

Use synthetic samples only until those gates pass. Emulator checks do not establish physical-device production readiness.
