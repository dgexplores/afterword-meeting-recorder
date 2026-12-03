# Afterword 1.2.5 engineering candidate

Version 1.2.5 is a private prerelease candidate for synthetic-data evaluation. It is not an institute-approved production release.

## Changes

- Offline model installation validates the staged model pack before replacement. It keeps the prior model directory until the replacement passes its file checks, restores the previous directory after a failed swap, and recovers a model directory left in the rollback location by process termination.
- The Android release smoke helper now accepts the app's actual completion marker. That marker is emitted only after the app's encrypted-audio, interrupted-partial recovery, deletion-cache, diarization, and word-timing assertions pass.
- Version and build numbers are 1.2.5 / Android versionCode 18 / iOS build 18.

## Verification

- Android 16/API 36 emulator: clean installation of the signed APK passed bundled offline speech, two-speaker separation, timed words, encrypted-audio integrity, interrupted encryption recovery, and meeting-deletion cache cleanup. The revised shell helper's completion-marker wait path was syntax-checked but not rerun against this exact candidate.
- iPhone 18 Pro Simulator / iOS 27.2: clean installation of the Simulator app passed the same bundled offline checks.
- iPhone 18 Pro Simulator / iOS 27.2: after removing one installed speech-model file, a relaunch recovered the full eight-file model set under persistent Documents storage; temporary extraction cache was removed. The bundled offline speech smoke then completed successfully.
- TypeScript typecheck, 4 project tests, Expo Doctor (20/20), production dependency audit (0 vulnerabilities), shell syntax check, and `git diff --check` passed.
- These checks use synthetic English only. They do not establish accuracy for representative English, Hindi, Hinglish, accents, noisy rooms, or long meetings.

## Still required before production use

- Restore GitHub Actions runner access; the account billing/spending limit prevents hosted jobs from starting.
- Test recording, playback, backgrounding, interruptions, battery/heat, recovery and accessibility on physical Android and iPhone devices.
- Evaluate representative consented meetings against institute-approved accuracy and speaker-attribution thresholds.
- Obtain institute approval for consent, retention/deletion, sharing, device management, device-only recovery, collaborator access, and signing-key custody.
- Provide a physical iPhone installation path. This prerelease's iOS asset is for Simulator only.

Use synthetic sample meetings for evaluation. Review transcript wording, speaker labels, briefs, and follow-ups before sharing. Do not use this candidate for real institute meetings until the remaining gates pass.
