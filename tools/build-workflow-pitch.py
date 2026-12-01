#!/usr/bin/env python3
"""Build the narrated, captioned Afterword workflow pitch from the synthetic preview."""

from __future__ import annotations

import subprocess
import tempfile
import textwrap
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "docs/media/Afterword-current-preview.mp4"
OUTPUT = ROOT / "docs/media/Afterword-Workflow-Pitch.mp4"
FONT = "/System/Library/Fonts/Supplemental/Arial.ttf"
VOICE = "Samantha"
RATE = "220"

LINES = [
    "Meetings move quickly. Decisions and commitments can be hard to find later.",
    "Afterword turns one recording into a concise brief, a speaker transcript, and follow-ups.",
    "Record locally. Add participants, pause, resume, and save.",
    "After the meeting, speech and speaker models process everything on the phone. No computer or server connection is needed.",
    "Scan the minute-by-minute brief for key points, decisions, questions, and actions. Tap a highlight to open its source.",
    "Chat keeps every timestamped speaker turn in order. Read the words, play one voice clip, or choose the full recording.",
    "Correct names, assign owners, mark actions open or done, and explicitly link back to an earlier comment or meeting.",
    "Share only the brief, follow-ups, or full transcript through your phone's share sheet. You choose where it goes.",
    "Demo content is synthetic. Android has an installable pilot APK. iOS runs in Simulator; physical iPhone signing is still needed.",
    "The demo is synthetic. Before recording real meetings, confirm participant consent and follow institute data rules.",
]


def run(args: list[str]) -> None:
    subprocess.run(args, check=True)


def probe_duration(path: Path) -> float:
    value = subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
        text=True,
    ).strip()
    return float(value)


def draw_card(work: Path, name: str, eyebrow: str, title: str, subtitle: str, seconds: float) -> Path:
    image = Image.new("RGB", (1920, 1080), "#F6F3EB")
    draw = ImageDraw.Draw(image)
    draw.rounded_rectangle((112, 140, 128, 940), radius=8, fill="#6D4CE3")
    draw.text((168, 158), "AFTERWORD", font=ImageFont.truetype(FONT, 27), fill="#241F31")
    draw.text((168, 258), eyebrow, font=ImageFont.truetype(FONT, 28), fill="#6D4CE3")
    title_font = ImageFont.truetype(FONT, 72)
    for index, line in enumerate(title.split("\n")):
        draw.text((168, 370 + index * 98), line, font=title_font, fill="#241F31")
    subtitle_font = ImageFont.truetype(FONT, 36)
    for index, line in enumerate(textwrap.wrap(subtitle, width=74)):
        draw.text((168, 680 + index * 52), line, font=subtitle_font, fill="#625D6B")
    png = work / f"{name}.png"
    image.save(png)
    output = work / f"{name}.mp4"
    run([
        "ffmpeg", "-hide_banner", "-loglevel", "error", "-y",
        "-loop", "1", "-framerate", "30", "-i", str(png), "-t", str(seconds),
        "-an", "-c:v", "libx264", "-preset", "medium", "-crf", "19",
        "-pix_fmt", "yuv420p", "-r", "30", str(output),
    ])
    return output


def draw_workflow_card(work: Path) -> Path:
    image = Image.new("RGB", (1920, 1080), "#F6F3EB")
    draw = ImageDraw.Draw(image)
    regular = ImageFont.truetype(FONT, 26)
    heading = ImageFont.truetype(FONT, 60)
    title = ImageFont.truetype(FONT, 31)
    body = ImageFont.truetype(FONT, 23)
    draw.text((112, 92), "AFTERWORD  /  THE WORKFLOW", font=regular, fill="#6D4CE3")
    draw.text((112, 145), "One meeting. Three ways to move forward.", font=heading, fill="#241F31")
    cards = [
        ("01  BRIEF", "A minute at a time", "Key points, decisions,\nquestions and actions.", "Tap a highlight to open its source.", "#6D4CE3"),
        ("02  CHAT", "Every speaker turn", "Chronological transcript\nwith timestamps and names.", "Read words first. Audio is optional.", "#277C72"),
        ("03  FOLLOW-UPS", "What happens next", "Assign owners. Keep actions\nopen or mark them done.", "Link earlier discussion by hand.", "#C36C3C"),
    ]
    for index, (eyebrow, card_title, description, footer, accent) in enumerate(cards):
        x = 112 + index * 575
        draw.rounded_rectangle((x, 310, x + 520, 770), radius=30, fill="#FFFFFF", outline="#E4DFD7", width=3)
        draw.rounded_rectangle((x + 28, 340, x + 205, 386), radius=22, fill=accent)
        draw.text((x + 44, 350), eyebrow, font=ImageFont.truetype(FONT, 19), fill="#FFFFFF")
        draw.text((x + 30, 420), card_title, font=title, fill="#241F31")
        for row, line in enumerate(description.split("\n")):
            draw.text((x + 30, 500 + row * 39), line, font=body, fill="#625D6B")
        draw.line((x + 30, 625, x + 490, 625), fill="#E7E2DA", width=2)
        for row, line in enumerate(textwrap.wrap(footer, width=41)):
            draw.text((x + 30, 655 + row * 32), line, font=ImageFont.truetype(FONT, 19), fill=accent)
    draw.text((112, 840), "RECORD", font=regular, fill="#625D6B")
    draw.text((302, 840), "→", font=heading, fill="#6D4CE3")
    draw.text((385, 840), "PROCESS ON YOUR PHONE", font=regular, fill="#625D6B")
    draw.text((845, 840), "→", font=heading, fill="#6D4CE3")
    draw.text((930, 840), "REVIEW", font=regular, fill="#625D6B")
    draw.text((1100, 840), "→", font=heading, fill="#6D4CE3")
    draw.text((1185, 840), "SHARE WHAT YOU CHOOSE", font=regular, fill="#625D6B")
    png = work / "workflow-map.png"
    image.save(png)
    (ROOT / "docs/media/Afterword-workflow-map.png").write_bytes(png.read_bytes())
    output = work / "workflow-map.mp4"
    run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-loop", "1", "-framerate", "30", "-i", str(png),
         "-t", "5", "-an", "-c:v", "libx264", "-preset", "medium", "-crf", "19", "-pix_fmt", "yuv420p", "-r", "30", str(output)])
    return output


