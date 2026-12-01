# Android institute pilot handoff

**Status as of 2 December 2026:** private engineering handoff; no Play Store, App Store or GitHub binary release. Current work is Android-only; iOS is deferred.

## Local artifacts

- **Current Android APK:** `Afterword-Android-current-source-test.apk` is a clean-CNG SDK 58 Release build. It passed bundled offline English transcription, two-speaker diarization and timed-word checks on Android 9/API 28 and Android 16/API 36 emulators. It uses the local signing key.
- **Older signed APK:** `Afterword-Android-universal.apk` is from the earlier GitHub Actions build `03755e8`; its certificate SHA-256 is `abd1d014fcaa16027475109368b15e4821deb93ad8b67eac9bea7be563e6d411`. Keep the signing key in approved custody; never distribute its keystore.
- **Screenshots:** `Afterword-Android-API28-stable-apk-smoke.png` and `Afterword-Android-API36-stable-apk-smoke.png` show the self-test results. The demo video uses synthetic sample content.
- **Source:** private GitHub repository `dgexplores/afterword-meeting-recorder`. The APK and source archive are separate local handoff files; neither is a public release.

## Pilot boundaries

The APK is about 382 MB and contains bundled local models. The 24% WER on the synthetic two-speaker English clip shows noticeable recognition errors; no representative real meeting has been evaluated. Use synthetic examples until institute policy approves consent, retention, deletion, backup, device custody and sharing. People can review and edit transcript text before sharing.

Profiles and contacts are stored on the phone and are not sign-in. Meetings do not sync. Speaker names are assigned manually per meeting; persistent voice recognition is not implemented. Sharing uses the Android share sheet and requires the recorder to choose the recipient.

The current local signing key differs from the older pilot APK key. A clean install can use this current APK, but it cannot update an older-key installation. Sideload updates require the same package ID and signing key each time. GitHub Actions run [46717226450](https://github.com/dgexplores/afterword-meeting-recorder/actions/runs/46717226450) was blocked before runner startup by the account's reported payment/spending limit, so a GitHub-hosted update path is not active. No app binary has been published.

## Before inviting Android testers

1. Install the current APK on the institute's lowest-supported physical Android phone and verify the complete recording, background, lock-screen, pause/resume, stop/save and replay flow.
2. Review consented English, Hindi and Hinglish recordings with a human and agree on an acceptable transcript accuracy bar.
3. Exercise permissions, interruptions, Reduce Motion, storage, battery and heat on the actual device models.
4. Agree who owns the update signing key and store it securely. Do not uninstall an older-key build unless its local meeting data has been exported or backed up under institute policy.
5. Complete institute consent, retention, deletion and sharing rules before recording real meetings.

See [`VERIFICATION.md`](VERIFICATION.md) for exact checks and limitations.
