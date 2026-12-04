# Afterword

![CI](https://github.com/dgexplores/afterword-meeting-recorder/actions/workflows/ci.yml/badge.svg?branch=main)
![Android](https://img.shields.io/badge/Android-APK%20pilot-3DDC84?logo=android&logoColor=white)
![iOS](https://img.shields.io/badge/iOS-Simulator%20verified-626262?logo=apple&logoColor=white)

> **Engineering preview · 4 December 2026.** Afterword turns a meeting recording into a source-linked brief, a full speaker-labelled chat, and trackable follow-ups. Start with synthetic sample meetings. Each recording requires an on-device consent acknowledgement; real meetings still need participant consent and institute recording/retention approval. Transcription runs locally and needs no institute server. The latest private pilot prerelease is [v1.2.9](https://github.com/dgexplores/afterword-meeting-recorder/releases/tag/pilot-v1.2.9); it is an engineering candidate, not an approved institute production release.

> **1.2.9 Adaptive transcription:** longer Adaptive recordings use Whisper language identification on both platforms; Android uses the Sherpa native bridge, with only a bounded 20-second temporary sample. The synthetic English checks measured 24% WER on Android and 15% on iOS. Those are pipeline checks, not real-meeting accuracy. See [candidate notes](docs/CANDIDATE_1.2.9.md) and [verification evidence](docs/VERIFICATION.md).

> **Current source: unreleased v1.2.11 engineering candidate; latest GitHub prerelease: v1.2.9.** Current source routes Hindi/Hinglish to Shruti/Cactus and English to Whisper Base, with a separate Base.en model for clips of ten seconds or less. Android API 36 and iPhone 18 Pro Simulator smoke checks pass: the synthetic short clip is 9% WER; the two-speaker meeting is 24% WER on Android and 15% on Simulator. These are synthetic functional checks, not representative accuracy evidence. Physical-device checks, institute approval and model provenance review remain open. Do not use for real institute meetings. See the [candidate notes](docs/CANDIDATE_1.2.11.md), [model evaluation](docs/SHRUTI_MODEL_EVALUATION.md), [model governance](docs/MODEL_GOVERNANCE.md), and the [latest GitHub prerelease](https://github.com/dgexplores/afterword-meeting-recorder/releases/tag/pilot-v1.2.9).

> **Previous candidate:** [v1.2.7](https://github.com/dgexplores/afterword-meeting-recorder/releases/tag/pilot-v1.2.7) · [v1.2.1](https://github.com/dgexplores/afterword-meeting-recorder/releases/tag/pilot-v1.2.1) remains available for comparison. The earlier [v1.2.0 release](https://github.com/dgexplores/afterword-meeting-recorder/releases/tag/pilot-v1.2.0) is also retained.

## See the workflow

[![Watch the narrated Afterword workflow](docs/media/Afterword-workflow-map.png)](docs/media/Afterword-Workflow-Pitch.mp4)

**[▶ Watch the 69-second narrated workflow pitch](docs/media/Afterword-Workflow-Pitch.mp4)** · [Pitch brief and demo script](docs/PITCH.md)

Follow one meeting from local recording through speaker-labelled transcript, source-linked minute brief, open/done actions, explicit links to earlier discussion, and selective sharing. The walkthrough uses synthetic sample content and identifies the current Android emulator and physical-device testing boundaries.

| Download | What it is |
| --- | --- |
| Android APK | Private GitHub prerelease: [Afterword 1.2.9](https://github.com/dgexplores/afterword-meeting-recorder/releases/tag/pilot-v1.2.9). Pilot-key signed; versionCode 22. Android 16/API 36 offline smoke, language identification, recovery, and v1.2.6 in-place update checks passed. Physical-device checks and institute approval remain outstanding. |
| iOS | Included in the private [Afterword 1.2.9 prerelease](https://github.com/dgexplores/afterword-meeting-recorder/releases/tag/pilot-v1.2.9). Version 1.2.9/build 22 passed bundled offline smoke on iPhone 18 Pro Simulator, iOS 27.2. Simulator-only; not installable on a physical iPhone. |
| [Silent screen preview](docs/media/Afterword-current-preview.mp4) | Seven app scenes using synthetic sample content. |
| Source | Current source and binaries are in this private repository. The GitHub prerelease is available only to repository collaborators. No app-store listing exists. |

[Android distribution limits](docs/ANDROID_DISTRIBUTION.md) · [Current platform verification](docs/VERIFICATION.md) · [Privacy and security boundary](docs/PRIVACY_AND_SECURITY.md) · [Model sources and licence review](docs/MODEL_GOVERNANCE.md)

Model source, licence, and training-data review: [model governance](docs/MODEL_GOVERNANCE.md). The bundled Hinglish model is not cleared for public, commercial, institute-wide, or app-store distribution.

<p>
  <img src="docs/screenshots/android-chat.png" alt="Android meeting chat, words-only mode" height="520" />
  <img src="docs/screenshots/android-profile-privacy.png" alt="Android profile, microphone permissions and optional biometric lock" height="520" />
</p>

### Repository map

| Path | Purpose |
| --- | --- |
| `src/` | Expo app screens, recording, transcript playback, local storage and motion/accessibility. |
| `server/` | Earlier optional processor and synthetic fixtures; the app does not require it. |
| `assets/` | Synthetic demo meeting audio and app artwork. |
| `docs/` | Pilot boundaries, pitch brief, screenshots, video and release guidance. |
| `.github/workflows/` | CI checks, native build verification and private pilot release automation. |
| `tools/build-workflow-pitch.py` | Rebuild the narrated pitch from the synthetic screen preview on macOS. |

**Current boundary:** profiles and the meeting library are local to one device, not an online account. The SQLite library is encrypted with SQLCipher; saved audio files use AES-GCM with a separate SecureStore-managed key. Playback and transcription temporarily decrypt audio into app cache. Meetings do not sync, and the app has no institute login, shared access controls, full-library backup, or restore flow. Explicitly shared text may be retained by the destination and is not an Afterword backup. Speaker diarization labels turns within each recording; the recorder maps labels to people manually. Cross-meeting voice profiles are not collected or retained. Older pilot installations delete any legacy voice-profile table on upgrade. Do not use real institute meetings until the institute approves consent, retention, deletion, recovery and sharing requirements. See [data lifecycle](docs/DATA_LIFECYCLE.md).

Afterword is a mobile meeting notebook designed to record, save, replay, transcribe and summarize on the phone without a computer or connected server. The speech and speaker models are bundled in the install package and run locally without an initial model download. **Adaptive** mode uses on-device language identification over the first 20 seconds of longer recordings, then selects multilingual Whisper Base for English or the revision-pinned Whisper Base Hinglish fine-tune from `abhishekgautamm/whisper-base-hinglish` otherwise. Short clips use the Hinglish model because they provide less language evidence. **Hindi** selects this same code-switching recognizer; **English only** uses multilingual Whisper Base. The selected recognizer processes the full recording, so a meeting that switches languages later can be misrecognized. The Hinglish model can render Hindi in Roman letters alongside English, but the output script can vary. Both recognizers provide attention-based word timestamps; tapping an aligned word seeks to that moment when playback is enabled. These language choices are not a confidence measure. Synthetic clips still show word and name errors, so they are functional checks, not accuracy benchmarks. Accuracy has not yet been independently validated on representative institute meetings or intended phones. Review names and important wording before sharing. The app highlights literal inaudible/unclear markers, and reviewers can select any word or phrase to mark and correct. It does not have calibrated confidence, so plausible-sounding mistakes may not be flagged automatically. This repository uses Expo Continuous Native Generation (CNG): `app.json` and its config plugins define the native projects, while generated `ios/` and `android/` folders stay out of version control. Builds generate the offline model pack from revision-pinned, SHA-256-verified assets and bundle it in the app.

**Storage and memory expectations:** the bundled speech archive is about 241 MB compressed; its files total about 363 MB extracted. The v1.2.4 Android Release APK is about 399 MiB; the iOS Simulator archive is about 278 MiB and is for Mac testing. Allow about 1 GB free for installation, first model extraction, audio conversion and system overhead, plus recording storage. A CPU-only Python/Sherpa synthetic check on the build Mac peaked at about 825 MB process RSS; that excludes the React Native app and speaker diarization and is not a phone measurement. Current simulator checks use synthetic English speech and do not establish natural English, Hindi, Hinglish, accents, noise or longer-meeting accuracy. A reviewer can edit each transcript turn, and edits clear old word timings so taps cannot seek using stale alignment.

On first launch, the app asks for a device-local profile name, with optional institute/team and work email fields. **This is a profile label, not sign-in**: no account is created, the email is not verified, and the profile does not sync. Profile & privacy settings show microphone permission status and link to the operating system settings. Users can optionally protect the local library with device biometrics and manually lock it. When enabled, the library locks when the app leaves the foreground, except while a recording is active. There is no central identity provider, organization membership, role/permission service, or cross-device account recovery in this pilot build.

### Background recording

The recorder starts while Afterword is open and uses Android's microphone foreground service to continue when the screen is locked. The current APK declares minimum API 24 and targets API 36; offline ASR smoke passed on Android 9/API 28 and Android 16/API 36. v1.0.7 emulator checks also confirmed recording and timer continuity after backgrounding with biometric lock enabled. Physical-device capture behavior still needs a controlled check. Android 13 and newer require notification permission for visible lock-screen/status controls. Android's `expo-audio` module is built from source so the notification controls are included; its config plugin patches the Expo foreground service during CNG generation. Notification settings, force-stop, OS microphone policy and vendor battery restrictions can still stop or hide background capture. iOS simulator builds pass speech smoke; recording/playback on physical iPhone remains unverified.

## Try the app

1. Open **Pilot launch planning** under **Your meetings**.
2. In **Brief**, scan only the source-linked key points, decisions, follow-ups, questions, concerns, and differing views by minute. Tap a source time to open that part of **Chat**, the complete timestamped, WhatsApp-style words-only transcript with speaker labels. Turn on **Voice clips** to reveal per-turn playback, or choose **Full audio** to hear the whole recording. The active speaker turn lights up during playback.
3. Before recording, add expected participants. Their names are stored in a private on-device contact list. After processing, use the pencil on a diarized speaker to assign that speaker to a participant, rename it, reassign one turn, or manually link an earlier turn. Open the pilot sample’s link at **01:03** to jump back to the earlier support meeting.
4. In **Follow-ups**, filter by assigned person or unassigned, and switch between **Open** and **Done**. Mark an item complete with its checkbox. Owner assignment is explicit and local; it remains distinct from the speaker who originally said it. Sample actions are labeled.
5. For your own session, tap **Start recording**, then **Pause**, **Resume**, or **Stop & save**. Playback works locally. Choose **Process recording** to install the model pack bundled with the app, then transcribe on the phone. No recording is sent to a processor.
6. From a meeting, tap **Share** and choose the brief, decisions and follow-ups, or the full transcript. Afterword prepares a text file and opens the operating system share sheet; choose WhatsApp or another installed app and select recipients there. Audio is not included and nothing is sent until you select a destination.

## Profile, access and permissions

- The first-run profile stays on this phone. It is editable under **Profile & privacy** and is not an institute identity or verified email.
- The only runtime-sensitive permission requested by the app is microphone access, and it is requested when recording starts. The profile screen displays its status and opens the OS app settings. Afterword does not request access to the system contacts, camera, or location.
- Optional Face ID, Touch ID, or fingerprint lock uses the device's native biometric prompt. When enabled, Afterword locks the library when the app leaves the foreground, except during active recording. This UI lock does not encrypt or sync the database by itself.
- **Lock Afterword** hides the local library behind the selected device authentication. It does not sign out of an institute account because the app has no server account system.
- There are no organization roles or shared permissions yet. Meetings and notes are visible to anyone who can access this app on the unlocked device. Do not use shared devices for confidential recordings without the institute's device-management and account controls.
- A real multi-person deployment needs an institute identity provider, verified account lifecycle, server authorization per user/team, secure token storage, recovery/revocation, and a policy for transferring and deleting meeting data. These require an approved institute endpoint and administrator decisions; they are not simulated by the local profile.

## Build locally

Install Node.js 22 or 24 and Python 3.14. The model archive is generated locally for builds and is intentionally not tracked in Git; `npm run prepare:offline-models` downloads the public Whisper checkpoint and speaker models, then creates the asset embedded in the app. Speaker model files and the pinned Hinglish model are SHA-256 checked before packaging, and attention metadata is validated. No recordings or credentials are used. The first model-generation run needs internet and about 1 GB of build-machine disk space.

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

The tag workflow builds the Android pilot prerelease with a stable pilot upload key stored in repository Actions Secrets. GitHub Actions is currently blocked before jobs start by the account spending limit, so v1.2.9 was built and signed locally as the documented fallback. Android accepts an in-place update only when the application ID and signing key match. The protected backup on the release Mac is at `~/Library/Application Support/Afterword/Signing/afterword-pilot-upload.p12`; its password is stored in the macOS Keychain. Never commit or distribute the keystore. Arrange institute-approved key escrow before broader distribution.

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

#### Latest GitHub release verification · v1.2.9

The current v1.2.9 Android Release APK (versionCode 22) and iOS Release Simulator app (build 22) were built from clean Expo prebuilds. Android 16/API 36 and the ARM64 iPhone 18 Pro Simulator (iOS 27.2) passed the bundled Adaptive transcription smoke, including an English language-identification result. The iOS Simulator app uses ad hoc signing so its SecureStore-backed keys work in Simulator; it is not a physical-device or App Store build. See [candidate notes](docs/CANDIDATE_1.2.9.md) for exact evidence and limits.

Chat is the complete timestamped turn-by-turn transcript; audio is opt-in, and individual clip playback ends at the selected turn. Brief is a shorter source-linked view: it keeps recognizable decision, follow-up, question, risk, and disagreement cues plus selected key points, rather than repeating every spoken turn. It preserves the full source turn when labeling an action or decision so a stated owner, deadline, or qualification is not cut off. Cue detection can miss or misclassify meaning; use the timestamp links and Chat as the record, and review the brief before sharing. No owner or deadline is invented.

Participant names are a local contact list. Diarization labels are produced independently for each recording; the recorder must assign names manually. Afterword does not store voiceprints or automatically identify someone across meetings. Cross-meeting voice recognition needs a separate, consent-based enrollment, deletion, access-control, and accuracy design before it is suitable for a pilot. Meetings do not sync between devices or users.

Fresh SDK 58 CNG Android and iOS Release builds passed. On Android, a temporary diagnostic Release build using the same on-device inference code was installed and exercised on ARM64 Android 9/API 28 and Android 16/API 36 emulators with 2–2.5 GB guest RAM. Both completed the short English clip (0% WER, 1 speaker, 11 timed words), the two-speaker English meeting (24% WER, 2 speakers, 131/130 timed words), and a locally generated Hindi-English TTS clip (24% WER, 1 speaker, 20 timed words). The extra clip and test harness were temporary and are not part of the stable APK or bundled app self-test. They prove the pipeline executes on those emulator versions, not natural Hinglish quality or acceptable real-meeting accuracy. The current APK manifest declares minimum API 24 and target API 36. Physical Android checks, Android API 24/older-than-API-28 runtime coverage, background capture under device-specific restrictions, Reduce Motion on-device, representative consented English/Hindi/Hinglish recordings, and institute privacy/retention approval remain outstanding. See [current verification](docs/VERIFICATION.md) for the exact scope and limitations.

See the [current verification note](docs/VERIFICATION.md) for the exact platform limits and size estimates.

## Offline speech processing

Open **Speech & processing** in the app and install the included offline speech pack. **Test offline speech with synthetic clips** checks the bundled short English clip and two-speaker English meeting in Adaptive mode; it checks language identification, transcript comparison, speaker separation, and word timing without creating a meeting or uploading anything. A separate one-off Hindi-English synthetic voice diagnostic was run on Android 9 and Android 16 emulators; that generated sample is not included in the app. The current archive is about 254 MB compressed / 363 MB extracted. Plan for at least 1 GB free for the app and first extraction, and additional room for recordings. After installation, the recognizer, word alignment and speaker-separation models run on-device; no account, paid service, internet connection, institute server or computer connection is required. Meeting recordings, transcripts and corrections stay in the app's local storage unless the user explicitly shares selected text.

Long Adaptive recordings use on-device language identification on a bounded sample of up to 20 seconds. English uses multilingual Whisper Base; selected Hindi/Hinglish uses revision-pinned Shruti through Cactus 4.1.0. Hindi is written in Devanagari and English words in Latin script. The selected recognizer runs over the meeting, so quick language switches later in a recording can be misrecognized. The short English synthetic sample currently fails the app's quality smoke threshold on Android; don't rely on short clips until that issue is resolved. Word starts use model timestamps or Whisper cross-attention alignment and can be off. There is no calibrated confidence, so listen to and correct the transcript before sharing. Processing speed, heat, battery and memory vary by phone and need testing on intended devices.

## How it works

- `src/recording.ts` owns microphone permission, metering, pause/resume/stop and local file finalization. `src/storage.ts` manages private app files and SQLite metadata, including a startup recovery pass for completed files missing a database row.
- `src/offline.ts` installs the bundled model pack, converts saved audio locally, routes Hindi/Hinglish to Shruti/Cactus and English to multilingual Whisper, aligns words, runs offline speaker diarization, and creates source-linked heuristic highlights. Tapping a timed word seeks into the local recording when playback is enabled.
- `server/` retains the earlier optional processor implementation for development and comparison. The shipped app workflow no longer calls it. The server implementation's forced-alignment/word timing must not be confused with capabilities of the on-device Whisper model.
- `server/summary.mjs` is the legacy server-side heuristic implementation. The on-device implementation uses similar cues, not a generative language model; it can miss or misclassify intent, so review before sharing. Speaker names, action state, links and corrections are stored locally per install.
- `src/App.tsx` and `src/Detail.tsx` handle the reading and capture flows. Capture has live level bars when metering is available. Playback follows active turns across minute boundaries. System Reduce Motion skips transitions while preserving state feedback.

[Faster Whisper](https://github.com/SYSTRAN/faster-whisper) · [Sherpa ONNX diarization](https://k2-fsa.github.io/sherpa/onnx/speaker-diarization/index.html)

## Verify and prepare the private pilot

```sh
npx expo-doctor  # From a clean checkout before prebuild creates ignored native directories
npm run typecheck
npm test
node server/smoke-local.mjs  # Optional legacy processor smoke test; requires server/setup-local.sh
```

The optional legacy smoke uses only the bundled synthetic English sample and tests the old processor code; it does not verify the app's current on-device path. Recent GitHub Actions runs fail before runner startup because of the account billing/spending-limit restriction; no CI steps run. Android's current smoke script starts the activity and opens `afterword://offline-smoke`, checking both bundled English samples. See [Android verification](docs/VERIFICATION.md).

Before an Android pilot, test microphone access, participant selection, pause/resume, locked-screen recording, interruptions, save and reopen, bundled-model installation/recovery, transcription retry, speaker assignment, transcript correction and review highlights, word-start playback, minute jumps, follow-up persistence, brief review, and sharing selected text on physical Android phones. Include consented English, Hindi and code-switching speech, and assess CPU, heat, battery, memory and accuracy on the lowest-spec supported devices. Confirm device backups, consent and retention meet institute requirements. Android app backup is disabled; iOS marks Documents excluded from backup at startup, but this requires physical-device verification and is not a guaranteed backup control. See [privacy and security](docs/PRIVACY_AND_SECURITY.md).

For an institute-wide pilot, plan per-user authentication, institute signing, enforceable retention, job status and queueing, and validation on representative meeting audio. The source is in the private GitHub repository [dgexplores/afterword-meeting-recorder](https://github.com/dgexplores/afterword-meeting-recorder). GitHub Actions is configured for clean Android/iOS Release builds and automated checks on pushes to `main` and pull requests; current hosted runs fail before runner startup because of an account billing/spending-limit block. Private pilot releases use locally built and verified assets while hosted runners are unavailable. Repository access controls who can download private releases. Android can be sideloaded; the iOS bundle is simulator-only. The project contains no real recordings or processor credentials; bundled speech samples are synthetic.

The demo audio can be regenerated with `node server/make-sample.mjs` using eSpeak NG and FFmpeg.
