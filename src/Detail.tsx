import { useContext, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Pressable, ScrollView, StyleSheet, Text, View, type ScrollViewInstance } from 'react-native';
import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { actionId, clock, minutes, speakerName, type Highlight, type Meeting, type Reference, type Turn } from './model';
import { feedback, ReduceMotion, useTransition } from './motion';
import { sampleAudio } from './sample';
import { decryptAudioToCache } from './secureAudio';
import { preparePlaybackLease } from './playbackLease.mjs';
import { audioFile } from './storage';
import { Button, Icon, IconButton, Tag, color, s } from './ui';

export type DetailTab = 'Brief' | 'Chat';
export type Jump = { turnId: string; nonce: number };

type Props = {
  meeting: Meeting; meetings: Meeting[]; tab: DetailTab; jump?: Jump; processing: boolean; cancellationPending: boolean;
  setTab: (tab: DetailTab) => void; goBack: () => void; edit: () => void; share: () => void; process: () => void; cancel: () => void;
  toggleAction: (highlight: Highlight) => void; assignAction: (highlight: Highlight) => void;
  toggleActionReview: (highlight: Highlight) => void; toggleRelatedActionReview: (meeting: Meeting, highlight: Highlight) => void;
  toggleBriefReview: () => void; markRecoveryReviewed: () => void; editTurn: (turn: Turn) => void;
  openTurn: (meetingId: string, turnId: string) => void; removeLink: (reference: Reference) => void;
  onError: (message: string) => void;
};

export function ActionRow({ meeting, highlight, toggle, open, assign }: {
  meeting: Meeting; highlight: Highlight; toggle: () => void; open: () => void; assign?: () => void;
}) {
  const done = meeting.completed.includes(actionId(highlight));
  const turn = meeting.turns?.find(item => item.id === highlight.turnIds[0]);
  return <View style={detail.actionRow}>
    <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: done }}
      accessibilityLabel={highlight.text} onPress={toggle}
      style={[detail.checkbox, done && detail.checked]}>
      <Icon name={done ? 'checkmark-circle' : 'ellipse-outline'} size={22} tint={done ? color.green : color.purple} />
    </Pressable>
    <View style={[s.fill, { gap: 3 }]}>
      <Text style={[s.bodyText, done && detail.done]}>{highlight.text}</Text>
      <View style={s.inline}>
        <Pressable onPress={open} accessibilityRole="button" hitSlop={6} style={detail.inlineLinkTarget}>
          <Text style={s.link}>{turn ? 'From ' + speakerName(meeting, turn.speaker) + ' · ' + clock(turn.start) : 'Open meeting'}</Text>
        </Pressable>
        {assign && <Pressable onPress={assign} accessibilityRole="button" accessibilityLabel={meeting.actionOwners?.[actionId(highlight)] ? 'Change follow-up owner' : 'Assign follow-up owner'} style={detail.inlineLinkTarget}>
          <Text style={detail.assignLink}>{meeting.actionOwners?.[actionId(highlight)] ? 'For ' + meeting.actionOwners[actionId(highlight)] : 'Assign person'}</Text>
        </Pressable>}
      </View>
    </View>
  </View>;
}

function Evidence({ highlight, meeting, open }: { highlight: Highlight; meeting: Meeting; open: Props['openTurn'] }) {
  return <View style={s.inline}>{highlight.turnIds.map(id => {
    const turn = meeting.turns?.find(item => item.id === id);
    return turn && <Pressable key={id} accessibilityRole="button" accessibilityLabel={'View transcript at ' + clock(turn.start)}
      onPress={() => open(meeting.id, id)} style={detail.evidence}>
      <Icon name="return-up-forward" size={13} tint={color.purple} /><Text style={s.link}>{clock(turn.start)}</Text>
    </Pressable>;
  })}</View>;
}

