# Local source verification

The local check runs against a committed Git revision in a temporary directory. It uses Node 24 or newer, installs the lockfile dependencies, and runs the dependency audit, Expo Doctor, TypeScript and the automated suite. It does not upload source or meeting data.

From the repository root, run `bash tools/run-local-ci.sh` to check HEAD. Pass a commit or tag as the first argument to check another revision.

The report and command log are saved under `dist/local-ci/<commit>/<timestamp>/`. The report records the revision, Node version, exit code and scope. The temporary checkout is removed on exit. Failed checks return a nonzero exit code and retain their logs.

Native Release builds and artifact verification use `tools/build-local-candidate-v1.2.43.sh` on the configured Mac. Physical device behavior, signing for iPhone distribution and institute approval require separate evidence. Hosted GitHub checks remain useful when the account can run them.

The [recorded source check](evidence/local-ci-3f2f2e0.json) passed 48 tests at revision `3f2f2e04bb05a7a63d73b8bd6e3c99d38811a718`. The full command log stays on the build Mac.
