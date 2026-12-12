# Verification status

## Current source: v1.2.22

Version 1.2.22 (Android versionCode 35 / iOS build 35) adds iOS file protection for the active recording file before capture starts. The iOS target compiled for arm64; applying the protection attribute and locked/background behavior have not been exercised on a physical iPhone. The candidate also retains the v1.2.21 microphone-permission and offline-model readiness updates.

- The v1.2.22 build completed `npm ci`, Expo Doctor (20/20), `npm run typecheck`, and `npm audit --omit=dev` (0 vulnerabilities). The automated test suite was not run for this revision.
- `tools/verify-v1.2.22-artifacts.sh` passed. It checks the artifact checksums, Android signing certificate/alignment/package/version/permissions and UI copy, plus iOS Simulator archive signature/bundle/version and UI copy. It starts no emulator or simulator.
- Android Release APK is signed with pilot certificate SHA-256 `abd1d014fcaa16027475109368b15e4821deb93ad8b67eac9bea7be563e6d411`, package `com.afterword.meetings`, versionName 1.2.22, versionCode 35. The manifest omits Internet, overlay, and external-storage permissions; it includes microphone and notification permissions. APK SHA-256: `571103d21a50b4a1812c0c6c03afe89db5e854c5bb1c2a28155c4c60246d87bf`.
- The APK is saved at `~/Downloads/Afterword-Android-1.2.22.apk`. No physical Android phone is connected; permission transitions, capture, interruption recovery, playback, and performance remain unverified on hardware. No emulator was launched.
- The ad hoc signed iOS Simulator Release archive passed static code-signature, bundle/version, and copy checks. Bundle `com.afterword.meetings`, version 1.2.22/build 35. SHA-256: `2c8f09ad3209edc15b4b49b338b1d34483d443e656da4c3dc5daaa2c1185a077`. It is saved at `~/Downloads/Afterword-iOS-Simulator-1.2.22.zip`; the Simulator was not launched.
- The iPhoneOS Release target compiled for arm64 with code signing disabled and minimum iOS 16.4. This is compile evidence only; there is no signing identity/profile, so this is not an installable iPhone build.
- [Build provenance](BUILD_PROVENANCE_1.2.22.md) records the source revision, build host/toolchain, signing certificate fingerprint, and artifact hashes.
- VoiceOver/TalkBack, dynamic text, update-in-place, real-meeting speech quality, and iOS file-protection/locked-recording behavior still need physical-device evaluation.

## Organization gates

| Gate | Current state | Evidence needed to close it |
| --- | --- | --- |
| Android runtime | v1.2.22 APK is signed and statically verified; runtime not checked. | Managed physical Android validation. Emulator was not launched per owner's instruction. |
| iPhone hardware | Simulator archive is build-verified; iPhoneOS target is unsigned. No physical iPhone or Apple team identity is available. | Configure approved signing/distribution, install and check capture/playback, Keychain, lock/background, interruptions, data-protection attribute, deletion, accessibility, and update preservation on hardware. |
| Hosted CI | The latest PR check annotations report jobs were blocked by account payment or spending-limit status; no steps ran. | Resolve GitHub billing/limits or approve a repeatable institute-run alternative, then pass checks on this candidate. |
| Institute policy | Consent, retention, model/source rights, device access, and distribution are not approved. | Written institute approval for device-only storage, consent, deletion/backup boundaries, models, incident path, and distribution. |
| Capture data protection | Active/paused capture remains plaintext at the app layer until stop/save encryption. iOS now applies its OS file-protection class before capture; Android relies on sandbox and device file-based encryption. Playback and processing use temporary decrypted cache files. | Institute privacy/IT review and written acceptance; verify file protection, locked/background capture, and interruption recovery on physical hardware. |
| Speech quality | Synthetic English and one Hindi read-speech fixture only on earlier revisions. | Evaluate consented English, Hindi, and Hinglish on intended hardware with institute reviewers and acceptance thresholds. |
| Organization features | No institute login, roles, shared workspace/library, policy enforcement, remote deletion, backup/restore, or cross-device sync. Handoff export is an explicitly shared text snapshot. | Confirm device-only workflow is sufficient for the pilot, or approve identity/access, key custody, service hosting, audit, retention, recovery, and processing requirements before building a managed service. |
| Signing custody | Android pilot key resides on the build Mac; Apple signing is not configured. | Institute owner confirms key custody and encrypted escrow; provision Apple signing if iOS distribution is required. |

Use this candidate for source review and controlled synthetic-data evaluation only. Do not use it for real institute meetings until the applicable gates close. See [pilot readiness](ORG_PILOT_READINESS.md) for the operator checklist and decision record.
