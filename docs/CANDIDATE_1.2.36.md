# Afterword 1.2.36 engineering candidate

This candidate supports synthetic demonstrations and supervised technical review. Institute approval and physical-device validation remain open.

## Changes

- Recovery authenticates an encrypted copy and compares it with the original before removing a duplicate. Conflicting copies remain available for review.
- Two encrypted files with the same meeting ID are only deduplicated when their bytes match and the retained file authenticates.
- Startup cleanup now removes abandoned temporary language samples.
- Automated tests exercise the audio encryption and recovery comparison code with simulated file storage and Node AES-GCM. Native platform behavior still requires device validation.

## Evidence and limits

Android versionCode and iOS build are 49. See [build provenance](BUILD_PROVENANCE_1.2.36.md). No emulator or simulator was launched. The iOS Simulator archive cannot be installed on an iPhone.

The pilot uses device-only storage. Organization login, shared workspace, central deletion and cross-device recovery remain unavailable. Consent, retention, model rights, distribution and incident procedures need institute approval. Apple signing and hosted CI remain open. See [organization readiness](PRODUCTION_READINESS.md).
