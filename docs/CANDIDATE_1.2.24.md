# Afterword 1.2.24 engineering candidate

**Status:** local engineering candidate for source review and synthetic-data demonstration. Not approved for real institute meetings or production deployment.

## Changes

- The SQLCipher migration now detects when both the legacy plaintext database and encrypted database exist after an interrupted upgrade.
- It validates that the two copies contain identical meetings, preferences, and contacts before removing the legacy copy.
- If the copies disagree or the encrypted copy cannot be opened, migration stops and preserves both files rather than deleting or overwriting one. If migration creates a new encrypted database and then fails verification, it removes only that newly created database; the legacy database remains.

## Build and verification evidence

- Source version: 1.2.24; Android versionCode 37; iOS build 37.
- `npm ci`, Expo Doctor, `npm run typecheck`, and `npm audit --omit=dev` are run by `tools/build-local-candidate-v1.2.24.sh`.
- Android Release APK is built with the established pilot signing certificate; static checks validate signature, alignment, package/version, permissions, checksum, and bundle copy.
- iOS Simulator Release archive is built and statically checked. iPhoneOS arm64 target is compiled with signing disabled at minimum iOS 16.4.
- Automated test suite is not run by the local build script. No Android emulator or iOS Simulator is launched; physical-device runtime testing is still required.
- Artifact hashes and results will be recorded after the build completes.

## Open organization gates

Institute approval for consent, retention/deletion, model rights, distribution, and incident response; physical Android and iPhone validation; Apple signing for iPhone; hosted CI or an approved equivalent; and Android key escrow remain open. Device-only storage has no cross-device backup/restore or remote deletion. No institute identity, shared workspace, or server authorization exists. See [verification](VERIFICATION.md), [production readiness](PRODUCTION_READINESS.md), and the [institute pilot pack](ORG_PILOT_READINESS.md).
