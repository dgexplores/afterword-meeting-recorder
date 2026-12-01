# Android install and update path

## Installing this pilot APK

1. Share `Afterword-Android-current-source-test.apk` through the institute's approved private file channel. It is about 382 MB.
2. On the Android phone, download the APK and open it from **Files/Downloads**.
3. If Android asks, allow the Files app or browser to install unknown apps, then return to the installer and tap **Install**.
4. Open Afterword, create a local device profile, and use the synthetic sample before recording a real meeting.

This is a manual sideload. There is no Play Store listing, automatic updater or account-based download page. The APK is locally signed and is not in a GitHub Release.

## How updates will work

For an update, build a new APK with the same application ID (`com.afterword.meetings`) and the same signing key. Increase `versionCode` and `versionName`, share the new APK through the same approved private channel, then each tester opens it and taps **Install**. Android installs it over the prior version and keeps local data when package and key match.

The current local APK uses a different key from the older signed pilot APK. It cannot update an installation signed with that older key. Do not uninstall an older-key installation just to switch APKs unless its local meeting data has been exported or institute-approved backup is in place. The current APK is suitable for a clean install; a stable update channel requires the institute to choose and securely hold one release key for all future builds.

## Private GitHub path

The private repository workflow is configured to build Android and attach an APK to a private `pilot-*` prerelease after CI passes. That has not been activated: run [46717226450](https://github.com/dgexplores/afterword-meeting-recorder/actions/runs/46717226450) was rejected before runner startup because GitHub reported an account payment/spending-limit problem. Even after CI is restored, signing secrets must be checked to confirm that CI uses the release key selected by the institute. GitHub Release downloads would be available only to repository collaborators.

No app binaries are published to the Play Store or a public GitHub Release.
