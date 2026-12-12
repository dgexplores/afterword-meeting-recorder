# Afterword 1.2.24 build provenance

## Source and build

- Source commit: `c29e32e14eb32891ebad8176e50c9c87620525ab` on `codex/candidate-v1.2.11`.
- App version: 1.2.24; Android versionCode 37; iOS build 37.
- Built locally on the project Mac using `tools/build-local-candidate-v1.2.24.sh`, `npm ci`, the repository lockfile, and the locally prepared offline model packs.
- Expo Doctor passed (20/20), TypeScript typecheck passed, and `npm audit --omit=dev` reported zero production dependency vulnerabilities.
- Android Release APK built and signed with the established pilot certificate, SHA-256 `abd1d014fcaa16027475109368b15e4821deb93ad8b67eac9bea7be563e6d411`. Static APK signature, alignment, package/version, permissions, and UI bundle checks passed.
- iOS Simulator Release archive built and passed static signature, bundle/version, and UI bundle checks. iPhoneOS arm64 Release target compiled with code signing disabled, minimum iOS 16.4.
- Automated test suite was not run. Neither app was installed or launched. No Android emulator or iOS Simulator was started; no physical-device runtime check was performed.
- Hosted CI did not run because GitHub rejected runner startup due to an account payment/spending-limit restriction.

## Artifact hashes

| Artifact | SHA-256 |
| --- | --- |
| `Afterword-Android-1.2.24.apk` | `299e6ba1491fb62e48e01036a771d72bafea217dd2732f62cdd9d4dba42a8dad` |
| `Afterword-iOS-Simulator-1.2.24.zip` | `03a74ebcb7cef6687607f9dc8c596aaa8314b1a6f5a5230a683e6fb4b9e446fb` |

The artifacts and `SHA256SUMS.txt` are in the gitignored `dist/afterword-v1.2.24-engineering-candidate/` and were copied to `~/Downloads/`. Run `tools/verify-v1.2.24-artifacts.sh` before transfer. Build outputs were not committed, uploaded, tagged, or published.

## Scope

This provenance records source revision and build/static-check evidence. It does not establish runtime behavior on phones, institute approval, consent, speech accuracy, hosted CI reproducibility, production readiness, or iPhone installability. See [verification](VERIFICATION.md) and [organization readiness](PRODUCTION_READINESS.md).
