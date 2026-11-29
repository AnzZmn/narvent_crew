import {useState} from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import {Icon, PATHS} from '../../ui/icons';
import {C, font} from '../../ui/theme';
import {inr} from './money';

type Props = {
  monthLabel: string;
  rangeLabel: string;
  total: number;
  received: number;
  receivedCount: number;
  pending: number;
  pendingCount: number;
  assignments: number;
  hours: number;
  onMonthPress?: () => void;
};

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** Solid violet card: past month's total, received vs pending split, and the two totals. */
export default function PayoutSummaryCard({
  monthLabel,
  rangeLabel,
  total,
  received,
  receivedCount,
  pending,
  pendingCount,
  assignments,
  hours,
  onMonthPress,
}: Props) {
  const [pressed, setPressed] = useState(false);
  const receivedShare = total > 0 ? received / total : 1;

  return (
    <View style={styles.card} accessibilityRole="summary">
      <View style={styles.top}>
        <Text style={styles.kicker}>Total earnings · past month</Text>
        <Pressable
          onPress={onMonthPress}
          onPressIn={() => setPressed(true)}
          onPressOut={() => setPressed(false)}
          disabled={!onMonthPress}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={`Month: ${monthLabel}. Change month`}
          style={[styles.month, pressed && styles.pressed]}>
          <Text style={styles.monthText}>{monthLabel}</Text>
          <Icon d={PATHS.chevronDown} size={14} color={C.white} strokeWidth={2.4} />
        </Pressable>
      </View>

      <View style={styles.totalBox}>
        <Text style={styles.total}>{inr(total)}</Text>
        <Text style={styles.sub}>
          {rangeLabel} · {plural(assignments, 'assignment')} · {hours} hrs
        </Text>
      </View>

      <View style={styles.split} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <View style={[styles.splitPart, styles.white, {flex: receivedShare}]} />
        {pending > 0 && <View style={[styles.splitPart, styles.lime, {flex: 1 - receivedShare}]} />}
      </View>

      <View style={styles.tiles}>
        <View style={styles.tile} accessible accessibilityLabel={`Received ${inr(received)}, ${plural(receivedCount, 'payout')}`}>
          <View style={styles.tileHead}>
            <View style={[styles.dot, styles.white]} />
            <Text style={styles.tileLabel}>Received</Text>
          </View>
          <Text style={styles.tileValue}>{inr(received)}</Text>
          <Text style={styles.tileSub}>{plural(receivedCount, 'payout')}</Text>
        </View>
        <View style={styles.tile} accessible accessibilityLabel={`Pending ${inr(pending)}, ${plural(pendingCount, 'assignment')}`}>
          <View style={styles.tileHead}>
            <View style={[styles.dot, styles.lime]} />
            <Text style={styles.tileLabel}>Pending</Text>
          </View>
          <Text style={styles.tileValue}>{inr(pending)}</Text>
          <Text style={styles.tileSub}>{plural(pendingCount, 'assignment')}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {marginHorizontal: 20, padding: 18, borderRadius: 22, backgroundColor: C.purplePressed, rowGap: 14},
  top: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', columnGap: 8},
  kicker: {...font('600', 13, C.chipBg), flexShrink: 1},
  month: {
    height: 30,
    paddingLeft: 12,
    paddingRight: 10,
    borderRadius: 15,
    backgroundColor: 'rgba(255,255,255,0.16)',
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: 4,
  },
  monthText: font('600', 12, C.white),
  totalBox: {rowGap: 2},
  total: {...font('700', 38, C.white, 44), letterSpacing: -0.5},
  sub: font('400', 13, C.chipBg),
  split: {flexDirection: 'row', columnGap: 3, height: 8},
  splitPart: {borderRadius: 4},
  white: {backgroundColor: C.white},
  lime: {backgroundColor: C.lime},
  tiles: {flexDirection: 'row', columnGap: 10},
  tile: {flex: 1, padding: 12, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.12)', rowGap: 4},
  tileHead: {flexDirection: 'row', alignItems: 'center', columnGap: 6},
  dot: {width: 8, height: 8, borderRadius: 4},
  tileLabel: font('400', 12, C.chipBg),
  tileValue: font('700', 20, C.white),
  tileSub: font('400', 12, C.chipBg),
  pressed: {opacity: 0.75},
});
