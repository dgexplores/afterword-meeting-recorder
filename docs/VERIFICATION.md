# Current verification

## Current source work: v1.2.15

Version 1.2.15 / Android versionCode 28 / iOS build 28 removes the unused in-app remote-processing path. Android Release builds remove the `INTERNET` permission; debug builds keep it for Metro. Android uses Shruti/Cactus for Hindi/Hinglish; iOS uses the pinned Shruti Sherpa ONNX Moonshine Hindi pack; both use bundled Whisper ONNX paths for English. This remains an engineering candidate, not approved for real institute meetings.

- `npm run typecheck`, all 4 server tests, Expo Doctor (20/20), and `npm audit --omit=dev` passed; production dependency audit reported 0 vulnerabilities.
- Android Release APK rebuilt after the accessibility source updates, aligned, and pilot-key signed with established certificate SHA-256 `abd1d014fcaa16027475109368b15e4821deb93ad8b67eac9bea7be563e6d411`; verified package permissions do not include `android.permission.INTERNET`. The earlier APK passed API 36 smoke: adaptive English 24% WER, 2 speakers, 130 timed words; short English 9% WER, 11 timed words; FLEURS Hindi Cactus 30% WER, 32 timed words; encryption/decryption, interrupted-partial recovery, and deletion/cache cleanup passed. Runtime smoke was not repeated on the refreshed APK.
- Current iPhoneOS ARM64 unsigned Release and iOS Simulator Release builds succeeded with minimum iOS 16.4. The generated plist sets `NSAllowsArbitraryLoads=false` and contains no localhost or local-network exceptions. The rebuilt Simulator app was installed and passed smoke on iPhone 18 Pro Simulator/iOS 27.2: English meeting 15% WER with two speakers and 128 timed words; short English 9% WER and 11 timed words; Hindi Moonshine 23% WER with one window-level time range; encrypted-audio round-trip, interrupted-partial recovery, and deletion/cache cleanup. These results verify the Simulator app only.
- Model archives have unique membership and pinned hashes recorded in [candidate notes](CANDIDATE_1.2.15.md). Moonshine scored 18.1% micro-WER across 504 words on first-20 FLEURS Hindi read-speech clips; this does not measure institute conversation or Hinglish.
- Android/iOS CI workflows require platform-specific smoke on pinned FLEURS Hindi input. The accessibility-source hosted run [47683039213](https://github.com/dgexplores/afterword-meeting-recorder/actions/runs/47683039213) failed before workflow steps; all release jobs were skipped. Run [47664100529](https://github.com/dgexplores/afterword-meeting-recorder/actions/runs/47664100529) reported failed account payments or an Actions spending-limit restriction. Hosted validation remains unverified, including the Release permission assertion. The shipped app has no remote-processing code path; Android Release builds remove `INTERNET` while debug builds retain it for Metro. iOS App Transport Security rejects cleartext HTTP and has no localhost or local-network exception; native system features may still open HTTPS links.
- Android emulator and iOS Simulator were shut down after checks. This Mac has no Apple code-signing identity (`security find-identity` reports zero valid identities) and no physical iPhone. Physical Android/iPhone recording and playback, consented institute speech acceptance, institutional model/license and privacy approval, Apple signing, and hosted CI remain open. No release tag or store publication was made.

See [v1.2.15 candidate notes](CANDIDATE_1.2.15.md). These checks do not make the app production approved.

## Historical source candidate: v1.2.11

- Source app version 1.2.11 / Android versionCode 24 / iOS build 24. The former Whisper Base Hinglish fine-tune is removed; current Hindi/Hinglish processing uses Shruti/Cactus, with Whisper Base for English and Whisper Base.en for short English clips. See [candidate notes](CANDIDATE_1.2.11.md) and [model governance](MODEL_GOVERNANCE.md).
- Local checks passed: TypeScript typecheck; 4/4 server tests; Expo Doctor 20/20; production dependency audit 0 vulnerabilities; Android and iOS Simulator Release builds; `git diff --check`; signed Android emulator install/update and first-run model setup.
- Android API 36 synthetic offline smoke passed on the pilot-signed APK: short English 9% WER, 1 speaker, 11 timed words; 86-second English meeting 24% WER, 2 speakers, 130 timed words; language identification `en`; encrypted audio integrity, interrupted partial recovery, deletion and decrypted-cache cleanup passed. APK SHA-256 `e3d6c70250550419393fcc007613bfe34e3ae091960af85ccb509e84f18f79a8`; signer SHA-256 `abd1d014fcaa16027475109368b15e4821deb93ad8b67eac9bea7be563e6d411` matches the established pilot key.
- iPhone 18 Pro Simulator / iOS 27.2 smoke passed for the previous source build with the same model pack: short English 9% WER; 86-second English meeting 15% WER, 2 speakers, 128 timed words; language identification `en`; encrypted integrity, recovery and deletion checks passed. The v1.2.11 current-source iOS Simulator Release rebuild also succeeded. No physical iPhone runtime was tested.
- Generic iPhoneOS ARM64 compilation succeeded and the app executable declares minimum iOS 16.4, but Xcode warned that bundled Cactus object `cactus.cpp.o` was built for iOS 27.2. `vtool` confirmed the archive's object metadata; the published 4.1.0–4.1.4 iOS archives also report 27.2. The matching runtime source is not available in the artifact repository, and current engine source has an incompatible C API. This phone-target binary is not a signed/distributable artifact and was not runtime-tested. Keep iPhone distribution blocked until the vendor provides a compatible source/build and physical-device checks pass.
- The release workflow now has a dedicated iPhone runtime job and makes pilot publication depend on it. It checks the Cactus object minimum, then builds an unsigned generic iPhoneOS ARM64 Release app and verifies the app architecture and deployment target. On the current archive, the metadata guard was run locally and correctly rejects iOS 27.2 versus 16.4, so the device build is not reached. YAML parsing, `actionlint` (ignoring only the repository's existing custom `xcode-27` runner label), and `git diff --check` pass. The hosted workflow has not run because GitHub runner jobs were blocked before steps started.
- A diagnostic evaluation of the app's bundled multilingual Whisper Base fallback on 20 Google FLEURS Hindi validation clips scored 100.6% micro-WER. Because the output frequently used Roman script while references use Devanagari, this is a strict exact-script score; examples also included English translations and unrelated text. Do not route iPhone Hindi/Hinglish to this fallback as a substitute for Shruti. See [speech model evaluation](SHRUTI_MODEL_EVALUATION.md).
- The FLEURS Hindi fallback check now has a Python 3.12 reproduction script, pinned dependency file, pinned dataset revision, and checked-in per-sample result records. Re-running one clip with the new script reproduced 100.0% WER on the same reference/hypothesis; the full 20-sample report is preserved under `docs/evidence/`.
- The private [v1.2.11 engineering prerelease](https://github.com/dgexplores/afterword-meeting-recorder/releases/tag/pilot-v1.2.11) contains the Android APK, iOS Simulator zip, candidate/release notes, and SHA-256 manifest. GitHub asset digests match the locally built files. Tag Actions run [47394732326](https://github.com/dgexplores/afterword-meeting-recorder/actions/runs/47394732326) failed before job steps started; Android/iOS build and publish jobs were skipped. No hosted checks executed.
- Still outstanding: physical Android/iPhone checks; representative consented institute speech accuracy; institute approval of consent, retention, deletion, sharing and device access; Shruti/MUCS/Vaani provenance review; hosted CI and iOS phone signing. Do not use this candidate for real institute meetings until those gates pass.

## v1.2.9 candidate and local release evidence

- Version 1.2.9 / Android versionCode 22 / iOS build 22 is a private synthetic-data evaluation candidate, not an institute-approved production release.
- Adaptive-language guidance now explains language identification near the start of longer recordings followed by one recognizer over the full recording. Speech settings expose third-party model sources and identify the outstanding Hinglish training-corpus licence review.
- Android API 36 Release APK, signed by the established pilot key, passed install/update and bundled offline smoke: Adaptive English identified as `en`, 24% WER, 2 speakers and 130 timed words; short English 0% WER and 11 timed words. Encrypted audio integrity, interrupted encrypted-partial recovery and meeting-deletion cache checks passed.
- iPhone 18 Pro Simulator / iOS 27.2 ad hoc signed Release build passed bundled offline smoke: Adaptive English identified as `en`, 15% WER, 2 speakers and 128 timed words; short English 0% WER and 11 timed words. Encryption, recovery and cache-deletion checks passed. iOS remains Simulator-only.
- TypeScript typecheck, all 4 server tests, Expo Doctor (20/20), dependency audit (0 vulnerabilities), clean Expo prebuild, Android/iOS Release builds and `git diff --check` passed locally.
- The [v1.2.9 private prerelease](https://github.com/dgexplores/afterword-meeting-recorder/releases/tag/pilot-v1.2.9) is published with 11 assets; every uploaded SHA-256 digest matches its verified local file. GitHub Actions main run [47362561957](https://github.com/dgexplores/afterword-meeting-recorder/actions/runs/47362561957) and tag run [47362574966](https://github.com/dgexplores/afterword-meeting-recorder/actions/runs/47362574966) failed before job steps ran; the native build jobs were skipped. No hosted checks executed.
- Physical-device recording/playback, representative institute accuracy, institute approval, hosted GitHub Actions, physical iOS signing and the Hinglish training-corpus licensing review remain open. See [v1.2.9 candidate notes](CANDIDATE_1.2.9.md) and [model governance](MODEL_GOVERNANCE.md).

## Historical v1.2.8 candidate and local release evidence

- Version 1.2.8 / Android versionCode 21 / iOS build 21 is a private synthetic-data evaluation candidate, not an institute-approved production release.
- Adaptive mode uses a bounded first-20-second language-identification sample for longer recordings, then one recognizer for the full meeting; short clips use the Hinglish-tuned recognizer. The settings smoke report is compact and no longer displays sample transcript text.
- Android API 36 clean emulator/update smoke passed. Adaptive synthetic English: `en`, 24% WER, 2 speakers and 130 timed words; short English: 0% WER, 1 speaker and 11 timed words. Encryption integrity, interrupted encrypted-partial recovery, and deletion-cache checks passed.
- iPhone 18 Pro Simulator / iOS 27.2 signed Release smoke passed. Adaptive synthetic English: `en`, 15% WER, 2 speakers and 128 timed words; short English: 0% WER, 1 speaker and 11 timed words. Encryption integrity, interrupted encrypted-partial recovery, and deletion-cache checks passed.
- Android APK is pilot-key signed and retains the established certificate. Android R8 mapping and iOS Simulator dSYM symbols are packaged for crash symbolication. The iOS app remains Simulator-only.
- Typecheck, 4 server tests, Expo Doctor (20/20), production dependency audit (0 vulnerabilities), clean prebuild, Android/iOS Simulator Release builds, smoke checks, and `git diff --check` passed locally.
- Physical-device recording/playback, representative institute accuracy, hosted GitHub Actions, and institute approval remain open. See [v1.2.8 candidate notes](CANDIDATE_1.2.8.md). Do not use for real institute meetings until the institute approves and those gates pass.

## Historical v1.2.7 candidate and local release evidence

- Version 1.2.7 / Android versionCode 20 / iOS build 20 is a synthetic-data evaluation candidate, not an institute-approved production release.
- Adaptive transcription identifies language from a maximum 20-second temporary WAV sample on both platforms. iOS uses the bundled Sherpa Expo language identifier; Android uses a small native bridge to the same Sherpa engine. The temporary sample is removed after processing.
- iPhone 18 Pro Simulator / iOS 27.2: ad hoc signed Release build, launch, and full smoke passed. Adaptive language identification returned `en`; short English WER was 0%; the two-speaker synthetic English meeting measured 15% WER with 128 timed words. Encrypted audio integrity, interrupted encrypted-partial recovery, and deletion-cache checks passed.
- Android API 36 emulator: pilot-key-signed Release APK installed in place over the prior v1.2.6 app. Adaptive language identification returned `en`; short English WER was 0%; the two-speaker synthetic English meeting measured 24% WER with 130 timed words. Encrypted audio integrity, interrupted encrypted-partial recovery, and deletion-cache checks passed.
- TypeScript typecheck, all 4 server tests, Expo Doctor (20/20), dependency audit (0 vulnerabilities), clean Expo prebuild for both platforms, Android Release build, iOS Simulator Release build, and `git diff --check` passed.
- Physical Android and iPhone validation, representative real-meeting accuracy, hosted CI, and institute policy approval remain open. This candidate is not cleared for real institute meeting use. See [v1.2.7 candidate notes](CANDIDATE_1.2.7.md).

## v1.2.6 candidate and local release evidence

- Version 1.2.6 / Android versionCode 19 / iOS build 19 is a synthetic-data evaluation candidate. It is not an institute-approved production release.
- Model-pack recovery now rejects empty required files and uses fresh filesystem directory handles for each move. iOS Simulator and Android API 36 zero-byte model corruption tests both restored the model pack and passed the bundled offline smoke.
- iPhone 18 Pro Simulator / iOS 27.2 Release build and smoke passed (0% short-clip WER; 15% two-speaker WER, 128 timed words). Android API 36 Release APK build and full smoke passed (0% short-clip WER; 24% two-speaker WER, 130 timed words). Audio integrity, interrupted encrypted-partial recovery, and meeting-deletion cache assertions passed on both.
- The local Android Release APK matches the established pilot signing certificate and the actual published v1.2.5 APK. On Android API 36, the published v1.2.5 APK accepted an in-place update to v1.2.6; the data directory, local profile and two sample meetings remained available afterward.
- TypeScript typecheck, all 4 server tests, Expo Doctor (20/20), dependency audit (0 vulnerabilities), Android Release build, iOS Simulator Release build, signature validation, and `git diff --check` passed. The iOS app is Simulator-only.
- At v1.2.6, the GitHub Actions push run failed before hosted jobs start because of the repository owner's account billing/spending-limit restriction. Physical-device checks, representative accuracy validation and institute approval remained open. This candidate was not ready for production or real-meeting use.
- See [v1.2.6 candidate notes](CANDIDATE_1.2.6.md) for complete evidence and gates. The private prerelease is available at [pilot-v1.2.6](https://github.com/dgexplores/afterword-meeting-recorder/releases/tag/pilot-v1.2.6).

## Main branch build-integrity hardening

- `tools/prepare_offline_models.py` verifies the Whisper Base checkpoint (`ed3a0b6b1c0edf879ad9b11b1af5a0e6ab5db9205f891f668f8b0e6c6326e34e`), the Whisper Base Hinglish safetensors checkpoint (`9a8ebe03ab89ffc610ca0d724fcaa68ef229b32f1cfa2e766f58eac45019741c`), the upstream speaker-segmentation archive (`24615ee884c897d9d2ba09bb4d30da6bb1b15e685065962db5b02e76e4996488`), and the 3D-Speaker embedding (`f1ee61be04000b50392a63442e5dd9feaea7e81dddd494d3647cf1c3d88a1498`) before packaging. The generated model-pack SHA-256 is `177018d353d0424b61d5838dc7acb23226b846a3fcfc8eb972ad49431041a819`.
- GitHub's `checks` job now runs `npm audit --omit=dev` as part of the standard workflow. The same audit passed locally with 0 vulnerabilities; the workflow YAML parsed and the model-pack script compiled.
- A clean model-pack build completed in isolated Python 3.12.13 with pinned requirements. Re-exported encoder files differ in SHA-256 from the previously installed pack, but their CPU ONNX Runtime KV outputs were exactly equal for the bundled 8-second English clip (maximum absolute difference 0.0). The regenerated base decoder, Hinglish decoder, token, segmentation, and speaker-embedding files match the previously installed pack. This verifies runtime output on the tested sample; it does not claim bit-identical export files or wider accuracy equivalence.
- Clean Android 16/API 36 and iPhone 18 Pro Simulator/iOS 27.2 installs both passed the bundled offline smoke and per-meeting cache deletion checks. See [v1.2.4 candidate evidence](CANDIDATE_1.2.4.md).
- At the time of the v1.2.4/v1.2.5 commits, GitHub Actions failed before runner startup because of the account payment/spending-limit restriction. Local Release builds and checks were used; hosted CI remained outstanding.
- After the v1.2.5 tag, static review found and fixed two workflow defects on `main`: the iOS smoke parser expected an obsolete result string, and release publication could not update an existing local fallback prerelease. YAML and embedded shell scripts parse, and the updated iOS match was checked against the simulator's actual smoke result. Hosted execution remains unverified.

## v1.2.3 meeting deletion cache fix

- Android 1.2.3 / versionCode 16 was installed over the previous app on Android 16/API 36. Offline smoke passed: short English 0% WER; two-speaker English 24% WER, 130 timed words; encrypted-audio round-trip; abandoned encrypted-partial recovery; and deletion of a meeting's recording, database row, and playback/transcription/upload decrypted cache copies while retaining a neighboring meeting cache.
- iOS 1.2.3 / build 16 Release Simulator app built, ad hoc signed, installed, and launched. Offline smoke passed: short English 0% WER; two-speaker English 15% WER, 128 timed words; encrypted-audio round-trip; abandoned encrypted-partial recovery; and the same meeting-deletion cache regression check.
- Updated source passed TypeScript typecheck, all 4 server tests, Expo Doctor (20/20), production dependency audit (0 vulnerabilities), and `git diff --check`. Android APK signature verified against the established pilot certificate. iOS Simulator archive passed ZIP integrity and code-signature checks.
- [v1.2.3 private release](https://github.com/dgexplores/afterword-meeting-recorder/releases/tag/pilot-v1.2.3) contains Android and Simulator builds, source, checksums, and smoke evidence.

These results are local emulator and Simulator evidence. Physical-device, institute approval, representative accuracy, and hosted CI gates below remain open. They do not make this a production release.

## v1.2.2 privacy-copy candidate

- Android 1.2.2 / versionCode 15 was installed over the previous emulator app. Offline smoke passed: short English sample 0% WER; two-speaker sample 24% WER, 130 timed words; encrypted audio integrity/decrypt round-trip and abandoned encrypted-partial recovery passed.
- iOS 1.2.2 / build 15 Release Simulator app was built, installed, and launched. Offline smoke passed: short English sample 0% WER; two-speaker sample 15% WER, 128 timed words; encrypted audio integrity/decrypt round-trip and abandoned encrypted-partial recovery passed.
- Updated source passed TypeScript typecheck, all 4 server tests, Expo Doctor (20/20), production dependency audit (0 vulnerabilities), and `git diff --check`.
- Android APK signature and iOS ad hoc Simulator signature verified. This iOS artifact is not for physical iPhone installation.
- Updated consent and profile wording explains separately encrypted saved audio and temporary app-cache decryption during playback/processing.

The device, institute approval, representative accuracy, and hosted CI gates below remain open. These local checks do not make this a production release.

## Historical v1.2.5 candidate evidence

The v1.2.5 candidate was published on 4 December 2026 at Android versionCode 18 / iOS build 18. The newer v1.2.9 candidate and current production gates are documented at the top of this file.

The [v1.2.5 private release](https://github.com/dgexplores/afterword-meeting-recorder/releases/tag/pilot-v1.2.5) contains the APK, Simulator archive, matching source snapshot, checksum manifest, smoke evidence, and release notes. See [candidate notes](CANDIDATE_1.2.5.md) for the scope and limitations.

- Offline model installation validates the complete staged model set before changing the installed copy. A failed replacement restores the previous directory; startup repair also restores a prior model set left in the rollback location if the app process was stopped during replacement.
- The Android smoke helper now recognizes the app's completion marker. The app emits this marker only after speech, encrypted-audio integrity, interrupted-partial recovery, and meeting-deletion cache assertions complete. The helper's revised wait path was syntax-checked but not rerun against this exact candidate.
- On iPhone 18 Pro Simulator, deleting a required installed model file and relaunching restored the complete eight-file model pack to persistent Documents storage, removed temporary extraction cache, and completed the bundled speech smoke.
- Fresh clean-install checks on the published Android 16/API 36 and iPhone 18 Pro Simulator/iOS 27.2 builds passed synthetic English speech, two-speaker separation, word timing, encrypted-audio, interrupted-save recovery, and meeting-deletion cache checks.

## 1.2.1 candidate evidence

- Android Release APK built with the established pilot signing key and installed as an update on Android 16/API 36. The app's bundled offline smoke passed from a cold launch: short English clip 0% WER, 1 speaker, 11 timed words; two-speaker English meeting 24% WER, 2 speakers, 130 timed words; abandoned encrypted partial recovery passed; encrypted audio integrity and decrypt round-trip passed. Saved meeting audio remains `.m4a.enc`. The private [release](https://github.com/dgexplores/afterword-meeting-recorder/releases/tag/pilot-v1.2.1) includes the APK and smoke log.
- iOS version 14 Release Simulator build completed with ad hoc signing and launched over the prior Simulator install. Smoke passed: short English clip 0% WER, 1 speaker, 11 timed words; two-speaker English meeting 15% WER, 2 speakers, 128 timed words; abandoned encrypted partial recovery passed; encrypted audio integrity and decrypt round-trip passed. No `.partial` files remained; the encrypted database has no plaintext SQLite header. The private [release](https://github.com/dgexplores/afterword-meeting-recorder/releases/tag/pilot-v1.2.1) includes the Simulator archive and smoke output.
- Android UI hierarchy collection can crash its own `uiautomator` process on this emulator; app launch and speech/recovery checks completed successfully. The release helper was adjusted to ignore test-service crashes unless the crash names the Afterword process, recognize the app's privacy-check screen, and require the recovery assertion.
- These are simulator/emulator results, not physical-device validation. iOS ad hoc Simulator signing is not App Store or device distribution signing.

## Source and automated checks

- `npm run typecheck` passed.
- `npm test` passed 4/4 project tests.
- `npx expo-doctor` passed 20/20 checks.
- `npm audit --omit=dev` reported 0 vulnerabilities.
- `git diff --check` passed.

## Earlier Android verification

- Candidate 1.2.0 Release APK built and installed over the existing 1.1.0 app on Android 16/API 36. The established pilot signing certificate is unchanged. The app opened the existing profile and recordings after upgrade. The local database migrated to `afterword-secure.db`; the plaintext database and sidecars were removed only after exact meeting, preference, and contact row verification. A pulled database file was not readable as plaintext SQLite. Encrypted database reopen and offline smoke then passed: short English clip 0% WER, 1 speaker, 11 timed words; two-speaker English meeting 24% WER, 2 speakers, 130 timed words. The APK was published in the private [v1.2.0 prerelease](https://github.com/dgexplores/afterword-meeting-recorder/releases/tag/pilot-v1.2.0); detailed migration checks were performed locally.
- The final privacy-copy APK was reinstalled over the migrated app, reopened the encrypted database, and passed the same offline smoke. The database directory contained `afterword-secure.db` and encrypted SQLite sidecars only. Android's emulator evidence does not replace physical-device checks.
- The candidate stores its SQLCipher key and separate AES-GCM audio key in platform SecureStore. Upgrade migration preserves existing meeting metadata, preferences, and contacts. Saved audio stays in app sandbox as authenticated encrypted chunks; playback and transcription temporarily decrypt to app cache.
- Latest Android audio-protection run encrypts saved recordings with AES-GCM and a separate SecureStore key. On Android 16/API 36, encrypted round-trip plus offline transcription passed for both bundled samples (0% and 24% WER); all existing emulator recordings were `.m4a.enc` after migration, with no plaintext meeting audio left in app files. This is emulator evidence only.

- Clean Expo native generation and Release build succeeded. VersionCode 12 installed over v1.0.9 on Android 16/API 36. APK v2 signature matches the established pilot certificate SHA-256 `abd1d014fcaa16027475109368b15e4821deb93ad8b67eac9bea7be563e6d411`.
- Startup cache recovery removed a synthetic abandoned WAV, stale offline-check result, and selected-text export while preserving an unrelated file. Bundled offline smoke passed on API 36: short English clip 0% WER, 1 speaker, 11 timed words; two-speaker English meeting 24% WER, 2 speakers, 130 timed words. The generic UI hierarchy smoke helper also triggered a test-service crash on the configured accessibility emulator; the exact app build completed its speech check, and a clean-launch retry without UI hierarchy dumps passed with no application `FATAL EXCEPTION`. This was retained in the local engineering handoff.

## Earlier iOS verification

- Candidate 1.2.0 Release Simulator build was produced. The unsigned simulator build cannot access Keychain; it displayed the SecureStore entitlement error before migration. An ad hoc signed Simulator build then launched and passed encrypted-audio round-trip and offline smoke (0% short English WER; 15% two-speaker English WER, 128 timed words). The app data contains `afterword-secure.db` with a non-SQLite plaintext header and no remaining synthetic meeting audio. This verifies the Simulator path only. A physical signed iPhone and signing team are unavailable in this environment; migration, update, and reopen behavior on iPhone remains unverified.
- The current source also compiles for generic `iphoneos` arm64 with code signing disabled. This verifies target compilation/linkage only; it does not test Keychain access, migration, or runtime behavior.

- Clean Expo native generation and CocoaPods install succeeded. Xcode Release Simulator build succeeded with code signing disabled.
- Version 1.1.0/build 12 installed and launched on iPhone 18 Pro Simulator (iOS 27.2). Startup cache recovery removed a synthetic abandoned WAV, stale offline-check result, and selected-text export while preserving an unrelated file. Bundled offline smoke passed: short English clip 0% WER, 1 speaker, 11 timed words; two-speaker English meeting 15% WER, 2 speakers, 128 timed words.
- The simulator's app `Documents` directory has the `com.apple.MobileBackup` resource attribute. `UIFileSharingEnabled` and `LSSupportsOpeningDocumentsInPlace` are false in the built app. These checks confirm simulator state only. Apple describes backup exclusion as guidance, not a guarantee.

## Not verified / required before production use

- Physical Android and iPhone recording/playback, interruption and screen-lock behavior, backup/restore, recovery after process death, battery, heat, notifications, and accessibility services. Current iOS delivery is simulator-only.
- Representative, consented institute recordings in English, Hindi, and Hinglish against agreed transcription and speaker-attribution acceptance limits.
- Institute review of Shruti/MUCS/Vaani model provenance and applicable distribution terms; see [model governance](MODEL_GOVERNANCE.md).
- Institute sign-off on participant notice and consent, data retention/deletion, backup, sharing, account/device access, and signing-key custody.
- Hosted CI/release was unavailable for v1.2.9: its main run [47362561957](https://github.com/dgexplores/afterword-meeting-recorder/actions/runs/47362561957) and tag run [47362574966](https://github.com/dgexplores/afterword-meeting-recorder/actions/runs/47362574966) failed before runner startup. The v1.2.11 tag-triggered run [47394732326](https://github.com/dgexplores/afterword-meeting-recorder/actions/runs/47394732326) likewise failed before steps started; Android, iOS, emulator-smoke and publication jobs were skipped. No hosted checks executed; the candidate was verified with local builds and smoke checks.
- Signed iOS SQLCipher/SecureStore and audio-key migration, update, reopen, and recovery behavior on a physical iPhone.
- Institute identity, shared workspace, cross-device sync, centralized deletion, and account recovery. App data remains local to the device; uninstall removes local data.

Treat v1.2.11 as a private engineering candidate for synthetic demos and controlled evaluation. Do not use it to record real institute meetings until institute approval, model rights review, and the physical-device and representative-accuracy checks above pass.
