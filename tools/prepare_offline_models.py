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
import time
import urllib.parse

import onnx


ROOT = pathlib.Path(__file__).resolve().parents[1]
EXPORTER = ROOT / "tools" / "whisper" / "export-onnx-with-attention.py"
OUTPUT = ROOT / "assets" / "generated" / "AfterwordOfflineModelPack.tar.bz2"
MODEL_BASE = "https://github.com/k2-fsa/sherpa-onnx/releases/download"
SEGMENTATION = f"{MODEL_BASE}/speaker-segmentation-models/sherpa-onnx-pyannote-segmentation-3-0.tar.bz2"
SEGMENTATION_SHA256 = "24615ee884c897d9d2ba09bb4d30da6bb1b15e685065962db5b02e76e4996488"
EMBEDDING = f"{MODEL_BASE}/speaker-recongition-models/3dspeaker_speech_eres2net_base_sv_zh-cn_3dspeaker_16k.onnx"
EMBEDDING_SHA256 = "f1ee61be04000b50392a63442e5dd9feaea7e81dddd494d3647cf1c3d88a1498"
HINGLISH_REVISION = "9721eb71eea141fae0982cfcdb9dd2e3d4953c4a"
HINGLISH_BASE = f"https://huggingface.co/parismitaglobalsolutions/indicconformer-sherpa-onnx/resolve/{HINGLISH_REVISION}/hi-hinglish-swift"
HINGLISH_FILES = {
    "base-hinglish-encoder.int8.onnx": ("encoder.int8.onnx", "817f10919051ba8c784935a54da22683fceefd45a8c3547e68369204fc36c5ff"),
    "base-hinglish-decoder.int8.onnx": ("decoder.int8.onnx", "19e88530a38a00af1744bc2c9340e72d4687f017e19b37b1b6c69c2b5128fc12"),
    "base-hinglish-tokens.txt": ("tokens.txt", "b34b360dbb493e781e479794586d661700670d65564001f23024971d1f2fa126"),
}
# OpenAI Whisper's checkpoint URL embeds its expected SHA-256 in the path.
# Pin the full digest explicitly so a dependency update cannot silently change
# the base checkpoint used for a new release build.
WHISPER_BASE_SHA256 = "ed3a0b6b1c0edf879ad9b11b1af5a0e6ab5db9205f891f668f8b0e6c6326e34e"


def pin_whisper_base_checkpoint() -> None:
    import whisper

    checkpoint_url = whisper._MODELS["base"]
    checkpoint_hash = urllib.parse.urlparse(checkpoint_url).path.split("/")[-2]
    if checkpoint_hash != WHISPER_BASE_SHA256:
        raise RuntimeError(f"The configured Whisper base checkpoint is not pinned to the approved SHA-256: {checkpoint_hash}")
    checkpoint = pathlib.Path(whisper._download(checkpoint_url, str(pathlib.Path.home() / ".cache" / "whisper"), False))
    digest = hashlib.sha256(checkpoint.read_bytes()).hexdigest()
    if digest != WHISPER_BASE_SHA256:
        raise RuntimeError(f"Whisper base checkpoint checksum mismatch: {digest}")


def fetch(url: str, path: pathlib.Path) -> None:
    command = ["curl", "--fail", "--location", "--silent", "--show-error"]
    result = subprocess.run([*command, url, "--output", str(path)], check=False)
    if result.returncode == 0:
        return

    # GitHub's cached release-asset redirect can outlive its signed URL in CI.
    # A unique query string requests a fresh redirect instead of retrying the
    # same expired CDN link.
    if "github.com/k2-fsa/sherpa-onnx/releases/" not in url:
        result.check_returncode()
    separator = "&" if "?" in url else "?"
    fresh_url = f"{url}{separator}afterword_cache_bust={time.time_ns()}"
    subprocess.run([*command, fresh_url, "--output", str(path)], check=True)


def fetch_verified(url: str, path: pathlib.Path, expected_sha256: str) -> None:
    fetch(url, path)
    digest = hashlib.sha256(path.read_bytes()).hexdigest()
    if digest != expected_sha256:
        raise RuntimeError(f"Checksum mismatch for {path.name}: {digest}")


def main() -> None:
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    pin_whisper_base_checkpoint()
    with tempfile.TemporaryDirectory(prefix="afterword-models-") as temp_name:
        temp = pathlib.Path(temp_name)
        export = temp / "export"
        export.mkdir()
        exporter = export / EXPORTER.name
        shutil.copy2(EXPORTER, exporter)
        shutil.copy2(ROOT / "tools" / "whisper" / "export-onnx.py", export / "export_onnx.py")
        subprocess.run([sys.executable, str(exporter), "--model", "base"], cwd=export, check=True)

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
        for filename, (source_name, digest) in HINGLISH_FILES.items():
            fetch_verified(f"{HINGLISH_BASE}/{source_name}", hinglish_dir / filename, digest)
        hinglish_encoder = onnx.load(str(hinglish_dir / "base-hinglish-encoder.int8.onnx"), load_external_data=False)
        hinglish_decoder = onnx.load(str(hinglish_dir / "base-hinglish-decoder.int8.onnx"), load_external_data=False)
        if not any(item.key == "version" and item.value == "2" for item in hinglish_encoder.metadata_props):
            raise RuntimeError("Whisper Hinglish encoder metadata does not declare the attention-enabled model format.")
        if "cross_attention_weights" not in {output.name for output in hinglish_decoder.graph.output}:
            raise RuntimeError("Whisper Hinglish decoder export is missing cross-attention outputs for word alignment.")

        segmentation_archive = temp / "speaker-segmentation.tar.bz2"
        fetch_verified(SEGMENTATION, segmentation_archive, SEGMENTATION_SHA256)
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
        fetch_verified(EMBEDDING, embedding_dir / pathlib.PurePosixPath(EMBEDDING).name, EMBEDDING_SHA256)

        (pack / "MODEL-INFO.json").write_text(json.dumps({
            "recognizers": [
                "OpenAI Whisper base multilingual, Sherpa ONNX attention export, int8 for English-only mode",
                f"Oriserve Whisper-Hindi2Hinglish-Swift, Apache 2.0, preconverted int8 ONNX with attention, pinned export revision {HINGLISH_REVISION} for adaptive and Hindi modes",
            ],
            "languages": ["adaptive Hindi-English Hinglish transcription (Roman Hindi + English)", "English-only transcription"],
            "wordTiming": "cross-attention alignment and DTW token start times for both recognizers",
            "speakerSeparation": "Pyannote segmentation 3.0 and 3D-Speaker ERes2Net base",
            "speakerModelChecksums": {
                pathlib.PurePosixPath(EMBEDDING).name: EMBEDDING_SHA256,
                pathlib.PurePosixPath(SEGMENTATION).name: SEGMENTATION_SHA256,
            },
            "privateRecordingData": "none; only public model weights are included",
            "exportScriptCommit": "k2-fsa/sherpa-onnx@64754d7a242107e4c570ac7eec4ab866ac52e2e7",
        }, indent=2) + "\n")
        (pack / "MODEL-LICENSES.txt").write_text(
            "Whisper base weights: OpenAI Whisper, MIT License.\n"
            "Whisper ONNX exporter: sherpa-onnx, Apache License 2.0.\n"
            "Hinglish Whisper weights: Oriserve Whisper-Hindi2Hinglish-Swift, Apache License 2.0; ONNX export from parismitaglobalsolutions/indicconformer-sherpa-onnx.\n"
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
