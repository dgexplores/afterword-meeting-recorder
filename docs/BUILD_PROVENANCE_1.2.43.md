# Afterword 1.2.43 build provenance

Application source revision `c8f8699` was built locally on the configured Mac. Artifact pins and documentation were updated afterward.

Android versionCode and iOS build are 56. Locked dependencies, Expo Doctor, TypeScript, 48 automated tests and dependency audit passed. The signed universal Android APK and signed iOS Simulator-target ZIP passed static checks. The unsigned iPhoneOS arm64 target compiled.

No emulator, simulator or phone was launched. The iOS ZIP is not installable on an iPhone. The prior v1.2.42 synthetic organization build passed static checks. Actual institute signing and physical-device validation remain unverified.

| Artifact | SHA-256 |
| --- | --- |
| `Afterword-Android-1.2.43.apk` | `766f029a198cc95f485d6745c6cb01ce068099f921aecba5fb456416bb791383` |
| `Afterword-iOS-Simulator-1.2.43.zip` | `944bd0ecae5b0bbeaff0259cecfbfc4bdc5efb09fb4f6762e1497d059a7cab4e` |

Artifacts are under `dist/afterword-v1.2.43-engineering-candidate/` and copied to Downloads. Run `tools/verify-v1.2.43-artifacts.sh` before transfer. The unrestricted demo is for synthetic data only.
