# Afterword 1.2.41 engineering candidate

## Changes

- Enrollment checks now reject an existing library when its member assignment is missing.
- A missing installation ID alongside existing enrollment or library state locks access instead of silently creating a new identity.
- Storage failures, corrupted clock state and same-member renewal are covered by automated tests.

## Limits

The demo supports synthetic demonstrations only. The separate organization build requires institute-owned signing and enrollment keys. Offline enrollment does not verify the person on the device, remotely revoke access, synchronize data or enforce central policy.

See [institute enrollment](INSTITUTE_ENROLLMENT.md) and [production readiness](PRODUCTION_READINESS.md). Physical-device checks, signed iPhone distribution and institute approval remain open.
