# Afterword 1.2.12 work in progress

Version 1.2.12 / Android versionCode 25 / iOS build 25 is source work in progress. It has not been built, packaged, installed, or approved for pilot use. The latest downloadable package remains the v1.2.11 engineering candidate.

## Changes

- Improved the on-device extractive meeting brief. It now ranks a representative point for each speaker in each minute, recognizes more English, Hindi and Hinglish decision/action/question/risk/disagreement cues, and deduplicates category labels per source turn.
- Every brief item remains linked to its source transcript turn. The app does not infer action owners or add generated facts.

## Verification so far

- `npm run typecheck` passed after the summary change.
- No v1.2.12 native build, install, runtime smoke, or device validation has been completed yet.

## Gates carried forward

See [v1.2.11 candidate notes](CANDIDATE_1.2.11.md) and [current verification evidence](VERIFICATION.md). The unresolved gates include the iOS Cactus deployment-version mismatch, physical Android and iPhone checks, representative consented institute speech evaluation, institute privacy/model approval, and hosted CI access. Do not use either candidate for real institute meetings until these gates pass.
