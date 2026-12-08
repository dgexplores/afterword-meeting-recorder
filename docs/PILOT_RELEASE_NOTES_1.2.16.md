# Pilot release notes — 1.2.16

- Added cooperative cancellation for offline meeting processing, with progress messaging while an active native step winds down.
- Kept the original encrypted recording available when processing is cancelled or times out.
- Versioned this source as Android versionCode 29 and iOS build 29. Added unit coverage for active and aborted cancellation checkpoints.

This is an engineering candidate, not an approved institute pilot. Android and iOS runtime checks for this change, physical-device validation, hosted CI, and institute governance approval are still required.
