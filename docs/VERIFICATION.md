# Verification status

## Current source: v1.2.28

Version 1.2.28 (Android versionCode 41 / iOS build 41) increases undersized interactive targets to at least 48 points for icon controls, follow-up checkboxes, source-time links, inline actions, and minute navigation. It also reports unresolved meeting-audio cleanup after startup retries. Deletion removes the SQLCipher row transactionally, keeps a durable tombstone, retries interrupted audio cleanup at startup, and prevents pending deletions from being re-imported by orphan recovery. Earlier SQLite sidecar and migration recovery protections remain. See [candidate notes](CANDIDATE_1.2.28.md).

- Local build: `npm ci`, Expo Doctor (20/20), `npm run typecheck`, and `npm audit --omit=dev` (0 production dependency vulnerabilities) passed. Automated test suite not run.
- Android Release APK built and signed with pilot certificate SHA-256 `abd1d014fcaa16027475109368b15e4821deb93ad8b67eac9bea7be563e6d411`; package `com.afterword.meetings`, versionName 1.2.28, versionCode 41. APK SHA-256: `7d2c8e5feedeb59134449544d67d8a20069ef5ad0273c577588f0961160c457d`.
- APK saved to `~/Downloads/Afterword-Android-1.2.28.apk`. Static APK verification checks checksum, signature, alignment, package/version, permissions, and required bundle copy. No Android emulator was launched. There is no physical Android device connected, so no install or phone runtime validation has occurred.
- iOS Simulator Release archive built and signed; it has not been installed or launched. Bundle `com.afterword.meetings`, version 1.2.28/build 41. ZIP SHA-256: `a1545f70420ca6bae1bdca030119de274aec1af19874d461a621da7b88f0ab0c`. It is at `~/Downloads/Afterword-iOS-Simulator-1.2.28.zip` and is for a Mac Simulator only.
- iPhoneOS arm64 Release target compiled with code signing disabled, minimum iOS 16.4. This does not produce an installable iPhone app. No Apple team identity or provisioning profile is configured.
- Manifest and verifier: `dist/afterword-v1.2.28-engineering-candidate/SHA256SUMS.txt` and `tools/verify-v1.2.28-artifacts.sh`. Run the verifier before transferring either artifact.
- Build provenance is in [BUILD_PROVENANCE_1.2.28.md](BUILD_PROVENANCE_1.2.28.md). Source revision is recorded there.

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
