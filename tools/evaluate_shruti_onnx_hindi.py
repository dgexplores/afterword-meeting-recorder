#!/usr/bin/env python3
"""Evaluate pinned Shruti Hindi Sherpa-ONNX files on pinned FLEURS validation clips."""
from __future__ import annotations

import argparse
import hashlib
import json
import pathlib
import shutil
import subprocess
import unicodedata

import numpy as np
import sherpa_onnx

DATASET_REVISION = "70bb2e84b976b7e960aa89f1c648e09c59f894dd"
MODEL_REVISION = "77a3b4cdb7e3c80e7ba4dc814853c8474788df97"
DATASET_URL = (
    "https://datasets-server.huggingface.co/rows?dataset=google%2Ffleurs"
    "&config=hi_in&split=validation&offset=0&length={count}"
)
MODEL_URL = f"https://huggingface.co/udgamlabs/Shruti-ONNX/resolve/{MODEL_REVISION}/hi/sherpa-onnx"
MODEL_FILES = {
    "preprocess.onnx": "859b1bac985a6c0a9bff5b0ee520779e5ed14adbdcbe9188c664d3e918fb2203",
    "encode.onnx": "7ea1ff910d43a70463bc1938cc8dc75438df851787de9bd0ada84c9d6e427754",
    "uncached_decode.onnx": "e28312e760ac79dad7e28046ba4dabfb9b1adb6d8b01bef8059bd9c71b5242be",
    "cached_decode.onnx": "5bf4a6cd95a15bea7506f1bc6c159a42c4ef9a8ed3fc1239e66ee19de4e1b0b3",
    "tokens.txt": "7dde32df5c450b1cc7440bd614625d9ba57aaedcb9c6d4dc0e3fedbca2f116c8",
}
SAMPLE_RATE = 16000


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


def fetch_rows(count: int, work: pathlib.Path) -> list[dict]:
    rows_path = work / "fleurs-rows.json"
    subprocess.run([
        "curl", "--fail", "--location", "--silent", "--show-error", "--max-time", "45",
        "-A", "Afterword-model-evaluation/1", DATASET_URL.format(count=count), "--output", str(rows_path),
    ], check=True)
    rows = [item["row"] for item in json.loads(rows_path.read_text())["rows"]]
    for row in rows:
        if f"/--/{DATASET_REVISION}/--/hi_in/validation/" not in row["audio"][0]["src"]:
            raise RuntimeError("FLEURS validation revision changed; update the pin and review new evidence before scoring.")
    return rows


def fetch_file(url: str, output: pathlib.Path, digest: str) -> None:
    if output.is_file() and hashlib.sha256(output.read_bytes()).hexdigest() == digest:
        return
    output.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(["curl", "--fail", "--location", "--silent", "--show-error", url, "--output", str(output)], check=True)
    actual = hashlib.sha256(output.read_bytes()).hexdigest()
    if actual != digest:
        raise RuntimeError(f"SHA-256 mismatch for {output.name}: {actual}")


def run(count: int, work: pathlib.Path, output: pathlib.Path) -> dict:
    if sherpa_onnx.__version__ != "2.0.3":
        raise RuntimeError(f"Expected sherpa-onnx 2.0.3, got {sherpa_onnx.__version__}")
    ffmpeg = shutil.which("ffmpeg")
    if not ffmpeg:
        raise RuntimeError("ffmpeg is required to decode the public FLEURS audio clips.")
    model_dir = work / "shruti-hi-sherpa-onnx"
    for filename, digest in MODEL_FILES.items():
        fetch_file(f"{MODEL_URL}/{filename}", model_dir / filename, digest)
    recognizer = sherpa_onnx.OfflineRecognizer.from_moonshine(
        preprocessor=str(model_dir / "preprocess.onnx"),
        encoder=str(model_dir / "encode.onnx"),
        uncached_decoder=str(model_dir / "uncached_decode.onnx"),
        cached_decoder=str(model_dir / "cached_decode.onnx"),
        tokens=str(model_dir / "tokens.txt"),
        num_threads=2,
    )
    audio_dir = work / "fleurs-hi-audio"
    pcm_dir = work / "fleurs-hi-pcm"
    audio_dir.mkdir(parents=True, exist_ok=True)
    pcm_dir.mkdir(parents=True, exist_ok=True)
    results = []
    for index, row in enumerate(fetch_rows(count, work)):
        audio_path = audio_dir / f"{index:02d}.audio"
        pcm_path = pcm_dir / f"{index:02d}.f32"
        subprocess.run([
            "curl", "--fail", "--location", "--silent", "--show-error", "--max-time", "60",
            "-A", "Afterword-model-evaluation/1", row["audio"][0]["src"], "--output", str(audio_path),
        ], check=True)
        subprocess.run([
            ffmpeg, "-v", "error", "-i", str(audio_path), "-ac", "1", "-ar", str(SAMPLE_RATE),
            "-f", "f32le", "-y", str(pcm_path),
        ], check=True)
        samples = np.frombuffer(pcm_path.read_bytes(), dtype=np.float32)
        stream = recognizer.create_stream()
        stream.accept_waveform(SAMPLE_RATE, samples)
        recognizer.decode_stream(stream)
        hypothesis = stream.result.text
        reference = row["transcription"]
        reference_words = normalize(reference)
        errors = edit_distance(reference_words, normalize(hypothesis))
        result = {
            "sample": index,
            "dataset_id": row["id"],
            "duration_s": round(len(samples) / SAMPLE_RATE, 2),
            "reference_words": len(reference_words),
            "edit_errors": errors,
            "wer_pct": round(100 * errors / len(reference_words), 1) if reference_words else None,
            "reference": reference,
            "hypothesis": hypothesis,
        }
        results.append(result)
        print(json.dumps(result, ensure_ascii=False), flush=True)

    total_words = sum(item["reference_words"] for item in results)
    total_errors = sum(item["edit_errors"] for item in results)
    summary = {
        "total_samples": len(results),
        "reference_words": total_words,
        "edit_errors": total_errors,
        "micro_wer_pct": round(100 * total_errors / total_words, 1),
        "dataset": "google/fleurs hi_in validation, first rows",
        "dataset_revision": DATASET_REVISION,
        "model": "udgamlabs/Shruti-ONNX Hindi Sherpa ONNX Moonshine",
        "model_revision": MODEL_REVISION,
        "runtime": sherpa_onnx.__version__,
        "language": "Hindi",
        "normalization": "NFKC lowercase; punctuation to spaces; whitespace tokens",
    }
    print(json.dumps(summary, ensure_ascii=False), flush=True)
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text("".join(json.dumps(item, ensure_ascii=False) + "\n" for item in [*results, summary]))
    return summary


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--count", type=int, default=20)
    parser.add_argument("--work-directory", type=pathlib.Path, default=pathlib.Path("/tmp/afterword-shruti-fleurs-hi"))
    parser.add_argument("--output", type=pathlib.Path, default=pathlib.Path("docs/evidence/shruti-onnx-fleurs-hi-first20.jsonl"))
    arguments = parser.parse_args()
    if not 1 <= arguments.count <= 100:
        parser.error("--count must be between 1 and 100")
    run(arguments.count, arguments.work_directory, arguments.output)


if __name__ == "__main__":
    main()
