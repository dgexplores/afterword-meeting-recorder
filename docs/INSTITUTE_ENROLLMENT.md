# Institute enrollment and release

Afterword can restrict access to a device-local library using an institute-signed enrollment code. This is an offline installation credential. It does not verify a person's identity on the phone, provide remote revocation, sync meetings, or enforce fleet policy. The institute must verify the requester before issuing a code. A copied or compromised device, rooted OS, modified app, or compromised signing key can defeat the local boundary. Use managed, passcode-protected devices and approved app distribution.

## Build modes

The normal candidate script explicitly builds a **demo** with no institute access restriction. It is for synthetic data. A direct release build with no configured mode locks access. Development builds default to demo. The organization build script requires an institute ID, Ed25519 public key and approved Android signing credentials. It writes a separate `dist/afterword-v1.2.42-organization-candidate/` directory. It never uploads artifacts. Its iPhoneOS output remains unsigned and the Simulator archive cannot install on an iPhone.

## Issuer custody

An authorized institute administrator creates and stores an encrypted Ed25519 PKCS#8 private key outside the repository, preferably in institute-managed key custody. Keep a protected recovery copy and document rotation. Never put the private key or passphrase in Git, the app, chat, or a shell command argument. A local OpenSSL example follows.

```sh
openssl genpkey -algorithm ED25519 -aes-256-cbc -out /secure/location/afterword-issuer.pem
```

The command prompts for a passphrase. For issuance, supply the passphrase through a protected environment in the administrator session, then unset it. Do not save it in a project environment file. The tool requires encrypted PKCS#8.

```sh
read -s 'AFTERWORD_ISSUER_PASSPHRASE?Issuer passphrase: '
export AFTERWORD_ISSUER_PASSPHRASE
node tools/issue-enrollment.mjs --key /secure/location/afterword-issuer.pem --public-key
```

The output is the 64-character lowercase hex public key. The public key and institute ID are included in the app. The private key never enters the build.

## Build and verify

Set `EXPO_PUBLIC_ORG_ID` to the institute's stable identifier and `EXPO_PUBLIC_ORG_PUBLIC_KEY` to the public key. IDs use ASCII letters, digits, dots, underscores and hyphens, with a letter or digit first and a maximum of 64 characters.

Set `AFTERWORD_ORG_KEYSTORE_PATH`, `AFTERWORD_ORG_KEYSTORE_PASSWORD`, `AFTERWORD_ORG_KEY_ALIAS`, `AFTERWORD_ORG_KEY_PASSWORD` and `AFTERWORD_ORG_CERT_SHA256` in the protected build session. The certificate digest must be the institute-approved lowercase SHA-256 hex digest. Do not paste passwords into source or command history.

```sh
bash tools/build-organization-candidate-v1.2.42.sh
```

The organization build uses `com.afterword.meetings.institute` as its Android application ID and iOS bundle ID, separate from the demo sandbox. The build requires a distinct institute Android signing certificate, validates the public key, signs Android using the supplied key, checks the certificate and confirms the configured public key is present in both bundles. Register the institute bundle ID with the Apple team before signing an iPhone build. Record the artifact hashes and signing certificate in the institute release record. The verification is static. Physical-device tests and institute approval are still required. Configure Apple team signing and an approved iPhone distribution method separately.

## Enroll a device

1. Install the organization build using approved distribution. The locked screen shows a random installation ID stored in the device secure store.
2. Verify the requester against the institute's membership process. Send only the installation ID to the authorized issuer through an approved channel.
3. Issue a short-lived code with an opaque member ID and the approved validity period from 1 to 365 days.

```sh
node tools/issue-enrollment.mjs --key /secure/location/afterword-issuer.pem \\
  --org institute-id --member member-id --device INSTALLATION_ID --days 30
```

4. Deliver the code privately to the verified member. Paste it into the activation screen. The app checks the signature, institute, installation ID, expiry and a locally recorded clock high-water mark before opening the library.
5. Renew before expiry in Profile & privacy by pasting a new code for the same member and installation ID. A different member cannot take over the local library through renewal. An expired session locks after any active recording or processing completes. The app blocks new recordings and sharing during that completion window.

There is no online revocation list. A removed member may retain access until the code expires or IT wipes the managed device. The clock check is a local deterrent and cannot protect a compromised device. A reinstall may retain Keychain items on iOS. Secure-store loss can require re-enrollment and can also make the existing encrypted library inaccessible. Follow the institute's device-return and wipe procedure. Enrollment is separate from backup, consent and retention approval.

When rotating the issuer key, ship an approved build with the new public key and reissue codes. Existing builds continue to trust the old key until removed from managed devices. Keep an inventory of deployed versions. The app does not provide central audit, emergency revocation or shared meeting access.

## Signed iPhone export

An authorized Apple team must register `com.afterword.meetings.institute`, install the matching signing identity and provisioning profile, and approve the distribution method. The separate signing script archives and exports locally. It refuses upload destinations and App Store methods. It requires the organization public configuration above plus `AFTERWORD_APPLE_TEAM_ID`, `AFTERWORD_APPLE_PROFILE` and `AFTERWORD_IOS_EXPORT_OPTIONS_PLIST`. The approved export options must explicitly set `destination` to `export`, use the same `teamID`, and select an internal method supported by the installed Xcode.

```sh
bash tools/sign-organization-iphone-v1.2.42.sh
```

The script verifies the exported app signature, bundle ID, version and embedded profile team before writing a checksum. It does not upload or install the IPA. The Apple signing and export path needs validation with the institute's real credentials. Keep the archive and IPA in the approved release store.

If enrollment state is missing while the encrypted library key still exists, the app locks access and directs the user to IT. It will not bind an existing library to a new member. Follow the approved managed-device recovery or wipe procedure.

## Signed iPhone export checks

The internal iPhone export script checks the IPA signature, bundle and build identifiers, team, profile expiration, explicit application identifier, signed team entitlements, and membership of the signing certificate in the provisioning profile. It also checks the JavaScript bundle for the configured institute ID and public key. The script exports locally and does not upload or install the app. These checks have fixture coverage for the profile validator. A real signed export and physical-device validation remain necessary.
