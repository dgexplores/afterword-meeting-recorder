# v1.2.21 candidate build provenance

This record identifies the locally built candidate artifacts. It is build evidence, not an institute approval or a claim of physical-device validation.

## Source and build environment

- Repository: private `dgexplores/afterword-meeting-recorder`
- Source revision: `aed9c0e03bb689cfa9deb20dcdeb2dc7f7550a2a`
- App version: 1.2.21; Android versionCode 34; iOS build 34
- Build host: macOS 27.2.1; Xcode 27.2; iOS SDK 27.2; Node 24.18.0
- Android app ID: `com.afterword.meetings`
- Android certificate SHA-256: `abd1d014fcaa16027475109368b15e4821deb93ad8b67eac9bea7be563e6d411`

## Artifacts

| File | SHA-256 | Signing/build status |
| --- | --- | --- |
| `Afterword-Android-1.2.21.apk` | `8800230c6a166065861ee64ded72f0eb4fdf07c338cd3dc22c2069d06771746f` | Signed with the established pilot certificate; signature, alignment, version, release permissions, and bundle copy statically verified. |
| `Afterword-iOS-Simulator-1.2.21.zip` | `2859b47746b482511f74483f3e5f618df64ee62a87fccf7184721c96bf68e12c` | Ad hoc signed Simulator app; archive, code signature, bundle version, and bundle copy verified. Simulator not launched. |

Both artifacts and `SHA256SUMS.txt` are in `dist/afterword-v1.2.21-engineering-candidate/` and the user Downloads folder. `tools/verify-v1.2.21-artifacts.sh` checks the pinned artifacts. `tools/build-local-candidate-v1.2.21.sh` documents the build procedure and can verify a rebuilt candidate structurally while emitting its own hashes.

## Scope limits

- `npm run typecheck` passed. Expo Doctor passed all 20 checks and `npm audit --omit=dev` reported 0 vulnerabilities. The full automated test suite was not run for this revision.
- The iPhoneOS Release target compiled for arm64 with signing disabled and minimum iOS 16.4. No Apple signing identity/profile is configured; this is not an installable iPhone build.
- No Android emulator, iOS Simulator, or physical device was used to run v1.2.21.
- The latest GitHub Actions run for the candidate failed before any job steps ran; hosted verification did not execute.
- Real meeting use remains gated on physical-device checks and institute approval.
