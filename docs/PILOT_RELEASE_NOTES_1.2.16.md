# Pilot release notes — 1.2.16

- Added cooperative cancellation for offline meeting processing, with progress messaging while an active native step winds down.
- Kept the original encrypted recording available when processing is cancelled or times out.
- Ensured teardown failures do not skip later recognizer, decrypted-audio, or temporary-wave cleanup steps.
- Added Android accessibility live announcements for errors, processing, and cancellation status.
- Added tab-list semantics and selected-tab state to the meeting desk navigation.
- Removed Android's unnecessary special overlay permission and added a Release workflow guard against it returning.
- Versioned this source as Android versionCode 29 and iOS build 29. Seven unit tests cover active and aborted checkpoints and cleanup continuation after a simulated teardown failure.
- Rebuilt Android and iOS Release candidates with Expo SDK 58.1.2 / React Native 0.88.2 and passed Android API 28/API 36 emulator and iPhone 18 Pro Simulator offline smoke checks.

This is an engineering candidate, not an approved institute pilot. Physical-device validation, hosted CI, and institute governance approval are still required. Cancellation remains cooperative: an active native processing call may finish before the stop takes effect.
