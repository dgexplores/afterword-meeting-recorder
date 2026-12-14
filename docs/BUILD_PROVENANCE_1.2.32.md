# Afterword 1.2.32 build provenance

## Source and build

- Feature source commit: to be recorded after the v1.2.32 source commit.
- App version: 1.2.32; Android versionCode 45; iOS build 45.
- Built locally on 14 December 2026 with `tools/build-local-candidate-v1.2.32.sh`, locked npm dependencies, and local offline model packs.
- Expo Doctor, TypeScript typecheck, and production dependency audit results will be recorded after the build.
- Android Release APK and iOS simulator-target Release archive are statically verified by the pinned verifier. The iPhoneOS ARM64 Release target compiles unsigned for minimum iOS 16.4.
- Source adds VoiceOver modal isolation semantics for shared sheets. Automated tests were not run. Neither app was installed or launched; no emulator or simulator was started. No physical-device or assistive-technology checks were performed.
- Hosted CI did not run because GitHub blocked runner startup due to the account payment/spending-limit status.

## Artifact hashes

| Artifact | SHA-256 |
| --- | --- |
| `Afterword-Android-1.2.32.apk` | pending build |
| `Afterword-iOS-Simulator-1.2.32.zip` | pending build |

Artifacts and `SHA256SUMS.txt` are in the gitignored `dist/afterword-v1.2.32-engineering-candidate/` and will be copied to `~/Downloads/`. Build products are not committed or uploaded; this candidate will not be tagged or released.

## Scope

This provenance covers local source/build evidence and static checks. It does not establish physical-device behavior, institute policy approval, participant consent, speech quality, hosted CI reproducibility, production readiness, or iPhone installability. Device-only storage has no cross-device recovery. See [verification](VERIFICATION.md) and [organization readiness](PRODUCTION_READINESS.md).