export function Detail(props: Props) {
  const { meeting, meetings, tab, jump, processing, cancellationPending, openTurn } = props;
  const reduced = useContext(ReduceMotion);
  const sampleRecording = meeting.sample ? sampleAudio[meeting.id] : null;
  const [decryptedAudioUri, setDecryptedAudioUri] = useState<string | null>(null);
  const [audioPreparing, setAudioPreparing] = useState(false);
  const audio = sampleRecording ?? decryptedAudioUri;
  const player = useAudioPlayer(audio, { updateInterval: 250 });
  const playerRef = useRef(player);
  const onErrorRef = useRef(props.onError);
  playerRef.current = player;
  onErrorRef.current = props.onError;
  const status = useAudioPlayerStatus(player);
  const scroll = useRef<ScrollViewInstance | null>(null);
  const targetY = useRef<Record<string, number>>({});
  const pendingScroll = useRef<string | undefined>(undefined);
  const lastFollowed = useRef<string | undefined>(undefined);
  const playerHeight = useRef(0);
  const [minute, setMinute] = useState(0);
  const [highlighted, setHighlighted] = useState<string>();
  const [follow, setFollow] = useState(true);
  const [showAudio, setShowAudio] = useState(false);
  const [voiceClips, setVoiceClips] = useState(false);
  const [clipEnd, setClipEnd] = useState<number>();
  const hasTranscript = !!meeting.turns?.length;
  const canShowPlayer = tab === 'Chat' || !hasTranscript;
  const needsPlaybackAudio = canShowPlayer && (showAudio || voiceClips);
  const activeId = status.playing ? meeting.turns?.find(turn =>
    status.currentTime >= turn.start && status.currentTime < turn.end)?.id : undefined;
  const visible = meeting.turns?.filter(turn => turn.start < minute + 60 &&
    (turn.start >= minute || turn.end > minute)) ?? [];
  const duration = Math.max(meeting.duration, status.duration || 0, ...(meeting.turns ?? []).map(turn => turn.end));
  const pageStarts = minutes({ ...meeting, duration });

  useEffect(() => {
    if (sampleRecording || !meeting.filename || !needsPlaybackAudio) {
      setDecryptedAudioUri(null);
      setAudioPreparing(false);
      return;
    }
    const filename = meeting.filename;
    setDecryptedAudioUri(null);
    setAudioPreparing(true);
    return preparePlaybackLease({
      prepare: () => decryptAudioToCache(audioFile(filename), `afterword-decrypted-${meeting.id}-${Date.now()}.m4a`),
      onReady: setDecryptedAudioUri,
      onError: issue => onErrorRef.current(issue instanceof Error ? issue.message : 'The recording could not be prepared for playback.'),
      onSettled: () => setAudioPreparing(false),
      pause: () => {
      // Changing the audio source creates a new Expo player. Its identity
      // must not restart decryption or release the file while it is in use.
        playerRef.current.pause();
      },
    });
  }, [meeting.filename, meeting.id, needsPlaybackAudio, sampleRecording]);

  useEffect(() => {
    if (clipEnd !== undefined && status.playing && status.currentTime >= clipEnd) {
      player.pause();
      setClipEnd(undefined);
    }
  }, [clipEnd, player, status.currentTime, status.playing]);

  useEffect(() => {
    if (tab !== 'Chat' || !jump) return;
    const turn = meeting.turns?.find(item => item.id === jump.turnId);
    if (!turn) return;
    const page = Math.floor(turn.start / 60) * 60;
    setFollow(false);
    setHighlighted(turn.id);
    pendingScroll.current = turn.id;
    if (page === minute && targetY.current[turn.id] !== undefined) {
      scroll.current?.scrollTo({ y: Math.max(0, targetY.current[turn.id] - playerHeight.current - 10), animated: !reduced });
      pendingScroll.current = undefined;
    } else {
      if (page !== minute) targetY.current = {};
      setMinute(page);
    }
    // A new jump is an explicit navigation command.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jump, tab]);

  useEffect(() => {
    if (!activeId || !follow || tab !== 'Chat') {
      lastFollowed.current = undefined;
      return;
    }
    if (lastFollowed.current === activeId) return;
    const turn = meeting.turns?.find(item => item.id === activeId);
    if (!turn) return;
    lastFollowed.current = activeId;
    const page = Math.floor(turn.start / 60) * 60;
    const y = targetY.current[activeId];
    if (page !== minute && (turn.start >= minute + 60 || turn.end <= minute)) {
      targetY.current = {};
      pendingScroll.current = activeId;
      setMinute(page);
    } else if (y !== undefined) {
      scroll.current?.scrollTo({ y: Math.max(0, y - playerHeight.current - 10), animated: !reduced });
    } else {
      pendingScroll.current = activeId;
    }
  }, [activeId, follow, meeting.turns, minute, reduced, tab]);

  async function playAt(seconds?: number, end?: number) {
    if (!audio || !status.isLoaded) return props.onError(audioPreparing ? 'Preparing the encrypted recording for playback…' : 'Audio is still loading or is unavailable.');
    try {
      await setAudioModeAsync({ allowsRecording: false, allowsBackgroundRecording: false, playsInSilentMode: true });
      if (seconds !== undefined || status.didJustFinish || status.currentTime >= status.duration) {
        await player.seekTo(seconds ?? 0);
      } else if (status.playing) {
        player.pause();
        return;
      }
      setFollow(true);
      setShowAudio(true);
      setClipEnd(end);
      feedback.selection();
      player.play();
    } catch {
      props.onError('Playback could not start.');
    }
  }

  function selectMinute(start: number) {
    if (minute === start) return;
    targetY.current = {};
    pendingScroll.current = undefined;
    setHighlighted(undefined);
    setFollow(false);
    setMinute(start);
  }

  const notes = meeting.summary;
  const actions = notes?.highlights.filter(item => item.kind === 'action') ?? [];
  const confirmedActionIds = new Set(meeting.closeout?.confirmedActionIds ?? []);
  const linkedTurnsByMeeting = new Map<string, Set<string>>();
  for (const reference of meeting.references) {
    const linkedTurns = linkedTurnsByMeeting.get(reference.meetingId) ?? new Set<string>();
    linkedTurns.add(reference.turnId);
    linkedTurnsByMeeting.set(reference.meetingId, linkedTurns);
  }
  const relatedActions = meetings.filter(candidate => !candidate.sample && linkedTurnsByMeeting.has(candidate.id))
    .flatMap(candidate => (candidate.summary?.highlights ?? []).filter(item => item.kind === 'action' &&
      item.turnIds.some(id => linkedTurnsByMeeting.get(candidate.id)?.has(id)) &&
      !candidate.completed.includes(actionId(item))).map(item => ({ meeting: candidate, item })));
  const reviewedRelatedActionIds = new Set(meeting.closeout?.reviewedRelatedActionIds ?? []);
  const relatedActionKey = (target: Meeting, item: Highlight) => JSON.stringify([target.id, actionId(item)]);
  const closeoutComplete = !!meeting.closeout?.briefReviewed &&
    actions.every(item => confirmedActionIds.has(actionId(item))) &&
    relatedActions.every(({ meeting: target, item }) => reviewedRelatedActionIds.has(relatedActionKey(target, item)));
  const closeoutProgress = Number(!!meeting.closeout?.briefReviewed) +
    actions.filter(item => confirmedActionIds.has(actionId(item))).length +
    relatedActions.filter(({ meeting: target, item }) => reviewedRelatedActionIds.has(relatedActionKey(target, item))).length;
  const minuteBrief = new Map<number, Highlight[]>();
  for (const item of notes?.highlights ?? []) {
    const source = meeting.turns?.find(turn => turn.id === item.turnIds[0]);
    if (!source) continue;
    const start = Math.floor(source.start / 60) * 60;
    minuteBrief.set(start, [...(minuteBrief.get(start) ?? []), item]);
  }
  const kindLabel: Record<Highlight['kind'], string> = {
    point: 'Key point', decision: 'Decision', action: 'Follow-up',
    question: 'Open question', risk: 'Risk or concern', disagreement: 'Different view',
  };
  return <ScrollView ref={scroll} onScrollBeginDrag={() => { if (status.playing) setFollow(false); }} style={s.fill} contentContainerStyle={s.content}>
    <View style={s.row}>
      <IconButton icon="arrow-back" label="Back to meetings" action={props.goBack} />
      {meeting.sample && <Tag>Sample meeting</Tag>}
      <IconButton icon="share-outline" label="Share meeting" action={props.share} />
      <IconButton icon="ellipsis-horizontal" label="Meeting options" action={props.edit} />
    </View>
    <View style={{ gap: 6 }}>
      <Text accessibilityRole="header" style={s.title}>{meeting.title}</Text>
      {meeting.recoveredAfterInterruption && <View accessibilityRole={meeting.recoveryReviewedAt ? undefined : "alert"} style={detail.recoveryNotice}>
        <Tag green={!!meeting.recoveryReviewedAt}>{meeting.recoveryReviewedAt ? "Recovery reviewed" : "Review recovery"}</Tag>
        <Text style={s.bodyText}>Afterword recovered this audio after an unexpected close. The capture may be incomplete; listen and review the transcript before sharing.</Text>
        {!meeting.recoveryReviewedAt && <Button label="I’ve reviewed this recovery" icon="checkmark-circle-outline" variant="outline" action={props.markRecoveryReviewed} />}
        {!!meeting.recoveryReviewedAt && <Text style={s.small}>Reviewed {new Date(meeting.recoveryReviewedAt).toLocaleString()}</Text>}
      </View>}
      <Text style={s.muted}>{new Date(meeting.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })} · {clock(duration)}{meeting.turns?.length ? ' · ' + new Set(meeting.turns.filter(turn => turn.speaker !== 'unknown').map(turn => turn.speaker)).size + ' speakers' : ''}</Text>
      {!!meeting.participants?.length && <Text style={s.small}>Planned participants · {meeting.participants.join(', ')}</Text>}
      {meeting.recordingNotice && <Text style={s.small}>Recorder notice confirmed · {new Date(meeting.recordingNotice.confirmedAt).toLocaleString()}</Text>}
    </View>
    {canShowPlayer && showAudio && <View style={detail.playerDock} onLayout={({ nativeEvent }) => { playerHeight.current = nativeEvent.layout.height; }}>
    <View style={detail.player}>
      <Pressable accessibilityRole="button" accessibilityLabel={status.playing ? 'Pause audio' : 'Play audio'}
        onPress={() => void playAt()} style={detail.play}>
        <Icon name={status.playing ? 'pause' : 'play'} tint={color.hero} size={21} />
      </Pressable>
      <View style={[s.fill, { gap: 7 }]}>
        <View style={s.row}><Text style={detail.playTitle}>Meeting audio</Text>
          <Text style={detail.playTime}>{clock(status.currentTime)} / {clock(duration)}</Text></View>
        <View style={detail.track}>
          <View style={[detail.progress, { width: `${duration ? Math.min(100, (status.currentTime || 0) / duration * 100) : 0}%` as const }]} />
        </View>
      </View>
    </View>
    </View>}
    {!hasTranscript && !!(meeting.filename || sampleRecording) && <View style={s.card}>
      <Text style={s.sectionTitle}>Meeting audio</Text>
      <Text style={s.muted}>Listen to the saved recording before processing it or while reviewing a processing issue.</Text>
      <Button label={showAudio ? 'Hide audio player' : 'Show audio player'} icon={showAudio ? 'volume-mute-outline' : 'play'}
        variant="outline" action={() => {
          if (showAudio) { player.pause(); setClipEnd(undefined); }
          setShowAudio(!showAudio);
        }} />
    </View>}
    {meeting.turns === undefined ? <View style={s.card}>
      <Text style={s.sectionTitle}>{processing ? 'Preparing your notes' : 'Ready to process'}</Text>
      <Text accessibilityLiveRegion="polite" style={s.muted}>{processing ? cancellationPending
        ? 'Stopping after the current on-device analysis step. Longer steps may take time to finish; your recording remains saved.'
        : 'Afterword is transcribing the saved audio and separating speaker turns on this phone.'
        : 'Create a speaker-by-speaker transcript and concise meeting notes on this phone. Review the words before sharing.'}</Text>
      {processing && <ActivityIndicator color={color.purple} />}
      <Button label={processing ? cancellationPending ? 'Stopping…' : 'Cancel processing' : 'Process recording'}
        icon={processing ? 'close' : 'sparkles-outline'} disabled={cancellationPending}
        action={processing ? props.cancel : props.process} variant={processing ? 'outline' : 'primary'} />
    </View> : <>
      <View accessibilityRole="tablist" style={detail.tabs}>
        {(['Brief', 'Chat'] as const).map(item => <Pressable key={item} accessibilityRole="tab"
          accessibilityState={{ selected: item === tab }} onPress={() => props.setTab(item)}
          style={[detail.tab, item === tab && detail.selectedTab]}>
          <Icon name={item === 'Brief' ? 'document-text-outline' : 'chatbubbles-outline'}
            size={17} tint={item === tab ? color.purple : color.muted} />
          <Text style={[s.link, item !== tab && { color: color.muted }]}>{item}</Text>
        </Pressable>)}
      </View>
      {meeting.turns.length === 0 ? <View style={s.card}>
        <Text style={s.sectionTitle}>No speech detected</Text><Text style={s.muted}>You can still listen to the recording.</Text>
        <Button label="Try processing again" variant="outline" action={props.process} disabled={processing} />
      </View> : tab === 'Brief' ?
        <>
          <View style={detail.topic}>
            <View style={s.inline}><Icon name="sparkles-outline" size={15} tint={color.purple} /><Text style={s.link}>Discussion topic</Text></View>
            <Text style={detail.topicText}>{notes?.topic || 'No topic found'}</Text>
            <Text style={s.small}>{meeting.sample ? 'Example notes' : 'Local notes drawn from the transcript'}</Text>
          </View>
          {!meeting.sample && <View style={s.card}>
            <View style={s.row}>
              <View style={[s.inline, s.fill]}><Icon name={closeoutComplete ? 'checkmark-circle' : 'checkmark-done-circle-outline'} tint={closeoutComplete ? color.green : color.purple} />
                <Text style={s.sectionTitle}>One-minute closeout</Text></View>
              <Tag green={closeoutComplete}>{closeoutProgress}/{1 + actions.length + relatedActions.length}</Tag>
            </View>
            <Text style={s.small}>Check the brief against the transcript, confirm each follow-up owner, and revisit open actions from linked earlier meetings.</Text>
            <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: !!meeting.closeout?.briefReviewed }}
              onPress={props.toggleBriefReview} style={detail.closeoutRow}>
              <Icon name={meeting.closeout?.briefReviewed ? 'checkmark-circle' : 'ellipse-outline'} tint={meeting.closeout?.briefReviewed ? color.green : color.purple} />
              <Text style={[s.bodyText, s.fill]}>I checked the brief against its source turns</Text>
            </Pressable>
            {actions.map(item => {
              const key = actionId(item);
              const confirmed = confirmedActionIds.has(key);
              const owner = meeting.actionOwners?.[key];
              return <View key={key} style={detail.closeoutRow}>
                <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: confirmed }}
                  accessibilityLabel={`${confirmed ? 'Owner confirmed' : 'Confirm owner'}: ${owner || 'left unassigned'}`}
                  onPress={() => props.toggleActionReview(item)} style={[s.inline, s.fill, detail.closeoutReviewTarget]}>
                  <Icon name={confirmed ? 'checkmark-circle' : 'ellipse-outline'} tint={confirmed ? color.green : color.purple} />
                  <View style={s.fill}>
                    <Text style={s.bodyText}>{owner ? `For ${owner}` : 'Left unassigned'}</Text>
                    <Text style={s.small}>{confirmed ? 'Owner decision confirmed' : 'Confirm the owner or leave unassigned'}</Text>
                  </View>
                </Pressable>
                <Pressable accessibilityRole="button" accessibilityLabel={owner ? 'Change follow-up owner' : 'Choose follow-up owner'}
                  onPress={() => props.assignAction(item)} style={detail.inlineLinkTarget}>
                  <Text style={detail.assignLink}>{owner ? 'Change' : 'Choose'}</Text>
                </Pressable>
              </View>;
            })}
            {relatedActions.map(({ meeting: target, item }) => {
              const key = relatedActionKey(target, item);
              const reviewed = reviewedRelatedActionIds.has(key);
              const source = target.turns?.find(turn => turn.id === item.turnIds[0]);
              return <View key={key} style={detail.closeoutRelated}>
                <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: reviewed }}
                  accessibilityLabel={`${reviewed ? 'Reviewed' : 'Review'} open follow-up from ${target.title}`}
                  onPress={() => props.toggleRelatedActionReview(target, item)} style={[s.inline, s.fill, detail.closeoutReviewTarget]}>
                  <Icon name={reviewed ? 'checkmark-circle' : 'ellipse-outline'} tint={reviewed ? color.green : color.purple} />
                  <View style={s.fill}>
                    <Text style={s.bodyText}>{item.text}</Text>
                    <Text style={s.small}>{target.title}{source ? ` · ${clock(source.start)}` : ''}{target.actionOwners?.[actionId(item)] ? ` · For ${target.actionOwners[actionId(item)]}` : ' · Unassigned'}</Text>
                  </View>
                </Pressable>
                {source && <Pressable accessibilityRole="button" accessibilityLabel={`Open earlier follow-up at ${clock(source.start)}`}
                  onPress={() => openTurn(target.id, source.id)} style={detail.inlineLinkTarget}>
                  <Text style={detail.assignLink}>Open</Text>
                </Pressable>}
              </View>;
            })}
            {closeoutComplete && <Text accessibilityLiveRegion="polite" style={detail.closeoutDone}>
              Closeout complete. Check important wording and recipients once more before sharing.
            </Text>}
          </View>}
          {actions.length > 0 && <View style={s.card}>
            <View style={s.row}><Text style={s.sectionTitle}>Action items</Text><Tag green>{meeting.completed.length}/{actions.length} done</Tag></View>
          {actions.map(item => <ActionRow key={actionId(item)} meeting={meeting} highlight={item}
              toggle={() => props.toggleAction(item)} open={() => openTurn(meeting.id, item.turnIds[0])}
              assign={() => props.assignAction(item)} />)}
          </View>}
          {!!minuteBrief.size && <View style={s.card}>
            <Text style={s.sectionTitle}>Minute-by-minute brief</Text>
            <Text style={s.small}>Key points, decisions, follow-ups, open questions and concerns in discussion order. Tap a source time to check the full transcript.</Text>
            {[...minuteBrief.entries()].sort(([a], [b]) => a - b).map(([start, items]) => <View key={start} style={detail.minuteSection}>
              <Text style={detail.minuteHeading}>{clock(start)}–{clock(Math.min(duration, start + 60))}</Text>
              {items.map((item, index) => {
                const turn = meeting.turns?.find(candidate => candidate.id === item.turnIds[0]);
                return item.kind === 'action' ? <ActionRow key={actionId(item) + index} meeting={meeting} highlight={item}
                  toggle={() => props.toggleAction(item)} open={() => openTurn(meeting.id, item.turnIds[0])}
                  assign={() => props.assignAction(item)} /> :
                  <View key={actionId(item) + index} style={[detail.briefMessage, turn && [...new Set(meeting.turns?.map(part => part.speaker))].indexOf(turn.speaker) % 2 === 1 && detail.bubbleRight]}>
                    <View style={s.row}><View style={s.inline}><Tag>{kindLabel[item.kind]}</Tag>
                      {turn && <Text style={s.link}>{speakerName(meeting, turn.speaker)}</Text>}</View></View>
                    <Text style={s.bodyText}>{item.text}</Text>
                    <Evidence highlight={item} meeting={meeting} open={openTurn} />
                  </View>;
              })}
            </View>)}
            <Text style={s.small}>Only source-linked key messages are shown here. Open Chat for every spoken turn, and verify important wording before sharing.</Text>
          </View>}
        </> : <>
          <View style={{ gap: 7 }}>
            <View style={[s.inline, { justifyContent: 'flex-end' }]}>
                <Button label={voiceClips ? 'Voice clips on' : 'Voice clips'} icon="volume-medium-outline"
                  variant={voiceClips ? 'primary' : 'outline'} accessibilityRole="switch"
                  accessibilityState={{ checked: voiceClips }} action={() => {
                    setVoiceClips(value => !value);
                    if (voiceClips && clipEnd !== undefined) { player.pause(); setClipEnd(undefined); }
                  }} />
                <Button label={showAudio ? 'Hide player' : 'Full audio'} icon={showAudio ? 'volume-mute-outline' : 'play'}
                  variant="outline" accessibilityRole="switch" accessibilityState={{ checked: showAudio }}
                  action={() => setShowAudio(value => {
                    if (value && status.playing) player.pause();
                    if (value) setClipEnd(undefined);
                    return !value;
                  })} />
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 7 }}>
              {pageStarts.map(start => <Pressable key={start} accessibilityRole="button"
                accessibilityLabel={'Minute ' + Math.floor(start / 60)}
                accessibilityState={{ selected: minute === start }} onPress={() => selectMinute(start)}
                style={[detail.minute, minute === start && { backgroundColor: color.pale, borderColor: color.lilac }]}>
                <Text style={s.link}>{clock(start)}</Text>
              </Pressable>)}
            </ScrollView>
            <Text style={s.small}>{audioPreparing ? 'Preparing the encrypted recording for playback…' : voiceClips ? 'Voice clips are on. Play a single speaker turn, or tap an underlined word to start from that word.' : 'Words only. Turn on Voice clips or Full audio; then tap an underlined word to jump to that moment.'} Use the pencil to correct a speaker or link an earlier moment.</Text>
          </View>
          {!visible.length && <Text style={s.muted}>No transcript turns in this minute.</Text>}
          {visible.map(turn => <TranscriptCard key={turn.id} side={[...new Set(meeting.turns?.map(part => part.speaker))].indexOf(turn.speaker) % 2 === 1 ? 'right' : 'left'} focused={highlighted === turn.id} playing={activeId === turn.id}
            onLayout={({ nativeEvent }) => {
              targetY.current[turn.id] = nativeEvent.layout.y;
              if (pendingScroll.current === turn.id) {
                pendingScroll.current = undefined;
                scroll.current?.scrollTo({ y: Math.max(0, nativeEvent.layout.y - playerHeight.current - 10), animated: !reduced });
              }
            }}>
            <View style={s.row}>
              <View style={[s.inline, s.fill]}><Tag>{speakerName(meeting, turn.speaker)}</Tag>
                {activeId === turn.id && <Text style={s.link}>Playing</Text>}
                {voiceClips && <Pressable accessibilityRole="button" accessibilityLabel={'Play voice clip from ' + clock(turn.start)}
                  onPress={() => void playAt(turn.start, turn.end)} style={detail.evidence}>
                  <Icon name="volume-medium" tint={color.purple} size={13} /><Text style={s.link}>Listen · {clock(turn.start)}</Text>
                </Pressable>}</View>
              <IconButton icon="pencil-outline" label={'Edit turn at ' + clock(turn.start)} action={() => props.editTurn(turn)} />
            </View>
            {turn.reviewReason === 'decoder-limit' && <View style={{ gap: 3 }}>
              <Tag>Review suggested</Tag>
              <Text style={s.small}>The speech decoder reached its output limit in this section. Listen and correct anything cut off.</Text>
            </View>}
            {!!turn.unclearWords?.length && <Tag>Check highlighted words</Tag>}
            <TranscriptText turn={turn}
              onWordPress={audio && (voiceClips || showAudio) ? seconds => void playAt(seconds) : undefined} />
            {meeting.references.filter(item => item.sourceTurn === turn.id).map(reference => {
              const target = meetings.find(item => item.id === reference.meetingId);
              const linked = target?.turns?.find(item => item.id === reference.turnId);
              return <View key={reference.meetingId + ':' + reference.turnId} style={detail.reference}>
                <Pressable accessibilityRole="button" style={s.fill}
                  onPress={() => linked ? openTurn(reference.meetingId, reference.turnId) : props.onError('This linked moment is unavailable.')}>
                  <Text style={s.small}>Manually linked</Text>
                  <Text style={s.link}>{target && linked ? target.title + ' · ' + clock(linked.start) : 'Linked moment unavailable'}</Text>
                  {linked && <Text numberOfLines={2} style={s.small}>{linked.text}</Text>}
                </Pressable>
                <IconButton icon="close" label="Remove manual link" action={() => props.removeLink(reference)} />
              </View>;
            })}
          </TranscriptCard>)}
        </>}
    </>}
  </ScrollView>;
}

