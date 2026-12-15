# Afterword 1.2.40 build provenance

- Demo application build source revision `549742bced7e0d1a6896c1faf85eb4e7233194ea`. Documentation was updated after the build.
- Android versionCode 53 and iOS build 53.
- Locked dependencies, Expo Doctor, TypeScript, 31 automated tests and dependency audit passed.
- Signed universal Android APK and signed iOS Simulator-target ZIP passed static checks. The unsigned iPhoneOS arm64 target compiled. No app, emulator, simulator or phone was launched.
- The separate [synthetic organization build test](evidence/organization-build-test-v1.2.40.json) used a temporary signing certificate and issuer. Its artifacts and keys were removed. It is not an institute deployment.
- Hosted GitHub checks remain blocked by account billing limits. Signed iPhone export and physical-device checks require institute credentials and hardware.

## Demo artifact hashes

| Artifact | SHA-256 |
| --- | --- |
| `Afterword-Android-1.2.40.apk` | `ea5e37d6e13a16e23a81b0dc316322f16fdd940b1fc413e2b26a567caacc74cd` |
| `Afterword-iOS-Simulator-1.2.40.zip` | `366f13cfeebd57279624fd5d2e5c261551f06de3ce8435ea6a3e7ea8df96c676` |

Artifacts and `SHA256SUMS.txt` are under `dist/afterword-v1.2.40-engineering-candidate/` and copied to `~/Downloads/`. Run `tools/verify-v1.2.40-artifacts.sh` before transfer. The demo has unrestricted access and is for synthetic data only.
