# Afterword 1.2.26 build provenance

## Source and build

- Feature source commit: `63220744150f4ae514964dc008eeb32a7a6458ef` on `codex/candidate-v1.2.11`.
- App version: 1.2.26; Android versionCode 39; iOS build 39.
- Built locally on 13 December 2026 with `tools/build-local-candidate-v1.2.26.sh`, `npm ci`, the committed lockfile, and the local offline model packs.
- Expo Doctor passed (20/20), TypeScript typecheck passed, and `npm audit --omit=dev` reported zero production dependency vulnerabilities.
- Android Release APK built and signed with the established pilot certificate. Static signature, alignment, package/version, permissions, pending-deletion UI marker, and pinned checksum checks passed.
- iOS Simulator Release archive built and passed static signature, bundle/version, pending-deletion UI marker, and pinned checksum checks. The iPhoneOS ARM64 Release target compiled unsigned for minimum iOS 16.4.
- Automated test suite was not run. Neither app was installed or launched; no Android emulator or iOS Simulator was started. No physical-device runtime check was performed.
- Hosted CI did not run because GitHub previously rejected runner startup due to an account payment/spending-limit restriction.

## Artifact hashes

| Artifact | SHA-256 |
| --- | --- |
| `Afterword-Android-1.2.26.apk` | `54550771a60354487433f73fcba7185e41938fda272e819877c0bdb332aa6355` |
| `Afterword-iOS-Simulator-1.2.26.zip` | `f5461b5fbe0f264633828f4197c9ee1c6807f5480df120c09ea63852b7a931ad` |

The artifacts and `SHA256SUMS.txt` are in the gitignored `dist/afterword-v1.2.26-engineering-candidate/` and were copied to `~/Downloads/`. Run `tools/verify-v1.2.26-artifacts.sh` before transfer. Build products were not committed, uploaded, tagged, or published.

## Scope

This provenance covers the listed source revision, local builds, and static checks. It does not establish phone runtime behavior, institute approval, participant consent, speech accuracy, hosted CI reproducibility, production readiness, or iPhone installability. See [verification](VERIFICATION.md) and [organization readiness](PRODUCTION_READINESS.md).
