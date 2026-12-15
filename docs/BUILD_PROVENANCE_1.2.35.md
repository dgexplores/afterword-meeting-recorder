# Afterword 1.2.35 build provenance

- Source commit including new tests is `c6b6b898723e597d7c83573993d0c69a6b2a0882`.
- Version 1.2.35, Android versionCode 48, iOS build 48.
- Local build uses locked dependencies, Expo Doctor, typecheck, automated tests, full dependency audit and native Release compilation. All 13 tests passed in the separate full-suite run after the new test file was added. The build invocation ran the 9 tests present when it started.
- Signed universal Android APK and signed iOS Simulator-target ZIP passed static checks. The unsigned iPhoneOS arm64 target compiled. No app, emulator or simulator was launched.
- GitHub hosted checks remain blocked by account billing limits. No release was published.

## Artifact hashes

| Artifact | SHA-256 |
| --- | --- |
| `Afterword-Android-1.2.35.apk` | `faa98f3e1e391acb2a6f50f7d1ed48fad043124786c80db75b265cfcac2b9fb7` |
| `Afterword-iOS-Simulator-1.2.35.zip` | `1b576781424ec920eb13a9c87975bf394b4e535444e9bcbfcf83624bb5d2c612` |

Artifacts and `SHA256SUMS.txt` are in `dist/afterword-v1.2.35-engineering-candidate/` and copied to `~/Downloads/`. Run `tools/verify-v1.2.35-artifacts.sh` before transfer. Static checks do not establish physical-device behavior, speech quality, iPhone installability or institute approval.
