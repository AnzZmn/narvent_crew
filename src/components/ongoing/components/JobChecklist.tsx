import {useState} from 'react';
import {Image, Pressable, ScrollView, StyleSheet, Text, View} from 'react-native';
import Surface from '../../worker-home/components/Surface';
import PrimaryButton from '../../ui/PrimaryButton';
import {Icon, PATHS} from '../../ui/icons';
import {C, font} from '../../ui/theme';
import SoftButton from '../../discover/components/SoftButton';
import type {Checkpoint, JobStep} from '../types';
import type {SiteCheck} from '../utils/site';

export type CheckpointKind = 'signIn' | 'signOff';
/** What the verifier decided about a selfie */
export type SelfieVerdict = 'verified' | 'rejected';
/** which action is uploading: 'signIn' | 'signOff' | `step:<id>` */
export type BusyKey = CheckpointKind | `step:${string}` | null;

type Props = {
  pocFirstName: string;
  signIn: Checkpoint;
  signOff: Checkpoint;
  steps: JobStep[];
  /** what to do on site; shown as one "Do the work" row after sign-in */
  instructions?: string[];
  /** the sign-in selfie was taken on Start / Continue work (QR-attendance works) */
  signInAtStart?: boolean;
  /**
   * Temporary, for testing without a backend: stand in for the verifier while a sign-in or
   * sign-off selfie is "Verifying". Pass it in dev builds only.
   */
  onDevVerdict?: (kind: CheckpointKind, v: SelfieVerdict) => void;
  /** sign-off needs the worker at the site (300 m); Take selfie stays off until ok */
  signOffSite?: SiteCheck;
  /** dev builds: take the sign-off selfie without the location check */
  onDevSignOffAnywhere?: () => void;
  busy: BusyKey;
  onCall: () => void;
  onSelfie: (kind: CheckpointKind) => void;
  onStepPhoto: (stepId: string, source: 'camera' | 'library') => void;
};

/**
 * "How to do this job": sign in with a geotagged selfie, any job steps (geotagged proof photos),
 * then sign off with a geotagged selfie. The coordinator verifies each selfie on the backend.
 */
export default function JobChecklist({pocFirstName: poc, signIn, signOff, steps, instructions = [], signInAtStart, onDevVerdict, signOffSite, onDevSignOffAnywhere, busy, onCall, onSelfie, onStepPhoto}: Props) {
  const work = instructions.length > 0 ? 1 : 0;
  const signedIn = signIn.status === 'verified';
  const stepsDone = steps.every(s => s.photos.length > 0);
  const total = steps.length + 2;
  const done = (signedIn ? 1 : 0) + steps.filter(s => s.photos.length > 0).length + (signOff.status === 'verified' ? 1 : 0);

  return (
    <View style={styles.section}>
      <View style={styles.head}>
        <View style={styles.flex}>
          <Text style={styles.title} accessibilityRole="header">
            How to do this job
          </Text>
          <Text style={styles.sub}>{poc} verifies each selfie before your status changes.</Text>
        </View>
        <Text style={styles.count}>
          {done} of {total} done
        </Text>
      </View>

      <Surface radius={22} style={styles.list}>
        <View style={styles.track} accessibilityElementsHidden importantForAccessibility="no">
          <View style={[styles.fill, {width: `${(done / total) * 100}%`}]} />
        </View>

        <CheckpointRow
          n={1}
          first
          title="Sign in with a selfie"
          detail={
            signInAtStart
              ? 'Taken when you started work, before this screen opened.'
              : `When you reach the site, call ${poc}. After the instructions, ${poc} asks you to take a geotagged selfie here.`
          }
          doneLabel="Signed in"
          cp={signIn}
          poc={poc}
          busy={busy === 'signIn'}
          onCall={onCall}
          onSelfie={() => onSelfie('signIn')}
          onDevVerdict={onDevVerdict && (v => onDevVerdict('signIn', v))}
        />

        {work > 0 && <WorkRow n={2} items={instructions} locked={!signedIn} done={signOff.status === 'verified'} />}

        {steps.map((s, i) => (
          <StepRow
            key={s.id}
            n={i + 2 + work}
            step={s}
            locked={!signedIn}
            busy={busy === `step:${s.id}`}
            onCamera={() => onStepPhoto(s.id, 'camera')}
            onUpload={() => onStepPhoto(s.id, 'library')}
          />
        ))}

        <CheckpointRow
          n={steps.length + 2 + work}
          title="Sign off with a selfie"
          detail={`When the work is done, call ${poc} and take a geotagged selfie here to sign off.`}
          doneLabel="Signed off"
          cp={signOff}
          poc={poc}
          locked={!signedIn ? `Unlocks after ${poc} verifies your sign-in.` : !stepsDone ? 'Add proof photos for every step first.' : undefined}
          busy={busy === 'signOff'}
          onCall={onCall}
          onSelfie={() => onSelfie('signOff')}
          onDevVerdict={onDevVerdict && (v => onDevVerdict('signOff', v))}
          site={signOffSite}
          onDevSkipSite={onDevSignOffAnywhere}
        />
      </Surface>
    </View>
  );
}

