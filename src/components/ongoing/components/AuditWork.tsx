import {useMemo, useState} from 'react';
import {Image, Pressable, ScrollView, StyleSheet, Text, View} from 'react-native';
import Surface from '../../worker-home/components/Surface';
import PrimaryButton from '../../ui/PrimaryButton';
import SoftButton from '../../discover/components/SoftButton';
import {Icon, PATHS} from '../../ui/icons';
import {C, font} from '../../ui/theme';
import {openDirections} from '../../discover/utils/directions';
import {clockTime} from '../utils/fromJob';
import {auditSummary, type AuditBatch} from '../utils/audit';
import type {AuditStore} from '../../discover/types';
import type {AuditRun} from '../types';

type Props = {
  run: AuditRun;
  /** store whose sign-in / proof / sign-off is uploading */
  busyStore: string | null;
  onSignIn: (store: AuditStore) => void;
  onProof: (store: AuditStore, source: 'camera' | 'library') => void;
  onSignOff: (store: AuditStore) => void;
  /** dev builds: record a whole visit for the next store without the camera */
  onDevQuickVisit?: () => void;
  /** dev builds: stand in for HR reviewing a batch */
  onDevReview?: (batch: number, status: 'approved' | 'flagged') => void;
};

type Filter = 'todo' | 'done' | 'all';
const PREVIEW = 8;

/**
 * Audit works (e.g. mystery audits): one store at a time. Sign in with a selfie, upload proof,
 * sign off with a selfie. No location requirement and nothing waits for verification: HR
 * reviews the visits in batches (every `reviewEvery` stores).
 */
export default function AuditWork({run, busyStore, onSignIn, onProof, onSignOff, onDevQuickVisit, onDevReview}: Props) {
  const sum = useMemo(() => auditSummary(run), [run]);
  return (
    <>
      {sum.current ? (
        <CurrentStore run={run} store={sum.current} busy={busyStore === sum.current.id} onProof={onProof} onSignOff={onSignOff} onDevQuickVisit={onDevQuickVisit} />
      ) : sum.next ? (
        <NextStore store={sum.next} busy={busyStore === sum.next.id} reviewEvery={run.reviewEvery} onSignIn={onSignIn} onDevQuickVisit={onDevQuickVisit} />
      ) : null}
      <StoreList run={run} doneCount={sum.done.length} canStart={!sum.current && !busyStore} onSignIn={onSignIn} />
      <Reviews batches={sum.batches} reviewEvery={run.reviewEvery} onDevReview={onDevReview} />
    </>
  );
}

function SectionHead({title, sub, right}: {title: string; sub?: string; right?: string}) {
  return (
    <View style={styles.head}>
      <View style={styles.flex}>
        <Text style={styles.h2} accessibilityRole="header">
          {title}
        </Text>
        {sub ? <Text style={styles.sub}>{sub}</Text> : null}
      </View>
      {right ? <Text style={styles.count}>{right}</Text> : null}
    </View>
  );
}

function DevLink({label, onPress}: {label: string; onPress: () => void}) {
  const [pressed, setPressed] = useState(false);
  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      hitSlop={8}
      accessibilityRole="button"
      style={pressed && styles.pressed}>
      <Text style={styles.devText}>{label}</Text>
    </Pressable>
  );
}

function NextStore({store, busy, reviewEvery, onSignIn, onDevQuickVisit}: {store: AuditStore; busy: boolean; reviewEvery: number; onSignIn: (s: AuditStore) => void; onDevQuickVisit?: () => void}) {
  return (
    <View style={styles.section}>
      <SectionHead title="Next store" sub="Or pick any store from the list below." />
      <Surface radius={22} style={styles.card}>
        <StoreHead store={store} />
        <View style={styles.actions}>
          {store.coordinate && (
            <SoftButton label="Directions" icon={PATHS.map} height={44} onPress={() => openDirections(store.coordinate!, store.name)} style={styles.flex} />
          )}
          <PrimaryButton
            label="Sign in"
            icon={<Icon d={PATHS.camera} size={16} color={C.white} strokeWidth={1.8} />}
            height={44}
            fontSize={14}
            loading={busy}
            onPress={() => onSignIn(store)}
            style={styles.flex}
          />
        </View>
        <Note text={`Sign in with a selfie once you're inside. No location check: HR reviews your visits every ${reviewEvery} stores.`} />
        {onDevQuickVisit && <DevLink label="Dev only: simulate a full store visit" onPress={onDevQuickVisit} />}
      </Surface>
    </View>
  );
}

