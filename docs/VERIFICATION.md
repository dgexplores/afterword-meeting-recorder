# Android verification

**Date:** 2 December 2026. **Scope:** Android handoff only; iOS work is deferred at the user's direction. No real meeting audio was used.

## Verified

- `npm run typecheck` passed.
- `npm test` passed (4/4 server tests).
- `npx expo-doctor` passed (20/20 checks) after clean Continuous Native Generation.
- `npm audit` and `npm audit --omit=dev` both report zero vulnerabilities. The compatible `cross-spawn` update is locked at 7.1.2.
- `npx expo prebuild --clean --platform android` and Android Release builds passed. The full clean native build completed successfully; a later incremental build after a small results-label fix also passed.
- The current APK is about 382 MB, package `com.afterword.meetings` v1.0.0, minimum API 24, target API 36. It contains `armeabi-v7a`, `arm64-v8a`, `x86`, and `x86_64` libraries. `apksigner verify` passed with APK Signature Scheme v2; `unzip -t` found no archive errors.
- The current APK installed and passed its bundled offline smoke on ARM64 Android 9/API 28 (2 GB AVD) and Android 16/API 36 (4 GB AVD). Both runs completed the short English clip at 0% WER (1 speaker, 11 timed words) and the two-speaker English clip at 24% WER (2 speakers, 131 timed words on API 28 and 130 on API 36). The smoke checks transcription, diarization and word timing using synthetic bundled audio; it does not create or upload a meeting.
- Screenshots and filtered logs are available as `Afterword-Android-API28-stable-apk-smoke.png`, `Afterword-Android-API36-stable-apk-smoke.png`, and corresponding `*-logcat.txt` files in the handoff outputs.

The 24% WER on the synthetic meeting includes obvious word substitutions. A separate temporary Hindi-English TTS diagnostic using the same inference code scored 24% WER; its fixture was removed and is not part of the APK. These results prove the on-device pipeline runs, not that natural English, Hindi or Hinglish meetings are accurate enough to share without review.

The Android 9 emulator showed a System UI “not responding” prompt during its first cold boot. After pressing **Wait**, the app recovered and the final smoke passed on that configured AVD. Emulator startup is not a physical-device result.

## Still needed before a real institute pilot

- Test the current APK on physical Android 9 and newer phones, including the institute's lowest-memory device. API 24–27 and device-maker variants have not been checked.
- On physical phones, verify microphone permission, capture, lock-screen/background behavior, notification controls, pause/resume/stop, interruptions, storage, heat, battery, playback, sharing and Reduce Motion.
- Evaluate consented English, Hindi and Hinglish meetings against an agreed accuracy bar; review names, accents and code-switching. People can correct transcript text, but should check it before sharing.
- The profile and contacts are local labels, not authenticated accounts. Meetings do not sync between people or devices. Cross-meeting voiceprint recognition is not implemented; speakers are assigned manually per meeting.
- The APK is locally signed with a key different from the older pilot APK. It cannot update an install signed with that older key; future sideload updates must retain the same package ID and signing key. No Play Store or GitHub binary release was published.
- GitHub Actions run [46717226450](https://github.com/dgexplores/afterword-meeting-recorder/actions/runs/46717226450) was rejected before runner startup. Both required jobs had no steps; GitHub says recent payments failed or the spending limit needs to be increased. Hosted CI did not verify this build.
- Institute approval is still required for recording consent, retention, deletion, backup and sharing rules.

## Storage

The APK is about 382 MB. The bundled speech pack is about 241 MB compressed and 363 MB extracted; allow around 1 GB free on a phone for installation, first extraction, audio conversion, system overhead and recordings.
