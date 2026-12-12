# Verification status

## Current source: v1.2.20

Version 1.2.20 (Android versionCode 33 / iOS build 33) clarifies in the recording consent and privacy screens that active/paused capture remains a plaintext file in app-private storage until the recording is finalized and save encryption completes. This is a disclosure improvement; the active capture architecture itself remains unchanged.

- `npm run typecheck` passed.
- `npm test` passed (9/9).
- `npx expo-doctor` passed 20/20 and `npm audit --omit=dev` reported 0 vulnerabilities.
- `tools/verify-v1.2.20-artifacts.sh` passed on both local candidate artifacts. It checks checksums, Android signature/certificate/alignment/version/permissions and consent copy, plus the iOS archive signature/version/consent copy. It launches no device or simulator.
- Android Release APK built from regenerated Expo config and signed with pilot certificate SHA-256 `abd1d014fcaa16027475109368b15e4821deb93ad8b67eac9bea7be563e6d411`, package `com.afterword.meetings`, versionName 1.2.20, versionCode 33. `apksigner` and `zipalign` passed. Release permissions omit `INTERNET`, `SYSTEM_ALERT_WINDOW`, and external-storage access; they include `RECORD_AUDIO` and `POST_NOTIFICATIONS`. APK SHA-256: `76d135bfe1b2ab61766909f9703170bfe304435ea1baa4b619df3f54745998d3`.
- No Android emulator or physical-device runtime checks were run for v1.2.20. The owner instructed not to launch an emulator, and ADB currently lists no connected device. v1.2.18 runtime results are historical and do not verify this revision.
- iOS Simulator Release archive built and was ad hoc signed. `codesign --verify --deep --strict` passed; bundle `com.afterword.meetings`, version 1.2.20, build 33. Archive SHA-256: `76b9bfd0d536ef995d1806a4db6c1c0038ec4a9a3fd0b786720b574b0188c402`. Simulator was not launched.
- The iPhoneOS Release target compiled on Xcode 27.2 with code signing disabled. The output binary is arm64; bundle `com.afterword.meetings`, version 1.2.20/build 33, minimum iOS 16.4. This is compile evidence only: no signing identity/profile is installed, so installation and physical iPhone runtime checks remain outstanding.
- The live [PR checks](https://github.com/dgexplores/afterword-meeting-recorder/pull/1) currently show the required `checks` and `offline-model-pack` jobs failing with empty step lists; native build/smoke jobs are skipped. This is not a code-level CI result. Hosted verification remains blocked.

## Organization gates

| Gate | Current state | Evidence needed to close it |
| --- | --- | --- |
| Android runtime | v1.2.20 APK signed and statically verified; runtime not checked. | Managed physical Android validation. Emulator was not launched per owner's instruction. |
| iPhone hardware | Ad hoc signed Simulator archive built; no physical iPhone or Apple team signing identity is available. Simulator not launched. | Configure approved signing/distribution, build, install and check capture/playback, Keychain, lock/background, interruptions, deletion, accessibility, and update preservation. |
| Hosted CI | Live PR checks currently show required jobs failing before any steps run. | Restore hosted runner and pass checks on this candidate, or approve a repeatable institute-run alternative. |
| Institute policy | Consent, retention, model/source rights, device access, and distribution are not approved. | Written institute approval for device-only storage, consent, deletion/backup boundaries, models, incident path, and distribution. |
| Speech quality | Synthetic English and one Hindi read-speech fixture only on v1.2.18. | Evaluate consented English, Hindi, and Hinglish on intended hardware and reviewers. |
| Organization features | No institute login, roles, shared workspace/library, policy enforcement, remote deletion, backup/restore, or cross-device sync. Handoff export is an explicitly shared text snapshot. | Approve identity/access, key custody, service hosting, audit, retention, recovery, and processing requirements before implementing the managed service. |
| Signing custody | Android pilot key resides on the build Mac; Apple signing is not configured. | Institute owner confirms key custody and encrypted escrow; provision Apple signing if iOS distribution is required. |

Use this candidate for source review and controlled synthetic-data evaluation only. Do not use it for real institute meetings until the gates close. See [pilot readiness](ORG_PILOT_READINESS.md) for the operator checklist and decision record.