type CheckpointRowProps = {
  n: number;
  first?: boolean;
  title: string;
  detail: string;
  doneLabel: string;
  cp: Checkpoint;
  poc: string;
  /** reason the row can't be acted on yet */
  locked?: string;
  busy: boolean;
  onCall: () => void;
  onSelfie: () => void;
  onDevVerdict?: (v: SelfieVerdict) => void;
  /** where the worker is vs the site, when the selfie must be taken there */
  site?: SiteCheck;
  onDevSkipSite?: () => void;
};

function CheckpointRow({n, first, title, detail, doneLabel, cp, poc, locked, busy, onCall, onSelfie, onDevVerdict, site, onDevSkipSite}: CheckpointRowProps) {
  const [okPressed, setOkPressed] = useState(false);
  const [noPressed, setNoPressed] = useState(false);
  const [skipPressed, setSkipPressed] = useState(false);
  const chip =
    cp.status === 'pending'
      ? {label: 'Verifying', bg: C.chipBg, fg: C.tagText}
      : cp.status === 'verified'
        ? {label: cp.at ? `${doneLabel} · ${cp.at}` : doneLabel, bg: C.paidBg, fg: C.paidText}
        : cp.status === 'rejected'
          ? {label: 'Retake', bg: C.dangerBg, fg: C.dangerText}
          : null;
  const canAct = !locked && (cp.status === 'todo' || cp.status === 'rejected');
  const photoText =
    cp.status === 'pending'
      ? `Sent. ${poc} is verifying your selfie.`
      : cp.status === 'verified'
        ? `Verified by ${poc}.`
        : cp.status === 'rejected'
          ? `Not accepted${cp.note ? `: ${cp.note}` : ''}. Take a new selfie.`
          : '';

  return (
    <View style={[styles.row, !first && styles.divider]}>
      <Mark n={n} done={cp.status === 'verified'} dim={!!locked} />
      <View style={styles.body}>
        <View style={styles.titleRow}>
          <Text style={[styles.rowTitle, !!locked && styles.dimText]}>{title}</Text>
          {chip && (
            <View style={[styles.chip, {backgroundColor: chip.bg}]}>
              <Text style={[styles.chipText, {color: chip.fg}]}>{chip.label}</Text>
            </View>
          )}
        </View>
        <Text style={styles.detail}>{detail}</Text>

        {cp.photoUri && cp.status !== 'todo' ? (
          <View style={styles.proof}>
            <Image source={{uri: cp.photoUri}} style={styles.thumb} accessibilityIgnoresInvertColors accessibilityLabel={`${title} photo`} />
            <Text style={[styles.proofText, cp.status === 'rejected' && styles.rejected]}>{photoText}</Text>
          </View>
        ) : cp.status === 'rejected' ? (
          <Text style={[styles.proofText, styles.rejected]}>{photoText}</Text>
        ) : null}

        {onDevVerdict && cp.status === 'pending' && (
          <View style={styles.devRow}>
            <Pressable
              onPress={() => onDevVerdict('verified')}
              onPressIn={() => setOkPressed(true)}
              onPressOut={() => setOkPressed(false)}
              hitSlop={8}
              accessibilityRole="button"
              style={okPressed && styles.pressed}>
              <Text style={styles.devText}>Dev only: simulate {poc} verifying</Text>
            </Pressable>
            <Pressable
              onPress={() => onDevVerdict('rejected')}
              onPressIn={() => setNoPressed(true)}
              onPressOut={() => setNoPressed(false)}
              hitSlop={8}
              accessibilityRole="button"
              style={noPressed && styles.pressed}>
              <Text style={styles.devText}>rejecting</Text>
            </Pressable>
          </View>
        )}

        {locked ? (
          <View style={styles.locked}>
            <Icon d={PATHS.lock} size={14} color={C.sub} strokeWidth={1.8} />
            <Text style={styles.lockedText}>{locked}</Text>
          </View>
        ) : cp.status !== 'verified' ? (
          <>
            {canAct && site && (
              <View style={[styles.site, site.ok ? styles.siteOk : styles.siteFar]} accessibilityLiveRegion="polite">
                <Icon d={site.ok ? PATHS.check : PATHS.pin} size={14} color={site.ok ? C.paidText : C.body} strokeWidth={2} />
                <Text style={[styles.siteText, site.ok && styles.siteTextOk]}>{site.text}</Text>
              </View>
            )}
            <View style={styles.actions}>
              <SoftButton label={`Call ${poc}`} icon={PATHS.phone} height={42} onPress={onCall} style={styles.flex} />
              {canAct && (
                <PrimaryButton
                  label={cp.status === 'rejected' ? 'Retake selfie' : 'Take selfie'}
                  icon={<Icon d={PATHS.camera} size={16} color={C.white} strokeWidth={1.8} />}
                  height={42}
                  fontSize={13.5}
                  loading={busy}
                  disabled={!!site && !site.ok}
                  onPress={onSelfie}
                  style={styles.flex}
                />
              )}
            </View>
            {canAct && site && !site.ok && onDevSkipSite && (
              <Pressable
                onPress={onDevSkipSite}
                onPressIn={() => setSkipPressed(true)}
                onPressOut={() => setSkipPressed(false)}
                hitSlop={8}
                accessibilityRole="button"
                style={skipPressed && styles.pressed}>
                <Text style={styles.devText}>Dev only: take it without the location check</Text>
              </Pressable>
            )}
          </>
        ) : null}
      </View>
    </View>
  );
}

