# Afterword mobile UI design contract

## Product lens

Afterword is a private, device-local meeting notebook for working professionals. The frequent task is to start a meeting recording, then later understand what was said, by whom, and what needs follow-up. The first-read object is the current meeting state; the highest-risk interaction is recording or sharing without participants' understanding and consent. The interface should make the next safe action obvious and keep transcript evidence close to every brief item.

## Contract

| Choice | Decision |
| --- | --- |
| First viewport | Meeting state and the single primary action, **Start recording**. The user should see that data stays on this device and can explore synthetic samples before recording. |
| Hierarchy | A calm paper canvas; dark ink for primary text; a distinct, high-contrast recording surface; one lavender primary action; secondary actions remain outlined or icon-led. |
| Information density | Spacious on the recording desk so recording state and stop controls stay obvious. Denser transcript turns are grouped by speaker and time, with brief items linked to their source turns. |
| Motion | Motion confirms a state change: a short spring on press, a transition into active recording, playback-follow scrolling, and success feedback after save. Motion must not obscure status or delay an urgent stop. |
| Platform behavior | Use native permission prompts, haptics, accessibility settings, and lock-screen controls where the OS supports them. Preserve the same product language on Android and iOS without imitating system chrome. |
| Accessibility | Honor Reduce Motion, screen-reader labels/state, dynamic text, keyboard and switch operation, focus return from sheets, and visible non-color state cues. |
| Content rule | Never imply that transcription, encryption, backup, sharing, or microphone permission is ready when it is not. State local-only behavior and data handling at the decision point. |
| Avoid | Decorative gradients, animated decoration unrelated to recording/playback, equal-weight dashboard tiles, hidden recording state, and fabricated speaker/action certainty. |

## Reference patterns

- [Apple Human Interface Guidelines: Motion](https://developer.apple.com/design/human-interface-guidelines/motion/) — use motion to communicate state and feedback; keep it purposeful and respect Reduce Motion.
- [Apple Human Interface Guidelines: Playing Audio](https://developer.apple.com/design/human-interface-guidelines/playing-audio/) — keep audio controls available when users leave the foreground and make interruption behavior understandable.
- [Apple Human Interface Guidelines: Live Activities](https://developer.apple.com/design/human-interface-guidelines/live-activities/) — expose only essential controls for a temporary microphone recording activity, such as pause/resume and stop.
- [Apple Voice Memos recording guide](https://support.apple.com/guide/iphone/make-a-recording-iph4d2a39a3b/ios) — keep capture, pause/resume, and return-to-recording actions direct and familiar.

These are interaction lessons, not visual templates to copy.

## Finish-gate review

### Evidence reviewed

- `docs/screenshots/ios-current-home.png` shows the Afterword mark, “Meeting desk” purpose, one dominant record action, participant setup, empty-library explanation, and synthetic sample entry in one scrollable flow.
- `docs/screenshots/ios-profile-setup.png` shows first-run setup. `docs/screenshots/android-current-home.png` actually shows the first-run setup form, so its filename is misleading and should be corrected when screenshots are refreshed.
- `src/App.tsx` renders a dedicated recording state, elapsed time, pause/resume, and stop/save controls. `src/motion.ts` provides spring/timing feedback and follows the system Reduce Motion setting.
- `docs/ACCESSIBILITY.md` records contrast calculations, target-size/source checks, and the remaining VoiceOver/TalkBack and physical-device checks.

### Decision: HOLD for production UI sign-off

The home screen has a product-specific hierarchy: the meeting desk and recording action lead, while follow-ups and sample meetings support the job. However, checked-in screenshots do not prove the current v1.2.21 layout on current Android and iOS releases, and accessibility source checks are not a substitute for VoiceOver/TalkBack operation on hardware.

Required before a production UI pass:

1. The idle badge now reports the permission state (“Microphone permission needed,” “Microphone access allowed,” or a blocked/unavailable state) and refreshes after permission prompts and return from Settings. Verify first launch, permission denied, permission granted, and permission revoked states on hardware.
2. Capture current Android and iOS screens for first-run setup, empty library, active recording, interrupted recording, save retry, transcript review, and follow-up completion. The idle note now distinguishes a ready offline pack from the first-use install state. Do not launch a simulator as part of this review unless explicitly requested; physical-device evidence is preferred for the production gate.
3. Complete VoiceOver and TalkBack checks for recording controls, transcript seeking, action ownership, modal focus/return, and recording/save announcements; check large text and narrow screens on both platforms.
4. Verify the record/stop path remains immediate and usable with Reduce Motion on and with haptics unavailable.

Until those checks are complete, describe the UI as an engineering candidate rather than production-signed-off. The permission and offline-readiness copy change is in source v1.2.21; its device states are not yet runtime-verified.
