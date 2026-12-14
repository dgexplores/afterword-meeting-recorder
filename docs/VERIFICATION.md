# Verification status

## Current source: v1.2.32

Version 1.2.32 (Android versionCode 45 / iOS build 45) adds VoiceOver modal isolation semantics to shared sheets. This source-level accessibility improvement needs physical-device screen-reader validation. It retains the persistent review warning and startup notice for recordings recovered after an unexpected close. Sharing and export actions for a recovered meeting remain blocked until the user acknowledges reviewing its audio and transcript; this is a self-attestation, not verified proof of review. It also adds startup cleanup for abandoned team-handoff text exports left in cache if the app is killed during sharing. It retains the v1.2.28 48-point minimum for the listed interactive controls and the v1.2.27 visible retry status for interrupted meeting deletion. See [candidate notes](CANDIDATE_1.2.32.md).

- Local build: `npm ci`, Expo Doctor (20/20), `npm run typecheck`, and `npm audit --omit=dev` (0 production dependency vulnerabilities) passed. Automated test suite not run.
- The universal Android Release APK is signed with pilot certificate SHA-256 `abd1d014fcaa16027475109368b15e4821deb93ad8b67eac9bea7be563e6d411`; package `com.afterword.meetings`, versionName 1.2.32, versionCode 45. APK SHA-256: `883a978e169c8c55bf4316b17e99d1a9452f393ef5c135d2f034e097653f178e`.
- The APK is saved to `~/Downloads/Afterword-Android-1.2.32.apk`. Static verification checks checksums, signature, alignment, package/version, permissions, ABI contents, and required bundle copy. No Android emulator was launched. There is no physical Android device connected, so no install or phone runtime validation has occurred.
- iOS Simulator Release archive built and signed; it has not been installed or launched. Bundle `com.afterword.meetings`, version 1.2.32/build 45. ZIP SHA-256: `bba0655e6e504a8c55ca4c98222a01585ce9014336318a6c045987237c1df21b`. It is at `~/Downloads/Afterword-iOS-Simulator-1.2.32.zip` and is for a Mac Simulator only.
- iPhoneOS arm64 Release target compiled with code signing disabled, minimum iOS 16.4. This does not produce an installable iPhone app. No Apple team identity or provisioning profile is configured.
- CI workflow parses and passes actionlint 1.7.12 when suppressing that linter build's stale unknown-label warning for `xcode-27`; GitHub documents `xcode-27` as a supported hosted runner label. The workflow compiles/packages the iOS simulator-target app without booting a simulator.
- Manifest and verifier: `dist/afterword-v1.2.32-engineering-candidate/SHA256SUMS.txt` and `tools/verify-v1.2.32-artifacts.sh`. Run the verifier before transferring either artifact.
- Build provenance is in [BUILD_PROVENANCE_1.2.32.md](BUILD_PROVENANCE_1.2.32.md). Source revision is recorded there.

## Organization gates

| Gate | Current state | Evidence needed to close it |
| --- | --- | --- |
| Android runtime | APK is signed and statically verified; not installed or run. No physical phone connected. | Managed physical Android validation, including update-in-place and device-only data survival. |
| iPhone hardware | Simulator archive built only; iPhoneOS target unsigned. No physical iPhone or Apple team identity available. | Approved signing/distribution and physical iPhone capture, playback, lock/background, interruption, file-protection, deletion, accessibility, and update checks. |
| Hosted CI | PR checks were blocked before jobs by GitHub account payment/spending-limit status; no hosted job steps ran. | Resolve billing/limits or approve a repeatable institute-run equivalent; run CI on the final source. |
| Institute policy | Consent, retention/deletion, model/source rights, device access, incident path, and distribution are not approved. | Written sponsor, privacy, and IT approval for the defined pilot scope and operating procedures. |
| Data protection | Active/paused capture remains plaintext at the app layer until stop/save encryption. iOS sets OS file protection before capture; Android uses app sandbox and device encryption. Playback/transcription use temporary decrypted cache files. | Written privacy/IT acceptance and physical device verification. |
| Consent evidence | App stores a recorder self-attestation timestamp and participant roster. It does not collect each participant's consent or provide a signed/verified consent record. | Institute-approved consent process and record outside or integrated with the app, as policy requires. |
| Organization controls | No organization login, roles, shared workspace/library, central deletion, backup/restore, remote revocation, or cross-device sync. Pilot selected device-only data. | Decide whether local-only workflow meets the institute's need; if not, approve identity, authorization, service hosting, recovery, retention, audit, and key custody design. |
| Speech quality | Existing checks do not establish conversational English, Hindi, Hinglish, accents, noise, or long-meeting accuracy on intended devices. | Evaluate consented representative speech on target devices with institute reviewers and acceptance thresholds. |
| Signing custody | Android pilot key is on build Mac; second escrow not confirmed. Apple signing is not configured. | Institute assigns key custodian and encrypted escrow; provision Apple signing if iOS pilot distribution is required. |

**Current use boundary: synthetic-data demonstration and technical review only.** Do not record real institute meetings or distribute this APK as an approved pilot until the applicable gates close. See [organization readiness](ORG_PILOT_READINESS.md).
