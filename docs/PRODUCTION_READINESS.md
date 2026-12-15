# Afterword organization readiness

## Decision

**Current state: v1.2.43 source candidate for synthetic-data demonstration and supervised technical review. Institute production approval remains open.** Android versionCode and iOS build are 56. The latest clean source check passed 48 tests, TypeScript, Expo Doctor and the dependency audit. Local native builds and static artifact checks passed. Device-local search, retention review and signed offline enrollment support an assigned-device pilot. Enrollment fails closed if the library key exists without a member assignment. Organization provisioning and physical verification remain open. No emulator, simulator or phone was launched. Physical-device evidence, hosted CI, institute policy approval, Apple signing, institute provisioning and shared-workspace features remain outstanding. The pull request remains a draft in the private repository.

## What is ready

- One Expo/React Native TypeScript application targets Android and iOS.
- The local meeting flow supports recording, sample meetings, speaker-labelled transcript review, playback/source navigation, summaries, follow-up tracking, links to earlier discussion, closeout review, and selective one-way text handoff.
- Version 1.2.23+ stores the recorder's confirmation timestamp and expected participant roster on a meeting. It is a local self-attestation only, not evidence that each participant consented, and it is not included in exports.
- The signed v1.2.43 universal Android APK passed static checks for signature, alignment, package/version, permissions, ABI contents, and required UI copy. Physical-device runtime checks remain outstanding.
- The v1.2.43 iOS Simulator archive passed static signature, version, and bundle-copy checks; it was not launched. The iPhoneOS arm64 target compiles unsigned for iOS 16.4; this is not an installable signed iPhone build.
- Meeting data is device-only. SQLCipher encrypts the local meeting database; finalized app-managed audio is AES-GCM encrypted. Active and paused capture remains plaintext at the app layer until save encryption finishes. iOS sets an OS file-protection class before capture; Android relies on app sandboxing and device file-based encryption. Playback/transcription use temporary decrypted cache files.

## Organization release gates

| Gate | Current state | Needed before a pilot |
| --- | --- | --- |
| Institute policy | Consent, retention/deletion, model/source rights, incident response, and device access are unapproved. | Sponsor, privacy, and IT approve pilot scope, notice/consent, retention/deletion, participant rights, model use, incident handling, supported devices, and distribution. |
| Consent record | App saves the recorder's notice acknowledgment time and roster only. It cannot verify individual participant consent. | Institute defines the required consent process and evidence, including the path for a participant to decline or withdraw. |
| Capture data protection | Android uses app sandbox and device encryption; iOS sets OS file protection. Both keep capture plaintext at the app layer until save-time AES-GCM encryption. | Privacy and IT accept this interval in writing; physical-device interruption and locked/background behavior are verified. |
| Android devices | No v1.2.43 install or runtime check; no physical Android phone connected. | Test on managed institute phones: permissions, capture/playback, pause/resume, interruption recovery, lock/background, low storage, battery/heat, update-in-place, and deletion. |
| iPhone devices | iPhoneOS arm64 target compiles unsigned; no physical iPhone or Apple team identity available. | Configure institute-approved signing/distribution, then validate capture/playback, Keychain, lock/background protection, interruptions, deletion, accessibility, and update preservation on hardware. |
| Hosted CI | GitHub reported account payment/spending-limit block before hosted job steps started. The workflow now builds/packages the iOS simulator-target app without booting a simulator; this removes the simulator runtime smoke from CI. | Resolve billing/limits or approve an institute-run, repeatable equivalent; run checks on the final reviewed source. Validate runtime behavior on approved physical devices; do not launch emulators/simulators. |
| Source governance | Repository is private, but `main` has no enforced branch protection. GitHub's API rejected the ruleset request; current GitHub documentation makes rulesets and protected branches on private repositories a paid-plan feature. A draft PR is reviewable but does not enforce review or prevent direct pushes. | Keep real-meeting approval blocked until the institute has an enforceable reviewed-merge process on its chosen private Git platform, or names a trusted maintainer and explicitly accepts the current unprotected-branch risk for a limited evaluation. Do not make the source public merely to obtain free branch protection. |
| Speech quality | Existing checks do not establish conversational English, Hindi, Hinglish, accents, noise, or long-meeting accuracy on intended hardware. | Evaluate approved, consented representative speech with reviewers and predefined acceptance thresholds. |
| Organization features | Organization builds support signed offline enrollment. There is no online login, central administration, shared library, central retention, remote deletion, backup/restore, or cross-device sync. Pilot selected device-only storage. | Decide whether device-only records serve the actual workflow. If not, approve identity/access, key custody, backup, audit, hosting, and data-processing design before building the service. |
| Signing custody | Android pilot key is on the build Mac; second escrow not confirmed. Apple signing is unavailable. | Name institute key owners and establish encrypted escrow; provision Apple signing for iOS deployment. |

## Distribution boundary

Use v1.2.43 for source review and controlled synthetic-data evaluation only. The APK and Simulator archive are build artifacts, not runtime-verified releases. Do not record real institute meetings, distribute this build as an approved pilot, or call the service production-ready until the applicable gates above close. Device-only data has no cross-device recovery if a phone is lost or the app is removed. The detailed checklist and owner decision record are in the [institute pilot readiness pack](ORG_PILOT_READINESS.md).

For build evidence and checksums, see [verification](VERIFICATION.md) and [v1.2.43 candidate notes](CANDIDATE_1.2.43.md). For controlled tag/release requirements, see [release process](RELEASING.md).
