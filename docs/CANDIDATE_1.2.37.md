# Afterword 1.2.37 engineering candidate

This candidate supports synthetic demonstrations and supervised technical review. Institute approval and physical-device validation remain open.

## Changes

- A saved recording can be played before transcription and when no transcript is available.
- Playback keeps the decrypted file for the lifetime of the player. Closing the screen pauses playback and releases the temporary file, including when preparation finishes after the screen closes.
- Automated tests cover the playback lease lifecycle. Native playback and audio-session behavior still require device validation.

## Evidence and limits

Android versionCode and iOS build are 50. See [build provenance](BUILD_PROVENANCE_1.2.37.md). No emulator or simulator was launched. The iOS Simulator archive cannot be installed on an iPhone.

The pilot uses device-only storage. Organization login, shared workspace, central deletion and cross-device recovery remain unavailable. Consent, retention, model rights, distribution and incident procedures need institute approval. Apple signing and hosted CI remain open. See [organization readiness](PRODUCTION_READINESS.md).
