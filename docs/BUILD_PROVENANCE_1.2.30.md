# Afterword 1.2.30 build provenance

## Source and build

- Feature source commit: `db10a1ef423549ab79e85b586dc486217c990ac2` on `codex/candidate-v1.2.11`.
- App version: 1.2.30; Android versionCode 43; iOS build 43.
- Built locally on 13 December 2026 with `tools/build-local-candidate-v1.2.30.sh`, locked npm dependencies, and the local offline model packs.
- Expo Doctor passed (20/20), TypeScript typecheck passed, and `npm audit --omit=dev` reported zero production dependency vulnerabilities.
- Android Release APK and iOS Simulator Release archive are statically verified by the pinned verifier. The iPhoneOS ARM64 Release target compiles unsigned for minimum iOS 16.4.
- The source marks recordings recreated from orphan audio after an unexpected close for persistent review. Automated tests were not run. Neither app was installed or launched; no emulator or simulator was started. No physical-device or assistive-technology checks were performed.
- Hosted CI did not run because GitHub blocked runner startup due to the account payment/spending-limit status.

## Artifact hashes

| Artifact | SHA-256 |
| --- | --- |
| `Afterword-Android-1.2.30.apk` | `b6432ab25edf23669e3b40e69440cab92fd238ee52f033f8c6ccf514a0ecd192` |
| `Afterword-iOS-Simulator-1.2.30.zip` | `534a0f49d7302181dd2a5e0cb2641b61dc15eccb48daa64ee76b925813d89f21` |

Artifacts and `SHA256SUMS.txt` are in the gitignored `dist/afterword-v1.2.30-engineering-candidate/` and were copied to `~/Downloads/`. Build products are not committed or uploaded; this candidate will not be tagged or released.

## Scope

This provenance covers local source/build evidence and static checks. It does not establish physical-device behavior, institute policy approval, participant consent, speech quality, hosted CI reproducibility, production readiness, or iPhone installability. Device-only storage has no cross-device recovery. See [verification](VERIFICATION.md) and [organization readiness](PRODUCTION_READINESS.md).
