# Afterword organization readiness

## Decision

**Current state: engineering candidate for synthetic-data demonstration and supervised technical review. Not cleared for real institute recordings or production use.** Version 1.2.21 now reports the OS microphone permission state and offline speech-pack readiness on the meeting desk. Typecheck, Expo Doctor (20/20), production dependency audit (0 vulnerabilities), and pinned static verification of the signed Android APK and ad hoc signed iOS Simulator archive passed. The full automated test suite was not run on v1.2.21. Neither platform was installed or launched. The iPhoneOS arm64 target compiled unsigned; iPhone signing and runtime checks remain outstanding. Physical-device evidence, hosted CI, institute policy approval, and Apple signing/distribution remain open. Per the owner's instruction, CI no longer starts an Android emulator; physical Android validation is still required. Keep the repository private and the pull request in draft.

## What is ready

- One Expo/React Native TypeScript application targets Android and iOS.
- Android v1.2.21/build 34 is signed with the established pilot key. Its local-only Release manifest omits Internet, external-storage, and overlay access. Signature, alignment, package version, release permissions, and updated permission/model readiness copy passed static checks; runtime installation was not run.
- The v1.2.21 iOS Simulator Release archive built and passed ad hoc code-signature verification; it was not launched. The iPhoneOS arm64 Release target compiles unsigned. The prior v1.2.18 iOS Simulator build passed synthetic offline smoke on iPhone 17 Simulator/iOS 27.2, but that evidence predates current source. Its Hindi result had one review window without word-level alignment.
- Local meetings remain on-device. SQLCipher encrypts the meeting database and finalized app-managed audio. Active/paused capture remains plaintext in the app-private Documents area until recording finalization and save encryption finish. Playback and processing use temporary decrypted cache files. Offline speech and user-initiated sharing do not need a hosted processing service.
- The meeting desk supports recording, sample meetings, speaker-labelled transcript review, playback/source navigation, summaries, action follow-ups, links to earlier discussion, a one-minute closeout review, and an explicit one-way team handoff text export.
- On v1.2.21, `npm run typecheck`, Expo Doctor (20/20), production dependency audit (0 vulnerabilities), and the pinned artifact verifier passed. The full automated test suite was not run for this revision. On v1.2.20, all nine automated tests and `git diff --check` also passed; those results are historical.

## Organization release gates

| Gate | Current state | Needed before a pilot |
| --- | --- | --- |
| Institute policy | Consent, retention/deletion, model/source rights, incident path, and device access are not approved. | Institute sponsor approves scope, notice/consent, retention and deletion, participant access, incident handling, supported devices, and distribution. |
| Capture data protection | The native recorder writes active/paused audio as plaintext in the app-private Documents area until recording finalization and AES-GCM save complete. | Privacy and IT explicitly review and accept this transient plaintext interval and the device controls protecting it, or the capture architecture must change before real recordings. |
| Android devices | No v1.2.21 runtime check was run; ADB currently lists no connected physical Android phone. | Test on supported institute phones: permission prompts and revocation, capture/playback, interruption recovery, lock/background behavior, storage pressure, battery/thermal impact, updates, deletion. |
| iPhone devices | iPhoneOS arm64 Release target compiles unsigned. No physical iPhone or Apple team identity is available. | Configure approved Apple signing/distribution, then install and test capture/playback, Keychain, lock/background, interruptions, deletion, accessibility, and update preservation on hardware. |
| Hosted CI | The latest PR run annotations say GitHub did not start jobs because account payments failed or the spending limit needs to be increased. No job steps ran. | Resolve GitHub account billing/limits or approve an institute-run, repeatable build and verification process; pass checks on the candidate commit. |
| Speech quality | Synthetic English and one Hindi read-speech fixture only. | Evaluate consented representative English, Hindi, and Hinglish meetings with intended devices and institute reviewers. |
| Organization features | No account/login, roles, central administration, shared library, central retention controls, remote deletion, backup/restore, or cross-device sync. Device-only storage was selected for the pilot. | Confirm that device-only records meet the workflow. If teams need shared access, approve identity/access, key custody, backup, audit, hosting, and data-processing design before adding services. |
| Signing custody | Android pilot key is on the build Mac; no second escrow copy confirmed. Apple signing is unavailable. | Name key owners, create approved encrypted escrow, and provision Apple signing if iOS deployment is needed. |

## Distribution boundary

Use the local APK and Simulator archive for static/source review and controlled synthetic-data evaluation only. The v1.2.21 Simulator archive is build-only evidence; do not treat it as a runtime-verified iOS release. Do not record real institute meetings, distribute the APK to participants, or call this production-ready until the gates above are closed. There is no cross-device recovery if a phone is lost or the app is removed. See the [institute pilot readiness pack](ORG_PILOT_READINESS.md) for the operator checklist, quick start, and incident stop procedure.

For versioned build and tag requirements, see [release process](RELEASING.md). Current build evidence and artifact paths are in [verification](VERIFICATION.md) and [v1.2.21 candidate notes](CANDIDATE_1.2.21.md).