/** The job's to-do list, in order. Informational: no photos, done once the worker signs off. */
function WorkRow({n, items, locked, done}: {n: number; items: string[]; locked: boolean; done: boolean}) {
  return (
    <View style={[styles.row, styles.divider]}>
      <Mark n={n} done={done} dim={locked} />
      <View style={styles.body}>
        <Text style={[styles.rowTitle, locked && styles.dimText]}>Do the work</Text>
        <View style={styles.todo}>
          {items.map((t, i) => (
            <View key={i} style={styles.todoItem}>
              <Text style={[styles.todoNum, locked && styles.dimText]}>{i + 1}.</Text>
              <Text style={[styles.todoText, locked && styles.dimText]}>{t}</Text>
            </View>
          ))}
        </View>
        {locked && (
          <View style={styles.locked}>
            <Icon d={PATHS.lock} size={14} color={C.sub} strokeWidth={1.8} />
            <Text style={styles.lockedText}>Start after you sign in.</Text>
          </View>
        )}
      </View>
    </View>
  );
}

type StepRowProps = {
  n: number;
  step: JobStep;
  locked: boolean;
  busy: boolean;
  onCamera: () => void;
  onUpload: () => void;
};

function StepRow({n, step, locked, busy, onCamera, onUpload}: StepRowProps) {
  const has = step.photos.length > 0;
  return (
    <View style={[styles.row, styles.divider]}>
      <Mark n={n} done={has} dim={locked} />
      <View style={styles.body}>
        <View style={styles.titleRow}>
          <Text style={[styles.rowTitle, locked && styles.dimText]}>{step.title}</Text>
          {has && (
            <View style={[styles.chip, {backgroundColor: C.chipBg}]}>
              <Text style={[styles.chipText, {color: C.tagText}]}>
                {step.photos.length} photo{step.photos.length === 1 ? '' : 's'}
              </Text>
            </View>
          )}
        </View>
        <Text style={styles.detail}>{step.detail ? `${step.detail} ` : ''}Add geotagged photos as proof.</Text>

        {has && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.thumbs}>
            {step.photos.map((p, i) => (
              <Image key={p.uri + i} source={{uri: p.uri}} style={styles.thumb} accessibilityLabel={`${step.title} photo ${i + 1}`} />
            ))}
          </ScrollView>
        )}

        {locked ? (
          <View style={styles.locked}>
            <Icon d={PATHS.lock} size={14} color={C.sub} strokeWidth={1.8} />
            <Text style={styles.lockedText}>Unlocks after you sign in.</Text>
          </View>
        ) : (
          <View style={styles.actions}>
            <SoftButton label="Upload" icon={PATHS.doc} height={42} onPress={onUpload} style={styles.flex} />
            <PrimaryButton
              label={has ? 'Add photo' : 'Take photo'}
              icon={<Icon d={PATHS.camera} size={16} color={C.white} strokeWidth={1.8} />}
              height={42}
              fontSize={13.5}
              loading={busy}
              onPress={onCamera}
              style={styles.flex}
            />
          </View>
        )}
      </View>
    </View>
  );
}

