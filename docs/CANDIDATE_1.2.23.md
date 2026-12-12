# Afterword 1.2.23 engineering candidate

**Status:** local engineering candidate for source review and synthetic-data demonstration. Not approved for real institute meetings or production deployment.

## Changes

- The meeting record can include the time the recorder acknowledged the recording notice and the expected participant roster present at capture start.
- The confirmation is presented as the recorder's self-attestation only. It does not prove that each participant consented, is not a verified or signed consent record, and is not included in exports. Institute consent policy still governs.
- The attestation remains on the device with the meeting; no network upload or cloud backup was added.

## Build and verification evidence

- Source version: 1.2.23; Android versionCode 36; iOS build 36.
- `npm ci`, Expo Doctor (20/20), `npm run typecheck`, and `npm audit --omit=dev` (0 production dependency vulnerabilities) passed.
- Android Release APK built with the established pilot signing certificate; package `com.afterword.meetings`. Static signature, alignment, version, permission, checksum, and bundle-copy verification passed.
- iOS Simulator Release archive built and passed static code-signature, bundle/version, and copy checks. It was not installed or launched.
- iPhoneOS arm64 Release target compiled with code signing disabled at minimum iOS 16.4. This is not an installable iPhone build.
- Automated test suite was not run. No Android emulator or iOS Simulator was launched. No physical phone was connected for runtime testing.
- Artifact verification: `tools/verify-v1.2.23-artifacts.sh`. No hosted CI ran because GitHub account billing/spending-limit blocked job startup.

## Local artifacts

| Artifact | Location | SHA-256 |
| --- | --- | --- |
| Android APK | `~/Downloads/Afterword-Android-1.2.23.apk` | `5d1aa80b93069928e0ebc96588a508e80fc14f1d5816dc145118f0d11c9c2540` |
| iOS Simulator archive | `~/Downloads/Afterword-iOS-Simulator-1.2.23.zip` | `aebf391ed686e7d78dd63756236f192d1adfb9fcc6e65f9c8b0f2bcbcf0b0c8c` |

Both are also in the gitignored `dist/afterword-v1.2.23-engineering-candidate/`, with `SHA256SUMS.txt`. The Android APK can be delivered only through an institute-approved channel after verifying its checksum and signing key. The Simulator archive is for Mac Simulator use only. Neither artifact has been uploaded or released.

## Open gates

Physical Android and iPhone recording/playback and interruption checks, iPhone signing, institute approval for consent/data handling/models, hosted CI, Android key escrow, and a support/incident owner remain open. Device-only storage has no cross-device backup/restore or remote deletion. No institute identity, team workspace, shared meeting library, or server authorization exists. See [verification](VERIFICATION.md), [production readiness](PRODUCTION_READINESS.md), and the [institute pilot pack](ORG_PILOT_READINESS.md).
