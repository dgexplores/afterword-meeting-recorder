# Candidate 1.2.21

Version 1.2.21 (Android versionCode 34 / iOS build 34) updates the meeting desk so its idle badge reports the current microphone permission state instead of claiming that the microphone is ready before permission is granted. The badge refreshes after the permission prompt and when Afterword returns to the foreground. The home card also reports whether the offline speech pack is ready, installing, needs attention, or will install on first processing.

## Verification

- `npm run typecheck` passed.
- Expo Doctor passed all 20 checks; `npm audit --omit=dev` reported 0 vulnerabilities.
- Android Release APK built and signed with the established pilot certificate. Package `com.afterword.meetings`, version 1.2.21, versionCode 34. Signature and alignment passed; the bundle contains the revised permission and offline-pack status copy. SHA-256: `8800230c6a166065861ee64ded72f0eb4fdf07c338cd3dc22c2069d06771746f`.
- APK is available at `~/Downloads/Afterword-Android-1.2.21.apk` and under the local `dist/afterword-v1.2.21-engineering-candidate/` directory.
- The ad hoc signed iOS Simulator Release archive built and passed checksum, signature, bundle/version, and updated copy checks. SHA-256: `2859b47746b482511f74483f3e5f618df64ee62a87fccf7184721c96bf68e12c`. It was not launched and cannot be installed on an iPhone.
- The iPhoneOS arm64 Release target compiled with signing disabled. It is compile evidence only; it is not an installable iPhone app.
- Permission transitions have not been exercised on a physical phone. ADB currently reports no connected device. No emulator was launched.
- `tools/verify-v1.2.21-artifacts.sh` passed for the Android APK and iOS Simulator archive. The full automated test suite was not run on v1.2.21; the v1.2.20 test results are historical and do not verify this change.
- Hosted GitHub Actions is still failing before job steps begin. The PR remains draft.

This is an engineering candidate for synthetic-data review. It is not approved for real institute meetings. Active/paused capture remains plaintext in app-private storage until stop/save encryption completes. Organization approval, current-device runtime checks, institute distribution/signing, and successful CI or approved equivalent remain required.

See [build provenance](BUILD_PROVENANCE_1.2.21.md) for the source revision, build environment, and both artifact hashes.
