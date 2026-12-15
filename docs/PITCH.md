# Afterword · workflow pitch

## In one sentence

Afterword helps a working team leave a meeting with the important discussion, the exact supporting words, and the next actions still connected.

## The workflow

1. **Capture.** Start a private on-device recording, optionally list expected participants, and pause, resume, or stop as needed.
2. **Understand.** After the session, the bundled speech and speaker models process the recording on the phone. No computer, server, or internet connection is required. The result is a word-timed transcript with estimated speaker labels.
3. **Review at two speeds.** A concise, minute-by-minute brief surfaces key points, decisions, open questions, risks, disagreements, and follow-ups. The complete chronological transcript remains available by speaker. Every brief item links to its source turn.
4. **Make it yours.** Correct speaker labels, explicitly map them to the participants, assign action owners, and mark actions open or done. Manually link a turn to earlier discussion, including a different meeting, when someone refers back to it.
5. **Share intentionally.** Choose the brief, actions, or full transcript and pass that text to the phone's share sheet. The recorder chooses the destination and people. Audio is not attached automatically.

## What the walkthrough shows

[Watch the 69-second narrated Afterword workflow](media/Afterword-Workflow-Pitch.mp4). It uses the real app screen preview, plus a clearly illustrative workflow map, and synthetic sample meetings. The narration and captions explain the workflow and identify the pilot boundaries.

The accompanying screenshots are in [`docs/screenshots/`](screenshots/). The original [silent screen preview](media/Afterword-current-preview.mp4) is available for a clean UI-only look.

## Short live demo script

Open **Pilot launch planning** from **Your meetings**.

- In **Brief**, scan the discussion topic, minute-by-minute highlights, decisions, and actions. Tap a source time to open the exact supporting turn.
- In **Chat**, read the full speaker-labelled conversation. Turn on **Voice clips** to play a single turn, or select **Full audio**.
- Rename or assign a speaker, filter **Follow-ups**, and mark one action done.
- Open the explicit link to the earlier support meeting and return to the current discussion.
- Use **Share** to preview the brief, actions, or transcript. The OS share sheet appears; no recipient is selected or message sent by the demo.
- Return to the meeting desk and explain that a new recording is saved locally, then processed only after the recorder chooses **Process recording**.

The sample meetings are labeled synthetic. The sample walk-through does not claim a microphone recording or AI-generated prior-meeting reference.

## Pilot truth sheet

- The Android pilot is distributed as a privately signed APK. Users can install it directly; updates from the same pilot key install over it.
- The iOS Simulator build is for Mac testing. An unsigned arm64 iPhoneOS candidate compiles at iOS 16.4, but physical iPhone installation still needs Apple signing and a distribution route; no App Store release exists.
- Profiles and meetings are local to one device. There is no account, multi-user library, automatic sync, organization permission model, or secure cross-device contact identity.
- Speaker separation creates estimated labels per recording. A person must map those labels to participant names; the app does not keep voiceprints or identify people automatically across meetings.
- Speech recognition, speaker separation, summaries, follow-ups and storage run locally on the device. No institute endpoint is needed for the current pilot build. Before recording real meetings, follow the institute's consent and data-retention rules.
- Sharing is user-directed through the native OS share sheet. The app does not send meeting content automatically.
- This is a private institute pilot, not a public product or app-store release.

## Rebuild the video

On macOS with Python 3, Pillow, FFmpeg and the built-in `say` command:

```sh
python3 -m pip install Pillow
python3 tools/build-workflow-pitch.py
```

The builder reads only the synthetic preview and uses local text-to-speech. It does not contact an external service or include real meeting audio.
