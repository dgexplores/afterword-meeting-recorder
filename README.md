# Afterword

Afterword is a mobile meeting notebook for a small, institute-only pilot. Capture a conversation, review short notes or the speaker transcript, and keep track of follow-ups. The bundled **Sample meetings** contain synthetic speech and are ready to explore without a processor. Real recordings and their notes live in the app's storage. Processing runs on a computer you control. This repository uses Expo Continuous Native Generation (CNG): `app.json` and its config plugins define the native projects, while generated `ios/` and `android/` folders stay out of version control. Generate them from a clean checkout before building.

## Try the app

1. Open **Pilot launch planning** under **Your meetings**.
2. In **Notes**, tap a timestamp to open its source turn. In **Transcript**, tap a timestamp to play audio from that moment. The current turn lights up during playback. Use the minute buttons to browse.
3. Use the pencil on a turn to rename a speaker, reassign just that turn, create a new speaker label, or manually link an earlier turn. Open the pilot sample’s link at **01:03** to jump back to the earlier support meeting. For a real meeting, the picker also includes earlier meetings with transcripts.
4. In **Actions**, mark an item done and use **Open** or **Done** to switch lists. Sample actions are labeled.
5. For your own session, tap **Start recording**, then **Pause**, **Resume**, or **Stop & save**. Playback works locally. Choose **Process recording** when you're ready to send the file to the configured processor.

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

The standalone prototype APK bundles JavaScript. Unless you configure an institute upload key, GitHub Actions signs it with the generated Expo development key. That is suitable for a short pilot install, but Android requires the same signing key to update an installed package. Keep the institute key backed up and outside the repository.

To configure repeatable institute-signed APKs, create a PKCS12 upload key and store it in the private repository’s **Settings → Secrets and variables → Actions**:

```sh
keytool -genkeypair -v -keystore afterword-upload.p12 -storetype PKCS12 \
  -keyalg RSA -keysize 3072 -validity 10000 -alias afterword
base64 < afterword-upload.p12 | tr -d '\n'
```

Add the Base64 output as `ANDROID_KEYSTORE_BASE64`, plus `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, and `ANDROID_KEY_PASSWORD`. GitHub Actions writes the key to the runner’s temporary directory and signs the Release APK; it never enters the repository or uploaded artifact. Configure all four secrets or leave all four unset. `npm run android` is the Metro-based development loop. [Expo Android APK guide](https://docs.expo.dev/build-reference/apk/)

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

The SDK 58 iOS Release app built for the ARM64 iPhone 18 Pro simulator (iOS 27.2), installed and launched. Its meeting desk and synthetic sample sessions rendered; the updated capture is `outputs/Afterword-iOS-simulator.png`. A fresh `expo prebuild --clean` generates `ExpoAppSceneDelegate`, with `Info.plist` naming `Afterword.SceneDelegate`; this preserves the iOS 27 scene-based launch needed by the earlier native lifecycle fix. The installable simulator app is in `outputs/Afterword-iOS-Simulator.zip`.

The iOS check covered clean CNG generation, Release build, install and visible home screen launch. Android SDK 58 Release build succeeded from a clean CNG generation, the universal APK installed on the connected ARM64 emulator, and the running app rendered the meeting desk. That emulator already had a short local test recording from earlier work; it was left untouched and excluded from deliverables. No physical iPhone is connected, and simulator interactions with sample navigation, microphone capture, playback, and Reduce Motion remain to be verified. TypeScript and both server tests pass. `npm audit` reports zero issues in the full and production dependency trees. `npx expo-doctor` passes all 20 checks from the CNG checkout. GitHub Actions generates clean Android/iOS projects before native Release builds, and runs the iOS app on the Xcode 27 simulator. The local processor smoke test also passed with the bundled synthetic M4A: upload, voice separation, ordered timestamps, and transcript-linked notes were verified end to end without an external service.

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

The local smoke uses only the bundled synthetic sample. On each physical target, walk through microphone access, pause and resume, lock screen and interruptions, stop and reopen, upload retry, speaker correction, minute jumps, playback, follow-up persistence, and manually opening a previous meeting. Include a longer consented test with multiple speakers on the institute’s intended network. Confirm device backups and retention meet institute requirements. The prototype stores recordings in the application sandbox and disables Android app backup, while iOS device-backup policy needs institute review.

For a broader pilot, plan per-user authentication, institute signing, enforceable retention, job status and queueing, and validation on representative meeting audio. The source is in the private GitHub repository [dgexplores/afterword-meeting-recorder](https://github.com/dgexplores/afterword-meeting-recorder). GitHub Actions runs Expo Doctor, TypeScript, processor API tests, and clean Android/iOS Release builds on pushes to `main` and pull requests. Successful runs attach the Android APK and iOS Simulator app as downloadable artifacts retained for 30 days. To download one, open the latest successful run in the repository's **Actions** tab and select its artifact under **Artifacts**. Install the APK on Android; the iOS bundle runs in a compatible Mac Simulator and is not signed for a physical iPhone. The Android job uses GitHub's cache with the open-source basic Gradle cache provider, and a new push cancels an older run on the same branch. The project includes no service credentials or real recordings; the two bundled speech samples are synthetic.

The demo audio can be regenerated with `node server/make-sample.mjs` using eSpeak NG and FFmpeg.
