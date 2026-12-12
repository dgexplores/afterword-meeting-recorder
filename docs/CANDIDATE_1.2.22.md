# Candidate 1.2.22

Version 1.2.22 (Android versionCode 35 / iOS build 35) applies iOS file protection to the active recording file before capture starts. The protection class is `NSFileProtectionCompleteUntilFirstUserAuthentication`, which supports background recording after the device has been unlocked once. If the OS does not apply the protection attribute, Afterword fails the recorder setup and does not start capture. Finalized recordings continue to use Afterword's AES-GCM format. The active recording remains plaintext at the app layer until it is finalized and encrypted.

## Verification

- `npm run typecheck` passed.
- Expo Doctor passed all 20 checks; `npm audit --omit=dev` reported 0 vulnerabilities.
- The full automated test suite was not run for this revision.
- Android Release APK was built and signed with the established pilot certificate. Package `com.afterword.meetings`, version 1.2.22, versionCode 35. Static signature, alignment, permissions, bundle copy, and artifact checks passed. SHA-256: `571103d21a50b4a1812c0c6c03afe89db5e854c5bb1c2a28155c4c60246d87bf`.
- iOS Simulator Release archive built and passed ad hoc signature, bundle/version, bundle copy, and checksum checks. SHA-256: `2c8f09ad3209edc15b4b49b338b1d34483d443e656da4c3dc5daaa2c1185a077`. It was not launched and is not installable on an iPhone.
- The iPhoneOS Release target compiled for arm64, minimum iOS 16.4, with signing disabled. This is compile evidence only, not an installable device build.
- `tools/verify-v1.2.22-artifacts.sh` passed for both artifacts. No emulator, Simulator, or physical device was launched for v1.2.22.
- Physical iPhone validation must confirm the protection attribute exists before recording, recording can continue while locked after first unlock, and recording recovery works after an interruption. These behaviors remain unverified on hardware.
- GitHub Actions could not start jobs because of the account billing/spending-limit condition recorded in [production readiness](PRODUCTION_READINESS.md). Hosted checks did not run.

This remains an engineering candidate for synthetic-data review. It is not cleared for real institute meetings. Institute approval, physical device checks, iOS signing/distribution, and successful hosted CI or an approved equivalent remain required.

See [build provenance](BUILD_PROVENANCE_1.2.22.md), [pilot release notes](PILOT_RELEASE_NOTES_1.2.22.md), and [data lifecycle](DATA_LIFECYCLE.md).
