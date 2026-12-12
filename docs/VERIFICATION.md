# Verification status

## Current source: v1.2.21

Version 1.2.21 (Android versionCode 34 / iOS build 34) makes the idle meeting-desk badge reflect the microphone permission returned by the OS, refreshes it after recording permission requests and return from Settings, and reports offline speech-pack readiness rather than implying that processing is already set up.

- `npm run typecheck` passed on v1.2.21.
- Expo Doctor passed all 20 checks, and `npm audit --omit=dev` reported 0 vulnerabilities on v1.2.21.
- The full automated test suite was not run on v1.2.21. The v1.2.20 test results are historical and do not verify this change.
- `tools/verify-v1.2.21-artifacts.sh` passed. It checks artifact checksums, Android signing certificate/alignment/package/version/permissions and UI copy, plus iOS Simulator archive signature/bundle/version and UI copy. It starts no emulator or simulator.
- Android Release APK is signed with pilot certificate SHA-256 `abd1d014fcaa16027475109368b15e4821deb93ad8b67eac9bea7be563e6d411`, package `com.afterword.meetings`, versionName 1.2.21, versionCode 34. The manifest omits Internet, overlay, and external-storage permissions; it includes microphone and notification permissions. APK SHA-256: `8800230c6a166065861ee64ded72f0eb4fdf07c338cd3dc22c2069d06771746f`.
- The Android APK is saved in `~/Downloads/Afterword-Android-1.2.21.apk`. ADB currently lists no connected phone, so permission transitions, recording, save, interruption recovery, playback, and performance have not been checked on physical hardware. No emulator was launched.
- The iOS Simulator Release archive built and passed ad hoc signature verification. Bundle `com.afterword.meetings`, version 1.2.21/build 34. Archive SHA-256: `2859b47746b482511f74483f3e5f618df64ee62a87fccf7184721c96bf68e12c`. It is saved as `~/Downloads/Afterword-iOS-Simulator-1.2.21.zip`; the Simulator was not launched.
- The iPhoneOS Release target compiled for arm64 with code signing disabled, minimum iOS 16.4. This is compile evidence only: there is no signing identity/profile installed, so the build cannot be installed on an iPhone.
- [Build provenance](BUILD_PROVENANCE_1.2.21.md) records the source revision, build host/toolchain, signing certificate fingerprint, and artifact hashes.
- Permission changes, VoiceOver/TalkBack, dynamic text, update-in-place, and real-meeting speech quality need physical-device evaluation.

## Organization gates

| Gate | Current state | Evidence needed to close it |
| --- | --- | --- |
| Android runtime | v1.2.21 APK is signed and statically verified; runtime not checked. | Managed physical Android validation. Emulator was not launched per owner's instruction. |
| iPhone hardware | v1.2.21 Simulator archive is build-verified; iPhoneOS target is unsigned. No physical iPhone or Apple team identity is available. | Configure approved signing/distribution, install and check capture/playback, Keychain, lock/background, interruptions, deletion, accessibility, and update preservation on hardware. |
| Hosted CI | The latest observed GitHub Actions run failed before any job steps; both required jobs had empty step lists, and native jobs were skipped. | Restore hosted runner and pass checks on this candidate, or approve a repeatable institute-run alternative. |
| Institute policy | Consent, retention, model/source rights, device access, and distribution are not approved. | Written institute approval for device-only storage, consent, deletion/backup boundaries, models, incident path, and distribution. |
| Capture data protection | Active/paused capture remains plaintext in app-private storage until stop/save encryption finishes; playback and processing use temporary decrypted cache files. | Institute privacy/IT review and documented acceptance or a revised capture architecture before real meetings. |
| Speech quality | Synthetic English and one Hindi read-speech fixture only on earlier revisions. | Evaluate consented English, Hindi, and Hinglish on intended hardware with institute reviewers and acceptance thresholds. |
| Organization features | No institute login, roles, shared workspace/library, policy enforcement, remote deletion, backup/restore, or cross-device sync. Handoff export is an explicitly shared text snapshot. | Confirm device-only workflow is sufficient for the pilot, or approve identity/access, key custody, service hosting, audit, retention, recovery, and processing requirements before building a managed service. |
| Signing custody | Android pilot key resides on the build Mac; Apple signing is not configured. | Institute owner confirms key custody and encrypted escrow; provision Apple signing if iOS distribution is required. |

Use this candidate for source review and controlled synthetic-data evaluation only. Do not use it for real institute meetings until the applicable gates close. See [pilot readiness](ORG_PILOT_READINESS.md) for the operator checklist and decision record.
