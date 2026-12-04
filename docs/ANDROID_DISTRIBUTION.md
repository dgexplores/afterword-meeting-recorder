# Android install and update path

## Current private pilot APK

The signed v1.2.11 engineering candidate is available in the private [GitHub prerelease](https://github.com/dgexplores/afterword-meeting-recorder/releases/tag/pilot-v1.2.11), with its SHA-256 in the release checksum manifest. It uses package `com.afterword.meetings`, versionCode 24, and the established pilot signing key. The release is private and marked prerelease; the APK is an evaluation build, not institute-approved production software.

The v1.2.11 APK passed local Android API 36 synthetic install/update and offline smoke checks. It has not been validated on a physical Android phone. Use synthetic samples until physical-device checks and institute approval for real-meeting recording are complete. There is no Play Store listing, automatic updater, or public download page. The checksum manifest also covers the tagged source snapshot and verification notes.

1. A repository collaborator downloads the APK from the private GitHub release.
2. On Android, open the downloaded APK from **Files/Downloads**.
3. If Android asks, allow the Files app or browser to install unknown apps, return to the installer, and tap **Install**.
4. Open Afterword, create a local device profile, and try the synthetic samples.

## Updates and signing

Future APKs must use the same application ID and signing key with a higher `versionCode`. Android can then install the update without removing local data. Do not uninstall an older-key build until its meeting data has been exported under institute policy.

The signing key is backed up outside the repository at `~/Library/Application Support/Afterword/Signing/afterword-pilot-upload.p12`; its password is stored in macOS Keychain. Approve key ownership and custody and arrange a second encrypted escrow copy before broader institute deployment.

## Hosted release workflow

GitHub Actions is the intended check and release path, but run [47394732326](https://github.com/dgexplores/afterword-meeting-recorder/actions/runs/47394732326) for v1.2.11 failed before job steps started, so no hosted checks ran. The v1.2.11 private release is a locally built fallback with signed Android APK, checksums, tagged source snapshot, and synthetic smoke evidence. The current workflow includes an iPhone runtime compatibility gate; hosted execution remains unverified.

The iOS asset in the release is a Simulator build, not installable on a physical iPhone. The bundled Cactus device object currently declares iOS 27.2 while the app targets iOS 16.4, so iPhone distribution is blocked pending a compatible vendor build. After that, iPhone distribution also requires Apple device signing and an approved route such as TestFlight or institute device distribution. Physical-device recording, playback, battery, and thermal checks remain outstanding.
