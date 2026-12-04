# Afterword 1.2.7 private pilot preview

This release is for private synthetic-data evaluation. It is not approved for recording real institute meetings.

## What's new

- Adaptive transcription uses a bounded audio sample to identify the language of longer recordings before choosing a bundled offline recognizer.
- Android and iOS run language identification on device; no recording is uploaded for this step.
- Android updates in place with the established pilot signing key.

## Checks

- Android API 36: language identification `en`; 0% WER for the short synthetic clip; 24% WER for the synthetic two-speaker meeting; 2 speakers and 130 timed words.
- iPhone 18 Pro Simulator / iOS 27.2: language identification `en`; 0% WER for the short synthetic clip; 15% WER for the synthetic two-speaker meeting; 2 speakers and 128 timed words.
- Encrypted audio integrity, interrupted-save recovery, meeting-deletion cache cleanup, release builds, typecheck, server tests, dependency audit, and Expo Doctor passed.

The synthetic word-error results do not establish accuracy for real meetings. Physical-device tests, representative institute evaluation, hosted CI, institute approval, and physical iOS distribution signing remain open. The iOS download is a Simulator build and cannot be installed on a physical iPhone.

See [candidate details](CANDIDATE_1.2.7.md) and [verification history](VERIFICATION.md).
