# Verification status

## Current source: v1.2.25

Version 1.2.25 (Android versionCode 38 / iOS build 38) hardens SQLite recovery after interruption. It detects orphaned WAL, SHM, or journal files and stops without opening a fresh library when their main database is missing. If plaintext and encrypted copies coexist, it validates both and preserves them if they differ. The local recorder notice timestamp from v1.2.23 remains a self-attestation, not individual consent evidence. See [candidate notes](CANDIDATE_1.2.25.md).

- Local build: `npm ci`, Expo Doctor (20/20), `npm run typecheck`, and `npm audit --omit=dev` (0 production dependency vulnerabilities) passed. Automated test suite not run.
- Android Release APK built and signed with pilot certificate SHA-256 `abd1d014fcaa16027475109368b15e4821deb93ad8b67eac9bea7be563e6d411`; package `com.afterword.meetings`, versionName 1.2.25, versionCode 38. APK SHA-256: `b8b259311ec33164e641f60bf8a893dfb1f1d230082a186e0239cb875d05f867`.
- APK saved to `~/Downloads/Afterword-Android-1.2.25.apk`. Static APK verification checks checksum, signature, alignment, package/version, permissions, and required bundle copy. No Android emulator was launched. There is no physical Android device connected, so no install or phone runtime validation has occurred.
- iOS Simulator Release archive built and signed; it has not been installed or launched. Bundle `com.afterword.meetings`, version 1.2.25/build 38. ZIP SHA-256: `f9ce0ecbce4043c646a1abf2eb774d4f2b10e20959863ae3792dfee46839e81e`. It is at `~/Downloads/Afterword-iOS-Simulator-1.2.25.zip` and is for a Mac Simulator only.
- iPhoneOS arm64 Release target compiled with code signing disabled, minimum iOS 16.4. This does not produce an installable iPhone app. No Apple team identity or provisioning profile is configured.
- Manifest and verifier: `dist/afterword-v1.2.25-engineering-candidate/SHA256SUMS.txt` and `tools/verify-v1.2.25-artifacts.sh`. Run the verifier before transferring either artifact.
- Build provenance is in [BUILD_PROVENANCE_1.2.25.md](BUILD_PROVENANCE_1.2.25.md). Source revision is recorded there.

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
