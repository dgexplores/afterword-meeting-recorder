"""Local audio inference. Reads M4A bytes on stdin and writes a JSON transcript."""
import io
import json
import os
from pathlib import Path
import sys

import av
import numpy as np
import sherpa_onnx
from faster_whisper import WhisperModel

MODELS = Path(__file__).resolve().parent / "models"
RATE = 16000


def load_models():
    directory = Path(os.environ.get("AFTERWORD_MODELS", MODELS))
    config = sherpa_onnx.OfflineSpeakerDiarizationConfig(
        segmentation=sherpa_onnx.OfflineSpeakerSegmentationModelConfig(
            pyannote=sherpa_onnx.OfflineSpeakerSegmentationPyannoteModelConfig(
                model=str(directory / "sherpa-onnx-pyannote-segmentation-3-0/model.onnx"),
            ),
            num_threads=2,
        ),
        embedding=sherpa_onnx.SpeakerEmbeddingExtractorConfig(
            model=str(directory / "speaker.onnx"), num_threads=2,
        ),
        clustering=sherpa_onnx.FastClusteringConfig(
            num_clusters=-1, threshold=float(os.environ.get("SPEAKER_THRESHOLD", "0.5")),
        ),
        min_duration_on=0.3,
        min_duration_off=0.5,
    )
    if not config.validate():
        raise RuntimeError("Run server/setup-local.sh to install speaker models.")
    return (
        WhisperModel(str(directory / "whisper"), device="cpu", compute_type="int8", cpu_threads=4),
        sherpa_onnx.OfflineSpeakerDiarization(config),
    )


def align_words(words, intervals):
    """Assign each word to the voice with maximum temporal overlap."""
    turns = []
    speaker_ids = {}
    active = []
    next_interval = 0
    for start, end, text, probability in words:
        while next_interval < len(intervals) and intervals[next_interval].start <= end:
            active.append(intervals[next_interval])
            next_interval += 1
        active = [part for part in active if part.end > start]
        winner = max(active, key=lambda part: min(end, part.end) - max(start, part.start), default=None)
        label = "unknown"
        if winner and min(end, winner.end) > max(start, winner.start):
            label = speaker_ids.setdefault(winner.speaker, str(len(speaker_ids) + 1))
        previous = turns[-1] if turns else None
        if (previous and previous["speaker"] == label and start - previous["end"] < 1.25
                and end - previous["start"] < 25 and len(previous["text"]) < 360):
            word = text
            if not previous["text"]:
                word = word.lstrip()
            offset = len(previous["text"])
            previous["text"] += word
            if probability < 0.45 and word.strip():
                previous["unclearWords"].append({"from": offset, "to": len(previous["text"])})
            previous["end"] = max(previous["end"], end)
        else:
            word = text.lstrip()
            turn = {"id": str(len(turns) + 1), "start": start, "end": end,
                    "speaker": label, "text": word, "unclearWords": []}
            if probability < 0.45 and word.strip():
                turn["unclearWords"].append({"from": 0, "to": len(word)})
            turns.append(turn)
    for turn in turns:
        if not turn["unclearWords"]:
            del turn["unclearWords"]
    return turns


def decode_audio(data):
    resampler = av.AudioResampler(format="flt", layout="mono", rate=RATE)
    blocks = []
    samples = 0
    with av.open(io.BytesIO(data), mode="r", format="mov") as container:
        for frame in container.decode(audio=0):
            for converted in resampler.resample(frame):
                samples += converted.samples
                if samples > RATE * 3600:
                    return None
                blocks.append(converted.to_ndarray().reshape(-1))
        for converted in resampler.resample(None):
            blocks.append(converted.to_ndarray().reshape(-1))
    return np.concatenate(blocks) if blocks else np.empty(0, dtype=np.float32)


def main():
    whisper, diarizer = load_models()
    if "--check" in sys.argv:
        return
    audio = decode_audio(sys.stdin.buffer.read())
    if audio is None:
        print(json.dumps({"error": "Processing supports up to 60 minutes per recording."}))
        return
    if len(audio) < RATE // 5:
        print(json.dumps({"turns": []}))
        return
    requested_language = sys.argv[1] if len(sys.argv) > 1 else "auto"
    language = requested_language if requested_language in {"en", "hi"} else None
    prompt = "Hindi and English meeting speech, including code-switching between Hindi and English. Keep the original language; do not translate." if language is None else None
    segments, _ = whisper.transcribe(audio, language=language, initial_prompt=prompt, beam_size=3, word_timestamps=True,
                                     vad_filter=True, condition_on_previous_text=False)
    words = sorted(
        (word.start, word.end, word.word, word.probability)
        for segment in segments for word in (segment.words or [])
        if word.word.strip() and word.start is not None and word.end is not None
    )
    intervals = diarizer.process(audio).sort_by_start_time() if words else []
    print(json.dumps({"turns": align_words(words, intervals)}))


if __name__ == "__main__":
    main()
