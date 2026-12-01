# Afterword

![CI](https://github.com/dgexplores/afterword-meeting-recorder/actions/workflows/ci.yml/badge.svg?branch=main)
![Android](https://img.shields.io/badge/Android-APK%20pilot-3DDC84?logo=android&logoColor=white)
![iOS](https://img.shields.io/badge/iOS-Simulator%20build-111111?logo=apple&logoColor=white)

> **Private pilot preview · 1 December 2026.** Afterword turns a meeting recording into a source-linked brief, a full speaker-labelled chat, and trackable follow-ups. Start with the synthetic sample meetings. Real meetings need participant consent and the institute's recording/retention approval; transcription runs locally and needs no institute server.

## See the workflow

[![Watch the narrated Afterword workflow](docs/media/Afterword-workflow-map.png)](docs/media/Afterword-Workflow-Pitch.mp4)

**[▶ Watch the 69-second narrated workflow pitch](docs/media/Afterword-Workflow-Pitch.mp4)** · [Pitch brief and demo script](docs/PITCH.md)

Follow one meeting from local recording through speaker-labelled transcript, source-linked minute brief, open/done actions, explicit links to earlier discussion, and selective sharing. The walkthrough uses synthetic sample content and identifies the current Android emulator and physical iPhone testing boundaries.

| Download | What it is |
| --- | --- |
| Stable shareable Android APK | `outputs/Afterword-Android-universal.apk` is still the GitHub Actions build from `03755e8`, signed with the private pilot key. The current-source local test APK is a fresh Release build from `0407b26`; it installs on a clean device but uses a different local signing key and cannot update installs of the shareable APK. |
| Current iOS Simulator app | `outputs/Afterword-iOS-Simulator.zip` was rebuilt from `0407b26` after a fresh SDK 58 Continuous Native Generation prebuild, installed and launched on the iOS 27.2 iPhone 18 Pro simulator, then passed the bundled synthetic offline smoke (1 speaker / 11 timed words and 2 speakers / 138 timed words). This is a Mac Simulator app, not an iPhone-signed app. |
| [Silent screen preview](docs/media/Afterword-current-preview.mp4) | Seven app scenes using synthetic sample content. |
| Source | Current source is in this private repository. CI artifacts are temporary; no app-store or GitHub binary release has been published. |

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

**Current boundary:** the profile and meeting library are local to one device, not an online account. Meetings do not sync, and the app has no institute login or shared access controls. Speaker labels can be corrected for a session; persistent voice identity across meetings is not implemented. Do not use real institute meetings until the consent and retention requirements below are in place.

Afterword is a mobile meeting notebook designed to record, save, replay, transcribe and summarize on the phone without a computer or connected server. The speech and speaker models are bundled in the install package and run locally without an initial model download. **Adaptive** mode uses a revision-pinned Oriserve Whisper Hindi2Hinglish Swift model for English, Hindi and mixed Hindi-English speech; Hindi is rendered in Roman letters alongside English. The Hindi preference selects this same code-switching recognizer; **English only** uses multilingual Whisper Base. Both recognizers process diarized speaker turns and provide attention-based word timestamps; tapping an aligned word seeks to that moment when playback is enabled. Adaptive and Hindi modes retry once with an English prompt only when the Hindi prompt returns no words; this can recover some code-switch clips but is not a confidence check. Synthetic clips still show word, name, and language errors, so this is a functional check, not an accuracy benchmark. Accuracy has not yet been independently validated on representative institute meetings or intended phones. Review names and important wording before sharing. The app highlights literal inaudible/unclear markers, and reviewers can select any word or phrase to mark and correct. It does not have calibrated confidence, so plausible-sounding mistakes may not be flagged automatically. This repository uses Expo Continuous Native Generation (CNG): `app.json` and its config plugins define the native projects, while generated `ios/` and `android/` folders stay out of version control. Builds generate the offline model pack from revision-pinned assets and bundle it in the app.

**Storage and memory expectations:** the speech archive is about 253–254 MB compressed; its files total about 363 MB extracted. The current universal Android Release APK is about 401 MB; the iOS Simulator app bundle is provided for Mac testing. Allow at least 1 GB free for installation, first model extraction, audio conversion and system overhead, plus recording storage. A CPU-only Python/Sherpa synthetic check on the build Mac peaked at about 825 MB process RSS while trying the Hindi prompt and English-prompt retry; this excludes the React Native app and speaker diarization and is not a phone measurement. An API 36 Android emulator has also passed a prior offline smoke, but no physical-phone memory measurement is available. The reported 13 GB while local emulator/developer tools were open was not the installed app footprint or an isolated Afterword measurement. Native builds use remote CI so the local emulator does not need to be reopened. Synthetic Hindi/Hinglish checks exercise processing, not language accuracy; the transcript can miss words, names or fast code-switches. No representative institute meetings or physical phones have been tested. A reviewer can edit each transcript turn, and edits clear old word timings so taps cannot seek using stale alignment.

On first launch, the app asks for a device-local profile name, with optional institute/team and work email fields. **This is a profile label, not sign-in**: no account is created, the email is not verified, and the profile does not sync. Profile & privacy settings show microphone permission status and link to the operating system settings. Users can optionally protect the local library with device biometrics and manually lock it. There is no central identity provider, organization membership, role/permission service, automatic background lock, or cross-device account recovery in this pilot build.

### Background recording

The recorder starts while Afterword is open and uses Android's microphone foreground service and iOS background-audio mode to continue when the screen is locked. Android's declared minimum is API 24 (Android 7), so Android 9/API 28 and newer are within the build target; only API 36 has been built and installed in the current verification environment. Android 13 and newer require notification permission for the lock-screen/status notification to be visible. Denying notifications does not disable background capture. Pause/Resume operates from the Android recording notification. **Stop & save** opens Afterword so the JavaScript recorder can finalize the file and save its meeting record. On the API 36 emulator, Pause, Resume, Stop & save, and the saved meeting appearing in the library were exercised through the notification; repeat this on physical Android devices before a pilot. iOS gets a local notification with Pause/Resume and Stop & save actions; those actions return to Afterword to apply the change, but they have not yet been exercised on the simulator or a physical iPhone. Android's `expo-audio` module is built from source so the notification controls are included; its config plugin patches the Expo foreground service during CNG generation. Notification settings, force-stop/force-quit, OS microphone policy and vendor battery restrictions can still stop or hide background capture. Test the exact devices and OS versions used by the institute.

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

The SDK 58 iOS Release app built from fresh CNG generation for the ARM64 iPhone 18 Pro simulator (iOS 27.2), installed and launched to the local-profile setup screen. Debug also rendered the setup screen from Metro once the current model archive was present. A fresh `expo prebuild --clean` generates `ExpoAppSceneDelegate`, with `Info.plist` naming `Afterword.SceneDelegate`; this preserves the iOS 27 scene-based launch needed by the earlier native lifecycle fix. The simulator app bundle and screenshots in the handoff outputs are local build artifacts, not part of the Git repository.

Chat is the complete timestamped turn-by-turn transcript; audio is opt-in, and individual clip playback ends at the selected turn. Brief is a shorter source-linked view: it keeps recognizable decision, follow-up, question, risk, and disagreement cues plus selected key points, rather than repeating every spoken turn. It preserves the full source turn when labeling an action or decision so a stated owner, deadline, or qualification is not cut off. Cue detection can miss or misclassify meaning; use the timestamp links and Chat as the record, and review the brief before sharing. No owner or deadline is invented.

Participant names are a local contact list. Diarization labels are produced independently for each recording; the recorder must assign names manually. Afterword does not store voiceprints or automatically identify someone across meetings. Cross-meeting voice recognition needs a separate, consent-based enrollment, deletion, access-control, and accuracy design before it is suitable for a pilot. Meetings do not sync between devices or users.

Current source is `0407b26`. From clean CNG generation, a local SDK 58 iOS Release build installed and launched on the iOS 27.2 iPhone 18 Pro simulator, then passed offline smoke with 1 speaker / 11 timed words on the short synthetic Hindi-English clip and 2 speakers / 138 timed words on the meeting clip. A fresh Android Release build installed on a temporary API 36 emulator; profile text entry, profile creation, opening a sample, and the bundled offline smoke all worked. Android smoke reported 1 speaker / 11 timed words and 2 speakers / 145 timed words. `npm run typecheck`, `npm test` (4/4), and `npx expo-doctor` (20/20) pass on this source. **The Android smoke transcript for the synthetic meeting is visibly inaccurate. These smoke counts prove only that the local ASR/diarization/timing pipeline executes; they do not demonstrate acceptable transcript quality.** No representative Hinglish accuracy benchmark has passed. The shareable APK remains the older signed CI build `03755e8`; the current-source local APK has a different signature. Physical Android and iPhone checks, prolonged/background capture, Reduce Motion, real consented English/Hindi/Hinglish recordings, and institute privacy/retention approval remain outstanding. The latest hosted workflow [46657713348](https://github.com/dgexplores/afterword-meeting-recorder/actions/runs/46657713348) never reached runner startup because of GitHub billing/spending limits.

See the [current verification note](docs/VERIFICATION.md) for the exact platform limits and size estimates.

## Offline speech processing

Open **Speech & processing** in the app and install the included offline speech pack. You can run **Test offline speech with synthetic clips** there to check the Hinglish recognizer, speaker separation, and word timing using bundled demo audio; the self-test does not create a meeting or upload anything. The current archive is about 254 MB compressed / 363 MB extracted. Plan for at least 1 GB free for the app and first extraction, and additional room for recordings. After installation, the recognizer, word alignment and speaker-separation models run on-device; no account, paid service, internet connection, institute server or computer connection is required. Meeting recordings, transcripts and corrections stay in the app's local storage unless the user explicitly shares selected text.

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

The optional legacy smoke uses only the bundled synthetic sample and tests the processor code; it does not verify the app's current on-device transcription path. Latest hosted verification: [run 46649774102](https://github.com/dgexplores/afterword-meeting-recorder/actions/runs/46649774102) passed clean checks (Expo Doctor 20/20, TypeScript and four server tests), model preparation, Android Release build and iOS Release build/install/launch. Its iOS offline smoke reported 2 speakers/19 timed words on the Hindi–English clip and 2 speakers/149 timed words on the meeting clip. The Android emulator job did not start because GitHub reported an account billing or spending-limit block; the prior API 36 emulator smoke passed on app commit `353a362` (run 46644563540). The latest signed APK was built, but that latest APK was not emulator-tested.

On each physical target, test microphone access, participant selection, pause/resume, locked-screen recording, interruptions, save and reopen, bundled-model installation/recovery, transcription retry, speaker assignment, transcript correction and review highlights, word-start playback, minute jumps, follow-up persistence, brief review, and sharing selected text. Include consented English, Hindi and code-switching speech, and assess CPU, heat, battery, memory and accuracy on the lowest-spec supported devices. Confirm device backups, consent and retention meet institute requirements. The prototype stores recordings in the application sandbox and disables Android app backup; iOS device-backup policy needs institute review.

For a broader pilot, plan per-user authentication, institute signing, enforceable retention, job status and queueing, and validation on representative meeting audio. The source is in the private GitHub repository [dgexplores/afterword-meeting-recorder](https://github.com/dgexplores/afterword-meeting-recorder). GitHub Actions runs clean Android/iOS Release builds and automated checks on pushes to `main` and pull requests; build artifacts are temporary and retained for 30 days. Pushing a `pilot-*` tag is designed to create a **private prerelease** with persistent release assets, but no tag or binary release has been created. The release job requires the Android emulator smoke gate; resolve the current GitHub billing/spending-limit block before using that route. Repository access controls who can download a private release. The Android APK can be sideloaded; the iOS app currently runs in Mac Simulator and is not signed for a physical iPhone. The project includes no processor credentials or real recordings; the bundled speech samples are synthetic.

The demo audio can be regenerated with `node server/make-sample.mjs` using eSpeak NG and FFmpeg.
