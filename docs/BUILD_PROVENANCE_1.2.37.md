# Afterword 1.2.37 build provenance

- Application source commit `dda05a4ed42d8122e4e1bcd082685de69106af75`.
- Version 1.2.37, Android versionCode 50, iOS build 50.
- Local build uses locked dependencies, Expo Doctor, TypeScript, automated tests, full dependency audit and native Release compilation.
- The automated suite includes 22 tests. Playback lifecycle tests use simulated preparation and release callbacks. Native audio behavior remains unverified on devices.
- Signed universal Android APK and signed iOS Simulator-target ZIP passed static checks. The unsigned iPhoneOS arm64 target compiled. No app, emulator or simulator was launched.
- GitHub hosted checks remain blocked by account billing limits. No release was published.

## Artifact hashes

| Artifact | SHA-256 |
| --- | --- |
| `Afterword-Android-1.2.37.apk` | `f8f63dc645c870e77f4cd856059bc971354fc0f4a2a9eefe4cc0b58032b53fb0` |
| `Afterword-iOS-Simulator-1.2.37.zip` | `d299199788ed96f9112d8eae297029afd6f4a57b4815baad129fd6a139fa6dd2` |

Artifacts and `SHA256SUMS.txt` are in `dist/afterword-v1.2.37-engineering-candidate/` and copied to `~/Downloads/`. Run `tools/verify-v1.2.37-artifacts.sh` before transfer. Static checks do not establish physical-device behavior, speech quality, iPhone installability or institute approval.
