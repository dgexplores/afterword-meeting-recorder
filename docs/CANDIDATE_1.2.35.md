# Afterword 1.2.35 engineering candidate

The candidate supports synthetic demonstrations and technical review. Institute approval and physical-device validation remain open.

## Changes

- When background recording setup fails and foreground setup succeeds, the recording screen explains the limitation. Leaving the app requests a pause and the user can resume or save on return.
- Briefs quote the matching sentence and can show multiple distinct actions from one turn. Transcript corrections preserve assignments and completion marks when there is one unambiguous match.
- Added automated coverage for brief extraction and action reconciliation.

## Evidence and limits

- Android versionCode 48 and iOS build 48. See [build provenance](BUILD_PROVENANCE_1.2.35.md).
- Native foreground/background behavior still requires physical-device verification. No emulator or simulator was launched.
- The pilot uses device-only storage. Organization login, shared workspace, central deletion, remote revocation and cross-device recovery are unavailable.
- Consent, retention, model rights, distribution and incident procedures require institute approval. Apple signing and hosted CI remain open. See [organization readiness](PRODUCTION_READINESS.md).
