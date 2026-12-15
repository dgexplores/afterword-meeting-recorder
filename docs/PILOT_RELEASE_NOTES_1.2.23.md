# Afterword 1.2.23 pilot candidate notes

This is an engineering preview for synthetic-data evaluation. It is not approved for real institute meetings, general distribution, or production use.

## What's new

- Recording notice acknowledgment is stored with the local meeting as a timestamp and participant roster. It records only the recorder's attestation; it does not establish individual participant consent and is not included in exports.
- Android and iOS candidate builds were produced from the same Expo/React Native codebase.

## Known limits

- No real Android or iPhone runtime validation was performed. No emulator or simulator was launched.
- iPhoneOS arm64 compiles without signing, but no installable iPhone package is available.
- GitHub hosted checks did not start because the account billing/spending limit blocked the jobs.
- Organization login, roles, shared workspace, central deletion, backup/restore, remote revocation, and cross-device sync are not implemented. The pilot data policy is device-only.
- Speech quality is not established for representative institute English, Hindi, Hinglish, accents, noise, or long recordings.
- The institute has not approved consent, retention/deletion, model rights, distribution, or incident procedures.

See [candidate evidence and checksums](CANDIDATE_1.2.23.md) and [organization readiness gates](PRODUCTION_READINESS.md).