function TranscriptCard({ focused, playing, side, children, onLayout }: React.ComponentProps<typeof View> & {
  focused: boolean; playing: boolean; side: 'left' | 'right';
}) {
  const tint = useTransition(playing, 210);
  return <View onLayout={onLayout} style={[detail.bubble, side === 'right' ? detail.bubbleRight : detail.bubbleLeft, focused && detail.focus, detail.clip]}>
    <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: color.pale, opacity: tint }]} />
    {children}
  </View>;
}

function TranscriptText({ turn, onWordPress }: { turn: Turn; onWordPress?: (seconds: number) => void }) {
  const ranges = [...(turn.unclearWords ?? [])].filter(range => range.from >= 0 && range.to <= turn.text.length && range.to > range.from)
    .sort((a, b) => a.from - b.from);
  const words = turn.words?.filter(word => word.text && Number.isFinite(word.start)) ?? [];
  if (words.length && onWordPress) {
    const spans = [];
    let cursor = 0;
    for (const [index, word] of words.entries()) {
      const start = turn.text.indexOf(word.text, cursor);
      if (start < 0) continue;
      const end = start + word.text.length;
      spans.push(<Text key={'before-' + index}>{turn.text.slice(cursor, start)}</Text>);
      const needsReview = ranges.some(range => range.from < end && range.to > start);
      spans.push(<Text key={'word-' + index} accessibilityRole="button"
        accessibilityLabel={`Play ${word.text} at ${clock(word.start)}`}
        onPress={() => onWordPress(word.start)}
        style={needsReview ? detail.unclearWord : detail.timedWord}>{word.text}</Text>);
      cursor = end;
    }
    spans.push(<Text key="word-tail">{turn.text.slice(cursor)}</Text>);
    return <Text style={s.bodyText} accessibilityLabel={turn.text + '. Timed words can be tapped to play from that moment.'}>{spans}</Text>;
  }
  if (!ranges.length) return <Text style={s.bodyText}>{turn.text}</Text>;
  const spans = [];
  let cursor = 0;
  for (const range of ranges) {
    if (range.from < cursor) continue;
    spans.push(<Text key={'plain-' + cursor}>{turn.text.slice(cursor, range.from)}</Text>);
    spans.push(<Text key={'review-' + range.from} style={detail.unclearWord}>{turn.text.slice(range.from, range.to)}</Text>);
    cursor = range.to;
  }
  spans.push(<Text key="plain-end">{turn.text.slice(cursor)}</Text>);
  return <Text style={s.bodyText} accessibilityLabel={turn.text + '. Some highlighted words need review.'}>{spans}</Text>;
}

