# Afterword 1.2.2 private pilot preview

This private prerelease is for synthetic-data evaluation by institute collaborators. It is not an institute-approved production release. Do not use it for real meetings until the institute approves recording, consent, retention, sharing, and device policy and the physical-device and representative accuracy checks pass.

## Builds

- **Android:** signed APK, version 1.2.2, versionCode 15, signed with the established Afterword pilot certificate. Install on Android 7/API 24 or later.
- **iOS:** ad hoc signed iOS Simulator archive for Mac testing. It is not installable on a physical iPhone.
- **Source:** the matching source snapshot is attached to this private release and its release tag.

## Included

- Corrected privacy copy: SQLCipher protects meeting data; AES-GCM separately encrypts saved audio with a platform SecureStore key. Playback and processing temporarily decrypt audio into app cache.
- On-device offline transcription, source-linked brief, speaker-labelled transcript, follow-ups, and manual speaker naming. No processing endpoint is required.

## Verified locally

- Android 16/API 36 emulator: v1.2.2 APK installed over the prior build. Offline smoke passed: short English sample 0% WER; two-speaker English sample 24% WER, 2 speakers, 130 timed words; encrypted audio integrity/decrypt round-trip and abandoned encrypted-partial recovery passed.
- iPhone 18 Pro Simulator: v1.2.2 ad hoc signed app launch and offline smoke passed: short English sample 0% WER; two-speaker English sample 15% WER, 2 speakers, 128 timed words; encrypted audio integrity/decrypt round-trip and abandoned encrypted-partial recovery passed.
- TypeScript typecheck, all 4 project tests, Expo Doctor (20/20), production dependency audit (0 vulnerabilities), APK signature verification, and local Simulator Release build passed.

Synthetic English clips verify operation only. They do not establish accuracy for real English, Hindi, Hinglish, accents, noisy rooms, or long meetings.

## Release limits

- GitHub Actions fail before runner startup because an account payment/spending-limit restriction prevents jobs from starting. Hosted CI did not execute; builds and checks were run locally.
- Physical Android and iPhone recording, interruption, background/lock-screen behavior, long-session recovery, backup/restore, battery, heat, and accessibility remain unverified.
- Representative consented meetings and institute approval remain outstanding.
- Data remains on one device. There is no institute login, shared workspace, sync, remote wipe, or account recovery.

Use the bundled synthetic meetings for evaluation. Review transcripts, speaker labels, briefs, and actions before sharing. Do not use this candidate for real institute meetings until the remaining gates pass.
