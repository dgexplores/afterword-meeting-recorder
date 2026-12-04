# Afterword 1.2.8 private pilot preview

This release is for private synthetic-data evaluation. It is not approved for recording real institute meetings.

## What's new

- The synthetic speech check gives a compact result summary in settings.
- Adaptive-mode descriptions now match the actual language-routing behavior.
- Android R8 mapping and iOS Simulator dSYM files accompany the binaries for symbolication.

## Checks

- Android API 36: language identification `en`; 0% WER for the short synthetic clip; 24% WER for the synthetic two-speaker meeting; 2 speakers and 130 timed words.
- iPhone 18 Pro Simulator / iOS 27.2: language identification `en`; 0% WER for the short synthetic clip; 15% WER for the synthetic two-speaker meeting; 2 speakers and 128 timed words.
- Encrypted audio integrity, interrupted-save recovery, meeting-deletion cache cleanup, release builds, typecheck, server tests, dependency audit, Expo Doctor, and symbol archive packaging passed.

The synthetic word-error results do not establish accuracy for real meetings. Physical-device checks, representative institute evaluation, hosted CI, institute approval, and physical iOS distribution signing remain open. The iOS app is a Simulator build and cannot be installed on a physical iPhone.

See [candidate details](CANDIDATE_1.2.8.md) and [verification history](VERIFICATION.md).
