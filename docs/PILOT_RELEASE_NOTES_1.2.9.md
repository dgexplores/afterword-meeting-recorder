# Afterword 1.2.9 private pilot preview

For private synthetic-data evaluation only. This is not approved for recording real institute meetings.

## What's new

- Language-settings guidance now matches Adaptive transcription's actual behavior.
- Speech settings include model-source links, licence acknowledgements and the open training-corpus licence-review boundary.
- Release builds include the updated model-pack attribution notice.

## Checks

- Android API 36: 0% WER short synthetic English; 24% WER synthetic two-speaker English; 2 speakers and 130 timed words. Encryption integrity, interrupted-save recovery and meeting-deletion cache cleanup passed.
- iPhone 18 Pro Simulator / iOS 27.2: 0% WER short synthetic English; 15% WER synthetic two-speaker English; 2 speakers and 128 timed words. Encryption integrity, interrupted-save recovery and meeting-deletion cache cleanup passed.
- Pilot Android signature unchanged; both platform release builds, typecheck, 4 server tests, Expo Doctor, production dependency audit and model-symbol packaging passed locally.

Synthetic checks are not representative accuracy results. Physical-device validation, institute approval, hosted CI, physical iOS signing and the Hinglish training-corpus licence review remain open. See [candidate details](CANDIDATE_1.2.9.md) and [model governance](MODEL_GOVERNANCE.md).
