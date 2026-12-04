# Afterword 1.2.6 engineering candidate

Version 1.2.6 is a candidate for synthetic-data evaluation. It is not an institute-approved production release. The latest published release is [v1.2.5](https://github.com/dgexplores/afterword-meeting-recorder/releases/tag/pilot-v1.2.5) until the verified local fallback bundle is published.

## Changes

- Offline model readiness now checks that every required model file exists and is non-empty. Installation and rollback use fresh filesystem directory handles so moving a model directory cannot mutate the shared destination path.
- Android versionCode and iOS build number are 19. The shared app version is 1.2.6.

## Verification

- iPhone 18 Pro Simulator / iOS 27.2: Release build, ad hoc signature check, clean installation and bundled offline smoke passed. The short English sample measured 0% WER; the synthetic two-speaker English sample measured 15% WER with 128 timed words. Encrypted-audio integrity, interrupted encrypted-partial recovery, and meeting-deletion cache checks passed.
- iPhone 18 Pro Simulator / iOS 27.2: a required encoder file was truncated to zero bytes. Relaunch restored the model pack and the full two-speaker offline smoke passed.
- Android API 36 emulator: Release APK built with the local debug signing key, installed cleanly, and passed the full Android smoke workflow. It measured 0% WER on the short English sample and 24% WER on the synthetic two-speaker English sample with 130 timed words. Encrypted-audio integrity, interrupted encrypted-partial recovery, and meeting-deletion cache checks passed.
- Android API 36 emulator: a required encoder file was truncated to zero bytes. The app restored the model pack, completed the full offline smoke, and left no rollback directory.
- Android API 36 emulator: installed the published v1.2.5 APK, created a device-local profile, and updated in place to v1.2.6. Android accepted the update with the same pilot signing certificate; the app data directory and both sample meetings were retained.
- The candidate APK's signing certificate matches the actual published v1.2.5 APK (SHA-256 `abd1d014fcaa16027475109368b15e4821deb93ad8b67eac9bea7be563e6d411`).
- TypeScript typecheck, all 4 server tests, Expo Doctor (20/20), dependency audit (0 vulnerabilities), Android Release build, iOS Simulator Release build, code-signature validation, and `git diff --check` passed.

These synthetic English checks measure only the bundled clips on simulators. They do not demonstrate acceptable accuracy for actual English, Hindi, Hinglish, accents, noisy rooms, names, or long meetings. The Android WER result in particular needs human review against representative recordings before any real-meeting use.

## Still required before production use

- Restore GitHub Actions runner access. Recent runs fail before runner startup because of the account payment/spending-limit restriction.
- Obtain a physical Android phone and iPhone for recording, playback, backgrounding, interruptions, long-session recovery, battery/heat, and accessibility checks. The iOS artifact is Simulator-only.
- Evaluate representative, consented institute meetings against institute-approved transcription and speaker-attribution acceptance limits, and improve the models or review workflow if they miss those limits.
- Obtain institute approval for participant consent, retention/deletion, sharing, device management, device-only recovery, collaborator access, and signing-key custody.
- Restore hosted CI or complete the documented local fallback release process. Validate both platforms on physical devices before real-meeting use.

Keep evaluation to synthetic data until these gates pass. Review transcript wording, speaker attribution, summaries, and follow-ups before sharing.