function CurrentStore({run, store, busy, onProof, onSignOff, onDevQuickVisit}: {run: AuditRun; store: AuditStore; busy: boolean; onProof: Props['onProof']; onSignOff: Props['onSignOff']; onDevQuickVisit?: () => void}) {
  const visit = run.visits[store.id];
  const proofs = visit?.proofs ?? [];
  const needProof = run.proofRequired && proofs.length === 0;
  return (
    <View style={styles.section}>
      <SectionHead title="You're at" />
      <Surface radius={22} style={styles.card}>
        <StoreHead store={store} chip="In progress" />

        <Step n={1} done title="Signed in" detail={visit?.signIn ? `Selfie at ${clockTime(new Date(visit.signIn.at))}` : ''} photo={visit?.signIn?.photoUri} />

        <Step n={2} done={proofs.length > 0} title="Proof of audit" detail={run.proofHint ? `${run.proofHint}.` : 'Photos that show the audit was done.'}>
          {proofs.length > 0 && (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.thumbs}>
              {proofs.map((p, i) => (
                <Image key={p.uri + i} source={{uri: p.uri}} style={styles.thumb} accessibilityLabel={`Proof photo ${i + 1}`} />
              ))}
            </ScrollView>
          )}
          <View style={styles.actions}>
            <SoftButton label="Upload" icon={PATHS.doc} height={42} onPress={() => onProof(store, 'library')} style={styles.flex} />
            <PrimaryButton
              label={proofs.length ? 'Add photo' : 'Take photo'}
              icon={<Icon d={PATHS.camera} size={16} color={C.white} strokeWidth={1.8} />}
              height={42}
              fontSize={13.5}
              loading={busy}
              onPress={() => onProof(store, 'camera')}
              style={styles.flex}
            />
          </View>
        </Step>

        <Step n={3} done={false} title="Sign off" detail={needProof ? 'Add proof of the audit first.' : 'Take a selfie as you leave the store.'} last>
          <PrimaryButton
            label="Sign off with a selfie"
            icon={<Icon d={PATHS.camera} size={16} color={C.white} strokeWidth={1.8} />}
            height={44}
            fontSize={14}
            disabled={needProof || busy}
            onPress={() => onSignOff(store)}
          />
        </Step>
        {onDevQuickVisit && <DevLink label="Dev only: finish this store now" onPress={onDevQuickVisit} />}
      </Surface>
    </View>
  );
}

function StoreHead({store, chip}: {store: AuditStore; chip?: string}) {
  return (
    <View style={styles.storeHead}>
      <View style={styles.storeIcon}>
        <Icon d={PATHS.box} size={20} color={C.violet} strokeWidth={1.8} />
      </View>
      <View style={styles.flex}>
        <Text style={styles.storeName} numberOfLines={2}>
          {store.name}
        </Text>
        <Text style={styles.storeAddr} numberOfLines={1}>
          {store.address}
        </Text>
      </View>
      {chip && (
        <View style={[styles.chip, {backgroundColor: C.chipBg}]}>
          <Text style={[styles.chipText, {color: C.tagText}]}>{chip}</Text>
        </View>
      )}
    </View>
  );
}

