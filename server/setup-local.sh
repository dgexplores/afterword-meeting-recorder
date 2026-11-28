#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
uv venv --allow-existing --python 3.12 .venv
uv pip install --python .venv/bin/python -r server/requirements.txt
mkdir -p server/models
base=https://github.com/k2-fsa/sherpa-onnx/releases/download
scratch="$(mktemp -d)"
trap 'rm -rf "$scratch"' EXIT
if [[ ! -s server/models/sherpa-onnx-pyannote-segmentation-3-0/model.onnx ]]; then
  curl -fLsS --retry 3 "$base/speaker-segmentation-models/sherpa-onnx-pyannote-segmentation-3-0.tar.bz2" -o "$scratch/segmentation.tar.bz2"
  tar xf "$scratch/segmentation.tar.bz2" -C server/models
fi
if [[ ! -s server/models/speaker.onnx ]]; then
  curl -fLsS --retry 3 "$base/speaker-recongition-models/3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx" -o "$scratch/speaker.onnx"
  mv "$scratch/speaker.onnx" server/models/speaker.onnx
fi
.venv/bin/python -c 'from faster_whisper.utils import download_model; download_model("base", output_dir="server/models/whisper")'
.venv/bin/python server/local.py --check
