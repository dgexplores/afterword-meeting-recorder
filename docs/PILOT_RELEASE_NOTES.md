# Afterword 1.0.7 private engineering pilot

Afterword records meetings on-device and creates a source-linked, speaker-labelled transcript, concise brief, and follow-up list. This prerelease is for institute evaluation with synthetic content and controlled device checks. It is not an institute-approved production release. Do not use it to record real institute meetings until the institute approves participant notice, consent, retention, deletion, backup, sharing, device access, and key custody.

## Included

- **Android:** signed APK, version 1.0.7/versionCode 9. Sideload on Android 7.0/API 24 or later. It is signed with the established pilot key and can update an install signed by that same key.
- **iOS:** iOS Simulator app, version 1.0.7/build 9. This is a simulator build, not installable on a physical iPhone. A signed physical-device build is not included.
- **Source and handoff:** exact GitHub source tag, screen preview, pitch brief, README, and SHA-256 manifest.

## Verified locally

- Android Release APK built from clean Expo native generation and passed signature verification. On Android 16/API 36, bundled synthetic speech smoke passed: short clip 0% WER; two-speaker clip 24% WER, two speakers, 130 timed words. Background recording remained active with the biometric app lock enabled. API 28 capture was also checked; see `VERIFICATION.md` for limits.
- iOS Release Simulator app built from clean native generation, installed on iPhone 18 Pro Simulator (iOS 27.2), and passed bundled offline speech smoke: short clip 0% WER; two-speaker clip 15% WER, two speakers, 128 timed words.
- Typecheck, 4 project tests, Expo Doctor, and production dependency audit passed locally for the source build.

Synthetic English clips validate that local recording and speech processing run. They do not establish accuracy on real English, Hindi, or Hinglish meetings. Review every transcript, speaker label, summary, and action before use or sharing.

## Pilot limits

- Recordings and notes stay on one device; there is no institute sign-in, shared workspace, synchronization, centralized deletion, or account recovery.
- A physical Android/iPhone capture, playback, heat, battery, and long-session check has not been completed. The iOS package is simulator-only.
- GitHub Actions could not start jobs for this source because of the account billing/spending-limit restriction. Native builds and smoke checks above were performed locally; no hosted CI run passed.
- The previous private release `pilot-preview-2026-11-29` contains older artifacts. This release supersedes it for v1.0.7 evaluation; it does not supersede institute approval or physical-device testing.

## Before real-meeting use

1. Have the institute approve the recording notice, consent process, data retention and deletion, device/cloud backup, sharing, and signing-key custody.
2. Validate on representative physical Android phones and an iPhone, including long capture, interruptions, screen lock, playback, recovery, battery, heat, and accessibility settings.
3. Evaluate consented English, Hindi, and code-switched meetings against agreed transcription and speaker-attribution targets.
4. Restore hosted CI billing or configure an institute-controlled runner and obtain passing build, smoke, and release workflow results.
