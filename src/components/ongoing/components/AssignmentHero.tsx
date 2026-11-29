import {StyleSheet, Text, View} from 'react-native';
import {Icon} from '../../ui/icons';
import {C, font} from '../../ui/theme';
import {TRADE_ICON} from '../../discover/tradeIcons';
import {formatINR} from '../../discover/utils/format';
import type {Checkpoint, LiveAssignment, StageState} from '../types';

const BAR: Record<StageState, string> = {done: C.white, now: C.lime, next: 'rgba(255,255,255,0.24)'};

type Props = {
  assignment: LiveAssignment;
  /** current sign-in / sign-off (may include a selfie just sent from this device) */
  signIn: Checkpoint;
  signOff: Checkpoint;
};

type Stage = {label: string; sub: string; state: StageState};

/**
 * Booked → Checked in → Working → Signed off, from the two checkpoints: the coordinator's
 * sign-in verification moves the worker to Checked in + Working; sign-off verification ends it.
 */
function stagesOf(a: LiveAssignment, signIn: Checkpoint, signOff: Checkpoint): Stage[] {
  const current = signIn.status !== 'verified' ? 1 : signOff.status !== 'verified' ? 2 : 4;
  const subs = [
    a.bookedLabel,
    signIn.status === 'verified' ? signIn.at ?? 'Done' : signIn.status === 'pending' ? 'Verifying' : 'Selfie needed',
    signIn.status === 'verified' ? 'Now' : 'After sign-in',
    signOff.status === 'verified' ? signOff.at ?? 'Done' : signOff.status === 'pending' ? 'Verifying' : `By ${a.expectedFinish}`,
  ];
  return ['Booked', 'Checked in', 'Working', 'Signed off'].map((label, i) => ({
    label,
    sub: subs[i],
    state: i < current ? 'done' : i === current ? 'now' : 'next',
  }));
}

/** Solid violet card: trade, job, pay and the Booked → Signed off progress strip. */
export default function AssignmentHero({assignment: a, signIn, signOff}: Props) {
  const stages = stagesOf(a, signIn, signOff);
  return (
    <View style={styles.card}>
      <View style={styles.top}>
        <View style={styles.tile}>
          <Icon d={TRADE_ICON[a.trade]} size={22} color={C.white} strokeWidth={1.8} />
        </View>
        <View style={styles.mid}>
          <Text style={styles.title} numberOfLines={2}>
            {a.title}
          </Text>
          <Text style={styles.summary} numberOfLines={2}>
            {a.summary}
          </Text>
        </View>
        <View style={styles.payBox}>
          <Text style={styles.pay}>{formatINR(a.pay)}</Text>
          <Text style={styles.unit}>{a.payUnit}</Text>
        </View>
      </View>

      <View style={styles.stages} accessibilityRole="progressbar" accessibilityLabel={progressLabel(stages)}>
        {stages.map(s => (
          <View key={s.label} style={styles.stage} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
            <View style={[styles.bar, {backgroundColor: BAR[s.state]}]} />
            <Text style={[styles.stageLabel, s.state === 'next' && styles.dim]}>{s.label}</Text>
            <Text style={styles.stageSub}>{s.sub}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

function progressLabel(stages: Stage[]) {
  const now = stages.find(s => s.state === 'now');
  return now ? `Progress: ${now.label}, ${now.sub}` : 'Progress: complete';
}

const styles = StyleSheet.create({
  card: {marginHorizontal: 20, padding: 18, borderRadius: 22, backgroundColor: C.purplePressed, rowGap: 16},
  top: {flexDirection: 'row', alignItems: 'flex-start', columnGap: 12},
  tile: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  mid: {flex: 1, minWidth: 0, rowGap: 3},
  title: font('700', 20, C.white, 24),
  summary: font('400', 13, C.chipBg, 17),
  payBox: {alignItems: 'flex-end', rowGap: 2},
  pay: font('700', 20, C.white, 24),
  unit: font('400', 12, C.chipBg),
  stages: {flexDirection: 'row', columnGap: 6},
  stage: {flex: 1, rowGap: 6},
  bar: {height: 4, borderRadius: 2},
  stageLabel: font('600', 11, C.white, 14),
  dim: {color: C.chipBg},
  stageSub: font('400', 11, C.chipBg, 14),
});
