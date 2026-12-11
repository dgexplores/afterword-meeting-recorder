# Verification status

## Current source: v1.2.16

Version 1.2.16 / Android versionCode 29 / iOS build 29 adds cooperative cancellation between native offline processing stages. Cleanup attempts every native teardown and temporary-file removal even if one teardown fails. The original encrypted audio remains saved. An active native stage may finish before cancellation takes effect.

- `npm test`: 7/7 passed, including cancellation checkpoints and cleanup continuation after a simulated teardown failure. `npm run typecheck`, `npx expo-doctor` (20/20), `npm audit --omit=dev` (0 vulnerabilities), and `git diff --check` passed.
- Android Release build completed successfully with Gradle against React Native 0.88.2. The APK is signed with pilot certificate SHA-256 `abd1d014fcaa16027475109368b15e4821deb93ad8b67eac9bea7be563e6d411`, package `com.afterword.meetings`, versionName 1.2.16, versionCode 29. `zipalign -c` passed and the Release manifest requests `RECORD_AUDIO` but not `INTERNET`. APK SHA-256: `5a7f27757eae2360496487e1ba7dfb800cf2f0d680d8fd30d5ad9e3fd02dc113`.
- The React Native 0.88.2 Android v1.2.16 Release passed API 28 and API 36 emulator smoke. API 28: adaptive English identification en; two-speaker meeting 24% WER, 2 speakers, 131 timed words; short English 9% WER/11 timed words; pinned Hindi read-speech/Cactus 23% WER/32 timed words. Encrypted audio round-trip, abandoned partial recovery, and deletion/cache cleanup passed. Evidence: `dist/afterword-v1.2.16-engineering-candidate/evidence/android-api28-rn0882-v1.2.16/`.
- The React Native 0.88.2 Android v1.2.16 Release passed API 36 emulator smoke. Adaptive English identification: en; two-speaker meeting: 24% WER, 2 speakers, 130 timed words; short English: 9% WER, 11 timed words; pinned Hindi read-speech/Cactus: 30% WER, 32 timed words. Encrypted audio round-trip, abandoned partial recovery, and deletion/cache cleanup passed. Evidence: `dist/afterword-v1.2.16-engineering-candidate/evidence/android-rn0882-v1.2.16/`. This is emulator evidence only; ADB shows no physical USB device and the emulator is shut down.
- Rebuilt ad hoc signed iOS Simulator Release and unsigned iPhoneOS arm64 Release builds against React Native 0.88.2 succeeded with minimum iOS 16.4. The signed Simulator app launched with Keychain access and passed iPhone 18 Pro Simulator/iOS 27.2 offline smoke: adaptive language identification en; two-speaker English 15% WER/128 timed words; short English 9% WER/11 timed words; pinned Hindi read-speech 23% WER/one timed window; encrypted audio round-trip, abandoned partial recovery, and deletion/cache cleanup passed. Evidence: `dist/afterword-v1.2.16-engineering-candidate/evidence/ios-rn0882-v1.2.16/`. The iPhoneOS artifact is unsigned. No physical iPhone or Apple team signing identity is available.
- GitHub Actions has been blocked before runner startup by the account payment or Actions spending restriction; hosted checks did not run.
- An iOS Simulator run with `accessibility-extra-extra-large` text exposed a clipped brand/settings row; the header now wraps and was visually rechecked at the same setting. Palette contrast checks passed for the primary text/surface pairs. VoiceOver/TalkBack and physical-device assistive technology checks remain outstanding; see [accessibility notes](ACCESSIBILITY.md).
- Institute privacy, consent, retention, model rights, and deployment approval remain outstanding.

## Historical baseline (v1.2.15)

The v1.2.15 Android Release APK passed API 36 emulator smoke for adaptive English, short English, one Hindi read-speech fixture, encrypted audio integrity, and deletion/cache cleanup. Its iOS Simulator Release app passed synthetic speech and local storage smoke. The older v1.2.15 run remains a historical baseline. Current v1.2.16 smoke is described above. The cancellation-specific native path has not been directly exercised yet.

No candidate is approved for real institute meetings.
