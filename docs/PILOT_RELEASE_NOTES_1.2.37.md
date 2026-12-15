# Afterword 1.2.37 candidate notes

This engineering candidate is for synthetic-data evaluation and supervised review.

## Changes

- Open a saved meeting and select Show audio player to listen before processing or when no transcript is available.
- Playback releases its temporary decrypted file when the player closes. Tests cover preparation, cancellation and cleanup.

## Limits

Physical-device recording, playback and accessibility checks remain open. The iOS Simulator archive is for compatible Mac simulators and cannot be installed on an iPhone. Apple signing, hosted CI and institute approval remain outstanding. See [candidate evidence](CANDIDATE_1.2.37.md).
