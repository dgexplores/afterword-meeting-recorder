# v1.2.22 candidate build provenance

This record identifies the locally built candidate artifacts. It is build evidence, not institute approval or physical-device validation.

## Source and build environment

- Repository: private `dgexplores/afterword-meeting-recorder`
- Source revision: `a2b4729b97eee8094382681bcc307cf100f54bae`
- App version: 1.2.22; Android versionCode 35; iOS build 35
- Build host: macOS 27.2.1; Xcode 27.2; iOS SDK 27.2; Node 24.18.0
- Android app ID: `com.afterword.meetings`
- Android certificate SHA-256: `abd1d014fcaa16027475109368b15e4821deb93ad8b67eac9bea7be563e6d411`

## Artifacts

| File | SHA-256 | Signing/build status |
| --- | --- | --- |
| `Afterword-Android-1.2.22.apk` | `571103d21a50b4a1812c0c6c03afe89db5e854c5bb1c2a28155c4c60246d87bf` | Signed with the established pilot certificate; signature, alignment, version, permissions, and bundle copy statically verified. |
| `Afterword-iOS-Simulator-1.2.22.zip` | `2c8f09ad3209edc15b4b49b338b1d34483d443e656da4c3dc5daaa2c1185a077` | Ad hoc signed Simulator app; archive, code signature, bundle version, and bundle copy verified. Simulator not launched. |

Both artifacts and `SHA256SUMS.txt` are in `dist/afterword-v1.2.22-engineering-candidate/` and the user Downloads folder. `tools/verify-v1.2.22-artifacts.sh` checks the pinned artifacts. `tools/build-local-candidate-v1.2.22.sh` runs dependency audit, Expo Doctor, typecheck, and both platform build paths without running the automated test suite or launching a virtual device.

## Scope limits

- Typecheck passed. Expo Doctor passed all 20 checks and `npm audit --omit=dev` reported 0 vulnerabilities. The full automated test suite was not run for this revision.
- The iPhoneOS Release target compiled for arm64 with signing disabled and minimum iOS 16.4. It is not installable on an iPhone.
- No emulator, iOS Simulator, or physical device was used to run v1.2.22.
- The iOS file-protection patch is compile-verified. The data-protection attribute, locked/background recording, and interruption recovery still need physical iPhone validation.
- The latest GitHub Actions jobs are blocked before runner startup by the account billing/spending-limit condition; hosted verification did not execute.
- Real meeting use remains gated on physical-device checks and institute approval.