function Mark({n, done, dim}: {n: number; done: boolean; dim: boolean}) {
  return done ? (
    <View style={[styles.mark, styles.markDone]} accessibilityElementsHidden importantForAccessibility="no">
      <Icon d={PATHS.check} size={13} color={C.white} strokeWidth={3} />
    </View>
  ) : (
    <View style={[styles.mark, styles.markTodo, dim && styles.markDim]} accessibilityElementsHidden importantForAccessibility="no">
      <Text style={[styles.num, dim && styles.dimText]}>{n}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {marginHorizontal: 20, rowGap: 10},
  head: {flexDirection: 'row', alignItems: 'flex-end', columnGap: 12},
  flex: {flex: 1},
  title: {...font('700', 18, C.ink, 22), letterSpacing: -0.2},
  sub: {...font('400', 13, C.sub, 17), marginTop: 2},
  count: font('600', 13, C.tagText),
  list: {overflow: 'hidden'},
  track: {height: 4, backgroundColor: C.flatLine},
  fill: {height: 4, backgroundColor: C.violet},
  row: {flexDirection: 'row', alignItems: 'flex-start', columnGap: 12, paddingVertical: 16, paddingHorizontal: 16},
  divider: {borderTopWidth: 1, borderTopColor: C.flatLine},
  mark: {width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center'},
  markDone: {backgroundColor: C.violet},
  markTodo: {borderWidth: 1.5, borderColor: C.dashed},
  markDim: {borderColor: C.flatLine},
  num: font('600', 12, C.tagText),
  body: {flex: 1, minWidth: 0, rowGap: 6},
  titleRow: {flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8},
  rowTitle: {...font('600', 14, C.ink, 19), flexShrink: 1},
  dimText: {color: C.sub},
  chip: {height: 22, paddingHorizontal: 8, borderRadius: 11, justifyContent: 'center'},
  chipText: font('600', 11),
  detail: font('400', 12, C.sub, 17),
  proof: {flexDirection: 'row', alignItems: 'center', columnGap: 10, marginTop: 4},
  thumb: {width: 44, height: 44, borderRadius: 10, backgroundColor: C.flatLine},
  thumbs: {columnGap: 8, marginTop: 4},
  proofText: {...font('400', 12, C.body, 17), flex: 1},
  rejected: {color: C.dangerText},
  locked: {flexDirection: 'row', alignItems: 'center', columnGap: 6, marginTop: 4},
  lockedText: font('400', 12, C.sub),
  actions: {flexDirection: 'row', columnGap: 8, marginTop: 6},
  todo: {rowGap: 6, marginTop: 2},
  todoItem: {flexDirection: 'row', columnGap: 6},
  todoNum: {...font('600', 12.5, C.tagText, 18), minWidth: 16},
  todoText: {...font('400', 12.5, C.body, 18), flex: 1},
  devRow: {flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 12, rowGap: 6, marginTop: 4},
  devText: {...font('500', 11.5, C.sub), textDecorationLine: 'underline'},
  site: {flexDirection: 'row', alignItems: 'center', columnGap: 6, marginTop: 4, paddingVertical: 8, paddingHorizontal: 10, borderRadius: 10},
  siteOk: {backgroundColor: C.paidBg},
  siteFar: {backgroundColor: C.line},
  siteText: {...font('500', 12, C.body, 16), flex: 1},
  siteTextOk: {color: C.paidText},
  pressed: {opacity: 0.75},
});