def main() -> None:
    if not SOURCE.exists():
        raise SystemExit(f"Missing source preview: {SOURCE}")
    for command in ("ffmpeg", "ffprobe", "say"):
        if subprocess.call(["which", command], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL):
            raise SystemExit(f"Install {command} to build the pitch video")
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)

    with tempfile.TemporaryDirectory(prefix="afterword-pitch-") as temporary:
        work = Path(temporary)
        wave_files: list[Path] = []
        durations: list[float] = []
        for index, line in enumerate(LINES):
            spoken = work / f"spoken-{index:02d}.aiff"
            wave = work / f"spoken-{index:02d}.wav"
            run(["say", "-v", VOICE, "-r", RATE, "-o", str(spoken), line])
            run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", str(spoken),
                 "-ac", "2", "-ar", "48000", "-c:a", "pcm_s16le", str(wave)])
            wave_files.append(wave)
            durations.append(probe_duration(wave))

        silence = work / "pause.wav"
        run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-f", "lavfi", "-i",
             "anullsrc=channel_layout=stereo:sample_rate=48000", "-t", "0.42", "-c:a", "pcm_s16le", str(silence)])
        concat_list = work / "audio.txt"
        concat_list.write_text("".join(f"file '{path}'\nfile '{silence}'\n" for path in wave_files), encoding="utf-8")
        voice = work / "voice.wav"
        run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(concat_list),
             "-c:a", "pcm_s16le", str(voice)])

        intro = draw_card(work, "intro", "A CLEARER END TO EVERY MEETING", "Record once.\nFind what matters.",
                          "A narrated look at the Afterword workflow.", 5.0)
        workflow = draw_workflow_card(work)
        slowed = work / "sample-flow.mp4"
        run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", str(SOURCE),
             "-an", "-vf", "setpts=1.7*PTS,fps=30", "-c:v", "libx264", "-preset", "medium", "-crf", "19",
             "-pix_fmt", "yuv420p", "-r", "30", str(slowed)])
        outro = draw_card(work, "outro", "AFTERWORD · PRIVATE PILOT", "The meeting ends.\nThe follow-through stays.",
                          "Explore the synthetic demo · Android APK · iOS Simulator", 5.5)

        video_list = work / "video.txt"
        video_list.write_text("".join(f"file '{path}'\n" for path in (intro, workflow, slowed, outro)), encoding="utf-8")
        joined = work / "joined.mp4"
        run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(video_list),
             "-c", "copy", str(joined)])

        # Build readable, left-aligned caption plates over the quiet lower-left area.
        caption_paths = []
        timestamp = 10.0
        timings = []
        for index, (line, duration) in enumerate(zip(LINES, durations)):
            start, end = timestamp, timestamp + duration
            timings.append((start, end, line))
            plate = Image.new("RGBA", (1160, 190), (0, 0, 0, 0))
            plate_draw = ImageDraw.Draw(plate)
            plate_draw.rounded_rectangle((0, 0, 1159, 189), radius=25, fill=(36, 31, 49, 238))
            plate_draw.text((30, 24), "AFTERWORD  /  MEETING WORKFLOW", font=ImageFont.truetype(FONT, 20), fill="#CBB9FF")
            wrapped = textwrap.wrap(line, width=59)
            caption_font = ImageFont.truetype(FONT, 26)
            for row, caption_line in enumerate(wrapped[:3]):
                plate_draw.text((30, 62 + row * 36), caption_line, font=caption_font, fill="#FFFFFF")
            caption_path = work / f"caption-{index:02d}.png"
            plate.save(caption_path)
            caption_paths.append(caption_path)
            timestamp = end + 0.42

        # Start narration after the title card; each caption follows its spoken line.
        total_seconds = 5.0 + probe_duration(slowed) + 5.5
        filter_parts = ["[0:v]null[v0]"]
        input_args = ["-i", str(joined), "-i", str(voice)]
        for index, (caption_path, (start, end, _)) in enumerate(zip(caption_paths, timings)):
            input_args += ["-loop", "1", "-framerate", "30", "-t", f"{total_seconds:.3f}", "-i", str(caption_path)]
            input_id = index + 2
            output_label = f"v{index + 1}"
            filter_parts.append(
                f"[v{index}][{input_id}:v]overlay=x=64:y=820:enable='between(t,{start:.3f},{end:.3f})'[{output_label}]"
            )
        filter_parts.append(f"[v{len(caption_paths)}]format=yuv420p[vout]")
        filter_complex = ";".join(filter_parts)
        delay_ms = 10000
        run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", *input_args, "-filter_complex", filter_complex,
             "-map", "[vout]", "-map", "1:a", "-af", f"adelay={delay_ms}|{delay_ms},apad=pad_dur=2",
             "-c:v", "libx264", "-preset", "medium", "-crf", "21", "-pix_fmt", "yuv420p", "-r", "30",
             "-c:a", "aac", "-b:a", "128k", "-shortest", "-movflags", "+faststart", str(OUTPUT)])

    print(f"Wrote {OUTPUT} ({probe_duration(OUTPUT):.1f}s)")


if __name__ == "__main__":
    main()
