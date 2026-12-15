# Product ideas for everyday use

Afterword is a meeting memory and follow-through tool. Any progress cues should help people leave a meeting with clearer decisions and owned next steps. They should never reward recording more meetings, longer meetings, or one person speaking more.

## Implemented: one-minute closeout

After a transcript is ready, the Brief screen shows a device-local review card. It asks the user to:

1. Check the source-linked brief against its transcript turns.
2. Confirm each follow-up owner or explicitly leave it unassigned.
3. Review open follow-ups tied to manually linked earlier transcript moments and open their sources.

Progress is stored inside the encrypted local meeting record. Transcript or speaker changes clear the closeout review; changing an owner clears that action's confirmation. A change to an earlier linked action clears its review in meetings that reference it. Completion is a quiet acknowledgement, not a quality score or a readiness-to-share claim.

The brief remains heuristic and can miss or misclassify meaning. Users still need to check important wording and recipients before sharing. This flow does not add accounts, synchronization, or analytics.

## Implemented: explicit team handoff export

The meeting share sheet offers a compact team handoff containing the meeting date/topic, source timestamp and speaker for each selected decision or follow-up, and the locally assigned owner and open/done state for follow-ups. It excludes recording audio and the full transcript. The user explicitly picks the destination in the system share sheet. The receiving app or recipient may keep a copy outside Afterword; this is a one-way handoff, not a shared workspace or centrally managed action register.

Review the generated handoff before forwarding it. Automated notes may be incomplete or wrong, and the exported status stops reflecting later edits made in Afterword.

## Optional progress cues for a later phase

- **Follow-through recap:** show how many actions the user marked done and how many remain open. Keep the view private on the device and let the user dismiss it.
- **Close-the-loop milestones:** small acknowledgements for reviewing or completing follow-ups, such as “First meeting with every action owner confirmed.” Do not use public rankings or compare people.
- **Carry-forward prep:** before a related meeting, surface open actions and source-linked notes from its earlier conversation. Let the user choose what to carry forward.
- **Weekly clarity card:** summarize decisions, closed actions, and questions still open. The current app does not store completion timestamps, so week-by-week counts would need a deliberate data change first.

## Product guardrails

- No points for recording duration, number of meetings, talk time, or speaker share.
- No sentiment, engagement, or employee performance scores. They are easy to misread and could turn private meeting notes into surveillance.
- No leaderboard, social streak, or push campaign by default. A quiet private recap is a better fit for work.
- Keep progress signals optional, explain exactly what they count, and never infer an owner or mark an action done automatically.

**Next recommendation:** validate the closeout with institute users on synthetic or explicitly approved test meetings. Consider the weekly clarity card only after users validate the workflow and the institute approves any additional local data and retention behavior.
