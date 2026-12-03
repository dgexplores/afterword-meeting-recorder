# Afterword 1.2.4 engineering candidate

Version 1.2.4 is a private engineering prerelease candidate built from the same source snapshot attached to its release. It is intended for synthetic-data evaluation by institute collaborators, not real-meeting production use. The institute has not approved recording, retention, sharing, or device policy.

## Changes

- The privacy screen now explains that the pilot stores meeting data and encryption keys on one device and has no full-library backup, restore, or sync.
- The pinned Whisper Base Hinglish checkpoint is converted and packaged from its source weights at build time. The builder verifies the upstream checkpoint SHA-256 and preserves the previously validated adaptive model path.
- The iOS simulator smoke flag seeds a local synthetic profile on a clean install so the offline check can run before manual onboarding. It does not run unless the explicit `--afterword-offline-smoke` launch argument is provided.

## Local verification

- Android 1.2.4 / versionCode 17 Release APK: signed with the established pilot certificate; installed on a wiped Android 16/API 36 emulator. The bundled offline smoke passed: short English 0% WER, 11 timed words; two-speaker English 24% WER, 2 speakers and 130 timed words; interrupted encrypted-partial recovery, encrypted-audio integrity, and meeting cache deletion checks passed.
- iOS 1.2.4 / build 17 Release Simulator app: ad hoc signed and installed on a clean iPhone 18 Pro Simulator running iOS 27.2. The bundled offline smoke passed: short English 0% WER, 11 timed words; two-speaker English 15% WER, 2 speakers and 128 timed words; interrupted encrypted-partial recovery, encrypted-audio integrity, and meeting cache deletion checks passed.
- TypeScript typecheck, all 4 project tests, Expo Doctor (20/20), production dependency audit (0 vulnerabilities), Android signing verification, and local native Release builds passed.
- GitHub Actions did not execute: account payment/spending-limit restrictions prevent runner startup. Physical devices were not available for this check.

These synthetic tests do not establish transcription accuracy for real English, Hindi, Hinglish, accents, noise, or longer meetings. Review transcripts, speaker labels, briefs and actions before sharing. Treat 1.2.4 as an engineering candidate until physical-device, representative-meeting, hosted CI and institute approval gates pass.
