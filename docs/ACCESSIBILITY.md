# Accessibility review · 3 December 2026

## Checks completed

- Corrected the recording-card note contrast from muted text on dark purple (2.43:1) to lavender on dark purple (10.66:1), exceeding WCAG 2.2 AA's 4.5:1 minimum for normal text (WCAG 1.4.3).
- Reviewed Android 16/API 36 at 200% system font scale. Home and lock screens remain readable and scrollable without overlapping controls.
- Enabled Android TalkBack and inspected the accessibility hierarchy. Primary actions and meeting items expose readable labels; decorative Ionicons are excluded from the accessibility tree, removing private glyphs from button names.

## Scope and limits

This is a focused engineering review, not a full WCAG conformance audit. The hierarchy and visual focus were inspected with TalkBack enabled, but spoken traversal was not fully evaluated. VoiceOver and physical-device accessibility checks remain outstanding. Validate focus order, action feedback, dynamic text, contrast in every state, and reduced-motion behavior on representative devices before institute-wide use.
