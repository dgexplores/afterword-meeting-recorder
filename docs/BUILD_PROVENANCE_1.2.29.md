# Afterword 1.2.29 build provenance

## Source and build

- Feature source commit: `7fd82ff3f1a7ada96b70f5d07d592675fb1aedd8` on `codex/candidate-v1.2.11`.
- App version: 1.2.29; Android versionCode 42; iOS build 42.
- Built locally on 13 December 2026 with `tools/build-local-candidate-v1.2.29.sh`, locked npm dependencies, and the local offline model packs.
- Expo Doctor passed (20/20), TypeScript typecheck passed, and `npm audit --omit=dev` reported zero production dependency vulnerabilities.
- Android Release APK built and signed with the established pilot certificate. Static signature, alignment, package/version, permission, bundle-copy, and pinned checksum checks passed.
- iOS Simulator Release archive built and passed static signature, bundle/version, and pinned checksum checks. The iPhoneOS ARM64 Release target compiled unsigned for minimum iOS 16.4.
- Source change adds startup cleanup recognition for abandoned handoff text exports. No automated test suite was run. Neither app was installed or launched; no emulator or simulator was started. No physical-device or assistive-technology checks were performed.
- Hosted CI did not run because GitHub blocked runner startup due to the account payment/spending-limit status.

## Artifact hashes

| Artifact | SHA-256 |
| --- | --- |
| `Afterword-Android-1.2.29.apk` | `3bf4536f4954a9290892f6cb080da4721726a16f1935a1577e301e632b4141bd` |
| `Afterword-iOS-Simulator-1.2.29.zip` | `db51eb60657ded41b2e1f6f707cc780d31a2fe3a3dddffb766efe9eee256620b` |

Artifacts and `SHA256SUMS.txt` are in the gitignored `dist/afterword-v1.2.29-engineering-candidate/` and were copied to `~/Downloads/`. Run `tools/verify-v1.2.29-artifacts.sh` before transfer. Build products were not committed or uploaded; this candidate was not tagged or released.

## Scope

This provenance covers the listed source revision, local builds, and static checks. It does not establish physical-device behavior, institute policy approval, participant consent, speech quality, hosted CI reproducibility, production readiness, or iPhone installability. Device-only storage has no cross-device recovery. See [verification](VERIFICATION.md) and [organization readiness](PRODUCTION_READINESS.md).
