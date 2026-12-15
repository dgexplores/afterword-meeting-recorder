# Afterword 1.2.36 build provenance

- Application source commit `929483e5c432f1bed9f718b5d3638e08db57fb45`.
- Version 1.2.36, Android versionCode 49, iOS build 49.
- Local build uses locked dependencies, Expo Doctor, TypeScript, automated tests, full dependency audit and native Release compilation.
- The automated suite includes 19 tests. Audio tests use simulated storage and Node AES-GCM and do not establish native device behavior.
- Signed universal Android APK and signed iOS Simulator-target ZIP passed static checks. The unsigned iPhoneOS arm64 target compiled. No app, emulator or simulator was launched.
- GitHub hosted checks remain blocked by account billing limits. No release was published.

## Artifact hashes

| Artifact | SHA-256 |
| --- | --- |
| `Afterword-Android-1.2.36.apk` | `81144af3d280c83cb540d9db2e2767ff47fce53f128a9d5590688fb0813d6e07` |
| `Afterword-iOS-Simulator-1.2.36.zip` | `b62ff0ad7bd9d15683d92703b71e1672a76ac6892192056bc299f276c170a580` |

Artifacts and `SHA256SUMS.txt` are in `dist/afterword-v1.2.36-engineering-candidate/` and copied to `~/Downloads/`. Run `tools/verify-v1.2.36-artifacts.sh` before transfer. Static checks do not establish physical-device behavior, speech quality, iPhone installability or institute approval.
