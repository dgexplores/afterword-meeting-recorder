# Afterword 1.2.26 engineering candidate

**Status:** engineering candidate for source review and synthetic-data demonstration. It is not approved for real institute meetings or production deployment.

## Changes

- Meeting deletion now records a tombstone and removes the meeting row in one SQLCipher transaction before cleaning up audio.
- Startup retries interrupted audio cleanup and skips files with pending deletion markers during orphaned-recording recovery. A deleted meeting is not silently re-created if its audio file could not be removed immediately.
- The library entry disappears immediately; if any audio file cannot be deleted, the app tells the user cleanup is pending and will retry on the next launch.
- Local verification and USB installer scripts now point to this versioned candidate; the prior v1.2.25 artifacts remain available for comparison.

## Build and verification evidence

- Source version: 1.2.26; Android versionCode 39; iOS build 39.
- Local build passed `npm ci`, Expo Doctor (20/20), TypeScript typecheck, and `npm audit --omit=dev` (zero production dependency vulnerabilities).
- Android Release APK is signed with the established pilot certificate `abd1d014fcaa16027475109368b15e4821deb93ad8b67eac9bea7be563e6d411`. Static signature, alignment, package/version, permission, bundle marker, and pinned checksum verification passed.
- iOS Simulator Release archive passed static signature, bundle/version, bundle marker, and pinned checksum verification. The iPhoneOS ARM64 Release target compiled unsigned for the configured minimum iOS version.
- Neither app was installed or launched; no emulator or simulator was launched. Automated tests were not run. Physical-device checks remain outstanding.
- Android APK SHA-256: `54550771a60354487433f73fcba7185e41938fda272e819877c0bdb332aa6355`.
- iOS Simulator ZIP SHA-256: `f5461b5fbe0f264633828f4197c9ee1c6807f5480df120c09ea63852b7a931ad`.
- Artifacts are in `dist/afterword-v1.2.26-engineering-candidate/` and `~/Downloads/`. Run `tools/verify-v1.2.26-artifacts.sh` before transfer. Provenance is in [BUILD_PROVENANCE_1.2.26.md](BUILD_PROVENANCE_1.2.26.md).

## Open organization gates

Written institute approval for consent, retention/deletion, model rights, distribution, and incident response; physical Android and iPhone validation; Apple signing for an iPhone build; hosted CI or an approved equivalent; and Android signing-key escrow remain open. This pilot remains device-only: it has no organization login, roles, shared workspace, server authorization, central deletion, backup/restore, remote revocation, or cross-device sync. See [production readiness](PRODUCTION_READINESS.md) and the [institute pilot pack](ORG_PILOT_READINESS.md).
