# Afterword 1.2.15 engineering candidate

Version 1.2.15 / Android versionCode 28 / iOS build 28 is a local engineering candidate. The Android APK was rebuilt on 7 December after the tracked Android signing-gate update, pilot-key signed, and package-verified. This APK passed current API 36 emulator smoke for language identification, short and two-speaker English transcription, Hindi Cactus recognition, encryption, and deletion/cache cleanup. The current iOS Simulator app was rebuilt, installed, launched, and passed offline speech, encrypted-audio, recovery, and deletion/cache smoke on iPhone 18 Pro Simulator/iOS 27.2. The meeting desk distinguishes the empty on-device library from synthetic sample demos. It is not an institute-approved production release; do not use it for real institute meetings yet.

## Candidate artifacts

- Android signed APK: `dist/afterword-v1.2.15-engineering-candidate/Afterword-Android-1.2.15.apk`
- iOS Simulator app: `dist/afterword-v1.2.15-engineering-candidate/Afterword-iOS-Simulator-1.2.15.zip`
- Unsigned iPhoneOS app: `dist/afterword-v1.2.15-engineering-candidate/Afterword-iOS-Device-Unsigned-1.2.15.zip` (engineering artifact only; not installable until signed)
- Android R8 mapping, Simulator dSYM and Android screenshot are included in the same candidate folder. SHA-256 values are in `SHA256SUMS.txt`.

## Platform and speech path

Android uses native Shruti/Cactus for Hindi/Hinglish; iOS uses the pinned Sherpa ONNX Moonshine Hindi export. Both platforms use bundled Whisper ONNX for English. The Android model archive is 227,046,179 bytes, SHA-256 `5abe93f8a3cff31d6ab63c93392c001f09ebbe16582aea4b9c350cc189ec2615`. The iOS archive is 246,419,329 bytes, SHA-256 `0f718ca351d6ca6d61c14fb61b71d2e8b6e10ff9edcd0b560ac1afe707cc136e`; the iOS pack excludes Cactus. Archive membership is unique and verified.

## Verification completed

- TypeScript check, all 4 server tests, Expo Doctor (20/20), and `npm audit --omit=dev` passed; no production dependency advisories were reported.
- The current Android Release APK was rebuilt with versionName 1.2.15/versionCode 28, signed by the established pilot certificate (`abd1d014fcaa16027475109368b15e4821deb93ad8b67eac9bea7be563e6d411`), and passed signature, alignment, package permission, and API 36 emulator smoke checks. `android.permission.INTERNET` is absent. The 7 December smoke passed adaptive English (24% WER, 2 speakers, 130 timed words), short English (9% WER, 1 speaker, 11 timed words), pinned FLEURS Hindi Cactus (30% WER, 1 speaker, 32 timed words), encrypted audio integrity, and meeting deletion/cache cleanup. This is emulator evidence only; the Hindi check uses read speech and does not validate conversational Hindi. Logs, hierarchy, and screenshot are in `evidence/android-smoke-v1.2.15-rebuild/`.
- Current iOS Simulator Release and unsigned iPhoneOS ARM64 Release builds succeeded with minimum iOS 16.4. A new iOS config plugin removes Expo's default localhost and local-network HTTP exceptions; both app plists retain `NSAllowsArbitraryLoads=false` with no exception domains. The current Simulator build was installed and passed smoke: two-speaker English meeting 15% WER/128 timed words, short English 9% WER/11 timed words, Shruti Moonshine Hindi 23% WER/one time window, encrypted-audio round-trip, interrupted encrypted-partial recovery, and deletion/cache cleanup. The Hindi fixture is read speech and does not measure conversational accuracy. No Simulator remains booted.
- Pinned first-20 FLEURS Hindi read-speech evaluation scored 18.1% micro-WER across 504 words for the Moonshine pack; this does not represent conversational Hindi/Hinglish or institute speech.
- The Android and iOS CI workflows seed the same pinned public FLEURS Hindi clip into their app containers and require platform-specific Shruti Hindi smoke results. This clip is a CI fixture only and is not packaged into the app. The hosted run for the iOS transport hardening, [47682379931](https://github.com/dgexplores/afterword-meeting-recorder/actions/runs/47682379931), the follow-up documentation-only run, [47682486053](https://github.com/dgexplores/afterword-meeting-recorder/actions/runs/47682486053), and the accessibility-source run, [47683039213](https://github.com/dgexplores/afterword-meeting-recorder/actions/runs/47683039213), all failed before any workflow step ran; all build jobs were skipped. The preceding run, [47664100529](https://github.com/dgexplores/afterword-meeting-recorder/actions/runs/47664100529), reported an account payment or Actions spending-limit restriction. Hosted validation remains unverified, including the Release permission assertion. The shipped app has no remote-processing path; its Release APK is configured to omit Android internet access while debug builds retain network access for Metro.
- The emulator and simulator were shut down after checks. Artifact SHA-256 values are verified against the local `SHA256SUMS.txt`; build products remain gitignored and have not been uploaded.

## Still required before institute production use

- Physical Android and iPhone checks for recording, backgrounding, interruptions, playback, update/recovery, memory, heat and battery. Physical iPhone hardware was unavailable for this candidate.
- Consent-based English, Hindi and Hinglish institute speech review with agreed transcript, timing and speaker-attribution thresholds. The iOS Hindi path currently offers window-level time ranges rather than word-level timing.
- Institute review and approval of recording notice/consent, retention and deletion policy, model provenance/notices, and signing-key custody. The pilot data policy remains device-only; backup/restore is not included.
- Run hosted CI from an approved branch and sign iOS with an institute-approved Apple team before distribution. No release tag, GitHub release, Play Store or App Store publication was made.

Use synthetic examples and controlled evaluation only until these gates pass. See [verification](VERIFICATION.md), [model evaluation](SHRUTI_MODEL_EVALUATION.md), [model governance](MODEL_GOVERNANCE.md) and [release procedure](RELEASING.md).
