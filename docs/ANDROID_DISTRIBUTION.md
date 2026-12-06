# Android install and update path

## Current private pilot APK

The latest GitHub prerelease is v1.2.11. The newer v1.2.15 Android Release APK (versionCode 28) is a local engineering candidate at `dist/afterword-v1.2.15-engineering-candidate/Afterword-Android-1.2.15.apk`; its SHA-256 is in the adjacent `SHA256SUMS.txt`. It was signed with the established pilot key, installed and launched on Android API 36, and passed synthetic offline speech/recovery smoke. It is not approved production software and has not been checked on a physical Android phone.

The v1.2.15 APK passed local Android API 36 synthetic install, launch and offline speech/recovery checks. It has not been validated on a physical Android phone. Use synthetic samples until physical-device checks and institute approval for real-meeting recording are complete. There is no Play Store listing, automatic updater, or public download page. The GitHub prerelease remains v1.2.11; the local v1.2.15 artifact is not uploaded.

1. A repository collaborator downloads the APK from the private GitHub release.
2. On Android, open the downloaded APK from **Files/Downloads**.
3. If Android asks, allow the Files app or browser to install unknown apps, return to the installer, and tap **Install**.
4. Open Afterword, create a local device profile, and try the synthetic samples.

## Updates and signing

Future APKs must use the same application ID and signing key with a higher `versionCode`. Android can then install the update without removing local data. Do not uninstall an older-key build until its meeting data has been exported under institute policy.

The signing key is backed up outside the repository at `~/Library/Application Support/Afterword/Signing/afterword-pilot-upload.p12`; its password is stored in macOS Keychain. Approve key ownership and custody and arrange a second encrypted escrow copy before broader institute deployment.

## Hosted release workflow

GitHub Actions is the intended check and release path, but run [47394732326](https://github.com/dgexplores/afterword-meeting-recorder/actions/runs/47394732326) for v1.2.11 failed before job steps started, so no hosted checks ran. The v1.2.15 source branch and local artifact have not been released on GitHub. The current workflow includes an iPhone runtime compatibility gate; hosted execution remains unverified.

The iOS asset in the older v1.2.11 release is a Simulator build, not installable on a physical iPhone. v1.2.15 removes the Cactus runtime from its iOS target and compiles an unsigned arm64 iPhoneOS app at iOS 16.4; physical installation and runtime behavior remain unverified. iPhone distribution requires Apple team signing and an approved route such as TestFlight or institute device distribution. Physical-device recording, playback, battery, and thermal checks remain outstanding.
