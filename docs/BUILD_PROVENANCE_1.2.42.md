# Afterword 1.2.42 build provenance

Application source revision `5af71ee7e5757e77ded41f29e362beddd3b61f1b` was built locally on the configured Mac. Artifact pins and documentation were updated after the build.

Android versionCode and iOS build are 55. Locked dependencies, Expo Doctor, TypeScript, 46 automated tests and dependency audit passed. The signed universal Android APK and signed iOS Simulator-target ZIP passed static checks. The unsigned iPhoneOS arm64 target compiled.

No emulator, simulator or phone was launched. The iOS ZIP is not installable on an iPhone. Organization signing, signed iPhone export and physical-device validation remain unverified. The [synthetic organization build test](evidence/organization-build-test-v1.2.42.json) also passed native builds and static verification with temporary credentials. Its artifacts and private keys were removed.

| Artifact | SHA-256 |
| --- | --- |
| `Afterword-Android-1.2.42.apk` | `f608bd198bec04a53acd9893beea4c42079479839bda36a364063f5bc77e32c2` |
| `Afterword-iOS-Simulator-1.2.42.zip` | `63c32e6000bbdd3647bd6b9d478bed191c3dd89ad5725cfceeb15faa7731fe7e` |

Artifacts are under `dist/afterword-v1.2.42-engineering-candidate/` and copied to Downloads. Run `tools/verify-v1.2.42-artifacts.sh` before transfer. The unrestricted demo is for synthetic data only.
