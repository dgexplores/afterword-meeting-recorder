# Afterword 1.2.28 build provenance

## Source and build

- Feature source commit: `f40e64fe7466c6c82d3e38f8cb36ddb5d584731c` on `codex/candidate-v1.2.11`.
- App version: 1.2.28; Android versionCode 41; iOS build 41.
- Built locally on 13 December 2026 with `tools/build-local-candidate-v1.2.28.sh`, `npm ci`, the committed lockfile, and local offline model packs.
- Expo Doctor passed (20/20), TypeScript typecheck passed, and `npm audit --omit=dev` reported zero production dependency vulnerabilities.
- Android Release APK built and signed with the established pilot certificate. Static signature, alignment, package/version, permissions, and pinned checksum checks passed.
- iOS Simulator Release archive built and passed static signature, bundle/version, and pinned checksum checks. The iPhoneOS ARM64 Release target compiled unsigned for minimum iOS 16.4.
- Source review confirms the named controls have 48-point minimum targets. No assistive-technology or physical-device checks were performed; the automated test suite was not run. Neither app was installed or launched; no Android emulator or iOS Simulator was started.
- Hosted CI did not run because GitHub rejected runner startup due to an account payment/spending-limit restriction.

## Artifact hashes

| Artifact | SHA-256 |
| --- | --- |
| `Afterword-Android-1.2.28.apk` | `7d2c8e5feedeb59134449544d67d8a20069ef5ad0273c577588f0961160c457d` |
| `Afterword-iOS-Simulator-1.2.28.zip` | `a1545f70420ca6bae1bdca030119de274aec1af19874d461a621da7b88f0ab0c` |

The artifacts and `SHA256SUMS.txt` are in the gitignored `dist/afterword-v1.2.28-engineering-candidate/` and were copied to `~/Downloads/`. Run `tools/verify-v1.2.28-artifacts.sh` before transfer. Build products were not committed, uploaded, tagged, or published.

## Scope

This provenance covers the listed source revision, local builds, static checks, and source-level target sizes. It does not establish accessibility conformance, phone runtime behavior, institute approval, participant consent, speech accuracy, hosted CI reproducibility, production readiness, or iPhone installability. See [accessibility review](ACCESSIBILITY.md), [verification](VERIFICATION.md), and [organization readiness](PRODUCTION_READINESS.md).
