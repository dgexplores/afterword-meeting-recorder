# Afterword 1.2.39 build provenance

- Application source commit `a883f5ab865370666fdc3be64cffe92013434748`.
- Version 1.2.39, Android versionCode 52, iOS build 52.
- Locked dependencies, Expo Doctor, TypeScript, 27 automated tests and full dependency audit passed.
- Signed universal Android APK and signed iOS Simulator-target ZIP passed static checks. The unsigned iPhoneOS arm64 target compiled. No app, emulator or simulator was launched.
- GitHub hosted checks remain blocked by account billing limits. No release was published.

## Artifact hashes

| Artifact | SHA-256 |
| --- | --- |
| `Afterword-Android-1.2.39.apk` | `1786318af0f2ad6dabc3f169eafa53d92e87cebe40e060f9cc788e5729195549` |
| `Afterword-iOS-Simulator-1.2.39.zip` | `fcd0816cf72dd09c4bbc999169b412c8369ddfca63fc1a7bde0aaa394861b755` |

Artifacts and `SHA256SUMS.txt` are in `dist/afterword-v1.2.39-engineering-candidate/` and copied to `~/Downloads/`. Run `tools/verify-v1.2.39-artifacts.sh` before transfer. Static checks do not establish physical-device behavior, speech quality, iPhone installability or institute approval.
