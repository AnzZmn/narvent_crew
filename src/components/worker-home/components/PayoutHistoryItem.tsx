import {useState} from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import IconTile from '../../ui/IconTile';
import {C, font} from '../../ui/theme';
import {TRADE_ICON} from '../../discover/tradeIcons';
import {inr} from './money';
import type {PayoutItem, PayoutStatus} from '../types';

type Props = {
  item: PayoutItem;
  first: boolean;
  /** opens the payment's full breakdown */
  onPress?: (item: PayoutItem) => void;
};

const STATUS: Record<PayoutStatus, {label: string; bg: string; fg: string}> = {
  paid: {label: 'Paid', bg: C.paidBg, fg: C.paidText},
  processing: {label: 'Processing', bg: C.chipBg, fg: C.tagText},
  pending: {label: 'Pending', bg: C.pendingBg, fg: C.pendingText},
  failed: {label: 'Failed', bg: C.dangerBg, fg: C.dangerText},
  cancelled: {label: 'Cancelled', bg: C.dangerBg, fg: C.dangerText},
};

/** History row: trade tile, title, meta, amount and status chip. Tapping opens the payment breakdown. */
export default function PayoutHistoryItem({item, first, onPress}: Props) {
  const [pressed, setPressed] = useState(false);
  const b = item.breakdown;
  const status = STATUS[b.route.payoutStatus];

  return (
    <Pressable
      onPress={() => onPress?.(item)}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      disabled={!onPress}
      accessibilityRole="button"
      accessibilityLabel={`${item.title}, ${item.date}, ${inr(b.net)}, ${status.label}`}
      accessibilityHint="Opens the payment breakdown"
      style={[styles.row, !first && styles.divider, pressed && styles.pressed]}>
      <IconTile d={TRADE_ICON[item.trade]} size={40} iconSize={20} radius={12} />
      <View style={styles.mid}>
        <Text style={styles.title} numberOfLines={1}>
          {item.title}
        </Text>
        <Text style={styles.meta} numberOfLines={1}>
          {item.date} · {item.location} · {item.hours} hr
        </Text>
      </View>
      <View style={styles.right}>
        <Text style={styles.amount}>{inr(b.net)}</Text>
        <View style={[styles.chip, {backgroundColor: status.bg}]}>
          <Text style={[styles.chipText, {color: status.fg}]}>{status.label}</Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {flexDirection: 'row', alignItems: 'center', columnGap: 12, paddingVertical: 14, paddingHorizontal: 16},
  divider: {borderTopWidth: 1, borderTopColor: C.flatLine},
  mid: {flex: 1, minWidth: 0, rowGap: 3},
  title: font('600', 14, C.ink),
  meta: font('400', 12, C.sub),
  right: {alignItems: 'flex-end', rowGap: 5},
  amount: font('700', 15, C.ink),
  chip: {height: 20, paddingHorizontal: 8, borderRadius: 10, justifyContent: 'center'},
  chipText: font('600', 11),
  pressed: {opacity: 0.8},
});
