# Verification status

## Historical source: v1.2.34

Version 1.2.34 uses Android versionCode 47 and iOS build 47. Brief highlights quote matching sentences, and corrections retain follow-up tracking only for unambiguous matches.

- Local locked dependency install, TypeScript typecheck, Expo Doctor (20/20), and full dependency audit (0 vulnerabilities) passed. The existing automated test suite was not rerun for this build. The standard release script requires it.
- The signed universal Android APK and iOS Simulator-target ZIP passed static artifact checks. The unsigned iPhoneOS arm64 target compiled. No app, emulator, simulator or physical phone was launched.
- Android SHA-256: `80833a8914943dabf9c1db9de0af6ee2d6b85c197606a4e8ec10c60044b26ece`.
- iOS Simulator ZIP SHA-256: `5608f5395ccfb92c093337d505f51c005cc98be008ac8ae69f3c18de69d5d37e`. It cannot be installed on an iPhone.
- GitHub hosted jobs remain blocked before startup by account billing limits. No release was published.
- Run `tools/verify-v1.2.34-artifacts.sh` against the local candidate before transferring it. See [build provenance](BUILD_PROVENANCE_1.2.34.md) and [historical v1.2.33 evidence](VERIFICATION_1.2.33.md).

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
