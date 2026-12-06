# Accessibility review · 3 December 2026

## Checks completed

- Corrected the recording-card note contrast from muted text on dark purple (2.43:1) to lavender on dark purple (10.66:1), exceeding WCAG 2.2 AA's 4.5:1 minimum for normal text (WCAG 1.4.3).
- Reviewed Android 16/API 36 at 200% system font scale. Home and lock screens remain readable and scrollable without overlapping controls.
- Enabled Android TalkBack and inspected the accessibility hierarchy. Primary actions and meeting items expose readable labels; decorative Ionicons are excluded from the accessibility tree, removing private glyphs from button names.

## Scope and limits

This is a focused engineering review, not a full WCAG conformance audit. The hierarchy and visual focus were inspected with TalkBack enabled, but spoken traversal was not fully evaluated. VoiceOver and physical-device accessibility checks remain outstanding. Validate focus order, action feedback, dynamic text, contrast in every state, and reduced-motion behavior on representative devices before institute-wide use.

## Source audit update · 6 December 2026

- Added programmatic accessible names to the setup and profile name fields. Their visible labels were previously adjacent text only (WCAG 2.2 SC 4.1.2, Name, Role, Value; SC 3.3.2, Labels or Instructions).
- Exposed the selected language, expanded model-source disclosure, and checked state of the Voice Clips and Full Audio controls through native accessibility state (SC 4.1.2).
- TypeScript and Expo configuration checks pass after these source changes. This update was reviewed in code only; TalkBack, VoiceOver, focus order, spoken labels, and toggle announcements were not re-tested because no phone is visible over USB and no Simulator was launched. Do not treat this as WCAG conformance evidence.
