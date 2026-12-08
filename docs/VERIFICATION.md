# Verification status

## Current source: v1.2.16

Version 1.2.16 / Android versionCode 29 / iOS build 29 adds cooperative cancellation between native offline processing stages. The original encrypted audio remains saved. An active native stage may finish before cancellation takes effect.

- `npm run typecheck` passed after the source and version changes.
- Android Release build completed successfully with Gradle. The APK is signed with pilot certificate SHA-256 `abd1d014fcaa16027475109368b15e4821deb93ad8b67eac9bea7be563e6d411`, package `com.afterword.meetings`, versionName 1.2.16, versionCode 29. `zipalign -c` passed and the Release manifest requests `RECORD_AUDIO` but not `INTERNET`. APK SHA-256: `86ad493619108b73c2706fbac0568b1d64ab4d30f68b6ae694d5f493bfb3a0f1`.
- No Android v1.2.16 runtime smoke has run yet. The USB ADB device list was empty. The Android emulator is shut down.
- iOS Simulator Release and unsigned iPhoneOS arm64 Release builds succeeded with minimum iOS 16.4. The Simulator app is ad hoc signed, installed, and launched on iPhone 18 Pro Simulator/iOS 27.2; screenshot: `dist/afterword-v1.2.16-engineering-candidate/evidence/ios-launch-v1.2.16/launch-signed.png`. The first unsigned simulator attempt exposed SecureStore entitlement failure; rebuilding with local ad hoc signing fixed startup. The iPhoneOS artifact is unsigned. No physical iPhone or Apple team signing identity is available.
- GitHub Actions has been blocked before runner startup by the account payment or Actions spending restriction; hosted checks did not run.
- Institute privacy, consent, retention, model rights, and deployment approval remain outstanding.

## Historical baseline (v1.2.15)

The v1.2.15 Android Release APK passed API 36 emulator smoke for adaptive English, short English, one Hindi read-speech fixture, encrypted audio integrity, and deletion/cache cleanup. Its iOS Simulator Release app passed synthetic speech and local storage smoke. These are historical baseline tests; v1.2.16 changes only cancellation and has not had speech-processing runtime smoke on either platform. Results and limits are recorded in [candidate 1.2.15 notes](CANDIDATE_1.2.15.md). These checks predate the v1.2.16 cancellation changes and do not verify the current candidate.

No candidate is approved for real institute meetings.
