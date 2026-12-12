# Afterword 1.2.20 engineering candidate

Version 1.2.20 / Android versionCode 33 / iOS build 33 clarifies the recording data lifecycle in the user-facing **Before you record** and **Profile & privacy** screens. The app now tells users that an active or paused capture is a temporary plaintext file in app-private storage until recording is finalized and saved audio encryption completes. This is a disclosure improvement; it does not encrypt the active capture stream.

## Verification

- `npm run typecheck` passed.
- `npm test` passed (9/9).
- `npx expo-doctor` passed 20/20; `npm audit --omit=dev` reported 0 vulnerabilities.
- Android Release APK built and signed with the established pilot certificate. Package `com.afterword.meetings`, versionName 1.2.20, versionCode 33. `apksigner` verification, `zipalign`, release package/version, permissions, and bundled disclosure were verified. The Release manifest omits Internet, overlay, and external-storage permissions; it includes microphone and notification permissions. APK: `dist/afterword-v1.2.20-engineering-candidate/Afterword-Android-1.2.20.apk`, 376 MiB, SHA-256 `76d135bfe1b2ab61766909f9703170bfe304435ea1baa4b619df3f54745998d3`.
- iOS Simulator Release archive compiled and passed ad hoc code-signature verification. Bundle `com.afterword.meetings`, version 1.2.20/build 33. The bundled disclosure and checksum were verified. Archive: `dist/afterword-v1.2.20-engineering-candidate/Afterword-iOS-Simulator-1.2.20.zip`, 287 MiB, SHA-256 `76b9bfd0d536ef995d1806a4db6c1c0038ec4a9a3fd0b786720b574b0188c402`.
- The iPhoneOS Release target compiled on Xcode 27.2 with signing disabled. Its binary is arm64, minimum iOS 16.4. This is compile evidence only; it is not an installable iPhone build.
- `tools/verify-v1.2.20-artifacts.sh` passed. `tools/install-android-candidate.sh` verifies the pinned APK and only installs to exactly one authorized physical USB phone; no phone is currently connected.
- No Android emulator or iOS Simulator was launched. Physical Android/iPhone recording, interruption, save/reopen, update, deletion, accessibility, thermal, and battery checks remain outstanding.
- Both distributable engineering artifacts are also in `~/Downloads/`. `SHA256SUMS.txt` is in the candidate directory.

## Organization-use boundary

This build remains an engineering candidate for synthetic-data review. It is not approved for real institute meetings. The app has no institute login, team workspace, server authorization, centralized retention/deletion, remote revocation, cross-device sync, or approved backup/restore. Active capture remains plaintext inside the app-private sandbox until finalized; playback/processing use temporary decrypted cache files. Institute privacy and IT reviewers must explicitly assess those data flows and device controls. The live [draft PR](https://github.com/dgexplores/afterword-meeting-recorder/pull/1) shows the current hosted CI state; GitHub Actions has been failing before job steps begin. Physical device validation, institute approval, signing/distribution custody, and successful hosted CI or an approved equivalent remain required before real-meeting use.