function Step({n, done, title, detail, photo, last, children}: {n: number; done: boolean; title: string; detail: string; photo?: string; last?: boolean; children?: React.ReactNode}) {
  return (
    <View style={[styles.step, !last && styles.stepGap]}>
      {done ? (
        <View style={[styles.mark, styles.markDone]}>
          <Icon d={PATHS.check} size={13} color={C.white} strokeWidth={3} />
        </View>
      ) : (
        <View style={[styles.mark, styles.markTodo]}>
          <Text style={styles.markNum}>{n}</Text>
        </View>
      )}
      <View style={styles.stepBody}>
        <View style={styles.stepTitleRow}>
          {photo && <Image source={{uri: photo}} style={styles.selfie} accessibilityLabel={`${title} selfie`} />}
          <View style={styles.flex}>
            <Text style={styles.stepTitle}>{title}</Text>
            {detail ? <Text style={styles.stepDetail}>{detail}</Text> : null}
          </View>
        </View>
        {children}
      </View>
    </View>
  );
}

function Note({text}: {text: string}) {
  return (
    <View style={styles.note}>
      <Icon d={PATHS.info} size={14} color={C.tagText} strokeWidth={1.8} />
      <Text style={styles.noteText}>{text}</Text>
    </View>
  );
}

function StoreList({run, doneCount, canStart, onSignIn}: {run: AuditRun; doneCount: number; canStart: boolean; onSignIn: (s: AuditStore) => void}) {
  const [filter, setFilter] = useState<Filter>('todo');
  const [expanded, setExpanded] = useState(false);
  const [morePressed, setMorePressed] = useState(false);
  const total = run.stores.length;
  const isDone = (s: AuditStore) => !!run.visits[s.id]?.signOff;
  const rows = run.stores.filter(s => (filter === 'all' ? true : filter === 'done' ? isDone(s) : !isDone(s)));
  const shown = expanded ? rows : rows.slice(0, PREVIEW);
  return (
    <View style={styles.section}>
      <SectionHead title="Stores" right={`${doneCount} of ${total} done`} />
      <Surface radius={22} style={styles.listCard}>
        <View style={styles.bar}>
          <View style={[styles.barFill, {width: `${total ? (doneCount / total) * 100 : 0}%`}]} />
        </View>
        <View style={styles.filters} accessibilityRole="tablist">
          <FilterChip label={`To do ${total - doneCount}`} on={filter === 'todo'} onPress={() => setFilter('todo')} />
          <FilterChip label={`Done ${doneCount}`} on={filter === 'done'} onPress={() => setFilter('done')} />
          <FilterChip label={`All ${total}`} on={filter === 'all'} onPress={() => setFilter('all')} />
        </View>
        {shown.length === 0 ? (
          <Text style={styles.empty}>{filter === 'done' ? 'No stores done yet.' : 'Every store is done.'}</Text>
        ) : (
          shown.map((s, i) => <StoreRow key={s.id} n={run.stores.indexOf(s) + 1} store={s} run={run} first={i === 0} canStart={canStart} onSignIn={onSignIn} />)
        )}
        {rows.length > PREVIEW && (
          <Pressable
            onPress={() => setExpanded(e => !e)}
            onPressIn={() => setMorePressed(true)}
            onPressOut={() => setMorePressed(false)}
            accessibilityRole="button"
            style={[styles.more, morePressed && styles.pressed]}>
            <Text style={styles.moreText}>{expanded ? 'Show less' : `Show all ${rows.length}`}</Text>
          </Pressable>
        )}
      </Surface>
    </View>
  );
}

