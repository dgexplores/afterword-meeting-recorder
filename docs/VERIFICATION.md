# Verification status

## Current source: v1.2.16

Version 1.2.16 / Android versionCode 29 / iOS build 29 adds cooperative cancellation between native offline processing stages. The original encrypted audio remains saved. An active native stage may finish before cancellation takes effect.

- `npm test`: 6/6 passed, including cancellation checkpoint tests against the helper used by offline processing. `npm run typecheck` and `git diff --check` passed.
- Android Release build completed successfully with Gradle. The APK is signed with pilot certificate SHA-256 `abd1d014fcaa16027475109368b15e4821deb93ad8b67eac9bea7be563e6d411`, package `com.afterword.meetings`, versionName 1.2.16, versionCode 29. `zipalign -c` passed and the Release manifest requests `RECORD_AUDIO` but not `INTERNET`. APK SHA-256: `6fd3bef6422272921e4c960638f7bf1c541de45e0930c35d4678c1d40d50abdc`.
- Android v1.2.16 Release passed API 36 emulator smoke. Adaptive English identification: en; two-speaker meeting: 24% WER, 2 speakers, 130 timed words; short English: 9% WER, 11 timed words; pinned Hindi read-speech/Cactus: 30% WER, 32 timed words. Encrypted audio round-trip, abandoned partial recovery, and deletion/cache cleanup passed. Evidence: `dist/afterword-v1.2.16-engineering-candidate/evidence/android-smoke-v1.2.16/`. This is emulator evidence only; the USB device list remains empty and the emulator is shut down.
- iOS Simulator Release and unsigned iPhoneOS arm64 Release builds succeeded with minimum iOS 16.4. The ad hoc signed Simulator app passed iPhone 18 Pro Simulator/iOS 27.2 offline smoke: adaptive language identification en; two-speaker English 15% WER/128 timed words; short English 9% WER/11 timed words; pinned Hindi read-speech 23% WER/one timed window; encrypted audio round-trip, abandoned partial recovery, and deletion/cache cleanup passed. Evidence: `dist/afterword-v1.2.16-engineering-candidate/evidence/ios-smoke-v1.2.16/`. It installed and launched; screenshot: `dist/afterword-v1.2.16-engineering-candidate/evidence/ios-launch-v1.2.16/launch-signed.png`. The first unsigned simulator attempt exposed SecureStore entitlement failure; rebuilding with local ad hoc signing fixed startup. The iPhoneOS artifact is unsigned. No physical iPhone or Apple team signing identity is available.
- GitHub Actions has been blocked before runner startup by the account payment or Actions spending restriction; hosted checks did not run.
- An iOS Simulator run with `accessibility-extra-extra-large` text exposed a clipped brand/settings row; the header now wraps and was visually rechecked at the same setting. Palette contrast checks passed for the primary text/surface pairs. VoiceOver/TalkBack and physical-device assistive technology checks remain outstanding; see [accessibility notes](ACCESSIBILITY.md).
- Institute privacy, consent, retention, model rights, and deployment approval remain outstanding.

## Historical baseline (v1.2.15)

The v1.2.15 Android Release APK passed API 36 emulator smoke for adaptive English, short English, one Hindi read-speech fixture, encrypted audio integrity, and deletion/cache cleanup. Its iOS Simulator Release app passed synthetic speech and local storage smoke. The older v1.2.15 run remains a historical baseline. Current v1.2.16 smoke is described above. The cancellation-specific path has not been directly exercised yet.

No candidate is approved for real institute meetings.
