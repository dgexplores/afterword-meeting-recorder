# Verification status

## Historical source for v1.2.36

Android versionCode and iOS build are 49. Recovery authenticates and compares recording copies before removing duplicates. Startup cleanup also recognizes abandoned language samples.

- The [clean source report](evidence/local-ci-929483e.json) covers TypeScript, Expo Doctor, full dependency audit and all 19 automated tests. Audio integrity tests use simulated file storage and Node AES-GCM.
- The signed universal Android APK and iOS Simulator-target ZIP passed static checks. The unsigned iPhoneOS arm64 target compiled. No app, emulator, simulator or physical phone was launched.
- Android SHA-256 is `81144af3d280c83cb540d9db2e2767ff47fce53f128a9d5590688fb0813d6e07`.
- iOS Simulator ZIP SHA-256 is `b62ff0ad7bd9d15683d92703b71e1672a76ac6892192056bc299f276c170a580`. It cannot be installed on an iPhone.
- GitHub hosted jobs remain blocked before startup by account billing limits. No release was published.
- Run `tools/verify-v1.2.36-artifacts.sh` before transferring the candidate. See [build provenance](BUILD_PROVENANCE_1.2.36.md) and [historical evidence](VERIFICATION_1.2.35.md).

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
