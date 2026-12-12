# Afterword 1.2.25 engineering candidate

**Status:** local engineering candidate for source review and synthetic-data demonstration. Not approved for real institute meetings or production deployment.

## Changes

- SQLite recovery now inspects the complete main/WAL/SHM/journal file family for both the legacy plaintext and encrypted database.
- If only recovery sidecars remain without their database file, startup stops without opening a fresh library or deleting the sidecars.
- The v1.2.24 interrupted migration recovery remains: if both database copies exist, it checks that meetings, preferences, and contacts match before removing the plaintext copy; mismatched copies are preserved.

## Build and verification evidence

- Source version: 1.2.25; Android versionCode 38; iOS build 38.
- `npm ci`, Expo Doctor (20/20), `npm run typecheck`, and `npm audit --omit=dev` (zero production dependency vulnerabilities) passed in the local build script.
- The Android Release APK is signed with the established pilot certificate `abd1d014fcaa16027475109368b15e4821deb93ad8b67eac9bea7be563e6d411`; signature, alignment, package/version, permissions, bundle copy, and pinned checksum verification passed.
- The iOS Simulator Release archive passed static signature, bundle/version, bundle copy, and pinned checksum verification. The iPhoneOS arm64 Release target compiled unsigned for minimum iOS 16.4.
- Automated test suite was not run. Neither app was installed or launched; no emulator or simulator was launched and no physical phone was connected.
- Android APK SHA-256: `b8b259311ec33164e641f60bf8a893dfb1f1d230082a186e0239cb875d05f867`.
- iOS Simulator ZIP SHA-256: `f9ce0ecbce4043c646a1abf2eb774d4f2b10e20959863ae3792dfee46839e81e`.
- Artifacts are in `dist/afterword-v1.2.25-engineering-candidate/` and `~/Downloads/`; run `tools/verify-v1.2.25-artifacts.sh` before transfer. Build provenance is in [BUILD_PROVENANCE_1.2.25.md](BUILD_PROVENANCE_1.2.25.md).

## Open organization gates

Institute approval for consent, retention/deletion, model rights, distribution, and incident response; physical Android and iPhone validation; Apple signing for iPhone; hosted CI or an approved equivalent; and Android key escrow remain open. Device-only storage has no cross-device backup/restore or remote deletion. No institute identity, shared workspace, or server authorization exists. See [verification](VERIFICATION.md), [production readiness](PRODUCTION_READINESS.md), and the [institute pilot pack](ORG_PILOT_READINESS.md).
