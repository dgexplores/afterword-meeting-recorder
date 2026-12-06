# Afterword 1.2.13 engineering candidate

Version 1.2.13 / Android versionCode 26 / iOS build 26 is a local engineering candidate for controlled evaluation and synthetic demos. It is not an institute-approved production release. Android and iOS Simulator builds launched locally. Physical-device recording/playback, institute speech acceptance, institute policy approval, hosted CI, and iPhone device compatibility remain unverified or blocked.

## Changes

- The local profile now retains only the device display name. Removed the unused institute and work-email fields from onboarding and settings.
- On database read, legacy profile JSON is reduced to the supported name field; SQLCipher secure deletion is enabled and the migration checkpoints the WAL. This reduces retained values but is not a guarantee of forensic erasure from flash storage or backups.
- Existing meeting data remains device-only. There is no account, institute identity, remote sync, or backup/restore in this pilot.

## Verification

- `npm run typecheck`, all 4 `npm test` server tests, and Expo Doctor (20/20) passed after the profile changes. Full and production-only dependency audits had reported 0 vulnerabilities in the v1.2.12 verification run; dependencies did not change for 1.2.13.
- A clean Android prebuild and signed Release build passed. APK versionName/versionCode are 1.2.13/26. APK SHA-256: `5c3c20ba80f03db3c2fdda96cdee67107ceff9315f9e9739dd8ae0de439693ca`. Pilot signing certificate remains `abd1d014fcaa16027475109368b15e4821deb93ad8b67eac9bea7be563e6d411`. `apksigner` verification and `zipalign` passed during the build handoff.
- Android 16/API 36 emulator updated an existing v1.2.12/versionCode 25 install in place, opened `MainActivity`, and remained alive. The existing device profile was visible after update. The prior app stored all three profile keys, so startup exercised the legacy-shape read path; this run did not seed non-empty institute/email values or independently inspect the migrated SQLCipher row.
- The signed v1.2.13 Release APK also passed the bundled offline smoke on Android 16/API 36 (`AfterwordFresh_API_36`): Adaptive language identification `en`; the 86-second two-speaker English meeting scored 24% WER, 2 speakers and 130 timed words; the short English clip scored 9% WER, 1 speaker and 11 timed words. Encrypted-audio integrity/decrypt round-trip, interrupted encrypted-partial recovery, and deletion of the test meeting's audio/database/cache copies passed. Synthetic audio only; this is emulator evidence.
- Clean Expo iOS prebuild and iPhone 18 Pro Simulator / iOS 27.2 arm64 Release build passed. An x86_64 simulator build was not possible because the bundled Cactus simulator framework has only an arm64 simulator slice. The arm64 app installed and launched as `com.afterword.meetings`; a screenshot was captured at `/tmp/afterword-v1.2.13-iphone-sim.png`. This is Simulator-only evidence, not a physical iPhone test.
- The iPhoneOS device build remains blocked because the bundled Cactus object declares minimum iOS 27.2 while the app deployment target is iOS 16.4. No device IPA or iPhone install is available.
- An upstream Cactus Engine v2.2.2 source build does compile device and Simulator ARM64 libraries at iOS 16.4, but it has a different API and requires a bundle directory with `components/manifest.json`; the current app uses the older `shruti.cact` archive API. The source build is not a drop-in fix. Porting/exporting the exact model and validating timestamps, accuracy and device behavior remain necessary. Its custom source license also needs institute review before distribution. See [Shruti model evaluation](SHRUTI_MODEL_EVALUATION.md).
- The publisher’s browser/WASM engine was also run offline on the bundled 86-second meeting. It returned word timestamps but scored 57.3% WER and supplied no speaker identities, so it does not resolve the iPhone runtime blocker. See [Shruti model evaluation](SHRUTI_MODEL_EVALUATION.md).
- The simulator and Android emulator were shut down after the checks. No emulator remains running.

## Gates before real institute use

- Resolve the Cactus iPhoneOS deployment mismatch with a compatible vendor runtime, then build, sign, install, record, interrupt, play, update, and recover on physical iPhone hardware.
- Validate recording, interruptions, screen lock, playback, update, recovery, battery/heat, and accessibility on representative physical Android devices.
- Evaluate consented English, Hindi, and Hinglish institute speech against agreed transcription and speaker attribution criteria.
- Obtain institute approval for notice/consent, retention/deletion, sharing, device access, model provenance/licensing, and signing-key custody.
- Restore hosted CI access and execute the release workflow. Previous hosted runs failed before job steps started; they did not verify the build.

Until those gates pass, use synthetic recordings and controlled evaluation only. Do not record real institute meetings with this candidate.
