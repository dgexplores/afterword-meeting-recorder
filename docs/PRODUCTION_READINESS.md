# Afterword organization readiness

## Decision

**Current state: engineering candidate for synthetic-data demonstration and supervised technical review. Not cleared for real institute recordings or production use.** Version 1.2.18 builds as a signed Android APK and an ad hoc signed iOS Simulator app. Android API 28 and iOS Simulator offline workflows passed for synthetic speech, encryption, interrupted-work recovery, and deletion. Unsigned iPhoneOS arm64 compilation also passed. Physical-device evidence, hosted CI, institute policy approval, and Apple signing/distribution remain open. Keep the repository private and the pull request in draft.

## What is ready

- One Expo/React Native TypeScript application targets Android and iOS.
- Android v1.2.18/build 31 is signed with the established pilot key. Its local-only Release manifest omits Internet, external-storage, and overlay access. A v1.2.17 install updated in place on the API 28 emulator.
- The iOS Simulator build from the current Expo 58.1.3 lock launched and passed synthetic offline smoke on iPhone 17 Simulator/iOS 27.2. Hindi speech returned one review window without word-level alignment. Unsigned iPhoneOS arm64 compilation passed. The Simulator build is for Mac demonstrations; it is not installable on an iPhone.
- Local meetings remain on-device. SQLCipher encrypts the meeting database; app-managed audio is encrypted separately. Offline speech and user-initiated sharing do not need a hosted processing service.
- The meeting desk supports recording, sample meetings, speaker-labelled transcript review, playback/source navigation, summaries, action follow-ups, links to earlier discussion, and a one-minute closeout review.
- `npm run typecheck`, all seven automated tests, Expo Doctor (20/20 after SDK patch alignment), production dependency audit (0 vulnerabilities), and `git diff --check` passed.

## Organization release gates

| Gate | Current state | Needed before a pilot |
| --- | --- | --- |
| Institute policy | Consent, retention/deletion, model/source rights, incident path, and device access are not approved. | Institute sponsor approves scope, notice/consent, retention and deletion, participant access, incident handling, supported devices, and distribution. |
| Android devices | API 28 emulator passed. No physical Android phone is connected to ADB now. API 36 not checked. | Test on supported institute phones: permission prompts, capture/playback, interruption recovery, lock/background behavior, storage pressure, battery/thermal impact, updates, deletion. |
| iPhone devices | No physical iPhone or Apple team identity is available. | Configure approved Apple signing/distribution, then test capture/playback, Keychain, lock/background, interruptions, deletion, accessibility, and update preservation on hardware. |
| Hosted CI | A prior PR run was blocked before a runner started because of GitHub account billing/spending restrictions. | Restore Actions or approve an institute-run, repeatable build and verification process; pass checks on the candidate commit. |
| Speech quality | Synthetic English and one Hindi read-speech fixture only. | Evaluate consented representative English, Hindi, and Hinglish meetings with intended devices and institute reviewers. |
| Organization features | No account/login, roles, central administration, shared library, central retention controls, remote deletion, backup/restore, or cross-device sync. Device-only storage was selected for the pilot. | Confirm that device-only records meet the workflow. If teams need shared access, approve identity/access, key custody, backup, audit, hosting, and data-processing design before adding services. |
| Signing custody | Android pilot key is on the build Mac; no second escrow copy confirmed. Apple signing is unavailable. | Name key owners, create approved encrypted escrow, and provision Apple signing if iOS deployment is needed. |

## Distribution boundary

Use the local APK and iOS Simulator build for synthetic-data demonstrations and engineering review. Do not record real institute meetings, distribute the APK to participants, or call this production-ready until the gates above are closed. There is no cross-device recovery if a phone is lost or the app is removed. See the [institute pilot readiness pack](ORG_PILOT_READINESS.md) for the operator checklist, quick start, and incident stop procedure.

For versioned build and tag requirements, see [release process](RELEASING.md). Current build evidence and artifact paths are in [verification](VERIFICATION.md) and [v1.2.18 candidate notes](CANDIDATE_1.2.18.md).
