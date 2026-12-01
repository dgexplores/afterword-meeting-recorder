# Current verification

**Source:** `0407b26` (`main`) · 1 December 2026. No real meeting audio was used.

## Passed on current source

- `npx expo prebuild --clean --platform ios`, followed by a Release build from the generated SDK 58 native project.
- Installed and launched on the iOS 27.2 iPhone 18 Pro simulator. Bundled offline smoke: synthetic Hindi-English clip, 1 speaker / 11 timed words; two-speaker sample, 2 speakers / 138 timed words.
- `npx expo prebuild --clean --platform android`, followed by an Android Release build. Installed on a temporary API 36 emulator. Typed a profile name, created the profile, opened a synthetic meeting, and ran the offline smoke: Hindi-English clip, 1 speaker / 11 timed words; two-speaker sample, 2 speakers / 145 timed words.
- `npm run typecheck`, `npm test` (4/4), and `npx expo-doctor` (20/20).

## Important limitation

The Android smoke transcript for the synthetic two-speaker meeting was visibly inaccurate. Smoke completion and word counts establish that on-device ASR, diarization, and timing execute; they do **not** establish speech-recognition quality. The smoke clip is synthetic and is not a meaningful benchmark for natural Hinglish, accents, noise, or longer meetings. Do not treat the app as ready for real institute meetings until representative, consented samples meet an agreed accuracy bar and a person reviews the transcript.

## Platform and release limits

- The current-source Android APK in the handoff folder is a local test build using the machine's debug signing key. It can be installed fresh, but it cannot update the separately signed, older shareable APK. The stable shareable APK is from GitHub Actions commit `03755e8`; it does not include source commit `0407b26`.
- The current-source iOS archive is a Simulator app only. It is not signed for installation on a physical iPhone.
- No physical phone was tested in this pass. Current-source background/lock-screen recording, interruptions, Reduce Motion, long-session heat/battery, and minimum-spec memory behavior are not verified here.
- Android declares minimum API 24; API 36 is the only version tested in this pass. Android 9 / API 28 has not been tested.
- Real institute data was not uploaded. Consent, retention, deletion, backup, and device-custody rules still need institute approval.
- GitHub Actions run `46657713348` failed before runner startup because of an account billing/spending-limit block. Current-source local builds above succeeded, but the latest source has no new hosted CI artifacts.

## Size context

- Current-source Android test APK: approximately 382 MB (about 398 MiB).
- iOS Simulator archive: approximately 278 MB; uncompressed app bundle is about 381 MB.
- Offline model pack: approximately 241 MB compressed and 363 MB after extraction. Allow about 1 GB of phone free space for initial installation/model extraction, plus recordings.
- These are phone/app figures. Node modules, CocoaPods, Xcode DerivedData, Android SDK/emulator images, and build caches use additional computer storage. The earlier 13 GB development peak was not measured component-by-component; it is not the expected phone app size.

## Prior hosted evidence

GitHub Actions run [46649774102](https://github.com/dgexplores/afterword-meeting-recorder/actions/runs/46649774102) built and exercised an earlier clean CNG source revision. Run [46644563540](https://github.com/dgexplores/afterword-meeting-recorder/actions/runs/46644563540) passed an earlier Android API 36 emulator smoke. These runs predate `0407b26` and are historical evidence only.
