## Private institute pilot preview

This is a **prerelease** for evaluation with synthetic sample meetings. It is not an app-store release and is not ready for confidential institute meetings until the institute approves participant consent, data retention, and device access rules.

### Included assets

- **Android universal APK:** install directly on compatible Android phones. This release is signed with the repository's stable pilot signing key, so later pilot APKs built by this workflow can update it in place. Keep the key backed up; never distribute the keystore itself.
- **iOS Simulator app:** for compatible Mac iOS Simulators only. It cannot be installed on a physical iPhone. iPhone distribution needs Apple signing and an approved route.
- **Source archive** and **SHA-256 manifest** for the tagged source.
- **Narrated, captioned workflow pitch**, its workflow-map poster, and a clean silent screen preview, all using synthetic sample content.

Android signing certificate SHA-256: `abd1d014fcaa16027475109368b15e4821deb93ad8b67eac9bea7be563e6d411`.

### Pilot boundaries

Profiles are device-local labels, not institute accounts. There is no online login, shared meeting library, or team permission management. Recording, transcription, diarization, notes and storage run on the device; no processor endpoint or internet connection is required. Sharing is an explicit choice from the phone's share sheet. Confirm participant consent, retention, device backup, and access rules with the institute before using real meetings.

### Updating Android

Download the new APK from a later `pilot-*` prerelease and install it over the existing app. Android requires the same application ID and signing key. The signing key is held in GitHub Actions Secrets and backed up outside the repository on the release Mac; do not rotate or delete it casually. For organization use, transfer the key to institute-approved signing custody before wider distribution.
