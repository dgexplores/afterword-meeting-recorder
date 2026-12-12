# Afterword 1.2.25 engineering candidate

**Status:** local engineering candidate for source review and synthetic-data demonstration. Not approved for real institute meetings or production deployment.

## Changes

- SQLite recovery now inspects the complete main/WAL/SHM/journal file family for both the legacy plaintext and encrypted database.
- If only recovery sidecars remain without their database file, startup stops without opening a fresh library or deleting the sidecars.
- The v1.2.24 interrupted migration recovery remains: if both database copies exist, it checks that meetings, preferences, and contacts match before removing the plaintext copy; mismatched copies are preserved.

## Build and verification evidence

- Source version: 1.2.25; Android versionCode 38; iOS build 38.
- `tools/build-local-candidate-v1.2.25.sh` runs dependency installation, Expo Doctor, TypeScript typecheck, production dependency audit, Android Release build, iOS Simulator Release build, unsigned iPhoneOS arm64 compile, and static artifact verification.
- Automated test suite is not run by the local build script. No Android emulator or iOS Simulator is launched.

## Open organization gates

Institute approval for consent, retention/deletion, model rights, distribution, and incident response; physical Android and iPhone validation; Apple signing for iPhone; hosted CI or an approved equivalent; and Android key escrow remain open. Device-only storage has no cross-device backup/restore or remote deletion. No institute identity, shared workspace, or server authorization exists. See [verification](VERIFICATION.md), [production readiness](PRODUCTION_READINESS.md), and the [institute pilot pack](ORG_PILOT_READINESS.md).
