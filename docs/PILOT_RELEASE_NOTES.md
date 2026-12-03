# Afterword 1.0.9 private engineering pilot

Afterword records meetings on-device and creates a source-linked speaker transcript, concise brief, and follow-up list. This update strengthens local-data handling by excluding iOS Documents from backups at launch and explicitly disabling Documents file sharing/open-in-place. It remains an institute evaluation build, not an institute-approved production release.

## Included

- **Android:** signed APK, version 1.0.9/versionCode 11, pilot key. Installable on Android 7/API 24 or later.
- **iOS:** version 1.0.9/build 11 Simulator archive. It is not installable on physical iPhone.
- **Source and handoff:** private GitHub source tag, release verification, privacy boundary, accessibility review, SHA-256 manifest, and workflow preview materials.

## Verified locally

- Android Release build from clean Expo native generation, Android 16/API 36 install and bundled offline synthetic speech smoke: short clip 0% WER; two-speaker clip 24% WER, 2 speakers, 130 timed words. Signing certificate matches the established pilot key.
- iOS Release Simulator build from clean Expo native generation; install, launch, and offline synthetic speech smoke on iPhone 18 Pro Simulator, iOS 27.2.
- In the iOS simulator, `Documents` has the `com.apple.MobileBackup` exclusion attribute; `UIFileSharingEnabled` and `LSSupportsOpeningDocumentsInPlace` are `false` in the built app.
- Typecheck, 4 project tests, Expo Doctor (20/20), production dependency audit, and diff whitespace check passed locally.

Synthetic English clips verify operation only. They do not establish real English, Hindi, or Hinglish accuracy. Review transcript, speaker attribution, brief, and actions before use or sharing.

## Pilot limits

- The iOS archive is simulator-only. Physical Android and iPhone recording, playback, backup/restore, interruption, screen-lock, battery, thermal, and recovery checks remain outstanding.
- Apple describes backup exclusion as guidance to the backup system, not a guarantee. Physical iCloud/Finder backup and restore behavior has not been verified. Backups made before this change may already contain meeting data.
- SQLite and audio files have no app-level encryption; the biometric lock protects the app UI, not the stored files from a user with device access.
- No representative institute accuracy set or agreed acceptance criteria have been evaluated.
- GitHub Actions could not start jobs because of the account billing/spending-limit block. Builds and checks above were performed locally; no hosted CI run passed.
- This is a device-local app. It has no institute sign-in, shared workspace, sync, centralized deletion, or account recovery. Institute approval for consent, retention, backups, sharing, and key custody is still required before real-meeting use.

## Before real-meeting use

1. Obtain institute approval for participant notice and consent, retention and deletion, device backup, sharing, and signing-key custody.
2. Validate on representative physical Android devices and an iPhone, including long recording, interruptions, playback, backup/restore, process recovery, battery, heat, and accessibility settings.
3. Evaluate consented English, Hindi, and Hinglish meetings against agreed transcription and speaker-attribution thresholds.
4. Restore hosted CI or use an institute-controlled runner and obtain passing build, smoke, and release workflow results.
