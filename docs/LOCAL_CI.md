# Local source verification

The local check runs against a committed Git revision in a temporary directory. It uses Node 24 or newer, installs the lockfile dependencies, and runs the dependency audit, Expo Doctor, TypeScript and the automated suite. It does not upload source or meeting data.

From the repository root, run `bash tools/run-local-ci.sh` to check HEAD. Pass a commit or tag as the first argument to check another revision.

The report and command log are saved under `dist/local-ci/<commit>/<timestamp>/`. The report records the revision, Node version, exit code and scope. The temporary checkout is removed on exit. Failed checks return a nonzero exit code and retain their logs.

Native Release builds and artifact verification use `tools/build-local-candidate-v1.2.36.sh` on the configured Mac. Physical device behavior, signing for iPhone distribution and institute approval require separate evidence. Hosted GitHub checks remain useful when the account can run them.

The [recorded source check](evidence/local-ci-929483e.json) passed 19 tests at revision `929483e5c432f1bed9f718b5d3638e08db57fb45`. The full command log stays on the build Mac.
