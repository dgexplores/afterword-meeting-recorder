# Afterword 1.2.27 build provenance

## Source and build

- Feature source commit: `809da5546d3b76ea29e367158d223cac606c5bc6` on `codex/candidate-v1.2.11`.
- App version: 1.2.27; Android versionCode 40; iOS build 40.
- Built locally on 13 December 2026 with `tools/build-local-candidate-v1.2.27.sh`, `npm ci`, the committed lockfile, and local offline model packs.
- Expo Doctor passed (20/20), TypeScript typecheck passed, and `npm audit --omit=dev` reported zero production dependency vulnerabilities.
- Android Release APK built and signed with the established pilot certificate. Static signature, alignment, package/version, permissions, startup cleanup-warning marker, and pinned checksum checks passed.
- iOS Simulator Release archive built and passed static signature, bundle/version, startup cleanup-warning marker, and pinned checksum checks. The iPhoneOS ARM64 Release target compiled unsigned for minimum iOS 16.4.
- Automated test suite was not run. Neither app was installed or launched; no Android emulator or iOS Simulator was started. No physical-device runtime check was performed.
- Hosted CI did not run because GitHub rejected runner startup due to an account payment/spending-limit restriction.

## Artifact hashes

| Artifact | SHA-256 |
| --- | --- |
| `Afterword-Android-1.2.27.apk` | `6fc10f9f5c08c55fe42b9f57580932cc81d6e379e595721325c70ecc62815b89` |
| `Afterword-iOS-Simulator-1.2.27.zip` | `ab2c25cf724353364fc2a3d0f62ac146e04dfa6b56363210721adbb489e967ad` |

The artifacts and `SHA256SUMS.txt` are in the gitignored `dist/afterword-v1.2.27-engineering-candidate/` and were copied to `~/Downloads/`. Run `tools/verify-v1.2.27-artifacts.sh` before transfer. Build products were not committed, uploaded, tagged, or published.

## Scope

This provenance covers the listed source revision, local builds, and static checks. It does not establish phone runtime behavior, institute approval, participant consent, speech accuracy, hosted CI reproducibility, production readiness, or iPhone installability. See [verification](VERIFICATION.md) and [organization readiness](PRODUCTION_READINESS.md).
