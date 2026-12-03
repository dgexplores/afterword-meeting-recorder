# Afterword 1.0.8 private engineering pilot

Afterword records meetings on-device and creates a source-linked speaker transcript, concise brief, and follow-up list. This update improves accessibility labels and recording-screen text contrast. It remains an institute evaluation build, not an institute-approved production release.

## Included

- **Android:** signed APK, version 1.0.8/versionCode 10, pilot key. Installable on Android 7/API 24 or later.
- **iOS:** version 1.0.8/build 10 Simulator archive. It is not installable on physical iPhone.
- **Source and handoff:** private GitHub source tag, release verification, accessibility review, SHA-256 manifest, and prior workflow preview materials.

## Verified locally

- Android API 36 offline synthetic speech check: short clip 0% WER; two-speaker clip 24% WER, 2 speakers, 130 timed words. APK signature matches the established pilot certificate.
- iPhone 18 Pro Simulator (iOS 27.2) offline synthetic speech check: short clip 0% WER; two-speaker clip 15% WER, 2 speakers, 128 timed words.
- Typecheck, 4 project tests, Expo Doctor (20/20), production dependency audit (0 vulnerabilities), and diff whitespace check passed.
- Android TalkBack hierarchy and large-text layout were inspected; normal-text contrast on the recording note was corrected to 10.66:1. This is a focused accessibility review, not a full conformance audit.

Synthetic English clips verify operation only. They do not establish real English, Hindi, or Hinglish accuracy. Review transcript, speaker attribution, brief, and actions before use or sharing.

## Pilot limits

- No physical iPhone or physical-device release is included. Physical Android and iPhone recording, playback, interruptions, screen-lock, battery, thermal, and recovery checks remain outstanding.
- No representative institute accuracy set or agreed acceptance criteria have been evaluated.
- GitHub Actions could not start jobs because of the account billing/spending-limit block. Builds and checks above were performed locally; no hosted CI run passed.
- This is a device-local app. It has no institute sign-in, shared workspace, sync, centralized deletion, or account recovery. Institute approval for consent, retention, backups, sharing, and key custody is still required before real-meeting use.

## Before real-meeting use

1. Obtain institute approval for participant notice and consent, retention and deletion, device backup, sharing, and signing-key custody.
2. Validate on representative physical Android devices and an iPhone, including long recording, interruptions, playback, process recovery, battery, heat, and accessibility settings.
3. Evaluate consented English, Hindi, and Hinglish meetings against agreed transcription and speaker-attribution thresholds.
4. Restore hosted CI or use an institute-controlled runner and obtain passing build, smoke, and release workflow results.
