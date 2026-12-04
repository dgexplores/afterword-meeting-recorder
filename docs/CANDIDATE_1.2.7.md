# Afterword 1.2.7 engineering candidate

Version 1.2.7 is a private synthetic-data evaluation candidate. It is not approved for institute production use.

## Changes

- Adaptive mode now samples up to 20 seconds of a longer recording to identify its language before selecting the English or Hindi/Hinglish recognizer. The temporary sample and full decoded WAV are removed after processing.
- Android uses Sherpa's bundled Whisper language-identification engine through a small native bridge; iOS uses the Expo Sherpa binding.
- Android versionCode and iOS build number are 20. The app version is 1.2.7.

## Verification

- Android API 36 emulator: pilot-key-signed Release APK installed in place over v1.2.6. The bundled Adaptive sample identified as `en`, measured 24% WER, and produced 2 speakers and 130 timed words. The short English clip measured 0% WER with 11 timed words. Encryption integrity, interrupted encrypted-partial recovery, and deletion of decrypted cache copies passed.
- iPhone 18 Pro Simulator / iOS 27.2: ad hoc signed Release build launched and passed the bundled smoke. The bundled Adaptive sample identified as `en`, measured 15% WER, and produced 2 speakers and 128 timed words. The short English clip measured 0% WER with 11 timed words. Encryption integrity, interrupted encrypted-partial recovery, and deletion of decrypted cache copies passed.
- Clean Expo prebuild passed for Android and iOS. Android Release APK and iOS Simulator Release app were rebuilt from the fresh native projects.
- TypeScript typecheck, all 4 server tests, Expo Doctor (20/20), `npm audit --omit=dev` (0 vulnerabilities), and `git diff --check` passed.

These checks establish only that the included synthetic English recordings run through the pipeline on the tested simulator/emulator. They do not establish transcription or speaker accuracy for institute meetings, Hindi/Hinglish, accents, noisy rooms, names, overlapping speech, or long sessions. Review every transcript and follow-up before sharing.

## Gates before institute use

- Run and verify Android and iOS recording, playback, backgrounding, interruptions, screen lock, process-death recovery, battery/heat, and accessibility on physical devices. A physical iPhone and Android phone are not connected in this build environment.
- Evaluate representative, consented institute recordings against acceptance limits set by the institute. The hosted GitHub Actions runner is currently unavailable due to the repository account billing/spending limit; restore it and pass the workflow before widening distribution.
- Obtain institute approval for consent, retention/deletion, device management, device-only recovery, sharing, and signing-key custody. The institute processing endpoint is not configured; transcription currently runs locally.
- Prepare physical iOS signing and distribution credentials before shipping an iPhone-installable build. The current iOS artifact is Simulator-only.

Keep this candidate on synthetic data until those gates pass.
