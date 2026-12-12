# Afterword organization readiness

## Decision

**Current state: engineering candidate for synthetic-data demonstration and supervised technical review. Not cleared for real institute recordings or production use.** Version 1.2.22 adds iOS OS-level file protection to the active recording file before capture. Typecheck, Expo Doctor (20/20), production dependency audit (0 vulnerabilities), Android/iOS artifact verification, and the unsigned iPhoneOS arm64 compile passed. The automated test suite was not run. No app was installed or launched. Physical-device evidence, hosted CI, institute policy approval, Apple signing/distribution, and organization account/shared-workspace features remain open. Per the owner's instruction, CI no longer starts an Android emulator. Keep the repository private and the pull request in draft.

## What is ready

- One Expo/React Native TypeScript application targets Android and iOS.
- Android v1.2.22/build 35 is signed with the established pilot key. Its local-only Release manifest omits Internet, external-storage, and overlay access. Signature, alignment, package version, release permissions, and UI copy passed static checks; runtime installation was not run.
- The v1.2.22 iOS Simulator Release archive built and passed ad hoc code-signature verification; it was not launched. The iPhoneOS arm64 Release target compiles unsigned for iOS 16.4. Neither build can be used as an iPhone install.
- Local meetings remain on-device. SQLCipher encrypts the meeting database and finalized app-managed audio. Active/paused capture remains plaintext at the app layer until recording finalization and save encryption finish. iOS applies `NSFileProtectionCompleteUntilFirstUserAuthentication` to the capture file before recording; Android relies on app sandboxing and device file-based encryption. Playback and processing use temporary decrypted cache files. These changes reduce exposure but are not app-level encryption during active capture.
- The meeting desk supports recording, sample meetings, speaker-labelled transcript review, playback/source navigation, summaries, action follow-ups, links to earlier discussion, a one-minute closeout review, and an explicit one-way team handoff text export.
- On v1.2.22, `npm run typecheck`, Expo Doctor (20/20), production dependency audit (0 vulnerabilities), static verification of both artifacts, and unsigned iPhoneOS compile passed. The full automated test suite was not run. No physical device runtime testing occurred.

## Organization release gates

| Gate | Current state | Needed before a pilot |
| --- | --- | --- |
| Institute policy | Consent, retention/deletion, model/source rights, incident path, and device access are not approved. | Institute sponsor approves scope, notice/consent, retention and deletion, participant access, incident handling, supported devices, and distribution. |
| Capture data protection | Android capture is sandboxed and device-encrypted; iOS applies a protection class before capture. Both remain plaintext at the app layer until save-time AES-GCM encryption. | Privacy and IT accept this interval in writing; physical iPhone verifies file attributes and locked/background recording, and Android physical checks verify recovery and device behavior. |
| Android devices | No v1.2.22 runtime check was run; ADB has no connected physical Android phone. | Test on institute phones: permission prompts/revocation, capture/playback, interruption recovery, lock/background behavior, storage pressure, battery/thermal impact, updates, and deletion. |
| iPhone devices | iPhoneOS arm64 Release target compiles unsigned. No physical iPhone or Apple team identity is available. | Configure approved Apple signing/distribution, then install and test capture/playback, Keychain, lock/background behavior with the new file protection, interruptions, deletion, accessibility, and update preservation on hardware. |
| Hosted CI | The latest PR check annotations say GitHub did not start jobs because account payments failed or the spending limit needs to be increased. No job steps ran. | Resolve GitHub account billing/limits or approve an institute-run, repeatable build and verification process; pass checks on the candidate commit. The workflow does not launch an Android emulator. |
| Speech quality | Synthetic English and one Hindi read-speech fixture only. | Evaluate consented representative English, Hindi, and Hinglish meetings with intended devices and institute reviewers. |
| Organization features | No account/login, roles, central administration, shared library, central retention controls, remote deletion, backup/restore, or cross-device sync. Device-only storage was selected for the pilot. | Confirm that device-only records meet the workflow. If teams need shared access, approve identity/access, key custody, backup, audit, hosting, and data-processing design before adding services. |
| Signing custody | Android pilot key is on the build Mac; no second escrow copy confirmed. Apple signing is unavailable. | Name key owners, create approved encrypted escrow, and provision Apple signing if iOS deployment is needed. |

## Distribution boundary

Use the local APK and Simulator archive for static/source review and controlled synthetic-data evaluation only. The v1.2.22 Simulator archive is build-only evidence; do not treat it as a runtime-verified iOS release. Do not record real institute meetings, distribute the APK to participants, or call this production-ready until the gates above are closed. There is no cross-device recovery if a phone is lost or the app is removed. See the [institute pilot readiness pack](ORG_PILOT_READINESS.md) for the operator checklist, quick start, and incident stop procedure.

For versioned build and tag requirements, see [release process](RELEASING.md). Current build evidence and artifact paths are in [verification](VERIFICATION.md) and [v1.2.22 candidate notes](CANDIDATE_1.2.22.md).
