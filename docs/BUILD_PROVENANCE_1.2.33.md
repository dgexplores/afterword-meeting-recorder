# Afterword 1.2.33 build provenance

## Source and build

- Application source commit: `38885b0` (v1.2.33 application source used for this rebuild).
- Source version: 1.2.33; Android versionCode 46; iOS build 46.
- Change: add a confirmed bulk-delete action for saved meetings, preserving synthetic samples, the local profile, and participant names while reusing durable audio-deletion tombstones.
- `npm ci`, Expo Doctor (20/20), `npm run typecheck`, `npm test` (9/9), full `npm audit` (0 vulnerabilities including development dependencies), ShellCheck, and actionlint 1.7.12 (ignoring its unknown `xcode-27` label warning) passed. Expo public-config validation confirmed version 1.2.33, Android versionCode 46, and iOS build 46. Bash syntax and diff checks passed.
- Signed Android Release APK and signed iOS Simulator-target Release ZIP rebuilt locally from locked dependencies on 14 December 2026. The unsigned iPhoneOS arm64 Release target compiled with minimum iOS 16.4. The rebuilt artifact bytes replace the earlier v1.2.33 Downloads copies; use only the hashes below for this candidate.
- The pinned verifier passed checksums, Android signature/certificate, alignment, package/version, permissions, ABI contents, required app copy, iOS ZIP signature, bundle version, and required UI copy. No emulator or simulator was started.
- The local build script runs the automated suite and full dependency audit before packaging. Neither app was installed or launched; no physical-device or assistive-technology checks were performed.
- GitHub Actions could not start because of the account payment/spending-limit restriction.

## Artifact hashes

| Artifact | SHA-256 |
| --- | --- |
| `Afterword-Android-1.2.33.apk` (universal) | `80af5edbbacd55cdff0b958befe5f608c972882c22fd879bc3243d8e3b0c32ac` |
| `Afterword-iOS-Simulator-1.2.33.zip` | `c4718a7b6a460dc24112fed2d5aa938fd3cf8360604fbe08dca52bb9d3b38d22` |

## Scope

Artifacts and `SHA256SUMS.txt` are in the gitignored `dist/afterword-v1.2.33-engineering-candidate/` and were copied to `~/Downloads/`. Build products are not committed or uploaded; this candidate is not merged, tagged, or released. These checks do not establish physical-device behavior, institute approval, participant consent, speech quality, hosted CI, production readiness, or iPhone installability. Device-only storage has no cross-device recovery. See [verification](VERIFICATION.md) and [organization readiness](PRODUCTION_READINESS.md).
