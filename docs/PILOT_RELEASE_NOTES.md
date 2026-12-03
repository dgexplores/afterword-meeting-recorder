# Afterword 1.0.3 engineering pilot

**Status as of 3 December 2026:** local engineering build for evaluation with synthetic content. It is not an institute-approved production release. No Play Store, App Store, or GitHub binary release exists.

## Local artifacts

- **Android APK:** `Afterword-Android-pilot-v1.0.3.apk`, versionCode 5, signed with the established pilot key. It updated the same-key installation and passed offline English ASR, two-speaker diarization, and word-timing checks on an Android 9/API 28 emulator.
- **iOS Simulator:** `Afterword-iOS-v1.0.3-Simulator.zip`, version 1.0.3/build 5, installed and passed offline speech checks on the iPhone 18 Pro Simulator running iOS 27.2. This is not a physical iPhone install.
- SHA-256 manifests, screenshots, logs, and smoke results are alongside the binaries in the workspace `outputs/` folder. The artifacts are not committed to the repository.

## What changed

- Recording requires an on-device confirmation that participants were informed and recording is permitted under institute policy.
- The one-hour cap is enforced by the native recorder and automatically saves the resulting recording when the app receives the stop status.
- Local transcript processing, speaker attribution, and word timing remain on-device. The app still asks people to review names and wording before sharing.

## Pilot boundaries

The APK is about 382 MB and contains bundled local models. Synthetic speech checks show the pipeline runs: Android short English clip 0% WER and two-speaker English clip 24% WER; iOS Simulator results were 0% and 15% respectively. These clips do not establish real-meeting accuracy. English, Hindi, and Hinglish meeting performance has not been evaluated against an agreed acceptance threshold. A 54-second emulator capture was saved after the consent acknowledgement; no real meeting was recorded.

Profiles, contacts, transcripts, and recordings are device-local; they do not sync to an institute account. Participants must be assigned to diarized speakers manually. Afterword does not perform persistent voice recognition. Local artifacts require physical-device checks, institute approval for consent and data-handling rules, and approved signing-key custody before real institute meetings.

## Before an institute pilot

1. Restore GitHub Actions billing or configure a free self-hosted runner and obtain clean CI results. The latest run was blocked before starting because GitHub reported failed account payments or an exhausted spending limit.
2. Install on representative Android phones and a physical iPhone. Check recording, permissions, background and lock-screen behavior, pause/resume/stop, interruptions, save/recovery, playback, sharing, battery, heat, and Reduce Motion.
3. Evaluate consented English, Hindi, and Hinglish meetings and agree on acceptable transcript and speaker-attribution quality.
4. Approve participant notice, consent, retention, deletion, backup, sharing, device access, and custody of the Android signing key.

See [`VERIFICATION.md`](VERIFICATION.md) and [`ANDROID_DISTRIBUTION.md`](ANDROID_DISTRIBUTION.md) for build evidence and the current install path.
