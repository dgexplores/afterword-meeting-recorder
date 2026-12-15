# Afterword

![CI](https://github.com/dgexplores/afterword-meeting-recorder/actions/workflows/ci.yml/badge.svg?branch=main)
![Android](https://img.shields.io/badge/Android-APK%20pilot-3DDC84?logo=android&logoColor=white)
![iOS](https://img.shields.io/badge/iOS-Simulator%20build%20verified-626262?logo=apple&logoColor=white)

> **Engineering preview · 15 December 2026.** Afterword turns a meeting recording into a source-linked brief, a speaker-labelled transcript, and trackable follow-ups. It runs speech processing on the device and stores meeting data locally. Use the bundled synthetic samples for demos. Real meetings require participant consent and institute approval for recording, retention, deletion, and device access.
>
> **Current source: v1.2.40 engineering candidate, build 53.** The institute build supports signed, device-local enrollment and a separate app sandbox. The demo build remains for synthetic data only. Physical-device checks, institute approval, hosted CI and Apple signing remain outstanding. See [candidate notes](docs/CANDIDATE_1.2.40.md) and [verification status](docs/VERIFICATION.md).
>
> The candidate includes offline English transcription. Android uses Shruti/Cactus for Hindi/Hinglish; iOS uses Shruti Sherpa ONNX Moonshine. The Moonshine route scored 18.1% micro-WER on 20 pinned FLEURS Hindi read-speech clips, and the former Whisper Base fallback scored 100.6%; neither result measures institute conversation or Hinglish. Hindi/Hinglish acceptance, physical-device validation, institute privacy and model review, iPhone signing, and hosted CI remain open. Do not use this candidate for real institute meetings.


## See the workflow

[![Watch the narrated Afterword workflow](docs/media/Afterword-workflow-map.png)](docs/media/Afterword-Workflow-Pitch.mp4)

**[▶ Watch the 69-second narrated workflow pitch](docs/media/Afterword-Workflow-Pitch.mp4)** · [Pitch brief and demo script](docs/PITCH.md)

Follow one meeting from local recording through speaker-labelled transcript, source-linked minute brief, open/done actions, explicit links to earlier discussion, and selective sharing. The walkthrough uses synthetic sample content and identifies the current Android emulator and physical-device testing boundaries.

| Download | What it is |
| --- | --- |
| Android APK | [v1.2.40 universal APK](</Users/dgsmacbook/Downloads/Afterword-Android-1.2.40.apk>) is in Downloads. SHA-256 is in [the checksum manifest](</Users/dgsmacbook/Downloads/Afterword-1.2.40-SHA256SUMS.txt>). Static checks passed; phone runtime validation and institute approval remain outstanding. |
| iOS Simulator | [v1.2.40 archive](</Users/dgsmacbook/Downloads/Afterword-iOS-Simulator-1.2.40.zip>) is a Mac Simulator build, not an iPhone install. It passed static checks and was not launched. |
| iPhone | v1.2.40 ARM64 target compiles unsigned. An installable iPhone build needs Apple team signing and physical iPhone validation. |
| [Silent screen preview](docs/media/Afterword-current-preview.mp4) | Seven app scenes using synthetic sample content. |
| [Everyday-use product ideas](docs/PRODUCT_IDEAS.md) | Suggested low-pressure progress cues focused on meeting follow-through. |
| Source and builds | Source is in this private repository. Only the older v1.2.11 build is on GitHub Releases; current candidate artifacts stay local under gitignored `dist/`. No app-store listing exists. |

[Institute pilot readiness pack](docs/ORG_PILOT_READINESS.md) · [Production readiness gates](docs/PRODUCTION_READINESS.md) · [UI design contract and finish gate](docs/UI_DESIGN_CONTRACT.md) · [v1.2.40 candidate notes](docs/CANDIDATE_1.2.40.md) · [v1.2.40 release notes](docs/PILOT_RELEASE_NOTES_1.2.40.md) · [v1.2.40 build provenance](docs/BUILD_PROVENANCE_1.2.40.md) · [Android distribution limits](docs/ANDROID_DISTRIBUTION.md) · [Current platform verification](docs/VERIFICATION.md) · [Accessibility notes](docs/ACCESSIBILITY.md) · [Privacy and security boundary](docs/PRIVACY_AND_SECURITY.md) · [Model sources and licence review](docs/MODEL_GOVERNANCE.md)

Model source, licence, and training-data review: [model governance](docs/MODEL_GOVERNANCE.md). The earlier Whisper Hinglish fine-tune was removed. The current Shruti model’s Hindi/Hinglish accuracy and training-source terms still need institute review.

<p>
  <img src="docs/screenshots/android-chat.png" alt="Android meeting chat, words-only mode" height="520" />
  <img src="docs/screenshots/ios-current-home.png" alt="Afterword meeting desk with one-tap recording and synthetic meeting samples" height="520" />
</p>

### Repository map

| Path | Purpose |
| --- | --- |
| `src/` | Expo app screens, recording, transcript playback, local storage and motion/accessibility. |
| `server/` | Legacy optional processor and synthetic fixtures; the app does not require it. See [service limits](server/README.md) before running it. |
| `assets/` | Synthetic demo meeting audio and app artwork. |
| `tools/fixtures/` | Public FLEURS Hindi audio used only by iOS CI smoke; it is not bundled into the app. |
| `docs/` | Pilot boundaries, pitch brief, screenshots, video and release guidance. |
| `.github/workflows/` | CI checks, native build verification and private pilot release automation. |
| `tools/build-workflow-pitch.py` | Rebuild the narrated pitch from the synthetic screen preview on macOS. |

**Current boundary:** profiles and the meeting library are local to one device, not an online account. The SQLite library is encrypted with SQLCipher; finalized audio files use AES-GCM with a separate SecureStore-managed key. The active or interrupted recorder file is plaintext in app-private storage until the save-encryption flow finishes. Playback and transcription temporarily decrypt audio into app cache. Meetings do not sync, and the app has no institute login, shared access controls, full-library backup, or restore flow. Explicitly shared text may be retained by the destination and is not an Afterword backup. Speaker diarization labels turns within each recording; the recorder maps labels to people manually. Cross-meeting voice profiles are not collected or retained. Older pilot installations delete any legacy voice-profile table on upgrade. Do not use real institute meetings until the institute approves consent, retention, deletion, recovery and sharing requirements. See [data lifecycle](docs/DATA_LIFECYCLE.md).

Afterword is a mobile meeting notebook designed to record, save, replay, transcribe and summarize on the phone without a computer or connected server. The speech and speaker models are bundled in the install package and run locally without a model download at first use. **Adaptive** mode uses on-device language identification on a bounded sample near the start of longer recordings, then selects the platform-specific Shruti path for Hindi/Hinglish or multilingual Whisper Base for English. Short English clips use the English-only Whisper Base.en model. **Hindi + English** selects Shruti; **English only** selects Whisper Base. The selected recognizer processes the full recording, so a meeting that switches languages later can be misrecognized. English word timestamps are aligned for playback; Android Cactus provides word timing for Shruti, while the current iOS Moonshine Hindi route provides window-level timing only. These language choices are not a confidence measure. Synthetic clips are functional checks, not accuracy benchmarks. Accuracy has not yet been independently validated on representative institute meetings or intended phones. The Moonshine Hindi export scored 18.1% micro-WER on the first 20 FLEURS read-speech clips; this does not establish conversational Hindi/Hinglish accuracy. The rejected Whisper Base fallback scored 100.6% strict-script WER on its evaluation sample. Review names and important wording before sharing. Reviewers can mark and correct words or phrases; plausible-sounding errors may not be flagged automatically. This repository uses Expo Continuous Native Generation (CNG): `app.json` and its config plugins define the native projects, while generated `ios/` and `android/` folders stay out of version control. Builds generate the offline model pack from revision-pinned, SHA-256-verified assets and bundle it in the app.

**Storage and memory expectations:** the Android speech archive is about 216 MiB compressed, the iOS archive is about 235 MiB, and the v1.2.16 Android Release APK is about 376 MiB. The iOS Simulator app is for Mac testing, not an iPhone install. Allow about 1 GB free for installation, first model extraction, audio conversion and system overhead, plus recording storage. A CPU-only Python/Sherpa synthetic check on the build Mac peaked at about 825 MB process RSS; that excludes the React Native app and speaker diarization and is not a phone measurement. Current automated checks use synthetic English speech and one pinned Hindi read-speech clip; they do not establish natural English, conversational Hindi, Hinglish, accents, noise or longer-meeting accuracy. A reviewer can edit each transcript turn, and edits clear old word timings so taps cannot seek using stale alignment.

On first launch, the app asks for a device-local profile name only. **This is a profile label, not sign-in**: no account is created, and the profile does not sync. Profile & privacy settings show microphone permission status and link to the operating system settings. Users can optionally protect the local library with device biometrics and manually lock it. When enabled, the library locks when the app leaves the foreground, except while a recording is active. The organization variant additionally checks an institute-signed offline enrollment code before opening the library. It has no central identity provider, role service, or cross-device account recovery.

### Background recording

The recorder starts while Afterword is open and uses Android's microphone foreground service to continue when the screen is locked. The current APK declares minimum API 24 and targets API 36; offline ASR smoke passed on Android 9/API 28 and Android 16/API 36. v1.0.7 emulator checks also confirmed recording and timer continuity after backgrounding with biometric lock enabled. Physical-device capture behavior still needs a controlled check. Android 13 and newer require notification permission for visible lock-screen/status controls. Android's `expo-audio` module is built from source so the notification controls are included; its config plugin patches the Expo foreground service during CNG generation. Notification settings, force-stop, OS microphone policy and vendor battery restrictions can still stop or hide background capture. iOS simulator builds pass speech smoke; recording/playback on physical iPhone remains unverified.

## Try the app

1. Open **Pilot launch planning** under **Your meetings**.
2. In **Brief**, scan only the source-linked key points, decisions, follow-ups, questions, concerns, and differing views by minute. Tap a source time to open that part of **Chat**, the complete timestamped, WhatsApp-style words-only transcript with speaker labels. Turn on **Voice clips** to reveal per-turn playback, or choose **Full audio** to hear the whole recording. The active speaker turn lights up during playback.
3. Use **One-minute closeout** to check the brief against its source turns, confirm each follow-up owner (or leave it unassigned), and review open actions tied to transcript moments you linked from earlier meetings. Its progress stays with this meeting on this device; transcript or owner changes reset the affected review.
4. Before recording, add expected participants. Their names are stored in a private on-device contact list. After processing, use the pencil on a diarized speaker to assign that speaker to a participant, rename it, reassign one turn, or manually link an earlier turn. Open the pilot sample’s link at **01:03** to jump back to the earlier support meeting.
5. In **Follow-ups**, filter by assigned person or unassigned, and switch between **Open** and **Done**. Mark an item complete with its checkbox. Owner assignment is explicit and local; it remains distinct from the speaker who originally said it. Sample actions are labeled.
6. For your own session, tap **Start recording**, then **Pause**, **Resume**, or **Stop & save**. Playback works locally. Choose **Process recording** to install the model pack bundled with the app, then transcribe on the phone. No recording is sent to a processor.
7. From a meeting, tap **Share** and choose the brief, decisions and follow-ups, or the full transcript. Afterword prepares a text file and opens the operating system share sheet; choose WhatsApp or another installed app and select recipients there. Audio is not included and nothing is sent until you select a destination.

## Profile, access and permissions

- The first-run profile stays on this phone. It is editable under **Profile & privacy** and is not an institute identity or verified email.
- Microphone permission is requested when recording starts. Android 13+ and iOS may also request notification access then, for lock-screen recording controls; recording remains available in the app if notifications are denied, but lock-screen controls may be unavailable. The profile screen displays microphone status and opens OS app settings. Afterword does not request access to system contacts, camera, or location.
- Optional Face ID, Touch ID, or fingerprint lock uses the device's native biometric prompt. When enabled, Afterword locks the library when the app leaves the foreground, except during active recording. This UI lock does not encrypt or sync the database by itself.
- **Lock Afterword** hides the local library behind the selected device authentication. It does not sign out of an institute account because the app has no server account system.
- There are no shared roles or permissions. The organization variant uses signed, device-local enrollment. Meetings and notes are visible to anyone who can access this app on the unlocked device. Do not use shared devices for confidential recordings without the institute's device-management and account controls.
- A real multi-person deployment needs an institute identity provider, verified account lifecycle, server authorization per user/team, secure token storage, recovery/revocation, and a policy for transferring and deleting meeting data. These require an approved institute endpoint and administrator decisions; they are not simulated by the local profile.

## Build locally

Install Node.js 22 or 24 and Python 3.14. The model archive is generated locally for builds and is intentionally not tracked in Git; `npm run prepare:offline-models` downloads the public Whisper checkpoint and speaker models, then creates the asset embedded in the app. Whisper, Shruti, and speaker model files are revision-pinned and SHA-256 checked before packaging, and Whisper attention metadata is validated. No recordings or credentials are used. The first model-generation run needs internet and about 1 GB of build-machine disk space.

```sh
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r tools/whisper/requirements.txt
npm ci
npm run prepare:offline-models
```

This release uses Expo SDK 58, React Native 0.88 and React 19.3. Minimum build targets are Android 7 (API 24) and iOS 16.4.

### Android

Install Android Studio, Android SDK 37, JDK 17 and the SDK build tools. Gradle can install the required NDK using accepted SDK licenses. Set `ANDROID_HOME` and put its `platform-tools` directory on your PATH.

```sh
npx expo prebuild --clean --platform android
(cd android && ./gradlew assembleRelease)
adb install -r android/app/build/outputs/apk/release/app-release.apk
```

On Apple Silicon, if the SDK CMake rejects the cross-architecture build, use `(cd android && ./gradlew assembleRelease -PreactNativeArchitectures=arm64-v8a)` for ARM64 phones and emulators.

The tag workflow builds the Android pilot prerelease with a stable pilot upload key stored in repository Actions Secrets. GitHub Actions previously failed before jobs started because of the account spending limit; current hosted workflow execution remains unverified. The v1.2.11 APK was built and signed locally as a documented fallback. Android accepts an in-place update only when the application ID and signing key match. The protected backup on the release Mac is at `~/Library/Application Support/Afterword/Signing/afterword-pilot-upload.p12`; its password is stored in the macOS Keychain. Never commit or distribute the keystore. Arrange institute-approved key escrow before broader distribution.

To configure repeatable institute-signed APKs, create a PKCS12 upload key and store it in the private repository’s **Settings → Secrets and variables → Actions**:

```sh
keytool -genkeypair -v -keystore afterword-upload.p12 -storetype PKCS12 \
  -keyalg RSA -keysize 3072 -validity 10000 -alias afterword
base64 < afterword-upload.p12 | tr -d '\n'
```

Add the Base64 output as `ANDROID_KEYSTORE_BASE64`, plus `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, and `ANDROID_KEY_PASSWORD`. GitHub Actions writes the key to the runner’s temporary directory and signs the Release APK; it never enters the repository or uploaded artifact. Configure all four secrets or leave all four unset. `npm run android` is the Metro-based development loop. [Expo Android APK guide](https://docs.expo.dev/build-reference/apk/)

The private pilot key is configured for this repository. The tag-based release process, download access, local key backup, and update behavior are documented in [docs/RELEASING.md](docs/RELEASING.md). Never commit a signing key; arrange encrypted institute escrow before wider distribution.

### iOS

Use a Mac with Xcode, an installed iOS Simulator runtime, and CocoaPods. Generate the scene-aware native project from `app.json`, install Pods, then build and install it on a booted iPhone simulator:

```sh
npx expo prebuild --clean --platform ios
(cd ios && pod install)
xcodebuild -workspace ios/Afterword.xcworkspace -scheme Afterword \
  -configuration Release -sdk iphonesimulator \
  -derivedDataPath /tmp/afterword-ios CODE_SIGNING_ALLOWED=NO build
xcrun simctl install booted /tmp/afterword-ios/Build/Products/Release-iphonesimulator/Afterword.app
xcrun simctl launch booted com.afterword.meetings
```

For a physical iPhone, connect it, enable Developer Mode when prompted, then open `ios/Afterword.xcworkspace`. In Xcode, select the device and a team under **Signing & Capabilities**. Adjust the bundle identifier if your team cannot use the example identifier. A free Personal Team can install on test devices with short-lived provisioning, currently seven days. Institute-wide device distribution typically needs the institute’s Apple Developer team and its chosen private distribution method. Accredited institutes may qualify for a fee waiver. An iOS Simulator `.app` runs on compatible Mac simulators. Unzip it, boot an ARM64 iPhone simulator, then run `xcrun simctl install booted Afterword.app` and `xcrun simctl launch booted com.afterword.meetings`. [Apple Personal Team limits](https://developer.apple.com/help/account/basics/about-your-developer-account) · [Institute enrollment](https://developer.apple.com/help/account/membership/program-enrollment/)

#### Historical local candidate evidence · v1.2.12

Earlier v1.2.12 Android and iOS artifacts were superseded when v1.2.14 introduced the iOS Sherpa ONNX route and restored unsigned iPhoneOS compilation at iOS 16.4. The current source is v1.2.40; see [candidate notes](docs/CANDIDATE_1.2.40.md) and [verification evidence](docs/VERIFICATION.md).

Chat is the complete timestamped turn-by-turn transcript; audio is opt-in, and individual clip playback ends at the selected turn. Brief is a shorter source-linked view of selected key points and recognizable decision, follow-up, question, risk and disagreement cues. It quotes matching sentences, so review the full source turn for context, owners and deadlines. Cue detection can miss or misclassify meaning. No owner or deadline is invented.

Participant names are a local contact list. Diarization labels are produced independently for each recording; the recorder must assign names manually. Afterword does not store voiceprints or automatically identify someone across meetings. Cross-meeting voice recognition needs a separate, consent-based enrollment, deletion, access-control, and accuracy design before it is suitable for a pilot. Meetings do not sync between devices or users.

Fresh SDK 58 CNG Android and iOS Release builds passed. On Android, a temporary diagnostic Release build using the same on-device inference code was installed and exercised on ARM64 Android 9/API 28 and Android 16/API 36 emulators with 2–2.5 GB guest RAM. Both completed the short English clip (0% WER, 1 speaker, 11 timed words), the two-speaker English meeting (24% WER, 2 speakers, 131/130 timed words), and a locally generated Hindi-English TTS clip (24% WER, 1 speaker, 20 timed words). The extra clip and test harness were temporary and are not part of the stable APK or bundled app self-test. They prove the pipeline executes on those emulator versions, not natural Hinglish quality or acceptable real-meeting accuracy. The current APK manifest declares minimum API 24 and target API 36. Physical Android checks, Android API 24/older-than-API-28 runtime coverage, background capture under device-specific restrictions, Reduce Motion on-device, representative consented English/Hindi/Hinglish recordings, and institute privacy/retention approval remain outstanding. See [current verification](docs/VERIFICATION.md) for the exact scope and limitations.

See the [current verification note](docs/VERIFICATION.md) for the exact platform limits and size estimates.

## Offline speech processing

Open **Speech & processing** in the app and install the included offline speech pack. **Test offline speech with synthetic clips** checks the bundled short English clip and two-speaker English meeting in Adaptive mode; it checks language identification, transcript comparison, speaker separation, and word timing without creating a meeting or uploading anything. The Android archive is about 216 MiB compressed, the iOS archive is about 235 MiB, and the Android APK is about 376 MiB. Plan for at least 1 GB free for installation and first extraction, plus room for recordings. After installation, the recognizer, word alignment and speaker-separation models run on-device; no account, paid service, internet connection, institute server or computer connection is required. Meeting recordings, transcripts and corrections stay in the app's local storage unless the user explicitly shares selected text.

Long Adaptive recordings use on-device language identification on a bounded sample of up to 20 seconds. English uses multilingual Whisper Base; selected Hindi/Hinglish uses revision-pinned Shruti through Cactus 4.1.0. Hindi is written in Devanagari and English words in Latin script. The selected recognizer runs over the meeting, so quick language switches later in a recording can be misrecognized. The current Hindi/Hinglish route has not passed representative institute speech evaluation. The 100.6% Hindi fallback result belongs to Whisper Base and is documented as a diagnostic; it does not evaluate Shruti or conversational Hinglish. Word starts use model timestamps or Whisper cross-attention alignment and can be off. There is no calibrated confidence, so listen to and correct the transcript before sharing. Processing speed, heat, battery and memory vary by phone and need testing on intended devices.

## How it works

- `src/recording.ts` owns microphone permission, metering, pause/resume/stop and local file finalization. `src/storage.ts` manages private app files and SQLite metadata, including a startup recovery pass for completed files missing a database row.
- `src/offline.ts` installs the bundled model pack, converts saved audio locally, routes Android Hindi/Hinglish to Shruti/Cactus, iOS Hindi/Hinglish to Shruti Moonshine, and English to multilingual Whisper, aligns words, runs offline speaker diarization, and creates source-linked heuristic highlights. Tapping a timed word seeks into the local recording when playback is enabled.
- `server/` retains the earlier optional processor implementation for development and comparison. The shipped app workflow no longer calls it. The server implementation's forced-alignment/word timing must not be confused with capabilities of the on-device Whisper model.
- `server/summary.mjs` is the legacy server-side heuristic implementation. The on-device implementation uses similar cues, not a generative language model; it can miss or misclassify intent, so review before sharing. Speaker names, action state, links and corrections are stored locally per install.
- `src/App.tsx` and `src/Detail.tsx` handle the reading and capture flows. Capture has live level bars when metering is available. Playback follows active turns across minute boundaries. System Reduce Motion skips transitions while preserving state feedback.

[Faster Whisper](https://github.com/SYSTRAN/faster-whisper) · [Sherpa ONNX diarization](https://k2-fsa.github.io/sherpa/onnx/speaker-diarization/index.html)

## Verify and prepare the private pilot

Run `bash tools/run-local-ci.sh` to check a clean committed revision and save the results under `dist/local-ci/`. See [local source verification](docs/LOCAL_CI.md).

To build the current v1.2.40 candidate on the designated macOS build host, run:

```sh
bash tools/build-local-candidate-v1.2.40.sh
```

The script installs locked Node dependencies, runs Expo Doctor, typecheck, all automated tests, and a full dependency audit (including developer tooling), builds the signed Android APK with the established pilot key, builds an iOS Simulator archive, compiles an unsigned iPhoneOS target, verifies the artifacts, and writes checksums under `dist/afterword-v1.2.40-engineering-candidate/`. It does **not** install or launch either app or start an emulator or simulator, and it does not produce an installable iPhone package. Prerequisites include Xcode command-line tools, Android SDK, Python 3, the locally held Android signing key/password, and the required offline model assets (or network access to prepare them). Keep signing credentials outside the repository and share artifact hashes through the institute's approved channel. See [current verification status](docs/VERIFICATION.md) and [build provenance](docs/BUILD_PROVENANCE_1.2.40.md).

```sh
npx expo-doctor  # From a clean checkout before prebuild creates ignored native directories
npm run typecheck
npm test
node server/smoke-local.mjs  # Optional legacy processor smoke test; requires server/setup-local.sh
```

The optional legacy smoke uses only the bundled synthetic English sample and tests the old processor code; it does not verify the app's current on-device path. Recent GitHub Actions runs fail before runner startup because of the account billing/spending-limit restriction; no CI steps run. Android's smoke script starts the app with its native offline-smoke flag, then checks bundled English and Hindi speech. See [current verification](docs/VERIFICATION.md).

Before an Android pilot, test microphone access, participant selection, pause/resume, locked-screen recording, interruptions, save and reopen, bundled-model installation/recovery, transcription retry, speaker assignment, transcript correction and review highlights, word-start playback, minute jumps, follow-up persistence, brief review, and sharing selected text on physical Android phones. Include consented English, Hindi and code-switching speech, and assess CPU, heat, battery, memory and accuracy on the lowest-spec supported devices. Confirm device backups, consent and retention meet institute requirements. Android app backup is disabled; iOS marks Documents excluded from backup at startup, but this requires physical-device verification and is not a guaranteed backup control. See [privacy and security](docs/PRIVACY_AND_SECURITY.md).

For an institute-wide pilot, plan per-user authentication, institute signing, enforceable retention, job status and queueing, and validation on representative meeting audio. The source is in the private GitHub repository [dgexplores/afterword-meeting-recorder](https://github.com/dgexplores/afterword-meeting-recorder). GitHub Actions is configured for clean Android/iOS Release builds and automated checks on pushes to `main` and pull requests; the iOS simulator-target app is compiled and packaged without booting a simulator. Current hosted runs fail before runner startup because of an account billing/spending-limit block. Private pilot releases use locally built and verified assets while hosted runners are unavailable. Repository access controls who can download private releases. Android can be sideloaded; the iOS bundle is simulator-only. The project contains no real recordings or processor credentials; bundled speech samples are synthetic.

The demo audio can be regenerated with `node server/make-sample.mjs` using eSpeak NG and FFmpeg.

## Institute deployment

See [institute enrollment and release](docs/INSTITUTE_ENROLLMENT.md) for the separate organization build, signed offline enrollment, key custody and internal iPhone export. The local demo APK in Downloads has unrestricted demo access and must not be distributed for real meetings.
