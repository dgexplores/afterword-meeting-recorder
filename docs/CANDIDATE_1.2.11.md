# Afterword 1.2.11 engineering candidate

Version 1.2.11 is an internal engineering candidate for institute evaluation. It is not a production-approved release.

## Changes

- Removed the former Whisper Base Hinglish fine-tune from the generated model pack. Hindi/Hinglish routes to the pinned Shruti model using the native Cactus runtime; English uses multilingual Whisper Base.
- Added a pinned English-only Whisper Base.en model for clips of ten seconds or less after the multilingual recognizer produced severe short-clip hallucinations on both platforms.
- Added native Cactus runtime integration for Android ARM64 and iOS device/simulator framework slices, with architecture fallbacks where Cactus is unavailable.
- Recorded model attributions, training-source review limits, and current validation boundaries in [model governance](MODEL_GOVERNANCE.md) and the [Shruti evaluation](SHRUTI_MODEL_EVALUATION.md).
- App version is 1.2.11; Android versionCode and iOS build number are 24.

## Local verification

- `npm run typecheck`, all 4 server tests, `git diff --check`, Python model-pack script compile, Android Release build, and iOS Simulator Release build passed locally.
- Android 16/API 36 emulator smoke passed: short English 9% WER, one speaker and 11 timed words; 86-second English meeting 24% WER, two speakers and 130 timed words; Adaptive language identification `en`; encrypted audio round-trip, abandoned-partial recovery, and deletion/cache cleanup passed.
- iPhone 18 Pro Simulator / iOS 27.2 smoke passed: short English 9% WER, one speaker and 11 timed words; 86-second English meeting 15% WER, two speakers and 128 timed words; Adaptive language identification `en`; encrypted audio round-trip, abandoned-partial recovery, and deletion/cache cleanup passed. Simulator only; no physical iOS installation was validated.
- Version 1.2.11/build 24 was verified in the regenerated Android APK and iOS Simulator app. The model pack is 227,039,004 bytes (SHA-256 `d01fe661706d000be0bd0a3e3fba0a552266cce2eeb8617ea549fe17c6b3daf3`); the 376 MiB Android APK SHA-256 is `c8c1e5c6ea6ea1228413fdb0ba5431b676902e5776e44a2934e2434f63905afc`. The iOS Simulator `.app` is 290 MiB. The APK currently has the Android debug certificate SHA-256 `fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c`, because the established pilot keystore and its signing variables are unavailable in this environment. The prior pilot APK used certificate `abd1d014fcaa16027475109368b15e4821deb93ad8b67eac9bea7be563e6d411`. Do not distribute this debug-signed APK as an update or replace the signing identity; the release APK must be rebuilt with the original keystore so existing device-only data remains updateable.

## Still required before institute production use

- Install the version 24 APK on a physical Android phone and validate long recording, playback, interruption/background recovery, and resource use. The phone has not paired with ADB yet.
- Install and exercise on a physical iPhone. No iPhone was available; signing/distribution credentials are not configured.
- Evaluate consented representative English, Hindi, and Hinglish institute recordings against institute-approved transcription and diarization thresholds. Synthetic checks are functional tests only.
- Obtain institute approval for participant consent, retention, deletion, device management, recovery and sharing; review Shruti/MUCS/Vaani provenance and terms.
- Restore GitHub Actions hosted-runner access; the account billing/spending limit previously blocked hosted CI before job steps.
- Restore access to the original Android pilot keystore and signing credentials before creating an installable update APK.

Do not use this candidate to record real institute meetings until those gates pass.
