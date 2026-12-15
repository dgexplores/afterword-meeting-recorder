# Afterword 1.2.41 build provenance

- Application source revision `a9fa46ac349c0c138a1ac7b0c2347e027a92300b`. Documentation and artifact pins were updated after the build.
- Android versionCode 54 and iOS build 54.
- Locked dependencies, Expo Doctor, TypeScript, 35 automated tests and dependency audit passed.
- Signed universal Android APK and signed iOS Simulator-target ZIP passed pinned static checks. The unsigned iPhoneOS arm64 target compiled.
- The [synthetic organization build test](evidence/organization-build-test-v1.2.41.json) passed native builds and static verification with temporary credentials. Test artifacts and keys were removed.
- No emulator, simulator or phone was launched. Signed iPhone export and physical-device validation remain unverified. GitHub hosted checks remain blocked by account billing limits.

## Demo artifact hashes

| Artifact | SHA-256 |
| --- | --- |
| `Afterword-Android-1.2.41.apk` | `e9fefd7836b38188ba4ad36c88452dfbb182be247897d9d5a038449c40cd0966` |
| `Afterword-iOS-Simulator-1.2.41.zip` | `51aa3fc8e55eb8fd71f220679923cbd4ef3fde7a6935894694ebf12f22270318` |

Artifacts and `SHA256SUMS.txt` are under `dist/afterword-v1.2.41-engineering-candidate/` and copied to `~/Downloads/`. Run `tools/verify-v1.2.41-artifacts.sh` before transfer. The unrestricted demo is for synthetic data only.
