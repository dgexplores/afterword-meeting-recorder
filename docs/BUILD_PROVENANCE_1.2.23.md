# Afterword 1.2.23 build provenance

## Source and build

- Source commit: `2a4d3e570aeb744ee7c8cde06cb3c1ebe40292bf` on `codex/candidate-v1.2.11`.
- App version: 1.2.23; Android versionCode 36; iOS build 36.
- Build process: `tools/build-local-candidate-v1.2.23.sh` on the project Mac, using the repository lockfile and local offline speech-model pack. The script ran `npm ci`, Expo Doctor, TypeScript typecheck, production dependency audit, Android Release build, iOS Simulator Release build, unsigned iPhoneOS arm64 compile, and static artifact verification.
- Build result: all listed checks passed; audit reported zero production dependency vulnerabilities. Automated test suite was not run.
- Neither emulator nor simulator was launched. No physical-device installation or runtime check was done. Hosted CI was not available because the GitHub account billing/spending-limit block stopped jobs before execution.
- Android signer: established Afterword pilot signing certificate, SHA-256 `abd1d014fcaa16027475109368b15e4821deb93ad8b67eac9bea7be563e6d411`. The private signing key is not in this repository.
- iOS Simulator archive is signed for Simulator. The iPhoneOS target was compiled with code signing disabled; no iPhone provisioning/signing is claimed.

## Artifact hashes

| Artifact | SHA-256 |
| --- | --- |
| `Afterword-Android-1.2.23.apk` | `5d1aa80b93069928e0ebc96588a508e80fc14f1d5816dc145118f0d11c9c2540` |
| `Afterword-iOS-Simulator-1.2.23.zip` | `aebf391ed686e7d78dd63756236f192d1adfb9fcc6e65f9c8b0f2bcbcf0b0c8c` |

The artifacts and `SHA256SUMS.txt` are in the gitignored `dist/afterword-v1.2.23-engineering-candidate/` and were copied to the build user's Downloads folder. Run `tools/verify-v1.2.23-artifacts.sh` before transfer. Build outputs were not committed, uploaded, tagged, or published.

## Scope

This provenance attests to the local source revision and artifact checks above. It does not attest to runtime behavior on phones, institute approval, participant consent, speech accuracy, CI reproducibility, production readiness, or iPhone installability. See [verification](VERIFICATION.md) and [organization readiness](PRODUCTION_READINESS.md).
