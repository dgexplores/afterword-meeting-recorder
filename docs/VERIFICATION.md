# Verification status

## Current source: v1.2.19

Version 1.2.19 (Android versionCode 32 / iOS build 32) adds an explicit compact team handoff export for selected decisions and follow-ups. It includes source time/speaker and current local owner/status; it excludes audio and the full transcript by default. It is a one-way user-controlled disclosure, not a shared org workspace.

- `npm run typecheck` passed.
- `npm test` passed (9/9), including tests that verify source attribution, action owner/status, and exclusion of the full transcript/audio and unrelated highlights.
- `npx expo-doctor` passed 20/20 and `npm audit --omit=dev` reported 0 vulnerabilities.
- Android Release APK built successfully from the regenerated Expo config, signed with pilot certificate SHA-256 `abd1d014fcaa16027475109368b15e4821deb93ad8b67eac9bea7be563e6d411`, package `com.afterword.meetings`, versionName 1.2.19, versionCode 32. `apksigner` verification and `zipalign` passed. Release permissions omit `INTERNET`, `SYSTEM_ALERT_WINDOW`, and external-storage access; they include `RECORD_AUDIO` and `POST_NOTIFICATIONS`. APK SHA-256: `f49603546e8edb598374bba99490b33a84093a6fada8bd5bf36efae3c9ed8d0c`.
- Android emulator and device runtime checks for v1.2.19 were not run per the project owner's instruction. v1.2.18 API 28 results are historical and do not verify this revision.
- iOS Simulator Release app built and was ad hoc signed for simulator architectures. `codesign --verify --deep --strict` passed; bundle ID `com.afterword.meetings`, version 1.2.19, build 32. Archive SHA-256: `35bcf90511df4d31b9c507036052c0cff2b592fd9046756556b799669c81f949`. Simulator was not launched.
- The iPhoneOS Release target also compiled on Xcode 27.2 with code signing disabled. The output binary is arm64; bundle ID `com.afterword.meetings`, version 1.2.19/build 32, minimum iOS 16.4. This is compile evidence only: signing, installation, and physical iPhone runtime checks remain outstanding.
- The live [PR checks](https://github.com/dgexplores/afterword-meeting-recorder/pull/1) currently show the required `checks` and `offline-model-pack` jobs failing with empty step lists; native build/smoke jobs are skipped. This is not a code-level CI result. Hosted verification remains blocked.

## Organization gates

| Gate | Current state | Evidence needed to close it |
| --- | --- | --- |
| Android runtime | APK signed and statically verified; runtime not checked in v1.2.19. | Owner-approved emulator/device validation, then managed physical Android validation. Emulator was not launched per owner's instruction. |
| iPhone hardware | Ad hoc signed Simulator archive built; no physical iPhone or Apple team signing identity is available. Simulator not launched. | Configure approved signing/distribution, build, install and check capture/playback, Keychain, lock/background, interruptions, deletion, accessibility, and update preservation. |
| Hosted CI | Live PR checks currently show required jobs failing before any steps run. | Restore hosted runner and pass checks on this candidate, or approve a repeatable institute-run alternative. |
| Institute policy | Consent, retention, model/source rights, device access, and distribution are not approved. | Written institute approval for device-only storage, consent, deletion/backup boundaries, models, incident path, and distribution. |
| Speech quality | Synthetic English and one Hindi read-speech fixture only on v1.2.18. | Evaluate consented English, Hindi, and Hinglish on intended hardware and reviewers. |
| Organization features | No institute login, roles, shared workspace/library, policy enforcement, remote deletion, backup/restore, or cross-device sync. Handoff export is an explicitly shared text snapshot. | Approve identity/access, key custody, service hosting, audit, retention, recovery, and processing requirements before implementing the managed service. |
| Signing custody | Android pilot key resides on the build Mac; Apple signing is not configured. | Institute owner confirms key custody and encrypted escrow; provision Apple signing if iOS distribution is required. |

Use this candidate for source review and controlled synthetic-data evaluation only. Do not use it for real institute meetings until the gates close. See [pilot readiness](ORG_PILOT_READINESS.md) for the operator checklist and decision record.