function StoreRow({n, store, run, first, canStart, onSignIn}: {n: number; store: AuditStore; run: AuditRun; first: boolean; canStart: boolean; onSignIn: (s: AuditStore) => void}) {
  const [pressed, setPressed] = useState(false);
  const v = run.visits[store.id];
  const state = v?.signOff ? 'done' : v?.signIn ? 'now' : 'todo';
  return (
    <View style={[styles.row, !first && styles.divider]}>
      <View style={[styles.rowNum, state === 'done' && styles.rowNumDone]}>
        {state === 'done' ? <Icon d={PATHS.check} size={12} color={C.paidText} strokeWidth={2.8} /> : <Text style={styles.rowNumText}>{n}</Text>}
      </View>
      <View style={styles.flex}>
        <Text style={styles.rowName} numberOfLines={1}>
          {store.name}
        </Text>
        <Text style={styles.rowAddr} numberOfLines={1}>
          {store.address}
        </Text>
      </View>
      {state === 'done' ? (
        <View style={[styles.chip, {backgroundColor: C.paidBg}]}>
          <Text style={[styles.chipText, {color: C.paidText}]}>Done {clockTime(new Date(v!.signOff!.at))}</Text>
        </View>
      ) : state === 'now' ? (
        <View style={[styles.chip, {backgroundColor: C.chipBg}]}>
          <Text style={[styles.chipText, {color: C.tagText}]}>In progress</Text>
        </View>
      ) : canStart ? (
        <Pressable
          onPress={() => onSignIn(store)}
          onPressIn={() => setPressed(true)}
          onPressOut={() => setPressed(false)}
          hitSlop={6}
          accessibilityRole="button"
          accessibilityLabel={`Sign in at ${store.name}`}
          style={[styles.start, pressed && styles.pressed]}>
          <Text style={styles.startText}>Sign in</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

function FilterChip({label, on, onPress}: {label: string; on: boolean; onPress: () => void}) {
  const [pressed, setPressed] = useState(false);
  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      accessibilityRole="tab"
      accessibilityState={{selected: on}}
      style={[styles.filter, on && styles.filterOn, pressed && styles.pressed]}>
      <Text style={[styles.filterText, on && styles.filterTextOn]}>{label}</Text>
    </Pressable>
  );
}

const BATCH_LOOK: Record<AuditBatch['status'], {bg: string; fg: string}> = {
  upcoming: {bg: C.line, fg: C.sub},
  collecting: {bg: C.chipBg, fg: C.tagText},
  pending: {bg: C.awaitingTile, fg: C.awaiting},
  approved: {bg: C.paidBg, fg: C.paidText},
  flagged: {bg: C.dangerBg, fg: C.dangerText},
};

function Reviews({batches, reviewEvery, onDevReview}: {batches: AuditBatch[]; reviewEvery: number; onDevReview?: Props['onDevReview']}) {
  return (
    <View style={styles.section}>
      <SectionHead title="HR review" sub={`HR reviews your sign-ins, sign-offs and proof every ${reviewEvery} stores.`} />
      <Surface radius={22} style={styles.plainCard}>
        {batches.map((b, i) => {
          const look = BATCH_LOOK[b.status];
          const label =
            b.status === 'upcoming'
              ? 'Not started'
              : b.status === 'collecting'
                ? `${b.done} of ${b.size} done`
                : b.status === 'pending'
                  ? 'Waiting for HR review'
                  : b.status === 'approved'
                    ? 'Approved'
                    : 'Flagged';
          return (
            <View key={b.index} style={[styles.batch, i > 0 && styles.divider]}>
              <View style={styles.batchRow}>
                <View style={styles.flex}>
                  <Text style={styles.rowName}>Batch {b.index + 1}</Text>
                  <Text style={styles.rowAddr}>
                    Stores {b.from}–{b.to}
                  </Text>
                </View>
                <View style={[styles.chip, {backgroundColor: look.bg}]}>
                  <Text style={[styles.chipText, {color: look.fg}]}>{label}</Text>
                </View>
              </View>
              {b.status === 'flagged' && b.note ? <Text style={styles.flagNote}>{b.note}</Text> : null}
              {b.status === 'pending' && onDevReview && (
                <View style={styles.devRow}>
                  <DevLink label="Dev only: simulate HR approving" onPress={() => onDevReview(b.index, 'approved')} />
                  <DevLink label="flagging" onPress={() => onDevReview(b.index, 'flagged')} />
                </View>
              )}
            </View>
          );
        })}
      </Surface>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {marginHorizontal: 20, rowGap: 10},
  head: {flexDirection: 'row', alignItems: 'flex-end', columnGap: 12},
  flex: {flex: 1, minWidth: 0},
  h2: {...font('700', 18, C.ink, 22), letterSpacing: -0.2},
  sub: {...font('400', 13, C.sub, 17), marginTop: 2},
  count: font('600', 13, C.tagText),
  card: {padding: 16, rowGap: 12},
  listCard: {paddingTop: 14, overflow: 'hidden'},
  plainCard: {overflow: 'hidden'},
  actions: {flexDirection: 'row', columnGap: 8},
  storeHead: {flexDirection: 'row', alignItems: 'flex-start', columnGap: 12},
  storeIcon: {width: 40, height: 40, borderRadius: 12, backgroundColor: C.tile, alignItems: 'center', justifyContent: 'center'},
  storeName: font('700', 15, C.ink, 20),
  storeAddr: {...font('400', 12.5, C.sub), marginTop: 2},
  chip: {height: 24, paddingHorizontal: 9, borderRadius: 12, justifyContent: 'center'},
  chipText: font('600', 11.5),
  step: {flexDirection: 'row', alignItems: 'flex-start', columnGap: 12},
  stepGap: {paddingBottom: 4},
  mark: {width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginTop: 1},
  markDone: {backgroundColor: C.violet},
  markTodo: {borderWidth: 1.5, borderColor: C.dashed},
  markNum: font('600', 12, C.tagText),
  stepBody: {flex: 1, minWidth: 0, rowGap: 8},
  stepTitleRow: {flexDirection: 'row', alignItems: 'center', columnGap: 10},
  stepTitle: font('600', 14, C.ink, 19),
  stepDetail: {...font('400', 12, C.sub, 17), marginTop: 1},
  selfie: {width: 36, height: 36, borderRadius: 10, backgroundColor: C.line},
  thumbs: {columnGap: 8},
  thumb: {width: 52, height: 52, borderRadius: 10, backgroundColor: C.line},
  note: {flexDirection: 'row', alignItems: 'flex-start', columnGap: 8, padding: 10, borderRadius: 12, backgroundColor: C.tint},
  noteText: {...font('500', 12, C.tagText, 17), flex: 1},
  devText: {...font('500', 11.5, C.sub), textDecorationLine: 'underline'},
  devRow: {flexDirection: 'row', flexWrap: 'wrap', columnGap: 12, rowGap: 6, marginTop: 6},
  bar: {height: 6, borderRadius: 3, backgroundColor: C.line, marginHorizontal: 16, overflow: 'hidden'},
  barFill: {height: 6, borderRadius: 3, backgroundColor: C.ok},
  filters: {flexDirection: 'row', flexWrap: 'wrap', gap: 6, paddingHorizontal: 16, marginTop: 14, marginBottom: 4},
  filter: {height: 30, paddingHorizontal: 12, borderRadius: 15, justifyContent: 'center', backgroundColor: C.white, borderWidth: 1, borderColor: C.line},
  filterOn: {backgroundColor: C.violet, borderColor: C.violet},
  filterText: font('600', 12, C.body),
  filterTextOn: {color: C.white},
  empty: {...font('400', 13, C.sub), padding: 16},
  row: {flexDirection: 'row', alignItems: 'center', columnGap: 12, paddingVertical: 11, paddingHorizontal: 16},
  divider: {borderTopWidth: 1, borderTopColor: C.hair},
  rowNum: {width: 26, height: 26, borderRadius: 13, backgroundColor: C.line, alignItems: 'center', justifyContent: 'center'},
  rowNumDone: {backgroundColor: C.paidBg},
  rowNumText: font('600', 11, C.sub),
  rowName: font('600', 13.5, C.ink, 18),
  rowAddr: {...font('400', 11.5, C.sub, 16), marginTop: 1},
  start: {height: 30, paddingHorizontal: 12, borderRadius: 15, justifyContent: 'center', backgroundColor: C.tint},
  startText: font('600', 12.5, C.tagText),
  more: {alignItems: 'center', paddingVertical: 12, borderTopWidth: 1, borderTopColor: C.hair},
  moreText: font('600', 13, C.tagText),
  batch: {paddingVertical: 12, paddingHorizontal: 16},
  batchRow: {flexDirection: 'row', alignItems: 'center', columnGap: 12},
  flagNote: {...font('400', 12, C.dangerText, 17), marginTop: 6},
  pressed: {opacity: 0.75},
});
