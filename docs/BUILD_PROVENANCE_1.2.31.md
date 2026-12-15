# Afterword 1.2.31 build provenance

## Source and build

- Feature source commit: `1c0d57411a3564dbd6b345afff7a61160dc2a099` on `codex/candidate-v1.2.11` (provenance document committed separately).
- App version: 1.2.31; Android versionCode 44; iOS build 44.
- Built locally on 13 December 2026 with `tools/build-local-candidate-v1.2.31.sh`, locked npm dependencies, and the local offline model packs.
- Expo Doctor passed (20/20), TypeScript typecheck passed, and `npm audit --omit=dev` reported zero production dependency vulnerabilities.
- Android Release APK and iOS Simulator Release archive are statically verified by the pinned verifier. The iPhoneOS ARM64 Release target compiles unsigned for minimum iOS 16.4.
- Source persists recovery-review acknowledgment and blocks selected-text exports until a recovered recording has been reviewed. Automated tests were not run. Neither app was installed or launched; no emulator or simulator was started. No physical-device or assistive-technology checks were performed.
- Hosted CI did not run because GitHub blocked runner startup due to the account payment/spending-limit status.

## Artifact hashes

| Artifact | SHA-256 |
| --- | --- |
| `Afterword-Android-1.2.31.apk` | `7c0bfc1be6e9f292083cd6397f0162989b017aec3e4e15554039c8edd56849cb` |
| `Afterword-iOS-Simulator-1.2.31.zip` | `f26e07db6c381b004d960a63b8934db01e6cdeab75fd49de0e319b21197cd3dc` |

Artifacts and `SHA256SUMS.txt` are in the gitignored `dist/afterword-v1.2.31-engineering-candidate/` and were copied to `~/Downloads/`. Build products are not committed or uploaded; this candidate will not be tagged or released.

## Scope

This provenance covers local source/build evidence and static checks. It does not establish physical-device behavior, institute policy approval, participant consent, speech quality, hosted CI reproducibility, production readiness, or iPhone installability. Device-only storage has no cross-device recovery. See [verification](VERIFICATION.md) and [organization readiness](PRODUCTION_READINESS.md).
