# Afterword 1.1.0 private engineering pilot

Afterword records meetings on-device and creates a source-linked speaker transcript, concise brief, and follow-up list. This update cleans up abandoned temporary transcription audio and selected-text export files on app startup, in addition to the iOS local-data backup safeguards introduced in 1.0.9. It remains an institute evaluation build, not an institute-approved production release.

## Included

- **Android:** signed APK, version 1.1.0/versionCode 12, pilot key. Installable on Android 7/API 24 or later.
- **iOS:** version 1.1.0/build 12 Simulator archive. It is not installable on physical iPhone.
- **Source and handoff:** private GitHub source tag, release verification, privacy boundary, accessibility review, SHA-256 manifest, and workflow preview materials.

## Verified locally

- Android Release build from clean Expo native generation, Android 16/API 36 install and bundled offline synthetic speech smoke: short clip 0% WER; two-speaker clip 24% WER, 2 speakers, 130 timed words. Signing certificate matches established pilot key.
- iOS Release Simulator build from clean Expo native generation, iPhone 18 Pro Simulator (iOS 27.2) install/launch and offline synthetic speech smoke: short clip 0% WER; two-speaker clip 15% WER, 2 speakers, 128 timed words.
- On both simulators, startup removed the synthetic abandoned WAV, stale offline-check result, and selected-text export while preserving an unrelated cache file.
- iOS Simulator `Documents` has the `com.apple.MobileBackup` attribute; `UIFileSharingEnabled` and `LSSupportsOpeningDocumentsInPlace` are false in the built app.
- Typecheck, 4 project tests, Expo Doctor (20/20), production dependency audit (0 vulnerabilities), and diff check passed locally.

Synthetic English clips verify operation only. They do not establish real English, Hindi, or Hinglish accuracy. Review transcript, speaker attribution, brief, and actions before use or sharing.

## Pilot limits

- The iOS archive is simulator-only. Physical Android and iPhone recording, playback, backup/restore, interruption, screen-lock, battery, thermal, and recovery checks remain outstanding.
- Apple describes backup exclusion as guidance, not a guarantee. Physical iCloud/Finder backup and restore behavior has not been verified. Backups made before the 1.0.9 safeguard may already contain meeting data.
- SQLite and audio files have no app-level encryption; the biometric lock protects the app UI, not stored files from a user with device access.
- No representative institute accuracy set or agreed acceptance criteria have been evaluated.
- GitHub Actions could not start jobs because of the account billing/spending-limit block. Builds and checks above were performed locally; no hosted CI run passed.
- This is a device-local app. It has no institute sign-in, shared workspace, sync, centralized deletion, or account recovery. Institute approval for consent, retention, backups, sharing, and key custody is still required before real-meeting use.

## Before real-meeting use

1. Obtain institute approval for participant notice and consent, retention and deletion, device backup, sharing, and signing-key custody.
2. Validate on representative physical Android devices and an iPhone, including long recording, interruptions, playback, backup/restore, process recovery, battery, heat, and accessibility settings.
3. Evaluate consented English, Hindi, and Hinglish meetings against agreed transcription and speaker-attribution thresholds.
4. Restore hosted CI or use an institute-controlled runner and obtain passing build, smoke, and release workflow results.
