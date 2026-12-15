# Afterword institute pilot readiness pack

**Current decision: synthetic-data evaluation only.** This pack is an operational draft for an institute sponsor and IT/privacy reviewers. It is not institute policy, a consent form, or approval to record real meetings. A named institute owner must approve the choices below before any real-meeting pilot begins.

## What the current app can support

Afterword 1.2.41 is one Android/iOS app codebase. It records on a phone, processes speech offline, and stores finalized meetings in an encrypted, device-local library. Active and paused audio is temporarily plaintext at the app layer until recording is finalized and save encryption completes. iOS applies `NSFileProtectionCompleteUntilFirstUserAuthentication` before capture; Android relies on app sandboxing and device file-based encryption. It includes a local closeout that prompts a reviewer to check the brief, confirm action owners, and revisit earlier linked actions, plus an explicit team-handoff export for selected decisions and follow-ups. The meeting desk reports microphone permission and offline speech-pack readiness. At recording start, v1.2.33 stores the recorder's notice confirmation timestamp and expected participant roster; this is a self-attestation, not evidence of each participant's consent. A recording recovered after an unexpected app close is persistently marked for review and exports are blocked until the user self-attests to listening and checking the transcript because the capture may be incomplete. The app does not verify playback or transcript review. Profile & privacy includes confirmed deletion of all saved meetings while preserving synthetic samples and the local profile. The candidate is for synthetic-data demonstrations; the gates below must close before real-meeting evaluation.

The organization build supports signed, device-local enrollment for an institute-assigned member and uses a separate app sandbox. It does not verify the person on the device. The app does **not** provide online institute sign-in, organization or team workspaces, server-side roles, shared meeting access, cross-device sync, central deletion, backup/restore, remote revocation, or fleet policy enforcement. A local profile name and optional biometric lock do not provide these controls. The demo build has no enrollment gate. See [institute enrollment](INSTITUTE_ENROLLMENT.md) for provisioning and limitations. Private GitHub access protects the source and build downloads; it does not control meeting data on phones.

The team-handoff export is a user-selected, one-way text disclosure. It includes source speaker/time, selected decisions and follow-ups, and current locally recorded owner/status. It excludes audio and the full transcript by default. Once shared, the receiving app or recipient may retain it; changes in Afterword do not update or revoke that copy. It is not a shared workspace or central action register.

Therefore, the current app is not ready for shared-device use or an organization-wide rollout. If institute policy requires central identity, shared notes, remote deletion, central retention, or recovery, stop and build/approve that service before recording real meetings. Do not represent local-only data as centrally managed.

## Proposed rollout stages

| Stage | Permitted activity | Entry conditions | Exit evidence |
| --- | --- | --- | --- |
| A. Demo | Synthetic sample meetings only | Current engineering candidate; private distribution | Walkthrough feedback; no real recordings |
| B. Device validation | Synthetic fixtures and institute-approved test speech | Assigned hardware for every platform proposed for the pilot; approved testers; controlled test protocol | Signed device matrix, interruption/recovery results, performance notes, accessibility review |
| C. Small local pilot | Real meetings only if explicitly approved; each trained user gets an assigned managed device | Written sponsor/privacy/IT approval; consent and retention rules; model review; install/signing path; support owner; all gates for each included platform closed | Pilot roster held by institute, issue/incident log, participant feedback, exit/deletion confirmation |
| D. Shared organization service | Team library, account access, shared action tracking, recovery or central deletion | Product and security redesign: institute identity, authorization service, encrypted service storage, key custody, audit, retention/deletion, incident response, backup/restore, admin operations | Security/privacy assessment, service SLO and runbooks, penetration review, production CI and deployment approval |

Do not skip a stage because an APK installs or a simulator smoke passes.

## Roles the institute must assign

| Role | Owns |
| --- | --- |
| Executive or project sponsor | Pilot purpose, participant cohort, success criteria, stop/go decision |
| Privacy or data-protection reviewer | Consent/notice, purpose limitation, recording scope, retention, deletion, export and complaint route |
| IT/device administrator | Managed device eligibility, passcode policy, OS baseline, installation, update, lost-device response, device return/wipe |
| Technical release owner | Source revision, build provenance, signing-key custody, artifact hash, supported versions, rollback decision |
| Pilot lead/support contact | User onboarding, training, help route, issue triage, weekly check-in and closeout |
| Meeting organizer | Confirm recording is appropriate, notify all participants, obtain consent as required, stop recording if consent changes, review output before sharing |

