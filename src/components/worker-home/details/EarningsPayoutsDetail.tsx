import {useMemo, useState} from 'react';
import {StyleSheet, Text, View} from 'react-native';
import DetailScreen from '../components/DetailScreen';
import Surface from '../components/Surface';
import PayoutSummaryCard from '../components/PayoutSummaryCard';
import PayoutHistoryItem from '../components/PayoutHistoryItem';
import {inr} from '../components/money';
import IconTile from '../../ui/IconTile';
import {PATHS} from '../../ui/icons';
import {C, font, type Variant} from '../../ui/theme';
import TradeChip from '../../discover/components/TradeChip';
import type {EarningsPayoutsData, PayoutItem} from '../types';

export type EarningsPayoutsDetailProps = {
  data: EarningsPayoutsData;
  onBack: () => void;
  onMonthPress?: () => void;
  /** a history row was tapped: open that payment's breakdown */
  onPressPayout?: (item: PayoutItem) => void;
  variant?: Variant;
};

type Filter = 'all' | 'paid' | 'pending';

const statusOf = (i: PayoutItem) => i.breakdown.route.payoutStatus;
const isPaid = (i: PayoutItem) => statusOf(i) === 'paid';
/** awaiting money: not yet paid, and not cancelled or failed */
const isPending = (i: PayoutItem) => statusOf(i) === 'pending' || statusOf(i) === 'processing';

/** Past month's totals, next payout, then every submitted assignment by month. A row opens its payment breakdown. */
export default function EarningsPayoutsDetail({
  data,
  onBack,
  onMonthPress,
  onPressPayout,
  variant,
}: EarningsPayoutsDetailProps) {
  const [filter, setFilter] = useState<Filter>('all');

  const summary = useMemo(() => {
    const items = data.history[0]?.items ?? [];
    const sum = (xs: PayoutItem[]) => xs.reduce((s, i) => s + i.breakdown.net, 0);
    const paid = items.filter(isPaid);
    const pending = items.filter(isPending);
    return {
      total: sum(paid) + sum(pending),
      received: sum(paid),
      receivedCount: paid.length,
      pending: sum(pending),
      pendingCount: pending.length,
      assignments: paid.length + pending.length,
      hours: [...paid, ...pending].reduce((s, i) => s + i.hours, 0),
    };
  }, [data.history]);

  const all = useMemo(() => data.history.flatMap(m => m.items), [data.history]);
  const keep = (i: PayoutItem) => filter === 'all' || (filter === 'paid' ? isPaid(i) : isPending(i));
  const groups = data.history
    .map(m => {
      const items = m.items.filter(keep);
      return {month: m.month, items, total: items.reduce((s, i) => s + i.breakdown.net, 0)};
    })
    .filter(g => g.items.length);
  const shown = groups.reduce((s, g) => s + g.items.length, 0);

  const filters: {key: Filter; label: string; count: number}[] = [
    {key: 'all', label: 'All', count: all.length},
    {key: 'paid', label: 'Paid', count: all.filter(isPaid).length},
    {key: 'pending', label: 'Pending', count: all.filter(isPending).length},
  ];

  const next = data.nextPayout;

  return (
    <DetailScreen title="Earnings & payouts" onBack={onBack} variant={variant}>
      <View style={styles.top}>
        <PayoutSummaryCard monthLabel={data.monthLabel} rangeLabel={data.rangeLabel} onMonthPress={onMonthPress} {...summary} />

        {next && (
          <Surface radius={18} style={styles.next}>
            <IconTile d={PATHS.clock} size={40} iconSize={20} radius={12} />
            <View style={styles.flex}>
              <Text style={styles.nextTitle}>
                Next payout: {inr(next.amount)} on {next.date}
              </Text>
              <Text style={styles.nextSub}>
                {next.laterAmount && next.laterDate ? `${inr(next.laterAmount)} more on ${next.laterDate} · ` : ''}to {next.method}
              </Text>
            </View>
          </Surface>
        )}
      </View>

      <View style={styles.history}>
        <View style={styles.pad}>
          <Text style={styles.h2} accessibilityRole="header">
            Payout history
          </Text>
          <Text style={styles.h2Sub}>{"Every assignment you've submitted and what it paid."}</Text>
        </View>

        <View style={[styles.pad, styles.filters]} accessibilityRole="radiogroup">
          {filters.map(f => (
            <TradeChip key={f.key} label={f.label} count={f.count} active={filter === f.key} onPress={() => setFilter(f.key)} />
          ))}
        </View>

        {groups.map(g => (
          <View key={g.month} style={styles.group}>
            <View style={styles.groupHead}>
              <Text style={styles.groupLabel}>{g.month}</Text>
              <Text style={styles.groupLabel}>{inr(g.total)}</Text>
            </View>
            <Surface radius={22} style={styles.list}>
              {g.items.map((item, k) => (
                <PayoutHistoryItem
                  key={item.id}
                  item={item}
                  first={k === 0}
                  onPress={onPressPayout}
                />
              ))}
            </Surface>
          </View>
        ))}

        <Text style={styles.foot}>
          {shown ? `Showing ${shown} of ${all.length} submitted assignments` : 'No assignments match this filter yet.'}
        </Text>
      </View>
    </DetailScreen>
  );
}

const styles = StyleSheet.create({
  flex: {flex: 1, minWidth: 0},
  top: {marginTop: 10, rowGap: 12},
  next: {marginHorizontal: 20, flexDirection: 'row', alignItems: 'center', columnGap: 12, paddingVertical: 14, paddingHorizontal: 16},
  nextTitle: font('600', 14, C.ink),
  nextSub: {...font('400', 12, C.sub), marginTop: 2},
  history: {marginTop: 26, rowGap: 12},
  pad: {paddingHorizontal: 20},
  h2: {...font('700', 18, C.ink, 22), letterSpacing: -0.2},
  h2Sub: {...font('400', 13, C.sub, 17), marginTop: 2},
  filters: {flexDirection: 'row', flexWrap: 'wrap', gap: 8},
  group: {marginHorizontal: 20, marginTop: 4, rowGap: 8},
  groupHead: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline'},
  groupLabel: font('600', 13, C.body),
  list: {overflow: 'hidden'},
  foot: {...font('400', 12, C.sub), textAlign: 'center', paddingHorizontal: 20, paddingTop: 4},
});
