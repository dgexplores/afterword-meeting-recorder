# Afterword 1.2.36 candidate notes

This engineering candidate is for synthetic-data evaluation and supervised review.

## Changes

- Recording recovery checks that copies match before removing duplicates. When copies differ or authentication fails, Afterword preserves the files for review.
- Startup cleanup now includes temporary language samples left after interruption.
- Added automated tests for matching, conflicting and corrupted encrypted recordings using simulated storage.

## Limits

Physical-device validation, Apple signing, hosted CI and institute approval remain open. The iOS Simulator archive is for compatible Mac simulators and cannot be installed on an iPhone. See [candidate evidence](CANDIDATE_1.2.36.md).
