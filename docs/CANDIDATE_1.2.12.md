# Afterword 1.2.12 work in progress

Version 1.2.12 / Android versionCode 25 / iOS build 25 is an internal engineering candidate. Android and iOS Simulator builds passed synthetic smoke. There is no compatible physical-iPhone build yet, and physical-device, real-speech and institute-approval gates remain outstanding; this is not approved for real meeting use.

## Changes

- Improved the on-device extractive meeting brief. It now ranks a representative point for each speaker in each minute, recognizes more English, Hindi and Hinglish decision/action/question/risk/disagreement cues, and avoids duplicate labels of the same category on one source turn.
- Every brief item remains linked to its source transcript turn. The app does not infer action owners or add generated facts.
- The Android manifest now blocks legacy shared-storage read/write permissions. Recordings remain in app-private storage; exports use the system share sheet. The native Android module no longer disables lint failures.

## Verification so far

- `npm run typecheck` passed after the summary change.
- The current dependency tree is pinned past the minimatch cache-poisoning advisory (GHSA-3924-r96c-gp9w): `npm ci` installed `minimatch` 11.0.10, `npm audit --omit=dev` reported 0 vulnerabilities, the full audit reported 0 vulnerabilities, all 4 server tests passed, `npm run typecheck` passed, and Expo Doctor passed 20/20 checks.
- A clean Expo prebuild and signed Android Release build passed. APK versionName/versionCode are 1.2.12/25; the pilot signing fingerprint is unchanged at `abd1d014fcaa16027475109368b15e4821deb93ad8b67eac9bea7be563e6d411`. APK SHA-256: `c8e6e842d9f8bbce0cc8da245f004a283835f168e55d4db48c76040428b8e727`.
- After removing the legacy storage permissions, a fresh signed Release APK was built at `android/app/build/outputs/apk/release/app-release.apk`: versionName/versionCode 1.2.12/25, pilot certificate SHA-256 unchanged (`abd1d014fcaa16027475109368b15e4821deb93ad8b67eac9bea7be563e6d411`), APK SHA-256 `293d1b952c478f8ef8f65cd7bc9d00fa2a323eb1db173b79174b47901a87f3c0`. `apksigner` verification and `zipalign` passed. Android 16/API 36 installed it over an existing Afterword install and launched `MainActivity` successfully; the app process stayed alive with no fatal exception. The merged manifest contains microphone and notification permissions and no external-storage permissions. Offline speech/recovery smoke was not repeated on this rebuild; the adjacent bullet records that earlier v1.2.12 build evidence.
- `:afterword-audio:lintRelease` now runs with the native module lint bypass removed and passed.
- The fresh Android 16/API 36 emulator smoke passed: Adaptive identified `en`; the 86-second synthetic meeting scored 24% WER with 2 speakers and 130 timed words; the short English clip scored 9% WER with 1 speaker and 11 timed words. Encrypted-audio integrity/decrypt round-trip, interrupted encrypted-partial recovery, meeting deletion and decrypted-cache cleanup passed. Synthetic audio only; no physical Android device was tested.
- A focused summary check passed for topic selection, source-turn links, decision/action/question cues, avoiding an action label on a question, and empty input. It compiled the summary module with the project TypeScript compiler and ran in Node; this is a narrow behavior check, not full UI/runtime validation.
- A clean Expo iOS prebuild and arm64 iPhone 18 Pro Simulator Release build passed on iOS 27.2 with ad hoc simulator signing. The 1.2.12/build 25 app launched and passed synthetic smoke: Adaptive identified `en`; the 86-second sample scored 15% WER with 2 speakers and 128 timed words; the short English clip scored 9% WER with 1 speaker and 11 timed words. Encrypted-audio integrity/decrypt round-trip, interrupted encrypted-partial recovery, meeting deletion, and decrypted-cache cleanup passed. The normal launch screen rendered and was visually inspected. This is simulator-only evidence.
- The iPhoneOS device build remains blocked: the bundled Cactus object still advertises iOS 27.2 while the app minimum is iOS 16.4. An older 4.0.0 archive has the same platform minimum; the public Sherpa/ONNX Shruti fallback failed the bundled synthetic English meeting check at 75% WER and returned no token timestamps. Runtime research and boundaries are recorded in [Shruti model evaluation](SHRUTI_MODEL_EVALUATION.md). The Simulator result does not validate a physical iPhone build.

## Gates carried forward

See [v1.2.11 candidate notes](CANDIDATE_1.2.11.md) and [current verification evidence](VERIFICATION.md). The unresolved gates include the iOS Cactus deployment-version mismatch, physical Android and iPhone checks, representative consented institute speech evaluation, institute privacy/model approval, and hosted CI access. Do not use either candidate for real institute meetings until these gates pass.
