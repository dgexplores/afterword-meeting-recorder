#!/usr/bin/env python3
"""Build the fully bundled, multilingual, word-timed on-device speech pack."""

from __future__ import annotations

import hashlib
import json
import pathlib
import shutil
import subprocess
import sys
import tarfile
import tempfile

import onnx


ROOT = pathlib.Path(__file__).resolve().parents[1]
EXPORTER = ROOT / "tools" / "whisper" / "export-onnx-with-attention.py"
HINGLISH_CONVERTER = ROOT / "tools" / "convert_hinglish_whisper.py"
OUTPUT = ROOT / "assets" / "generated" / "AfterwordOfflineModelPack.tar.bz2"
MODEL_BASE = "https://github.com/k2-fsa/sherpa-onnx/releases/download"
SEGMENTATION = f"{MODEL_BASE}/speaker-segmentation-models/sherpa-onnx-pyannote-segmentation-3-0.tar.bz2"
EMBEDDING = f"{MODEL_BASE}/speaker-recongition-models/3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx"


def fetch(url: str, path: pathlib.Path) -> None:
    subprocess.run(["curl", "--fail", "--location", "--silent", "--show-error", url, "--output", str(path)], check=True)


def main() -> None:
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix="afterword-models-") as temp_name:
        temp = pathlib.Path(temp_name)
        export = temp / "export"
        export.mkdir()
        exporter = export / EXPORTER.name
        shutil.copy2(EXPORTER, exporter)
        shutil.copy2(ROOT / "tools" / "whisper" / "export-onnx.py", export / "export_onnx.py")
        hinglish_converter = export / HINGLISH_CONVERTER.name
        shutil.copy2(HINGLISH_CONVERTER, hinglish_converter)
        subprocess.run([sys.executable, str(exporter), "--model", "base"], cwd=export, check=True)
        subprocess.run([sys.executable, str(hinglish_converter), "--output", "base-hinglish.pt"], cwd=export, check=True)
        subprocess.run([sys.executable, str(exporter), "--model", "base-hinglish"], cwd=export, check=True)

        pack = temp / "AfterwordOfflineModels"
        whisper_dir = pack / "afterword-whisper-base-attention"
        whisper_dir.mkdir(parents=True)
        for filename in ("base-encoder.int8.onnx", "base-decoder.int8.onnx", "base-tokens.txt"):
            shutil.copy2(export / filename, whisper_dir / filename)
        encoder_onnx = onnx.load(str(whisper_dir / "base-encoder.int8.onnx"), load_external_data=False)
        decoder_onnx = onnx.load(str(whisper_dir / "base-decoder.int8.onnx"), load_external_data=False)
        if not any(item.key == "version" and item.value == "2" for item in encoder_onnx.metadata_props):
            raise RuntimeError("Whisper encoder metadata does not declare the attention-enabled model format.")
        if "cross_attention_weights" not in {output.name for output in decoder_onnx.graph.output}:
            raise RuntimeError("Whisper decoder export is missing cross-attention outputs for word alignment.")

        hinglish_dir = pack / "afterword-whisper-base-hinglish-attention"
        hinglish_dir.mkdir(parents=True)
        for filename in ("base-hinglish-encoder.int8.onnx", "base-hinglish-decoder.int8.onnx", "base-hinglish-tokens.txt"):
            shutil.copy2(export / filename, hinglish_dir / filename)
        hinglish_encoder = onnx.load(str(hinglish_dir / "base-hinglish-encoder.int8.onnx"), load_external_data=False)
        hinglish_decoder = onnx.load(str(hinglish_dir / "base-hinglish-decoder.int8.onnx"), load_external_data=False)
        if not any(item.key == "version" and item.value == "2" for item in hinglish_encoder.metadata_props):
            raise RuntimeError("Whisper Hinglish encoder metadata does not declare the attention-enabled model format.")
        if "cross_attention_weights" not in {output.name for output in hinglish_decoder.graph.output}:
            raise RuntimeError("Whisper Hinglish decoder export is missing cross-attention outputs for word alignment.")

        segmentation_archive = temp / "speaker-segmentation.tar.bz2"
        fetch(SEGMENTATION, segmentation_archive)
        segmentation_extract = temp / "segmentation"
        segmentation_extract.mkdir()
        with tarfile.open(segmentation_archive, "r:bz2") as archive:
            archive.extractall(segmentation_extract, filter="data")
        segmentation_model = next(segmentation_extract.rglob("model.int8.onnx"), None)
        if segmentation_model is None:
            segmentation_model = next(segmentation_extract.rglob("model.onnx"), None)
        if segmentation_model is None:
            raise RuntimeError("The speaker segmentation archive had no ONNX model.")
        segmentation_dir = pack / "afterword-speaker-segmentation"
        segmentation_dir.mkdir()
        shutil.copy2(segmentation_model, segmentation_dir / segmentation_model.name)

        embedding_dir = pack / "afterword-speaker-embedding"
        embedding_dir.mkdir()
        fetch(EMBEDDING, embedding_dir / pathlib.PurePosixPath(EMBEDDING).name)

        (pack / "MODEL-INFO.json").write_text(json.dumps({
            "recognizers": [
                "OpenAI Whisper base multilingual, Sherpa ONNX attention export, int8 for English-only mode",
                "Whisper Base Hinglish (English instruction language prompt), pinned MIT checkpoint, Sherpa ONNX attention export, int8 for adaptive and Hindi modes",
            ],
            "languages": ["adaptive Hindi-English Hinglish transcription (Roman Hindi + English)", "English-only transcription"],
            "wordTiming": "cross-attention alignment and DTW token start times for both recognizers",
            "speakerSeparation": "Pyannote segmentation 3.0 and 3D-Speaker ERes2Net base",
            "privateRecordingData": "none; only public model weights are included",
            "exportScriptCommit": "k2-fsa/sherpa-onnx@64754d7a242107e4c570ac7eec4ab866ac52e2e7",
        }, indent=2) + "\n")
        (pack / "MODEL-LICENSES.txt").write_text(
            "Whisper base weights: OpenAI Whisper, MIT License.\n"
            "Whisper ONNX exporter: sherpa-onnx, Apache License 2.0.\n"
            "Hinglish Whisper checkpoint: MIT License; see https://huggingface.co/abhishekgautamm/whisper-base-hinglish.\n"
            "Speaker segmentation weights: pyannote/segmentation-3.0, MIT License.\n"
            "Speaker embedding weights: 3D-Speaker ERes2Net, Apache License 2.0.\n"
            "The app generates this pack from the upstream checkpoint and model assets; no meeting recordings are included.\n"
        )

        with tarfile.open(OUTPUT, "w:bz2", compresslevel=9) as archive:
            archive.add(pack, arcname=pack.name)

    digest = hashlib.sha256(OUTPUT.read_bytes()).hexdigest()
    print(f"Created {OUTPUT} ({OUTPUT.stat().st_size:,} bytes)")
    print(f"SHA-256 {digest}")


if __name__ == "__main__":
    main()
