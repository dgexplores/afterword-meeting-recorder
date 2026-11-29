# Afterword

![CI](https://github.com/dgexplores/afterword-meeting-recorder/actions/workflows/ci.yml/badge.svg?branch=main)
![Android](https://img.shields.io/badge/Android-APK%20pilot-3DDC84?logo=android&logoColor=white)
![iOS](https://img.shields.io/badge/iOS-Simulator%20build-111111?logo=apple&logoColor=white)

> **Private pilot preview · 29 November 2026.** Afterword turns a meeting recording into a source-linked brief, a full speaker-labelled chat, and trackable follow-ups. Start with the synthetic sample meetings; real meeting use needs institute hosting and consent approval.

## See the workflow

[![Watch the narrated Afterword workflow](docs/media/Afterword-workflow-map.png)](docs/media/Afterword-Workflow-Pitch.mp4)

**[▶ Watch the 68-second narrated workflow pitch](docs/media/Afterword-Workflow-Pitch.mp4)** · [Pitch brief and demo script](docs/PITCH.md)

Follow one meeting from local recording through speaker-labelled transcript, source-linked minute brief, open/done actions, explicit links to earlier discussion, and selective sharing. The walkthrough uses synthetic sample content and clearly identifies the current iOS Simulator and institute-hosting boundaries.

| Download | What it is |
| --- | --- |
| [Android APK](https://github.com/dgexplores/afterword-meeting-recorder/releases/tag/pilot-preview-2026-11-29) | Install directly on compatible Android phones. See the release notes for signing and updates. |
| [iOS Simulator app](https://github.com/dgexplores/afterword-meeting-recorder/releases/tag/pilot-preview-2026-11-29) | Runs in the Mac Simulator. It is not an iPhone-installable build. |
| [Silent screen preview](docs/media/Afterword-current-preview.mp4) | Seven app scenes using synthetic sample content. |
| [Source archive](https://github.com/dgexplores/afterword-meeting-recorder/releases/tag/pilot-preview-2026-11-29) | Source snapshot and checksum manifest for this pilot tag. |

<p>
  <img src="docs/screenshots/android-chat.png" alt="Android meeting chat, words-only mode" height="520" />
  <img src="docs/screenshots/android-profile-privacy.png" alt="Android profile, microphone permissions and optional biometric lock" height="520" />
</p>

### Repository map

| Path | Purpose |
| --- | --- |
| `src/` | Expo app screens, recording, transcript playback, local storage and motion/accessibility. |
| `server/` | Zero-cost local processor, diarization/transcription pipeline, summaries and tests. |
| `assets/` | Synthetic demo meeting audio and app artwork. |
| `docs/` | Pilot boundaries, pitch brief, screenshots, video and release guidance. |
| `.github/workflows/` | CI checks, native build verification and private pilot release automation. |
| `tools/build-workflow-pitch.py` | Rebuild the narrated pitch from the synthetic screen preview on macOS. |

**Current boundary:** the profile is local to one device, not an online account. Meetings do not sync, and the app has no institute login or shared access controls. Do not use real institute meetings until the hosting, consent, and retention requirements below are in place.

Afterword is a mobile meeting notebook for a small, institute-only pilot. Capture a conversation, review short notes or the speaker transcript, and keep track of follow-ups. Record, pause, save, replay, edit notes, manage follow-ups and share selected text on the phone without a computer connection. Real-recording transcription, diarization and generated summaries currently require the optional processor described below; the synthetic **Sample meetings** work without it. Fully on-device AI processing is a required next step before this can be called a completely standalone meeting assistant. This repository uses Expo Continuous Native Generation (CNG): `app.json` and its config plugins define the native projects, while generated `ios/` and `android/` folders stay out of version control. Generate them from a clean checkout before building.

On first launch, the app asks for a device-local profile name, with optional institute/team and work email fields. **This is a profile label, not sign-in**: no account is created, the email is not verified, and the profile does not sync. Profile & privacy settings show microphone permission status and link to the operating system settings. Users can optionally protect the local library with device biometrics and manually lock it; the processor access code is cleared on lock. There is no central identity provider, organization membership, role/permission service, automatic background lock, or cross-device account recovery in this pilot build.

### Background recording

The recorder starts while Afterword is open and uses Android's microphone foreground service and iOS background-audio mode to continue when the screen is locked. Android's declared minimum is API 24 (Android 7), so Android 9/API 28 and newer are within the build target; only API 36 has been built and installed in the current verification environment. Android 13 and newer require notification permission for the lock-screen/status notification to be visible. Denying notifications does not disable background capture. Pause/Resume operates from the Android recording notification. **Stop & save** opens Afterword so the JavaScript recorder can finalize the file and save its meeting record. On the API 36 emulator, Pause, Resume, Stop & save, and the saved meeting appearing in the library were exercised through the notification; repeat this on physical Android devices before a pilot. iOS gets a local notification with Pause/Resume and Stop & save actions; those actions return to Afterword to apply the change, but they have not yet been exercised on the simulator or a physical iPhone. Android's `expo-audio` module is built from source so the notification controls are included; its config plugin patches the Expo foreground service during CNG generation. Notification settings, force-stop/force-quit, OS microphone policy and vendor battery restrictions can still stop or hide background capture. Test the exact devices and OS versions used by the institute.

## Try the app

1. Open **Pilot launch planning** under **Your meetings**.
2. In **Brief**, scan only the source-linked key points, decisions, follow-ups, questions, concerns, and differing views by minute. Tap a source time to open that part of **Chat**, the complete timestamped, WhatsApp-style words-only transcript with speaker labels. Turn on **Voice clips** to reveal per-turn playback, or choose **Full audio** to hear the whole recording. The active speaker turn lights up during playback.
3. Before recording, add expected participants. Their names are stored in a private on-device contact list. After processing, use the pencil on a diarized speaker to assign that speaker to a participant, rename it, reassign one turn, or manually link an earlier turn. Open the pilot sample’s link at **01:03** to jump back to the earlier support meeting.
4. In **Follow-ups**, filter by assigned person or unassigned, and switch between **Open** and **Done**. Mark an item complete with its checkbox. Owner assignment is explicit and local; it remains distinct from the speaker who originally said it. Sample actions are labeled.
5. For your own session, tap **Start recording**, then **Pause**, **Resume**, or **Stop & save**. Playback works locally. Choose **Process recording** when you're ready to send the file to the configured processor.
6. From a meeting, tap **Share** and choose the brief, decisions and follow-ups, or the full transcript. Afterword prepares a text file and opens the operating system share sheet; choose WhatsApp or another installed app and select recipients there. Audio is not included and nothing is sent until you select a destination.

## Profile, access and permissions

- The first-run profile stays on this phone. It is editable under **Profile & privacy** and is not an institute identity or verified email.
- The only runtime-sensitive permission requested by the app is microphone access, and it is requested when recording starts. The profile screen displays its status and opens the OS app settings. Afterword does not request access to the system contacts, camera, or location.
- Optional Face ID, Touch ID, or fingerprint lock uses the device's native biometric prompt. It protects this app only when the user manually locks it; it does not encrypt or sync the database by itself. Device access controls and backups remain important.
- **Lock Afterword** clears the in-memory processor access code. It does not sign out of an institute account because this app has no server account system.
- There are no organization roles or shared permissions yet. Meetings and notes are visible to anyone who can access this app on the unlocked device. Do not use shared devices for confidential recordings without the institute's device-management and account controls.
- A real multi-person deployment needs an institute identity provider, verified account lifecycle, server authorization per user/team, secure token storage, recovery/revocation, and a policy for transferring and deleting meeting data. These require an approved institute endpoint and administrator decisions; they are not simulated by the local profile.

## Build locally

Install Node.js 22 or 24 and run `npm ci` from this directory. This release uses Expo SDK 58, React Native 0.88 and React 19.3. Minimum build targets are Android 7 (API 24) and iOS 16.4.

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

The SDK 58 iOS Release app built from fresh CNG generation for the ARM64 iPhone 18 Pro simulator (iOS 27.2), installed and launched. On a clean simulator install, the local-profile setup screen rendered in `outputs/Afterword-iOS-profile-setup.png`; the meeting desk screenshot from an earlier install is in `outputs/Afterword-iOS-chat-home.png`. A fresh `expo prebuild --clean` generates `ExpoAppSceneDelegate`, with `Info.plist` naming `Afterword.SceneDelegate`; this preserves the iOS 27 scene-based launch needed by the earlier native lifecycle fix. The installable simulator app is in `outputs/Afterword-iOS-Simulator.zip`.

Chat is the complete timestamped turn-by-turn transcript; audio is opt-in, and individual clip playback ends at the selected turn. Brief is a shorter source-linked view: it keeps recognizable decision, follow-up, question, risk, and disagreement cues plus selected key points, rather than repeating every spoken turn. It preserves the full source turn when labeling an action or decision so a stated owner, deadline, or qualification is not cut off. Cue detection can miss or misclassify meaning; use the timestamp links and Chat as the record, and review the brief before sharing. No owner or deadline is invented.

Participant names are a local contact list. Diarization labels are produced independently for each recording; the recorder must assign names manually. Afterword does not store voiceprints or automatically identify someone across meetings. Cross-meeting voice recognition needs a separate, consent-based enrollment, deletion, access-control, and accuracy design before it is suitable for a pilot. Meetings do not sync between devices or users.

Current CNG verification: `npx expo-doctor` passes 20/20 checks, SDK dependencies are aligned, TypeScript checks pass, all server tests pass, and `npm audit --omit=dev` reports zero vulnerabilities. Both Release apps were built from fresh CNG generation. The new APK installed on an API 36 emulator; the app rendered, and notification Pause, Resume, Stop & save and library persistence were exercised. The iOS 27.2 simulator Release app installed and rendered the first-run local profile setup screen; full iOS navigation, recording, background actions and Reduce Motion were not exercised in this turn. The local processor smoke test passed earlier with bundled synthetic M4A audio, verifying upload, speaker separation, chronological timestamps, and transcript-linked notes without an external service. Android 9 itself, physical-device capture, iOS lock-screen action behavior, native share-target behavior on installed WhatsApp, and Reduce Motion interaction checks still need device-level validation.

## Run the zero-cost local processor

Install [uv](https://docs.astral.sh/uv/) on the processing computer. The first run needs internet for dependencies and model downloads. Once installed, the worker loads the downloaded files from disk for inference. No API account or paid inference service is needed.

```sh
bash server/setup-local.sh
cp server/.env.example server/.env
openssl rand -hex 32
```

Put the generated value in `PROCESSING_TOKEN` in `server/.env`, then run `npm run server`. Keep the token private. In the app, open **Processor settings** and enter the server URL and token. The URL persists and the access code stays in memory.

| Test setup | Server URL and bind setting |
| --- | --- |
| Android emulator on the same computer | In a debug build, use `http://10.0.2.2:8787` and keep the default `HOST=127.0.0.1`. |
| iOS Simulator on the same Mac | In a debug build, use `http://127.0.0.1:8787` and keep the default host. |
| Physical devices or any Release build | Use an HTTPS endpoint with a certificate trusted by the device. For local development, a trusted private network is also required; some Wi-Fi networks isolate client devices. On iOS, grant local-network access if prompted. |
| Institute pilot | Use institute-managed HTTPS with a trusted certificate and access restricted to its internal network or VPN. Bind Node to loopback behind the proxy. Allow uploads up to 24 MB and a response window of 15 minutes. |

HTTP carries both the access code and audio in cleartext. Android debug builds allow it for private local addresses; Release builds reject HTTP and disable cleartext traffic. Use institute-approved HTTPS and recording consent procedures for actual meetings. The server accepts one job at a time, processes up to 24 MB and 60 minutes per recording, and holds request data in memory for the job. Source recordings remain playable if a job fails, is canceled, or the connection times out.

## How it works

- `src/recording.ts` owns microphone permission, metering, pause/resume/stop and local file finalization. `src/storage.ts` manages private app files and SQLite metadata, including a startup recovery pass for completed files missing a database row.
- `src/processing.ts` uploads a selected recording to the configured origin after confirmation. `server/index.mjs` bounds requests and invokes the inference worker. It does not retain requests on the processor.
- `server/local.py` uses Faster Whisper for word timestamps and Sherpa ONNX with Pyannote segmentation and 3D-Speaker embeddings for diarization. It matches each word to the speaker interval with the most overlap. Speaker labels are estimated. Short interjections, similar voices, background noise, and overlapping speech can cause errors.
- `server/summary.mjs` extracts quotes, main points, and explicit actions and decisions with supporting turn IDs. Action and decision cues are English-oriented. Speaker names, action state, links, and corrections are stored locally per install.
- `src/App.tsx` and `src/Detail.tsx` handle the reading and capture flows. Capture has live level bars when metering is available. Playback follows active turns across minute boundaries. System Reduce Motion skips transitions while preserving state feedback.

[Faster Whisper](https://github.com/SYSTRAN/faster-whisper) · [Sherpa ONNX diarization](https://k2-fsa.github.io/sherpa/onnx/speaker-diarization/index.html)

## Verify and prepare the private pilot

```sh
npx expo-doctor  # From a clean checkout before prebuild creates ignored native directories
npm run typecheck
npm test
node server/smoke-local.mjs  # Run after setup-local.sh; verifies synthetic audio end to end
```

The local smoke uses only the bundled synthetic sample. On each physical target, walk through microphone access, participant selection, pause and resume, lock screen and interruptions, stop and reopen, upload retry, speaker assignment, minute jumps, playback, follow-up persistence, brief review, and sharing the selected text to WhatsApp. Include a longer consented test with multiple speakers on the institute’s intended network. Confirm device backups and retention meet institute requirements. The prototype stores recordings in the application sandbox and disables Android app backup, while iOS device-backup policy needs institute review.

For a broader pilot, plan per-user authentication, institute signing, enforceable retention, job status and queueing, and validation on representative meeting audio. The source is in the private GitHub repository [dgexplores/afterword-meeting-recorder](https://github.com/dgexplores/afterword-meeting-recorder). GitHub Actions runs Expo Doctor, TypeScript, processor API tests, and clean Android/iOS Release builds on pushes to `main` and pull requests. Successful CI builds attach temporary verification artifacts retained for 30 days. Pushing a `pilot-*` tag builds both platforms from that tag, attaches checksums/source/video, and publishes a **private prerelease** with persistent release assets. Repository access controls who can download it. Install the APK on Android; the iOS bundle runs in a compatible Mac Simulator and is not signed for a physical iPhone. The Android job uses GitHub's cache with the open-source basic Gradle cache provider, and a new push cancels an older run on the same branch. The project includes no processor credentials or real recordings; the bundled speech samples are synthetic.

The demo audio can be regenerated with `node server/make-sample.mjs` using eSpeak NG and FFmpeg.