const detail = StyleSheet.create({
  playerDock: { backgroundColor: color.paper, paddingBottom: 5 },
  player: { flexDirection: 'row', alignItems: 'center', backgroundColor: color.hero, padding: 14, gap: 13, borderRadius: 19 },
  play: { width: 48, height: 48, justifyContent: 'center', alignItems: 'center', borderRadius: 24, backgroundColor: color.lavender },
  playTitle: { color: color.white, fontSize: 14, fontWeight: '800', flexShrink: 1 },
  playTime: { color: color.lavender, fontSize: 12, fontVariant: ['tabular-nums'] },
  track: { height: 5, borderRadius: 5, backgroundColor: '#514563', overflow: 'hidden' },
  progress: { height: 5, backgroundColor: color.lilac },
  tabs: { flexDirection: 'row', gap: 4, padding: 4, backgroundColor: '#ECE7EF', borderRadius: 14 },
  tab: { flex: 1, minHeight: 48, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 7, borderRadius: 11 },
  selectedTab: { backgroundColor: color.white },
  topic: { padding: 17, borderRadius: 20, backgroundColor: color.pale, gap: 7 },
  recoveryNotice: { padding: 13, borderRadius: 15, borderWidth: 1, borderColor: color.red, backgroundColor: color.rose, gap: 7 },
  topicText: { color: color.hero, fontWeight: '800', fontSize: 23, lineHeight: 29, letterSpacing: -0.5 },
  actionRow: { flexDirection: 'row', gap: 8, paddingVertical: 7, alignItems: 'center' },
  minuteSection: { gap: 9, paddingTop: 13, borderTopWidth: 1, borderColor: color.line },
  minuteHeading: { color: color.purple, fontSize: 15, fontWeight: '800', fontVariant: ['tabular-nums'] },
  checkbox: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center', borderRadius: 13, backgroundColor: color.pale },
  checked: { backgroundColor: color.mint },
  done: { textDecorationLine: 'line-through', color: color.muted },
  note: { borderTopWidth: 1, borderColor: color.line, paddingTop: 9, gap: 5 },
  briefMessage: { maxWidth: '96%', alignSelf: 'flex-start', backgroundColor: '#F7F5F1', borderRadius: 15, borderTopLeftRadius: 5, padding: 12, gap: 7, borderWidth: 1, borderColor: color.line },
  bubble: { maxWidth: '92%', padding: 13, gap: 8, borderRadius: 18, borderWidth: 1, borderColor: color.line },
  bubbleLeft: { alignSelf: 'flex-start', backgroundColor: color.white, borderTopLeftRadius: 5 },
  bubbleRight: { alignSelf: 'flex-end', backgroundColor: color.pale, borderTopRightRadius: 5 },
  assignLink: { color: color.purple, fontSize: 12, lineHeight: 18, fontWeight: '800' },
  closeoutRow: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 48, paddingVertical: 5 },
  closeoutRelated: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 50, paddingVertical: 5, borderTopWidth: 1, borderTopColor: color.line },
  closeoutReviewTarget: { minHeight: 48, justifyContent: 'center' },
  closeoutDone: { color: color.green, fontSize: 13, lineHeight: 19, fontWeight: '700' },
  evidence: { backgroundColor: color.pale, paddingHorizontal: 10, minHeight: 48, borderRadius: 12, flexDirection: 'row',
    alignItems: 'center', justifyContent: 'center', gap: 5 },
  minute: { paddingHorizontal: 14, minHeight: 48, justifyContent: 'center', borderRadius: 11, backgroundColor: color.white,
    borderColor: color.line, borderWidth: 1 },
  inlineLinkTarget: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 5 },
  clip: { overflow: 'hidden' },
  unclearWord: { color: '#7B4A00', backgroundColor: '#FFE7A8', textDecorationLine: 'underline', fontWeight: '800' },
  timedWord: { textDecorationLine: 'underline', textDecorationColor: '#8D74C7' },
  focus: { borderColor: color.purple, borderWidth: 2 },
  reference: { flexDirection: 'row', gap: 8, alignItems: 'center', padding: 9, borderRadius: 12, backgroundColor: color.paper },
});
