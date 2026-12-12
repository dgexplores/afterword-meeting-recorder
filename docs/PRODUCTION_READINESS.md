# Afterword pilot readiness

## Decision

**Status: engineering candidate for synthetic-data evaluation. Not approved for real institute meetings or production deployment.** The project has installable Android and iOS build outputs, but device validation, hosted CI, institute policy approval, and iPhone signing remain open. Keep the repository private and the pull request in draft.

## Verified in this candidate

- Expo SDK 58.1.2 / React Native 0.88.2 shared application source builds for Android and iOS.
- Android 1.2.16 (`versionCode` 29) is signed with the established pilot certificate. Its Release manifest has microphone permission and omits Internet and special overlay access. API 28 and API 36 emulator smoke covered bundled English and Hindi samples, speaker separation, timing, encrypted audio integrity, partial-save recovery, and deletion/cache cleanup.
- iOS 1.2.16 (`buildNumber` 29) builds for iOS 16.4 and later. The ad hoc signed Simulator app launches with Keychain access and passed the iPhone 18 Pro smoke for offline speech and local storage. The iPhoneOS arm64 package is unsigned and cannot be installed as delivered.
- `npm test` (7/7), TypeScript checking, Expo Doctor (20/20), and production dependency audit (0 vulnerabilities) passed locally.
- Meeting audio and the SQLCipher library use separate device-only keys. Transcripts and app preferences stay in the encrypted local database. Processing is offline; sharing text is user-initiated.

See [verification evidence](VERIFICATION.md), [candidate details](CANDIDATE_1.2.16.md), and the local, gitignored artifact folder `dist/afterword-v1.2.16-engineering-candidate/`.

## Release gates

| Gate | Current state | Evidence needed to close it |
| --- | --- | --- |
| Android hardware | No physical USB device is visible to ADB. | Install the signed APK in place on an institute Android phone. Verify permission prompts, capture, pause/resume, interruption recovery, locked-screen/background behavior, playback, storage, update preservation, and deletion. |
| iPhone hardware | No physical iPhone or Apple signing identity is available. | Build with an approved team or managed-device profile; install on a physical iPhone; verify capture, playback, backup exclusion, Keychain behavior, interruption recovery, deletion, accessibility, and update preservation. |
| Hosted CI and provenance | GitHub Actions cannot start jobs because of the account's payment/spending restriction. Local builds and checks pass. | Restore an approved runner path and produce green checks from the candidate commit, or document and approve the institute's repeatable alternative. |
| Institute policy | Privacy, consent, retention, model rights, device access, and deployment approval are outstanding. | Obtain written institute approval for the device-only storage policy, recording notice/consent, data deletion and backup boundaries, model/source notices, and supported deployment route. |
| Real speech quality | Only synthetic English and one Hindi read-speech fixture have been exercised in the app smoke. | Evaluate consented representative English, Hindi, and Hinglish meetings on intended devices; review transcript, diarization, timing, battery, heat, and memory with institute users. |
| Signing and key custody | Android pilot key exists on the build Mac; iOS device signing is unavailable. | Confirm Android key ownership and encrypted escrow; obtain an institute-approved iOS signing and installation route before broader use. |

## Use until gates close

Use the local APK and simulator app for synthetic-data demonstration and engineering review only. Do not tag a release, distribute the APK to real meeting participants, or describe this candidate as production-ready. Device-only storage was selected for this pilot; there is no backup, restore, account recovery, remote deletion, central retention enforcement, or cross-device sync.

For a concrete institute-side owner checklist, supervised device-only pilot procedure, user quick start, and incident stop procedure, use the [institute pilot readiness pack](ORG_PILOT_READINESS.md). It does not change the current go/no-go decision; institute approval and physical-device evidence are still required.
