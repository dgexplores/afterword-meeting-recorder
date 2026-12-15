#!/usr/bin/env bash
set -euo pipefail

repo_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
revision="$(git -C "$repo_root" rev-parse --verify "${1:-HEAD}^{commit}")"
node_version="$(node --version)"
if [[ "$(node -p 'Number(process.versions.node.split(".")[0])')" -lt 24 ]]; then
  echo 'Node 24 or newer is required, matching the hosted checks.' >&2
  exit 1
fi
report_dir="$repo_root/dist/local-ci/$revision/$(date -u +%Y%m%dT%H%M%SZ)-$$"
mkdir -p "$report_dir"
workspace="$(mktemp -d "${TMPDIR:-/tmp}/afterword-ci.XXXXXX")"
finish() {
  local result=$?
  trap - EXIT
  node - "$report_dir/report.json" "$revision" "$node_version" "$result" <<'NODE'
const fs = require('node:fs');
const [file, revision, node, exitCode] = process.argv.slice(2);
fs.writeFileSync(file, JSON.stringify({
  revision, node, exitCode: Number(exitCode), status: Number(exitCode) === 0 ? 'passed' : 'failed',
  finishedAt: new Date().toISOString(),
  scope: 'Clean source checks only. Native builds and device validation are separate.'
}, null, 2) + '\n');
NODE
  rm -rf "$workspace"
  echo "Local CI evidence: $report_dir"
  exit "$result"
}
trap finish EXIT

exec > >(tee "$report_dir/checks.log") 2>&1
echo "Checking committed source $revision with Node $node_version"
git -C "$repo_root" archive "$revision" | tar -x -C "$workspace"
cd "$workspace"
export CI=1
npm ci
npm audit
npx expo-doctor
npm run typecheck
npm test
echo 'Clean source checks passed.'
