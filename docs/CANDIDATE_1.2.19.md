# Afterword 1.2.19 engineering candidate

Version 1.2.19 / Android versionCode 32 / iOS build 32 adds an explicit team-handoff export. It includes selected decisions and follow-ups, their source time and speaker, and the locally recorded owner/open/done state. It excludes audio and the full transcript by default. The share sheet warns that the receiving app or recipient may retain exported notes. This is a one-way text export, not an organization account, shared workspace, or centrally managed task register.

## Verification

- `npm run typecheck` passed.
- `npm test` passed (9/9), including handoff source attribution, action owner/status, and exclusion of audio, transcript turns, and unrelated highlights.
- `npx expo-doctor` passed 20/20; `npm audit --omit=dev` found 0 vulnerabilities.
- `tools/verify-v1.2.19-artifacts.sh` passed: verifies artifact checksums, APK signing certificate/alignment/version/restricted permissions, Simulator ZIP integrity/code signature/version, and the bundled handoff UI. It starts no simulator or emulator.
- Android Release APK: `dist/afterword-v1.2.19-engineering-candidate/Afterword-Android-1.2.19.apk`; package `com.afterword.meetings`, versionName 1.2.19, versionCode 32, established pilot signing certificate, SHA-256 `f49603546e8edb598374bba99490b33a84093a6fada8bd5bf36efae3c9ed8d0c`, verified against `SHA256SUMS.txt`.
- Android emulator installation and runtime checks were intentionally not run in this update per the project owner's instruction. No physical Android install was made.
- iOS Simulator Release build from regenerated Expo config compiled and was ad hoc signed. Bundle `com.afterword.meetings`, version 1.2.19/build 32; `codesign --verify --deep --strict` passed. Archive: `dist/afterword-v1.2.19-engineering-candidate/Afterword-iOS-Simulator-1.2.19.zip`; SHA-256 `35bcf90511df4d31b9c507036052c0cff2b592fd9046756556b799669c81f949`. Simulator was not booted/launched, so runtime checks remain outstanding. Physical iPhone build/signing and device tests remain outstanding.
- The iPhoneOS Release target compiled on Xcode 27.2 with signing disabled. The resulting app binary is arm64, bundle `com.afterword.meetings`, version 1.2.19/build 32, minimum iOS 16.4. This build-only check does not produce a signed installable iPhone app; signing and physical-device tests remain outstanding.
- GitHub CI is not green. The live [PR checks](https://github.com/dgexplores/afterword-meeting-recorder/pull/1) show the required jobs failing before any steps run, and native jobs skipped; hosted verification remains blocked.

## Organization-use boundary

This build remains an engineering candidate for synthetic-data review. It has no institute sign-in, verified account lifecycle, team workspace, server authorization, centrally enforced retention/deletion, remote revocation, cross-device sync, or approved backup/restore. The device-only workflow and one-way text handoff do not satisfy an institute requirement for centralized administration or shared records. Institute policy approval, signing/distribution custody, platform device validation, representative speech evaluation, and successful CI or an approved equivalent remain required before real-meeting use.
