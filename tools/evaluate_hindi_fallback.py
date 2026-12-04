#!/usr/bin/env python3
"""Evaluate bundled Whisper Base on a pinned sample of FLEURS Hindi validation."""
from __future__ import annotations

import argparse
import json
import pathlib
import ssl
import tarfile
import urllib.request
import unicodedata

import numpy as np
import soundfile as sf
import sherpa_onnx

DATASET_REVISION = "70bb2e84b976b7e960aa89f1c648e09c59f894dd"
DATASET_URL = (
    "https://datasets-server.huggingface.co/rows?dataset=google%2Ffleurs"
    "&config=hi_in&split=validation&offset=0&length={count}"
)
MODEL_PACK = pathlib.Path("assets/generated/AfterwordOfflineModelPack.tar.bz2")
MODEL_DIRECTORY_NAME = "AfterwordOfflineModels/afterword-whisper-base-attention"


def normalize(text: str) -> list[str]:
    text = unicodedata.normalize("NFKC", text).lower()
    chars = []
    for char in text:
        category = unicodedata.category(char)
        chars.append(char if category[0] in ("L", "N", "M") or char.isspace() else " ")
    return " ".join("".join(chars).split()).split()


def edit_distance(reference: list[str], hypothesis: list[str]) -> int:
    previous = list(range(len(hypothesis) + 1))
    for index, ref_word in enumerate(reference, start=1):
        current = [index]
        for column, hyp_word in enumerate(hypothesis, start=1):
            current.append(min(
                current[-1] + 1,
                previous[column] + 1,
                previous[column - 1] + (ref_word != hyp_word),
            ))
        previous = current
    return previous[-1]


def fetch_rows(count: int) -> list[dict]:
    context = ssl.create_default_context()
    request = urllib.request.Request(DATASET_URL.format(count=count), headers={"User-Agent": "Afterword-model-evaluation/1"})
    with urllib.request.urlopen(request, context=context, timeout=45) as response:
        payload = json.load(response)
    rows = [item["row"] for item in payload["rows"]]
    for row in rows:
        audio_url = row["audio"][0]["src"]
        if f"/--/{DATASET_REVISION}/--/hi_in/validation/" not in audio_url:
            raise RuntimeError("FLEURS validation data revision changed; update the pin and review new evidence before scoring.")
    return rows


def install_model_pack(work_directory: pathlib.Path) -> pathlib.Path:
    model_directory = work_directory / MODEL_DIRECTORY_NAME
    if (model_directory / "base-encoder.int8.onnx").is_file():
        return model_directory
    if not MODEL_PACK.is_file():
        raise FileNotFoundError(f"Missing {MODEL_PACK}; run the normal model-pack build first.")
    with tarfile.open(MODEL_PACK, "r:bz2") as archive:
        # Extract only multilingual Whisper Base, not unrelated meeting or model data.
        members = [member for member in archive.getmembers() if member.name.startswith(MODEL_DIRECTORY_NAME + "/")]
        archive.extractall(work_directory, members=members, filter="data")
    if not (model_directory / "base-encoder.int8.onnx").is_file():
        raise RuntimeError("Could not extract bundled Whisper Base files from the model pack.")
    return model_directory


def run(count: int, work_directory: pathlib.Path) -> list[dict]:
    work_directory.mkdir(parents=True, exist_ok=True)
    model_directory = install_model_pack(work_directory)
    recognizer = sherpa_onnx.OfflineRecognizer.from_whisper(
        encoder=str(model_directory / "base-encoder.int8.onnx"),
        decoder=str(model_directory / "base-decoder.int8.onnx"),
        tokens=str(model_directory / "base-tokens.txt"),
        language="hi", task="transcribe", num_threads=2, provider="cpu",
        enable_token_timestamps=True, enable_segment_timestamps=True,
    )
    context = ssl.create_default_context()
    results = []
    for index, row in enumerate(fetch_rows(count)):
        request = urllib.request.Request(row["audio"][0]["src"], headers={"User-Agent": "Afterword-model-evaluation/1"})
        with urllib.request.urlopen(request, context=context, timeout=60) as response:
            audio_path = work_directory / f"fleurs-hi-{index:02}.wav"
            audio_path.write_bytes(response.read())
        samples, sample_rate = sf.read(str(audio_path), dtype="float32", always_2d=False)
        if samples.ndim > 1:
            samples = samples.mean(axis=1)
        stream = recognizer.create_stream()
        stream.accept_waveform(sample_rate, samples)
        recognizer.decode_stream(stream)
        hypothesis = stream.result.text
        reference = row["transcription"]
        reference_words = normalize(reference)
        result = {
            "sample": index,
            "dataset_id": row["id"],
            "duration_s": round(len(samples) / sample_rate, 2),
            "reference_words": len(reference_words),
            "edit_errors": edit_distance(reference_words, normalize(hypothesis)),
            "reference": reference,
            "hypothesis": hypothesis,
        }
        result["wer_pct"] = round(100 * result["edit_errors"] / len(reference_words), 1) if reference_words else None
        results.append(result)
        print(json.dumps(result, ensure_ascii=False), flush=True)
    total_words = sum(item["reference_words"] for item in results)
    total_errors = sum(item["edit_errors"] for item in results)
    print(json.dumps({
        "total_samples": len(results),
        "reference_words": total_words,
        "edit_errors": total_errors,
        "micro_wer_pct": round(100 * total_errors / total_words, 1),
        "dataset": "google/fleurs hi_in validation, first rows",
        "dataset_revision": DATASET_REVISION,
        "model": "Afterword bundled multilingual Whisper Base int8",
        "runtime": sherpa_onnx.__version__,
        "language": "hi",
        "normalization": "NFKC lowercase; punctuation to spaces; whitespace tokens",
    }, ensure_ascii=False), flush=True)
    return results


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--count", type=int, default=20)
    parser.add_argument("--work-directory", type=pathlib.Path, default=pathlib.Path("/tmp/afterword-whisper-fleurs-hi"))
    arguments = parser.parse_args()
    if not 1 <= arguments.count <= 100:
        parser.error("--count must be between 1 and 100")
    run(arguments.count, arguments.work_directory)


if __name__ == "__main__":
    main()
