# Afterword 1.2.4 private pilot preview

This private prerelease is for synthetic-data evaluation by institute collaborators. It is not an institute-approved production release. Do not use it for real meetings until the institute approves recording, consent, retention, sharing, recovery and device policy and the physical-device and representative accuracy checks pass.

## Builds

- **Android:** signed APK, version 1.2.4, versionCode 17, signed with the established Afterword pilot certificate. Install on Android 7/API 24 or later.
- **iOS:** ad hoc signed iOS Simulator app for Mac testing. It is not installable on a physical iPhone.
- **Source:** the matching application source snapshot is attached to this private prerelease.

## Included

- A local storage and recovery explanation in the app's privacy screen. Meeting data and keys are device-bound; the pilot has no full-library backup, restore, sync, or account recovery.
- Pinned, reproducible offline model assets generated and packed from source checkpoints.
- SQLCipher meeting storage, AES-GCM saved-audio encryption, on-device offline transcription, source-linked briefs, speaker-labelled transcripts and follow-ups.

## Verified locally

- Android 16/API 36 emulator: clean install after wiping app data. Offline smoke passed: short English 0% WER, 1 speaker, 11 timed words; two-speaker English 24% WER, 2 speakers, 130 timed words; encrypted-audio round-trip, interrupted encrypted-partial recovery, and meeting-deletion cache checks passed.
- iPhone 18 Pro Simulator: clean install on iOS 27.2. Offline smoke passed: short English 0% WER, 1 speaker, 11 timed words; two-speaker English 15% WER, 2 speakers, 128 timed words; encrypted-audio round-trip, interrupted encrypted-partial recovery, and meeting-deletion cache checks passed.
- TypeScript typecheck, all 4 project tests, Expo Doctor (20/20), production dependency audit (0 vulnerabilities), APK signature verification, and local iOS Simulator Release build passed.

Synthetic English clips verify operation only. They do not establish accuracy for real English, Hindi, Hinglish, accents, noisy rooms, or long meetings.

## Release limits

- GitHub Actions fail before runner startup because an account payment/spending-limit restriction prevents jobs from starting. Hosted CI did not execute; builds and checks were run locally.
- Physical Android and iPhone recording, interruption, background/lock-screen behavior, long-session recovery, battery, heat, and accessibility remain unverified.
- Representative consented meetings and institute approval remain outstanding.
- Data remains on one device. There is no institute login, shared workspace, sync, remote wipe, full-library backup, or account recovery.

Use the bundled synthetic meetings for evaluation. Review transcripts, speaker labels, briefs, and actions before sharing. Do not use this candidate for real institute meetings until the remaining gates pass.
