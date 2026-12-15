# Verification status

## Current source for v1.2.42

Android versionCode and iOS build are 55. The organization build checks enrollment state against the existing library key and fails closed on inconsistent storage. The demo build is unrestricted and is for synthetic data only.

- The [clean source report](evidence/local-ci-9a7b44e.json) covers TypeScript, Expo Doctor, full dependency audit and all 46 automated tests. Enrollment tests exercise simulated secure-store failures, missing assignments, renewal and clock rollback. Playback lifecycle tests use simulated callbacks.
- The signed universal Android APK and iOS Simulator-target ZIP passed static artifact checks. The unsigned iPhoneOS arm64 target compiled. No app, emulator, simulator or physical phone was launched.
- Android SHA-256 is `f608bd198bec04a53acd9893beea4c42079479839bda36a364063f5bc77e32c2`.
- iOS Simulator ZIP SHA-256 is `63c32e6000bbdd3647bd6b9d478bed191c3dd89ad5725cfceeb15faa7731fe7e`. It cannot be installed on an iPhone.
- The prior v1.2.41 synthetic [organization build test](evidence/organization-build-test-v1.2.41.json) verified separate application IDs, a distinct signing certificate and public-key inclusion on both native targets. Test artifacts and keys were removed. Signed iPhone export remains unverified without institute credentials.
- GitHub hosted jobs remain blocked before startup by account billing limits. No release was published.
- Run `tools/verify-v1.2.42-artifacts.sh` before transferring the candidate. See [build provenance](BUILD_PROVENANCE_1.2.42.md) and [historical evidence](VERIFICATION_1.2.36.md).

The [read-only Android evidence collector](ORG_PILOT_READINESS.md#read-only-android-device-evidence) has fixture tests. The [read-only iPhone collector](ORG_PILOT_READINESS.md#read-only-iphone-device-evidence) also has fixture tests. No physical phone was available for a live report.

## Organization gates

| Gate | Current state | Evidence needed to close it |
| --- | --- | --- |
| Android runtime | APK is signed and statically verified; not installed or run. No physical phone connected. | Managed physical Android validation, including update-in-place and device-only data survival. |
| iPhone hardware | Simulator archive built only; iPhoneOS target unsigned. No physical iPhone or Apple team identity available. | Approved signing/distribution and physical iPhone capture, playback, lock/background, interruption, file-protection, deletion, accessibility, and update checks. |
| Hosted CI | PR checks were blocked before jobs by GitHub account payment/spending-limit status; no hosted job steps ran. | Resolve billing/limits or approve a repeatable institute-run equivalent; run CI on the final source. |
| Institute policy | Consent, retention/deletion, model/source rights, device access, incident path, and distribution are not approved. | Written sponsor, privacy, and IT approval for the defined pilot scope and operating procedures. |
| Data protection | Active/paused capture remains plaintext at the app layer until stop/save encryption. iOS sets OS file protection before capture; Android uses app sandbox and device encryption. Playback/transcription use temporary decrypted cache files. | Written privacy/IT acceptance and physical device verification. |
| Consent evidence | App stores a recorder self-attestation timestamp and participant roster. It does not collect each participant's consent or provide a signed/verified consent record. | Institute-approved consent process and record outside or integrated with the app, as policy requires. |
| Organization controls | Offline signed enrollment is implemented. No online login, shared workspace/library, central deletion, backup/restore, remote revocation, or cross-device sync. Pilot selected device-only data. | Decide whether local-only workflow meets the institute's need; if not, approve identity, authorization, service hosting, recovery, retention, audit, and key custody design. |
| Speech quality | Existing checks do not establish conversational English, Hindi, Hinglish, accents, noise, or long-meeting accuracy on intended devices. | Evaluate consented representative speech on target devices with institute reviewers and acceptance thresholds. |
| Signing custody | Android pilot key is on build Mac; second escrow not confirmed. Apple signing is not configured. | Institute assigns key custodian and encrypted escrow; provision Apple signing if iOS pilot distribution is required. |

**Current use boundary: synthetic-data demonstration and technical review only.** Do not record real institute meetings or distribute this APK as an approved pilot until the applicable gates close. See [organization readiness](ORG_PILOT_READINESS.md).
