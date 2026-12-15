# Afterword 1.2.40 engineering candidate

The demo supports synthetic demonstrations. Organization deployment requires institute provisioning and approval.

## Changes

- Separate organization build with distinct application IDs and Android signing certificate.
- Offline Ed25519-signed enrollment binds an institute member to a random installation ID and expiry. The app checks the code before opening the library.
- Same-member renewal is available in Profile & privacy. An expired session can finish saving active work, then locks.
- Institute issuer tooling and a guarded local iPhone archive/export script are included.

## Limits

Enrollment does not verify the person on the device, remotely revoke access, synchronize data or enforce central policy. The institute must verify members before issuing codes and manage devices and key custody. See [enrollment and release](INSTITUTE_ENROLLMENT.md).

The downloadable demo has unrestricted access and is for synthetic data only. A real institute build requires institute-owned keys and approved signing. Physical-device tests, Apple signing and institute approvals remain open.
