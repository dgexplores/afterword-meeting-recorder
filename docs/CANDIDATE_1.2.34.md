# Afterword 1.2.34 engineering candidate

**Status:** synthetic-data demonstration and supervised technical review only. Institute approval and physical-device validation remain open.

## Changes

- Brief highlights now quote the matching sentence rather than the entire transcript turn. A turn can contain multiple distinct follow-ups or decisions.
- When correcting a transcript, the app keeps assignments and completion marks only when a previous action maps unambiguously to one updated action. If tracking cannot be matched safely, the app asks the reviewer to check the follow-ups.
- Existing bulk deletion, interruption review, local storage and modal accessibility behavior remain available.

## Evidence and limits

- Android versionCode 47; iOS build 47. See [build provenance](BUILD_PROVENANCE_1.2.34.md) for exact checks and artifact hashes.
- No emulator, simulator or physical phone was launched. The iOS Simulator archive cannot be installed on an iPhone.
- The pilot is device-only. Organization login, roles, shared workspace, central retention and deletion, remote revocation and cross-device recovery are not implemented.
- Consent, retention, model rights, distribution and incident procedures need institute approval. Physical-device recording, playback, accessibility and speech quality still need validation. Apple signing and hosted CI remain open. See [organization readiness](PRODUCTION_READINESS.md).
