# Afterword 1.2.8 engineering candidate

Version 1.2.8 is a private synthetic-data evaluation candidate. It is not approved for institute production use.

## Changes

- Clarified Adaptive-language behavior in the app and README: longer recordings sample up to 20 seconds once, then use one recognizer throughout. Short clips retain the Hinglish-tuned model.
- The in-app synthetic speech check now presents a compact summary instead of printing the full sample transcript into the settings sheet.
- Release packaging includes Android R8 mapping and iOS Simulator dSYM symbol archives for later crash symbolication.
- Android versionCode and iOS build number are 21. The app version is 1.2.8.

## Verification

- Android API 36 emulator: pilot-key-signed Release APK installed in place over v1.2.7. The bundled Adaptive sample identified as `en`, measured 24% WER, and produced 2 speakers and 130 timed words. The short English clip measured 0% WER with 11 timed words. Encryption integrity, interrupted encrypted-partial recovery, and deletion of decrypted cache copies passed.
- iPhone 18 Pro Simulator / iOS 27.2: ad hoc signed Release build launched and passed the bundled smoke. The Adaptive sample identified as `en`, measured 15% WER, and produced 2 speakers and 128 timed words. The short English clip measured 0% WER with 11 timed words. Encryption integrity, interrupted encrypted-partial recovery, and deletion of decrypted cache copies passed.
- The Android release build produced an R8 mapping archive; the iOS simulator release build produced a dSYM archive. Both archives were packaged and included in the private prerelease with checksums.
- TypeScript typecheck, all 4 server tests, Expo Doctor (20/20), `npm audit --omit=dev` (0 vulnerabilities), clean Expo prebuild, Android Release build, iOS Simulator Release build, and `git diff --check` passed.

The [private prerelease](https://github.com/dgexplores/afterword-meeting-recorder/releases/tag/pilot-v1.2.8) contains the Android APK, iOS Simulator app archive, source snapshot, SHA-256 checksums, smoke evidence, Android R8 mapping archive, and iOS Simulator dSYM archive; all nine asset digests match the local files. Hosted GitHub Actions main run [47324402925](https://github.com/dgexplores/afterword-meeting-recorder/actions/runs/47324402925) and tag run [47324413764](https://github.com/dgexplores/afterword-meeting-recorder/actions/runs/47324413764) failed before any job steps, and build jobs were skipped. This matches the account spending-limit runner-startup restriction observed on earlier runs.

These checks use synthetic English clips only. They do not establish transcript or speaker accuracy for real institute meetings, Hindi/Hinglish, accents, noisy rooms, names, overlapping speech, or long sessions. Review all notes before sharing.

## Gates before institute use

- Validate recording, playback, backgrounding, interruptions, screen lock, process-death recovery, battery/heat, and accessibility on physical Android and iPhone hardware. Wireless debugging pairing has not yet connected a physical Android device; the iOS artifact remains Simulator-only.
- Evaluate representative, consented institute recordings against institute-approved transcript and speaker-attribution limits.
- Restore GitHub Actions runner access. The v1.2.8 release workflow has not been run on hosted GitHub Actions because the account spending limit prevents job startup.
- Obtain institute approval for consent, retention/deletion, device management, device-only recovery, sharing, and signing-key custody. The institute processing endpoint is not configured; transcription currently runs locally.
- Obtain physical iOS signing and distribution credentials before shipping an iPhone-installable build.

Keep this candidate on synthetic data until those gates pass.
