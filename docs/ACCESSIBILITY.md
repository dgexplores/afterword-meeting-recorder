# Accessibility review

## Scope and status

Reviewed the recording desk, primary buttons, transcript controls, common color tokens, motion support, and the iOS home screen at the largest supported Simulator Dynamic Type category available for this check. This is a focused engineering review, not a WCAG 2.2 AA conformance claim. VoiceOver and TalkBack were not manually exercised; focus order, modal focus restoration, switch-control use, Android font scaling, and physical-device behavior still need assistive-technology testing.

## Checks completed

- Shared controls use native React Native `Pressable` elements with button roles and disabled state. Main buttons, text inputs, icon buttons, navigation tabs, follow-up checkboxes, source-time chips, and inline action links use at least 48-point touch areas and explicit accessible labels where needed.
- The meeting desk and meeting detail navigation expose tab-list containers, selected tab state, and visible tab labels to accessibility services.
- Decorative icons hide from accessibility services. Recording state uses a polite live region; recording phase changes are announced on iOS. Error messages use the alert role and an assertive Android live region. Processing and cancellation status text uses a polite Android live region.
- Reduce Motion state follows the operating-system setting and updates when it changes. Press and transition animations are skipped when Reduce Motion is enabled.
- WCAG contrast ratio calculations for primary palette pairs exceed 4.5:1 for normal text: ink on paper 15.31:1; muted on paper 5.81:1; purple on white 8.04:1; purple on pale 6.76:1; hero on lavender 10.66:1; green on mint 6.54:1; red on rose 4.94:1. These calculations cover the listed token pairs, not every rendered combination or transparency overlay.
- iOS Simulator visual checks were captured at accessibility-extra-extra-large text. The original screenshot showed the brand row clipping the profile/settings actions. The row now wraps; the follow-up screenshot confirms both actions remain visible. Evidence is in `dist/afterword-v1.2.16-engineering-candidate/evidence/accessibility/`.

## Remaining checks before accessibility sign-off

- Manually complete recording, stop/save, transcript navigation, editing, and follow-up completion with VoiceOver and TalkBack.
- Verify focus placement/return for every sheet and system dialog; confirm live status and cancellation announcements with screen readers.
- Check large text on Android and at the smallest supported screen width, then inspect transcript cards, long participant names, action owners, and button labels for truncation.
- Measure contrast for every state, disabled control, divider, recording indicator, waveform, and dimmed/modal overlay on actual devices.
- Confirm touch targets and all flows with Switch Control and Voice Control where supported.
- Recheck the resized icon, transcript, minute, follow-up, and closeout controls on compact Android and iPhone screens so larger touch areas do not obscure content or create accidental adjacent actions.

Do not treat the automated/source checks or simulator screenshots as proof of full accessibility conformance.
