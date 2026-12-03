# Afterword 1.2.5 private pilot preview

This private prerelease is for synthetic-data evaluation. It is not an institute-approved production release. Do not use it for real meetings until the institute approves recording, consent, retention, sharing, device-only recovery and access policy and the physical-device and representative accuracy checks pass.

## Builds

- **Android:** signed APK, version 1.2.5, versionCode 18, signed with the established Afterword pilot certificate. Install on Android 7/API 24 or later.
- **iOS:** ad hoc signed iOS Simulator app for Mac testing. It is not installable on a physical iPhone.
- **Source:** matching source snapshot for this release.

## Included

- Local recording, replay, offline speech recognition, speaker-labelled transcript, source-linked brief, follow-ups, and device-only encrypted storage.
- Recovery explanation and no full-library backup, restore, sync, or account recovery.
- Staged offline model replacement with rollback on failure.

## Verified locally

- Android 16/API 36 clean install: short English 0% WER, 1 speaker, 11 timed words; two-speaker English 24% WER, 2 speakers, 130 timed words. Encrypted-audio integrity, interrupted encrypted-partial recovery, and meeting-deletion cache checks passed.
- iPhone 18 Pro Simulator, iOS 27.2 clean install: short English 0% WER, 1 speaker, 11 timed words; two-speaker English 15% WER, 2 speakers, 128 timed words. Encrypted-audio integrity, interrupted encrypted-partial recovery, and meeting-deletion cache checks passed.
- TypeScript typecheck, all 4 project tests, Expo Doctor (20/20), production dependency audit (0 vulnerabilities), Android APK signature verification, and local iOS Simulator Release build passed.

Synthetic clips confirm operation only. They do not establish accuracy on real English, Hindi, Hinglish, accents, room noise, or long meetings.

## Release limits

- GitHub Actions cannot start because of an account payment/spending-limit restriction. Hosted CI did not execute; release builds and checks were run locally.
- Physical Android and iPhone recording, background/lock-screen behavior, interruption recovery, long-session reliability, battery/heat, and accessibility remain unverified. iOS distribution remains Simulator-only.
- Representative consented meetings and institute approval remain outstanding.
- Meeting data and keys remain device-bound. Loss of the device or local keys can make recordings inaccessible.

Use the synthetic meetings for evaluation. Review generated content before sharing. Do not use this candidate for real institute meetings until the remaining gates pass.
