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
# OpenAI Whisper's checkpoint URL embeds its expected SHA-256 in the path.
# Pin the full digest explicitly so a dependency update cannot silently change
# the base checkpoint used for a new release build.
WHISPER_BASE_SHA256 = "ed3a0b6b1c0edf879ad9b11b1af5a0e6ab5db9205f891f668f8b0e6c6326e34e"
WHISPER_BASE_EN_SHA256 = "25a8566e1d0c1e2231d1c762132cd20e0f96a85d16145c3a00adf5d1ac670ead"
SHRUTI_REVISION = "e5d9f8a8c8fa34c11e64fd0b7f6c6f7f96634efe"
SHRUTI_MODEL_URL = f"https://huggingface.co/udgamlabs/Shruti/resolve/{SHRUTI_REVISION}/shruti.cact"
SHRUTI_LICENSE_URL = f"https://huggingface.co/udgamlabs/Shruti/resolve/{SHRUTI_REVISION}/LICENSE"
SHRUTI_NOTICE_URL = f"https://huggingface.co/udgamlabs/Shruti/resolve/{SHRUTI_REVISION}/NOTICE"
SHRUTI_MODEL_SHA256 = "b189e954aaed4a9fd41acbad3ac05e486381e96325b22a4c695b9ea5153d7065"
SHRUTI_LICENSE_SHA256 = "cfc7749b96f63bd31c3c42b5c471bf756814053e847c10f3eb003417bc523d30"
SHRUTI_NOTICE_SHA256 = "4e2e035dfd9a58c597cb81e5d644635ce8fd2ebbd51e44cc22b8bc5bf4da8110"
SHRUTI_ONNX_REVISION = "77a3b4cdb7e3c80e7ba4dc814853c8474788df97"
SHRUTI_ONNX_BASE_URL = (
    f"https://huggingface.co/udgamlabs/Shruti-ONNX/resolve/{SHRUTI_ONNX_REVISION}/hi/sherpa-onnx"
)
SHRUTI_ONNX_FILES = {
    "preprocess.onnx": "859b1bac985a6c0a9bff5b0ee520779e5ed14adbdcbe9188c664d3e918fb2203",
    "encode.onnx": "7ea1ff910d43a70463bc1938cc8dc75438df851787de9bd0ada84c9d6e427754",
    "uncached_decode.onnx": "e28312e760ac79dad7e28046ba4dabfb9b1adb6d8b01bef8059bd9c71b5242be",
    "cached_decode.onnx": "5bf4a6cd95a15bea7506f1bc6c159a42c4ef9a8ed3fc1239e66ee19de4e1b0b3",
    "tokens.txt": "7dde32df5c450b1cc7440bd614625d9ba57aaedcb9c6d4dc0e3fedbca2f116c8",
}
CACTUS_RUNTIME_LICENSE = ROOT / "modules" / "afterword-audio" / "android" / "src" / "main" / "cpp" / "cactus" / "vendor" / "LICENSE"
IOS_OUTPUT = OUTPUT.with_name("AfterwordOfflineModelPack.tar.ios.bz2")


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
        # A dedicated English checkpoint is used only for short English clips.
        # It avoids the multilingual model's severe short-utterance hallucination
        # observed in both Android and iOS smoke runs.
        import whisper
        base_en_url = whisper._MODELS["base.en"]
        cache = pathlib.Path.home() / ".cache" / "whisper"
        cache.mkdir(parents=True, exist_ok=True)
        fetch_verified(base_en_url, cache / "base.en.pt", WHISPER_BASE_EN_SHA256)
        subprocess.run([sys.executable, str(exporter), "--model", "base.en"], cwd=export, check=True)

        pack = temp / "AfterwordOfflineModels"
        whisper_dir = pack / "afterword-whisper-base-attention"
        whisper_dir.mkdir(parents=True)
        for filename in ("base-encoder.int8.onnx", "base-decoder.int8.onnx", "base-tokens.txt"):
            shutil.copy2(export / filename, whisper_dir / filename)
        whisper_en_dir = pack / "afterword-whisper-base-en-attention"
        whisper_en_dir.mkdir(parents=True)
        for filename in ("base.en-encoder.int8.onnx", "base.en-decoder.int8.onnx", "base.en-tokens.txt"):
            shutil.copy2(export / filename, whisper_en_dir / filename)
        encoder_onnx = onnx.load(str(whisper_dir / "base-encoder.int8.onnx"), load_external_data=False)
        decoder_onnx = onnx.load(str(whisper_dir / "base-decoder.int8.onnx"), load_external_data=False)
        if not any(item.key == "version" and item.value == "2" for item in encoder_onnx.metadata_props):
            raise RuntimeError("Whisper encoder metadata does not declare the attention-enabled model format.")
        if "cross_attention_weights" not in {output.name for output in decoder_onnx.graph.output}:
            raise RuntimeError("Whisper decoder export is missing cross-attention outputs for word alignment.")

        fetch_verified(SHRUTI_MODEL_URL, pack / "shruti.cact", SHRUTI_MODEL_SHA256)
        fetch_verified(SHRUTI_LICENSE_URL, pack / "SHRUTI-LICENSE.txt", SHRUTI_LICENSE_SHA256)
        fetch_verified(SHRUTI_NOTICE_URL, pack / "SHRUTI-NOTICE.txt", SHRUTI_NOTICE_SHA256)
        shutil.copy2(CACTUS_RUNTIME_LICENSE, pack / "CACTUS-RUNTIME-LICENSE.txt")
        shruti_onnx_dir = pack / "afterword-shruti-hi-moonshine"
        shruti_onnx_dir.mkdir()
        for filename, digest in SHRUTI_ONNX_FILES.items():
            fetch_verified(f"{SHRUTI_ONNX_BASE_URL}/{filename}", shruti_onnx_dir / filename, digest)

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
                "OpenAI Whisper base multilingual, Sherpa ONNX attention export, int8 for multilingual meetings",
                "OpenAI Whisper base.en, Sherpa ONNX attention export, int8 for short English clips",
                "Udgam Labs Shruti Hindi, pinned Apache-2.0 Cactus Whistle model for Hindi, English and Hinglish",
                "Udgam Labs Shruti Hindi Sherpa ONNX Moonshine pack for iOS Hindi and Hinglish",
            ],
            "languages": ["Hindi in Devanagari with English in Latin script", "English-only transcription"],
            "wordTiming": "Cactus word timestamps on Android Shruti; Moonshine window timing on iOS Hindi; cross-attention alignment and DTW token start times for Whisper",
            "shrutiRevision": SHRUTI_REVISION,
            "shrutiModelSha256": SHRUTI_MODEL_SHA256,
            "shrutiEngine": "Cactus 4.1.0 native runtime; Apache-2.0",
            "shrutiOnnxRevision": SHRUTI_ONNX_REVISION,
            "shrutiOnnxFilesSha256": SHRUTI_ONNX_FILES,
            "shrutiOnnxRuntime": "Sherpa ONNX 1.13.8 Moonshine API",
            "speakerSeparation": "Pyannote segmentation 3.0 and 3D-Speaker ERes2Net base",
            "speakerModelChecksums": {
                pathlib.PurePosixPath(EMBEDDING).name: EMBEDDING_SHA256,
                pathlib.PurePosixPath(SEGMENTATION).name: SEGMENTATION_SHA256,
            },
            "privateRecordingData": "none; only public model weights are included",
            "exportScriptCommit": "k2-fsa/sherpa-onnx@64754d7a242107e4c570ac7eec4ab866ac52e2e7",
        }, indent=2) + "\n")
        (pack / "MODEL-LICENSES.txt").write_text(
            "Whisper base weights: OpenAI Whisper, MIT License; https://github.com/openai/whisper/blob/main/LICENSE\n"
            "Whisper base.en weights: OpenAI Whisper, MIT License; https://github.com/openai/whisper/blob/main/LICENSE\n"
            "Whisper ONNX exporter/runtime: sherpa-onnx, Apache License 2.0; https://github.com/k2-fsa/sherpa-onnx/blob/master/LICENSE\n"
            f"Shruti model: Udgam Labs, Apache License 2.0; pinned revision {SHRUTI_REVISION}; https://huggingface.co/udgamlabs/Shruti\n"
            "Cactus native runtime: Cactus Compute, Apache License 2.0; https://huggingface.co/Cactus-Compute/cactus\n"
            "Shruti attribution and upstream Apache notices are included as SHRUTI-NOTICE.txt and SHRUTI-LICENSE.txt.\n"
            "Speaker segmentation weights: pyannote/segmentation-3.0, MIT License; https://huggingface.co/pyannote/segmentation-3.0\n"
            "Speaker embedding weights: 3D-Speaker ERes2Net, Apache License 2.0; https://github.com/modelscope/3D-Speaker/blob/main/LICENSE\n"
            "The Shruti publisher describes its training sources as commercially usable. Its notice lists MUCS 2021 with CC-BY-4.0 on a rehosted card while identifying the original corpus as CC-BY-SA-4.0, and reports gated Vaani access with a commercial-use option. The institute must review the exact training-data provenance and distribution terms before wider use. See docs/MODEL_GOVERNANCE.md.\n"
            "The app generates this pack from the upstream checkpoint and model assets; no meeting recordings are included.\n"
        )

        def write_archive(output: pathlib.Path, excluded: set[str]) -> None:
            excluded_paths = {pathlib.PurePosixPath(name) for name in excluded}

            def include_member(member: tarfile.TarInfo) -> tarfile.TarInfo | None:
                relative = pathlib.PurePosixPath(member.name).relative_to(pack.name)
                if any(relative == name or name in relative.parents for name in excluded_paths):
                    return None
                return member

            with tarfile.open(output, "w:bz2", compresslevel=9) as archive:
                archive.add(pack, arcname=pack.name, filter=include_member)

        # Android continues to use the smaller native Cactus model. The iOS
        # variant replaces that incompatible native runtime payload with the
        # publisher's verified Moonshine ONNX pack.
        write_archive(OUTPUT, {"afterword-shruti-hi-moonshine"})
        write_archive(IOS_OUTPUT, {"shruti.cact", "CACTUS-RUNTIME-LICENSE.txt"})

    digest = hashlib.sha256(OUTPUT.read_bytes()).hexdigest()
    print(f"Created {OUTPUT} ({OUTPUT.stat().st_size:,} bytes)")
    print(f"SHA-256 {digest}")
    ios_digest = hashlib.sha256(IOS_OUTPUT.read_bytes()).hexdigest()
    print(f"Created {IOS_OUTPUT} ({IOS_OUTPUT.stat().st_size:,} bytes)")
    print(f"SHA-256 {ios_digest}")


if __name__ == "__main__":
    main()