One person may hold multiple roles in a small evaluation, but the sponsor and privacy approval should be recorded explicitly.

## Go/no-go checklist for real-meeting use

Record an owner, decision, date, and evidence link for every item. An unchecked item means **no-go for real recordings**.

- [ ] Sponsor defines the intended meetings, users, locations, languages, evaluation duration, and measurable success criteria.
- [ ] Privacy reviewer approves the notice and consent method, permitted purpose, participant rights, special-category/confidential content exclusions, retention period, deletion process, escalation contact, and the transient plaintext capture file that exists until post-recording encryption completes.
- [ ] The institute defines an approved consent record. Afterword's local notice-confirmation timestamp is only the recorder's self-attestation; it is not individual consent evidence and is not a substitute for the institute process.
- [ ] IT confirms devices are individually assigned and managed; shared or family devices are excluded. OS version, passcode/biometric policy, screen lock, storage capacity, and update ownership are recorded.
- [ ] Privacy and IT explicitly accept the device-only recovery boundary: a lost, reset, or replaced phone can make meetings unrecoverable; there is no central wipe, restore, or sync. No alternative backup is improvised.
- [ ] Privacy reviewer and institute counsel (as applicable) review model provenance/licences, offline processing claims, third-party SDKs, and the accuracy limitations for English, Hindi, Hinglish, accents, and noisy speech.
- [ ] Technical owner selects an approved distribution path, confirms the exact APK checksum and signing certificate, protects/escrows the Android key, and prevents installation of unsigned or stale packages.
- [ ] iOS is excluded unless an institute Apple team and approved distribution method sign the app and physical iPhone checks pass. The simulator build is not an iPhone install.
- [ ] Physical Android and iPhone checks cover recording, pause/resume, backgrounding, calls/alarms, lock, low storage, crashes, save/reopen, update-in-place, deletion, cache cleanup, biometrics, accessibility, battery/heat, and offline mode.
- [ ] Representative speech evaluation uses only institute-approved, consented test data and predefined acceptance thresholds. Review transcript words, speaker assignment, timestamps, summaries, decisions, and follow-ups before sharing.
- [ ] Each user completes the quick start and demonstrates consent, recording controls, output correction, selective sharing, and deletion.
- [ ] Support, security incident, lost-device, mistaken-recording, participant withdrawal, and pilot stop procedures are reachable and rehearsed.
- [ ] The release candidate is reviewed from a clean checkout, all required CI checks are green or an institute-approved alternative provides equivalent provenance, and the institute approves the release in writing.

## Pilot decision record template

Copy this section into the institute's approved records system. Do not put participant names or meeting content in this engineering repository.

```text
Project / institute:
Sponsor and decision date:
Pilot lead and support contact:
Privacy/security approver and approval reference:
IT/device owner:
Included app version and source commit:
Included platforms and minimum OS versions:
Distribution route and artifact checksum location:
Approved users / cohort owner (roster stored separately):
Approved meeting types and explicit exclusions:
Languages and transcript acceptance thresholds:
Consent / notice method and approved text location:
Retention period and deletion trigger:
Device-only loss/replacement decision:
Sharing destinations or restrictions:
Incident reporting route:
Pilot start / review / end dates:
Success measures and stop conditions:
Open risks accepted by (role/reference):
Go / no-go decision:
Re-review date or change trigger:
```

This is a record structure, not a substitute for the institute's official approval workflow.

## User quick start for an approved local pilot

