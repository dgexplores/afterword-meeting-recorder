# Afterword 1.2.38 build provenance

- Application source commit `e8e09576a179efe07160798351b89a0a99190e7f`.
- Version 1.2.38, Android versionCode 51, iOS build 51.
- Local build used locked dependencies, Expo Doctor, TypeScript, 25 automated tests and the full dependency audit.
- Signed universal Android APK and signed iOS Simulator-target ZIP passed static checks. The unsigned iPhoneOS arm64 target compiled. No app, emulator or simulator was launched.
- GitHub hosted checks remain blocked by account billing limits. No release was published.

## Artifact hashes

| Artifact | SHA-256 |
| --- | --- |
| `Afterword-Android-1.2.38.apk` | `5547d825764448546075420ce988beff96b17a40019b6b383b5e1ca16c48da73` |
| `Afterword-iOS-Simulator-1.2.38.zip` | `2db08f3a12127737555b715bdd5af7a5c8ca46bb161c4c3376510816c3052645` |

Artifacts and `SHA256SUMS.txt` are in `dist/afterword-v1.2.38-engineering-candidate/` and copied to `~/Downloads/`. Run `tools/verify-v1.2.38-artifacts.sh` before transfer. Static checks do not establish physical-device behavior, speech quality, iPhone installability or institute approval.
