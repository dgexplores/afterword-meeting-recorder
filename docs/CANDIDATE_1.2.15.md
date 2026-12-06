# Afterword 1.2.15 engineering candidate

Version 1.2.15 / Android versionCode 28 / iOS build 28 is a local engineering candidate. It installs and launches on an Android API 36 emulator, and the iOS arm64 Simulator candidate installs and launches. The meeting desk distinguishes the empty on-device library from the synthetic sample demos. It is not an institute-approved production release; do not use it for real institute meetings yet.

## Candidate artifacts

- Android signed APK: `dist/afterword-v1.2.15-engineering-candidate/Afterword-Android-1.2.15.apk`
- iOS Simulator app: `dist/afterword-v1.2.15-engineering-candidate/Afterword-iOS-Simulator-1.2.15.zip`
- Unsigned iPhoneOS app: `dist/afterword-v1.2.15-engineering-candidate/Afterword-iOS-Device-Unsigned-1.2.15.zip` (engineering artifact only; not installable until signed)
- Android R8 mapping, Simulator dSYM and Android screenshot are included in the same candidate folder. SHA-256 values are in `SHA256SUMS.txt`.

## Platform and speech path

Android uses native Shruti/Cactus for Hindi/Hinglish; iOS uses the pinned Sherpa ONNX Moonshine Hindi export. Both platforms use bundled Whisper ONNX for English. The Android model archive is 227,046,179 bytes, SHA-256 `5abe93f8a3cff31d6ab63c93392c001f09ebbe16582aea4b9c350cc189ec2615`. The iOS archive is 246,419,329 bytes, SHA-256 `0f718ca351d6ca6d61c14fb61b71d2e8b6e10ff9edcd0b560ac1afe707cc136e`; the iOS pack excludes Cactus. Archive membership is unique and verified.

## Verification completed

- TypeScript check, all 10 server and processor-boundary tests, Expo Doctor (20/20), and `npm audit --omit=dev` passed; no production dependency advisories were reported.
- Android APK was clean-built with versionName 1.2.15/versionCode 28, signed by the established pilot certificate (`abd1d014fcaa16027475109368b15e4821deb93ad8b67eac9bea7be563e6d411`), and passed signature and alignment verification. It installed and launched on Android API 36. Offline smoke: adaptive English 24% WER, 2 speakers, 130 timed words; short English 9% WER, 1 speaker, 11 timed words; pinned FLEURS Hindi Cactus smoke 30% WER, 1 speaker, 32 timed words; encrypted-audio integrity, interrupted-partial recovery, and deletion/cache cleanup passed. The Hindi check validates the engine path on one read-speech clip, not conversational Hindi accuracy.
- iPhoneOS ARM64 unsigned Release build succeeded with deployment minimum iOS 16.4. iPhone 18 Pro Simulator Release smoke passed: synthetic English meeting 15% WER, 2 speakers, 128 timed words; short English 9% WER; synthetic Hindi Moonshine 23% WER with a single audio window. Encryption, recovery and deletion checks passed.
- Pinned first-20 FLEURS Hindi read-speech evaluation scored 18.1% micro-WER across 504 words for the Moonshine pack; this does not represent conversational Hindi/Hinglish or institute speech.
- The Android and iOS CI workflows seed the same pinned public FLEURS Hindi clip into their app containers and require platform-specific Shruti Hindi smoke results. This clip is a CI fixture only and is not packaged into the app. PR CI run [47661668573](https://github.com/dgexplores/afterword-meeting-recorder/actions/runs/47661668573) was blocked before workflow steps started: GitHub reports failed account payments or an Actions spending-limit restriction; dependent build jobs were skipped. The checks and model-pack jobs had no runner or steps, so hosted validation is still unverified. The optional processor response parser has regression coverage and enforces a 5 MB streamed-body cap (including responses without a trustworthy Content-Length), requires JSON, and bounds turn, word, summary and error payload fields before saving remote results.
- The emulator and simulator were shut down after checks. Artifact SHA-256 values are verified against the local `SHA256SUMS.txt`; build products remain gitignored and have not been uploaded.

## Still required before institute production use

- Physical Android and iPhone checks for recording, backgrounding, interruptions, playback, update/recovery, memory, heat and battery. Physical iPhone hardware was unavailable for this candidate.
- Consent-based English, Hindi and Hinglish institute speech review with agreed transcript, timing and speaker-attribution thresholds. The iOS Hindi path currently offers window-level time ranges rather than word-level timing.
- Institute review and approval of recording notice/consent, retention and deletion policy, model provenance/notices, and signing-key custody. The pilot data policy remains device-only; backup/restore is not included.
- Configure the institute HTTPS processor endpoint if meeting recaps are expected to use hosted processing; no endpoint is configured. Confirm the app's offline recap behavior meets the requirement until then.
- Run hosted CI from an approved branch and sign iOS with an institute-approved Apple team before distribution. No release tag, GitHub release, Play Store or App Store publication was made.

Use synthetic examples and controlled evaluation only until these gates pass. See [verification](VERIFICATION.md), [model evaluation](SHRUTI_MODEL_EVALUATION.md), [model governance](MODEL_GOVERNANCE.md) and [release procedure](RELEASING.md).
