#!/usr/bin/env bash
set -euo pipefail
export AFTERWORD_BUILD_AUDIENCE=organization
exec "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/build-local-candidate-v1.2.40.sh"
