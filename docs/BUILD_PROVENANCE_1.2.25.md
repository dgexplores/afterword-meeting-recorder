# Afterword 1.2.25 build provenance

## Source and build

- Source commit: `813341d85c5a4bab00b0450e6cb1afe8732b026c` on `codex/candidate-v1.2.11`.
- App version: 1.2.25; Android versionCode 38; iOS build 38.
- Built locally on 13 December 2026 with `tools/build-local-candidate-v1.2.25.sh`, `npm ci`, the committed lockfile, and local offline model packs.
- Expo Doctor passed (20/20), TypeScript typecheck passed, and `npm audit --omit=dev` reported zero production dependency vulnerabilities.
- Android Release APK built and signed with the established pilot certificate, SHA-256 `abd1d014fcaa16027475109368b15e4821deb93ad8b67eac9bea7be563e6d411`. Static signature, alignment, package/version, permissions, current bundle markers, and pinned checksum checks passed.
- iOS Simulator Release archive built and passed static signature, bundle/version, current bundle markers, and pinned checksum checks. iPhoneOS arm64 Release target compiled with code signing disabled for minimum iOS 16.4.
- Automated test suite was not run. Neither app was installed or launched. No Android emulator or iOS Simulator was started; no physical-device runtime check was performed.
- Hosted CI did not run because GitHub rejected runner startup due to an account payment/spending-limit restriction.

## Artifact hashes

| Artifact | SHA-256 |
| --- | --- |
| `Afterword-Android-1.2.25.apk` | `b8b259311ec33164e641f60bf8a893dfb1f1d230082a186e0239cb875d05f867` |
| `Afterword-iOS-Simulator-1.2.25.zip` | `f9ce0ecbce4043c646a1abf2eb774d4f2b10e20959863ae3792dfee46839e81e` |

The artifacts and `SHA256SUMS.txt` are in the gitignored `dist/afterword-v1.2.25-engineering-candidate/` and were copied to `~/Downloads/`. Run `tools/verify-v1.2.25-artifacts.sh` before transfer. Build outputs were not committed, uploaded, tagged, or published.

## Scope

This provenance records the source revision and build/static-check evidence only. It does not establish phone runtime behavior, institute approval, participant consent, speech accuracy, hosted CI reproducibility, production readiness, or iPhone installability. See [verification](VERIFICATION.md) and [organization readiness](PRODUCTION_READINESS.md).
