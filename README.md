# Afterword

![CI](https://github.com/dgexplores/afterword-meeting-recorder/actions/workflows/ci.yml/badge.svg?branch=main)
![Android](https://img.shields.io/badge/Android-APK%20pilot-3DDC84?logo=android&logoColor=white)
![iOS](https://img.shields.io/badge/iOS-Simulator%20verified-626262?logo=apple&logoColor=white)

> **Engineering preview · 3 December 2026.** Afterword turns a meeting recording into a source-linked brief, a full speaker-labelled chat, and trackable follow-ups. Start with synthetic sample meetings. Each recording requires an on-device consent acknowledgement; real meetings still need participant consent and institute recording/retention approval. Transcription runs locally and needs no institute server. Android v1.0.7 and iOS Simulator v1.0.6 are local engineering pilot artifacts, not an approved institute production release.

## See the workflow

[![Watch the narrated Afterword workflow](docs/media/Afterword-workflow-map.png)](docs/media/Afterword-Workflow-Pitch.mp4)

**[▶ Watch the 69-second narrated workflow pitch](docs/media/Afterword-Workflow-Pitch.mp4)** · [Pitch brief and demo script](docs/PITCH.md)

Follow one meeting from local recording through speaker-labelled transcript, source-linked minute brief, open/done actions, explicit links to earlier discussion, and selective sharing. The walkthrough uses synthetic sample content and identifies the current Android emulator and physical-device testing boundaries.

| Download | What it is |
| --- | --- |
| Android APK | Current local artifact: [`Afterword-Android-v1.0.7.apk`](../../outputs/v1.0.7/Afterword-Android-v1.0.7.apk), SHA-256 `e53ff2d3377295312fac1116d7983d831bbb9c74c233d4bbf5a4eedfc8943d18`. Pilot-key signed; versionCode 9. On Android 16/API 36 emulator, recording stayed active and timer advanced after backgrounding and returning with biometric lock enabled. See [verification](docs/VERIFICATION.md). Physical-device checks and institute approval remain outstanding; this binary is not published in GitHub. |
| iOS | Current local artifact: [`Afterword-iOS-v1.0.7-Simulator.zip`](../../outputs/v1.0.7/Afterword-iOS-v1.0.7-Simulator.zip), SHA-256 `e726301a664581c3d40c4e83fee577ed4e194389fb66fa8a91da2728bbf98619`. Version 1.0.7/build 9 passed bundled offline smoke on iPhone 18 Pro Simulator, iOS 27.2. Simulator-only; not installable on a physical iPhone. |
| [Silent screen preview](docs/media/Afterword-current-preview.mp4) | Seven app scenes using synthetic sample content. |
| Source | Current source is in this private repository. Both current binaries are local handoff artifacts; no app-store or GitHub binary release has been published. |

[Android distribution limits](docs/ANDROID_DISTRIBUTION.md) · [Current platform verification](docs/VERIFICATION.md)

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

**Current boundary:** profiles and the meeting library are local to one device, not an online account. Meetings do not sync, and the app has no institute login or shared access controls. Speaker diarization labels turns within each recording; the recorder maps labels to people manually. Cross-meeting voice profiles are not collected or retained. Older pilot installations delete any legacy voice-profile table on upgrade. Do not use real institute meetings until the institute approves consent, retention, deletion and sharing requirements.

Afterword is a mobile meeting notebook designed to record, save, replay, transcribe and summarize on the phone without a computer or connected server. The speech and speaker models are bundled in the install package and run locally without an initial model download. **Adaptive** mode uses a revision-pinned Oriserve Whisper Hindi2Hinglish Swift model for English, Hindi and mixed Hindi-English speech; Hindi is rendered in Roman letters alongside English. The Hindi preference selects this same code-switching recognizer; **English only** uses multilingual Whisper Base. Both recognizers process diarized speaker turns and provide attention-based word timestamps; tapping an aligned word seeks to that moment when playback is enabled. Adaptive and Hindi modes retry once with an English prompt only when the Hindi prompt returns no words; this can recover some code-switch clips but is not a confidence check. Synthetic clips still show word, name, and language errors, so this is a functional check, not an accuracy benchmark. Accuracy has not yet been independently validated on representative institute meetings or intended phones. Review names and important wording before sharing. The app highlights literal inaudible/unclear markers, and reviewers can select any word or phrase to mark and correct. It does not have calibrated confidence, so plausible-sounding mistakes may not be flagged automatically. This repository uses Expo Continuous Native Generation (CNG): `app.json` and its config plugins define the native projects, while generated `ios/` and `android/` folders stay out of version control. Builds generate the offline model pack from revision-pinned assets and bundle it in the app.

**Storage and memory expectations:** the bundled speech archive is about 241 MB compressed; its files total about 363 MB extracted. The current Android Release APK is about 382 MB; the iOS Simulator app is provided for Mac testing. Allow about 1 GB free for installation, first model extraction, audio conversion and system overhead, plus recording storage. A CPU-only Python/Sherpa synthetic check on the build Mac peaked at about 825 MB process RSS; that excludes the React Native app and speaker diarization and is not a phone measurement. The reported 13 GB while local emulator/developer tools were open was not the installed app footprint or an isolated Afterword measurement. I can continue source work and native builds with the emulator closed; an Android runtime check requires an Android emulator or phone. Current simulator checks use synthetic English speech and do not establish natural English, Hindi, Hinglish, accents, noise or longer-meeting accuracy. A reviewer can edit each transcript turn, and edits clear old word timings so taps cannot seek using stale alignment.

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
- Optional Face ID, Touch ID, or fingerprint lock uses the device's native biometric prompt. It protects this app only when the user manually locks it; it does not encrypt or sync the database by itself. Device access controls and backups remain important.
- **Lock Afterword** hides the local library behind the selected device authentication. It does not sign out of an institute account because the app has no server account system.
- There are no organization roles or shared permissions yet. Meetings and notes are visible to anyone who can access this app on the unlocked device. Do not use shared devices for confidential recordings without the institute's device-management and account controls.
- A real multi-person deployment needs an institute identity provider, verified account lifecycle, server authorization per user/team, secure token storage, recovery/revocation, and a policy for transferring and deleting meeting data. These require an approved institute endpoint and administrator decisions; they are not simulated by the local profile.

## Build locally

Install Node.js 22 or 24 and Python 3.14. The model archive is generated locally for builds and is intentionally not tracked in Git; `npm run prepare:offline-models` downloads the public Whisper checkpoint and speaker models, then creates the asset embedded in the app. No recordings or credentials are used. The first model-generation run needs internet and about 1 GB of build-machine disk space.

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

The Android pilot prerelease is built by GitHub Actions and signed with a stable pilot upload key stored in repository Actions Secrets. The release workflow fails closed if those secrets are missing on a `pilot-*` tag. Android accepts an in-place update only when the application ID and signing key match. The protected backup on the release Mac is at `~/Library/Application Support/Afterword/Signing/afterword-pilot-upload.p12`; its password is stored in the macOS Keychain. Never commit or distribute the keystore. Arrange institute-approved key escrow before broader distribution.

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

#### Current build verification

The SDK 58 iOS Release app built from fresh CNG generation for the ARM64 iPhone 18 Pro simulator (iOS 27.2), installed and completed the bundled offline speech check. The current Simulator artifact is version 1.0.7/build 9. A fresh `expo prebuild --clean` generates `ExpoAppSceneDelegate`, with `Info.plist` naming `Afterword.SceneDelegate`; this preserves the iOS 27 scene-based launch needed by the earlier native lifecycle fix. The simulator app bundle and screenshots in the handoff outputs are local build artifacts, not part of the Git repository.

Chat is the complete timestamped turn-by-turn transcript; audio is opt-in, and individual clip playback ends at the selected turn. Brief is a shorter source-linked view: it keeps recognizable decision, follow-up, question, risk, and disagreement cues plus selected key points, rather than repeating every spoken turn. It preserves the full source turn when labeling an action or decision so a stated owner, deadline, or qualification is not cut off. Cue detection can miss or misclassify meaning; use the timestamp links and Chat as the record, and review the brief before sharing. No owner or deadline is invented.

Participant names are a local contact list. Diarization labels are produced independently for each recording; the recorder must assign names manually. Afterword does not store voiceprints or automatically identify someone across meetings. Cross-meeting voice recognition needs a separate, consent-based enrollment, deletion, access-control, and accuracy design before it is suitable for a pilot. Meetings do not sync between devices or users.

Fresh SDK 58 CNG Android and iOS Release builds passed. On Android, a temporary diagnostic Release build using the same on-device inference code was installed and exercised on ARM64 Android 9/API 28 and Android 16/API 36 emulators with 2–2.5 GB guest RAM. Both completed the short English clip (0% WER, 1 speaker, 11 timed words), the two-speaker English meeting (24% WER, 2 speakers, 131/130 timed words), and a locally generated Hindi-English TTS clip (24% WER, 1 speaker, 20 timed words). The extra clip and test harness were temporary and are not part of the stable APK or bundled app self-test. They prove the pipeline executes on those emulator versions, not natural Hinglish quality or acceptable real-meeting accuracy. The current APK manifest declares minimum API 24 and target API 36. Physical Android checks, Android API 24/older-than-API-28 runtime coverage, background capture under device-specific restrictions, Reduce Motion on-device, representative consented English/Hindi/Hinglish recordings, and institute privacy/retention approval remain outstanding. See [current verification](docs/VERIFICATION.md) for the exact scope and limitations.

See the [current verification note](docs/VERIFICATION.md) for the exact platform limits and size estimates.

## Offline speech processing

Open **Speech & processing** in the app and install the included offline speech pack. **Test offline speech with synthetic clips** checks the bundled short English clip in adaptive mode and two-speaker English meeting in English mode; it checks transcript comparison, speaker separation, and word timing without creating a meeting or uploading anything. A separate one-off Hindi-English synthetic voice diagnostic was run on Android 9 and Android 16 emulators; that generated sample is not included in the app. The current archive is about 254 MB compressed / 363 MB extracted. Plan for at least 1 GB free for the app and first extraction, and additional room for recordings. After installation, the recognizer, word alignment and speaker-separation models run on-device; no account, paid service, internet connection, institute server or computer connection is required. Meeting recordings, transcripts and corrections stay in the app's local storage unless the user explicitly shares selected text.

Adaptive and Hindi modes use the fine-tuned Hinglish Swift checkpoint with Whisper's Hindi prompt token; conversational Hindi is rendered in Roman letters and English in Latin letters. If that produces no words, the app retries once with an English prompt on the same local model. English-only mode uses multilingual Whisper Base. It can make mistakes on names, fast switches, noise, and accents. Word starts use Whisper cross-attention alignment and can be off by a small amount. The recognizer has no calibrated confidence, so it cannot automatically flag every plausible-sounding mishearing. Mark unclear words for human review, listen, and correct them. Short or noisy speech can be missed. Processing speed, heat, battery and memory vary by phone and need testing on the lowest-spec intended devices.

## How it works

- `src/recording.ts` owns microphone permission, metering, pause/resume/stop and local file finalization. `src/storage.ts` manages private app files and SQLite metadata, including a startup recovery pass for completed files missing a database row.
- `src/offline.ts` installs the bundled model pack, converts saved audio locally, selects the Hinglish-tuned or multilingual Whisper recognizer, aligns words from attention, runs offline speaker diarization, and creates source-linked heuristic highlights. Tapping a timed word seeks into the local recording when playback is enabled.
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

The optional legacy smoke uses only the bundled synthetic English sample and tests the old processor code; it does not verify the app's current on-device path. GitHub Actions run [46717226450](https://github.com/dgexplores/afterword-meeting-recorder/actions/runs/46717226450) for this Android update was rejected before runner startup because GitHub reported an account payment or spending-limit block. No CI step ran. The Android smoke script starts the activity directly, then opens the app's `afterword://offline-smoke` deep link and checks both bundled English samples. The current local emulator results and their limits are in [Android verification](docs/VERIFICATION.md).

Before an Android pilot, test microphone access, participant selection, pause/resume, locked-screen recording, interruptions, save and reopen, bundled-model installation/recovery, transcription retry, speaker assignment, transcript correction and review highlights, word-start playback, minute jumps, follow-up persistence, brief review, and sharing selected text on physical Android phones. Include consented English, Hindi and code-switching speech, and assess CPU, heat, battery, memory and accuracy on the lowest-spec supported devices. Confirm device backups, consent and retention meet institute requirements. The prototype stores recordings in the application sandbox and disables Android app backup.

For a broader Android pilot, plan per-user authentication, institute signing, enforceable retention, job status and queueing, and validation on representative meeting audio. The source is in the private GitHub repository [dgexplores/afterword-meeting-recorder](https://github.com/dgexplores/afterword-meeting-recorder). GitHub Actions is configured for clean Android/iOS Release builds and automated checks on pushes to `main` and pull requests; build artifacts are temporary and retained for 30 days. Pushing a `pilot-*` tag is designed to create a **private prerelease** with persistent release assets, but no tag or binary release has been created. The release job requires the Android emulator smoke gate; current GitHub billing/spending-limit restrictions block hosted runs. Repository access controls who can download a private release. The Android APK can be sideloaded; the current local signing key differs from the older pilot APK key, so it cannot update an older-signed install. iOS simulator artifacts are available, while physical-device signing and verification remain outstanding. The project includes no processor credentials or real recordings; the bundled speech samples are synthetic.

The demo audio can be regenerated with `node server/make-sample.mjs` using eSpeak NG and FFmpeg.
