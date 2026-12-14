# Afterword 1.2.33 build provenance

## Source and build

- Source commit: 4dfca17 (candidate source snapshot; provenance documents this snapshot).
- Source version: 1.2.33; Android versionCode 46; iOS build 46.
- Change: add a confirmed bulk-delete action for saved meetings, preserving synthetic samples, the local profile, and participant names while reusing durable audio-deletion tombstones.
- `npm ci`, Expo Doctor (20/20), `npm run typecheck`, and `npm audit --omit=dev` (0 vulnerabilities) passed. Expo public-config validation confirmed version 1.2.33, Android versionCode 46, and iOS build 46. Shell syntax and diff checks passed.
- Signed Android Release APK and signed iOS Simulator-target Release ZIP built locally on 14 December 2026. The unsigned iPhoneOS arm64 Release target compiled with minimum iOS 16.4.
- The pinned verifier passed checksums, Android signature/certificate, alignment, package/version, permissions, ABI contents, required app copy, iOS ZIP signature, bundle version, and required UI copy. No emulator or simulator was started.
- After the source snapshot was built, `npm test` passed all 9 existing tests. `npm run typecheck` and `npm audit --omit=dev` also passed on the same source snapshot. Neither app was installed or launched; no physical-device or assistive-technology checks were performed.
- GitHub Actions could not start because of the account payment/spending-limit restriction.

## Artifact hashes

| Artifact | SHA-256 |
| --- | --- |
| `Afterword-Android-1.2.33.apk` (universal) | `15e9abbe4a83cea63d966eb41381ecd61c4a33fa37042cbd96ff7f7fdcb79ff5` |
| `Afterword-iOS-Simulator-1.2.33.zip` | `a45b3337d7071943d76924ac101fdd031bf5c5ccc6e219363f4f4fed824984fb` |

## Scope

Artifacts and `SHA256SUMS.txt` are in the gitignored `dist/afterword-v1.2.33-engineering-candidate/` and were copied to `~/Downloads/`. Build products are not committed or uploaded; this candidate is not merged, tagged, or released. These checks do not establish physical-device behavior, institute approval, participant consent, speech quality, hosted CI, production readiness, or iPhone installability. Device-only storage has no cross-device recovery. See [verification](VERIFICATION.md) and [organization readiness](PRODUCTION_READINESS.md).