1. Confirm you have an individually assigned institute device and the approved Afterword build. Do not install an APK from an unverified message or use a shared device.
2. Before a meeting, check the pilot notice and follow the institute's consent rule. Tell participants what is recorded and how it will be stored. Do not record if anyone declines or if the meeting is outside the approved scope.
3. Add the expected participants, start recording only after consent, and use pause/stop if consent changes or the meeting leaves scope. Afterword stores a local timestamp showing that the recorder acknowledged the notice; it does not prove each participant consented.
4. After recording, process on-device. Review names, speaker labels, transcript, source-linked brief, decisions, and every follow-up. Correct errors before sharing; automated speech recognition can mishear.
5. Share only the approved text selection with intended recipients. The receiving app or recipient may retain a copy outside Afterword; sharing cannot be recalled from there.
6. Delete each meeting when required by the approved retention rule, or use **Profile & privacy → Delete all saved meetings** when the institute's device-return process requires clearing the library. Confirm entries are gone from Afterword. Deletion cannot guarantee erasure from flash storage, OS snapshots, or destinations where text was shared, and it does not replace an institute device wipe.
7. Report problems through the pilot support contact. Do not include meeting audio or transcript in an ordinary support ticket unless the institute explicitly approves that transfer.

## Incident and stop procedure

For a lost phone, unexpected access, recording without valid consent, wrong-recipient share, suspected data exposure, or suspected app/build tampering:

1. Stop recording and sharing. Do not troubleshoot by copying the meeting to a personal device or cloud account.
2. Contact the institute's designated privacy/security incident route and pilot lead immediately; follow the institute's incident policy and required reporting timelines.
3. For a lost managed phone, ask IT to use its approved device controls. Afterword itself cannot remotely lock or erase the library.
4. Preserve only the minimum technical facts requested by the incident owner (build version, device/OS, time, action taken). Do not attach content unless authorized.
5. The sponsor suspends new real-meeting recordings until the privacy/security owner documents a resume decision. The pilot lead records the decision and corrective action.

This procedure points users to institute channels; it does not replace them or claim a response-time guarantee.

## Support and pilot measures

The pilot lead should maintain a non-content issue log with build, device/OS, app screen, reproducibility, severity, owner, and resolution. Do not place meeting audio, transcripts, participant names, or sensitive meeting subjects in this log.

Measure whether users can start/stop safely, recover saved recordings, correct transcript and speaker errors, find the source for a brief item, confirm action owners, and delete a meeting under policy. Gather opt-in feedback on usability and accessibility. Avoid employee scoring, talk-time metrics, sentiment scoring, or productivity ranking. Stop if there is a consent/privacy issue, unexplained data loss, unsafe update behavior, or repeated transcription errors that make the workflow misleading.

## Decisions needed to move beyond the local pilot

Before adding organization accounts or a shared workspace, the institute must name its identity provider and approve an HTTPS service owner, data-region and retention policy, authorization roles, key custody, account recovery, user/device offboarding, legal hold rules (if any), remote deletion semantics, audit access, export and sharing rules, incident contacts, backup/restore objectives, and support/service availability. These are design inputs, not configuration values to guess. The optional legacy processor in `server/` is not a production service and is not wired into the app.

See [production readiness](PRODUCTION_READINESS.md), [privacy and security](PRIVACY_AND_SECURITY.md), [data lifecycle](DATA_LIFECYCLE.md), [model governance](MODEL_GOVERNANCE.md), [distribution](ANDROID_DISTRIBUTION.md), and [release procedure](RELEASING.md) for implementation evidence and limits.

## Read-only Android device evidence

With one approved physical Android phone connected over USB and its installed build already selected by the institute, collect a metadata report in the approved evidence location.

```sh
node tools/collect-android-device-evidence.mjs --audience organization
```

The command refuses network transports, emulators and ambiguous connections. It checks the installed package version and reported device encryption, and exits nonzero if either check fails. It reports model, OS/security patch and battery metadata. It does not output the serial, collect meeting content, install anything or launch the app. Review the output before storing it under institute policy. A successful report does not establish recording or playback quality, consent, lock/background behavior, deletion, accessibility, or update safety. Complete the physical test matrix separately.

## Read-only iPhone device evidence

With Xcode configured, connect and pair one physical iPhone over USB, then run

```sh
node tools/collect-ios-device-evidence.mjs --audience organization
```

Use `--audience demo` for the separate demo app. The command checks the installed bundle version and build and exits nonzero if they do not match. It refuses simulated, wireless, unpaired, and ambiguous connected devices. It does not output device identifiers, install or launch apps, or collect meeting content. Review the report before retaining it under institute policy. The physical-device path has fixture coverage and still needs a live check. Verify signing, passcode policy, recording, playback, interruptions, recovery, deletion, accessibility, and updates separately.
