# Afterword 1.2.38 engineering candidate

This candidate supports synthetic demonstrations and supervised technical review. Institute approval and physical-device validation remain open.

## Changes

- Search the device-local meeting library by title, participant, speaker, transcript, brief or assigned action owner.
- Matching transcript and brief results can open their source moment. Search supports Unicode text, including Hindi as written. It does not transliterate between scripts.
- Search runs in memory on the device. It includes synthetic samples, which are labelled in results.

## Evidence and limits

Android versionCode and iOS build are 51. See [build provenance](BUILD_PROVENANCE_1.2.38.md). No emulator or simulator was launched. The iOS Simulator archive cannot be installed on an iPhone.

The pilot uses device-only storage. Organization login, shared workspace, central deletion and cross-device recovery remain unavailable. Consent, retention, model rights, distribution and incident procedures need institute approval. Apple signing and hosted CI remain open. See [organization readiness](PRODUCTION_READINESS.md).
