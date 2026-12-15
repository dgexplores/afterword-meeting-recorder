# Afterword 1.2.34 build provenance

- Application source commit: `4c6637d8cbfbbd196aaf1871bce401d9ad6966e5`.
- Version 1.2.34; Android versionCode 47; iOS build 47.
- Local build used locked Node dependencies, Expo Doctor, TypeScript, full dependency audit and native Release compilation. The existing automated test suite was not rerun for this build; the normal release script and hosted workflow require it.
- The signed universal Android APK and signed iOS Simulator-target ZIP passed static artifact verification. The unsigned iPhoneOS arm64 Release target compiled. No app, emulator or simulator was launched.
- GitHub hosted checks remain blocked by account billing/spending limits. No GitHub release was created.

## Artifact hashes

| Artifact | SHA-256 |
| --- | --- |
| `Afterword-Android-1.2.34.apk` | `80833a8914943dabf9c1db9de0af6ee2d6b85c197606a4e8ec10c60044b26ece` |
| `Afterword-iOS-Simulator-1.2.34.zip` | `5608f5395ccfb92c093337d505f51c005cc98be008ac8ae69f3c18de69d5d37e` |

Artifacts and `SHA256SUMS.txt` are in the gitignored `dist/afterword-v1.2.34-engineering-candidate/` and copied to `~/Downloads/`. Run `tools/verify-v1.2.34-artifacts.sh` before transfer. Static checks do not establish device behavior, speech quality, iPhone installability or institute approval.
