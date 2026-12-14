# Afterword 1.2.32 build provenance

## Source and build

- Feature source commit: `d760351cb959a1e2440b63de0fac5422c6e22565` on `codex/candidate-v1.2.11` (provenance document committed separately).
- App version: 1.2.32; Android versionCode 45; iOS build 45.
- Artifacts were built locally on 14 December 2026 with the v1.2.32 source, locked npm dependencies, and local offline model packs. The clean rebuild was not repeated during this handoff; the previously generated APK and iOS archive were rechecked against the pinned static verifier.
- Expo Doctor passed (20/20), `npm run typecheck` passed, and `npm audit --omit=dev` found 0 production dependency vulnerabilities.
- Android Release APK and iOS simulator-target Release archive are statically verified by the pinned verifier. The iPhoneOS ARM64 Release target compiles unsigned for minimum iOS 16.4.
- Source adds VoiceOver modal isolation semantics for shared sheets. Automated tests were not run. Neither app was installed or launched; no emulator or simulator was started. No physical-device or assistive-technology checks were performed.
- Hosted CI did not run because GitHub blocked runner startup due to the account payment/spending-limit status.

## Artifact hashes

| Artifact | SHA-256 |
| --- | --- |
| `Afterword-Android-1.2.32.apk` (universal) | `883a978e169c8c55bf4316b17e99d1a9452f393ef5c135d2f034e097653f178e` |
| `Afterword-iOS-Simulator-1.2.32.zip` | `bba0655e6e504a8c55ca4c98222a01585ce9014336318a6c045987237c1df21b` |

Artifacts and `SHA256SUMS.txt` are in the gitignored `dist/afterword-v1.2.32-engineering-candidate/` and are copied to `~/Downloads/`. Build products are not committed or uploaded; this candidate will not be tagged or released.

## Scope

This provenance covers local source/build evidence and static checks. It does not establish physical-device behavior, institute policy approval, participant consent, speech quality, hosted CI reproducibility, production readiness, or iPhone installability. Device-only storage has no cross-device recovery. See [verification](VERIFICATION.md) and [organization readiness](PRODUCTION_READINESS.md).
