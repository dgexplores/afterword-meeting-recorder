# Afterword 1.2.24 engineering candidate

**Status:** local engineering candidate for source review and synthetic-data demonstration. Not approved for real institute meetings or production deployment.

## Changes

- The SQLCipher migration now detects when both the legacy plaintext database and encrypted database exist after an interrupted upgrade.
- It validates that the two copies contain identical meetings, preferences, and contacts before removing the legacy copy.
- If the copies disagree or the encrypted copy cannot be opened, migration stops and preserves both files rather than deleting or overwriting one. If migration creates a new encrypted database and then fails verification, it removes only that newly created database; the legacy database remains.

## Build and verification evidence

- Source version: 1.2.24; Android versionCode 37; iOS build 37.
- `npm ci`, Expo Doctor (20/20), `npm run typecheck`, and `npm audit --omit=dev` (0 production dependency vulnerabilities) passed.
- Android Release APK built with the established pilot signing certificate SHA-256 `abd1d014fcaa16027475109368b15e4821deb93ad8b67eac9bea7be563e6d411`; static checks passed for signature, alignment, package/version, permissions, checksum, and bundle copy.
- iOS Simulator Release archive built and passed static code-signature, bundle/version, and copy checks. iPhoneOS arm64 target compiled with signing disabled at minimum iOS 16.4.
- Automated test suite was not run. Neither app was installed or launched; no emulator or simulator was launched and no physical phone was connected.
- Android APK SHA-256: `299e6ba1491fb62e48e01036a771d72bafea217dd2732f62cdd9d4dba42a8dad`.
- iOS Simulator ZIP SHA-256: `03a74ebcb7cef6687607f9dc8c596aaa8314b1a6f5a5230a683e6fb4b9e446fb`.
- Artifacts are in `dist/afterword-v1.2.24-engineering-candidate/` and `~/Downloads/`; run `tools/verify-v1.2.24-artifacts.sh` before transfer. Build provenance is in [BUILD_PROVENANCE_1.2.24.md](BUILD_PROVENANCE_1.2.24.md).

## Open organization gates

Institute approval for consent, retention/deletion, model rights, distribution, and incident response; physical Android and iPhone validation; Apple signing for iPhone; hosted CI or an approved equivalent; and Android key escrow remain open. Device-only storage has no cross-device backup/restore or remote deletion. No institute identity, shared workspace, or server authorization exists. See [verification](VERIFICATION.md), [production readiness](PRODUCTION_READINESS.md), and the [institute pilot pack](ORG_PILOT_READINESS.md).
