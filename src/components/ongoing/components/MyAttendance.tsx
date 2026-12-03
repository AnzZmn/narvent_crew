import {StyleSheet, Text, View} from 'react-native';
import Surface from '../../worker-home/components/Surface';
import PrimaryButton from '../../ui/PrimaryButton';
import {Icon, PATHS} from '../../ui/icons';
import {C, font} from '../../ui/theme';
import {clockTime} from '../utils/fromJob';
import type {AssignmentDay, AttendanceMark} from '../types';

type Props = {
  days: AssignmentDay[];
  /** day key → the coordinator's mark for this worker */
  marks: Record<string, AttendanceMark>;
  todayKey: string;
  /** shows "Show my QR" while today isn't marked */
  onShowQr?: () => void;
};

type Status = 'present' | 'absent' | 'waiting' | 'upcoming';

const LOOK: Record<Status, {bg: string; fg: string; icon: string | null}> = {
  present: {bg: C.paidBg, fg: C.paidText, icon: PATHS.check},
  absent: {bg: C.dangerBg, fg: C.dangerText, icon: PATHS.close},
  waiting: {bg: C.chipBg, fg: C.tagText, icon: PATHS.clock},
  upcoming: {bg: C.line, fg: C.sub, icon: null},
};

/**
 * Worker's own attendance, one row per day of the job: present (with the time the field
 * coordinator scanned them), absent, not marked yet (today) or upcoming.
 */
export default function MyAttendance({days, marks, todayKey, onShowQr}: Props) {
  const statusOf = (key: string): Status =>
    marks[key] ? 'present' : key < todayKey ? 'absent' : key === todayKey ? 'waiting' : 'upcoming';
  const sofar = days.filter(d => d.key <= todayKey);
  const present = sofar.filter(d => marks[d.key]).length;
  const todayWaiting = days.some(d => d.key === todayKey) && !marks[todayKey];

  return (
    <View style={styles.section}>
      <View style={styles.head}>
        <View style={styles.flex}>
          <Text style={styles.title} accessibilityRole="header">
            Your attendance
          </Text>
          <Text style={styles.sub}>The field coordinator marks you present by scanning your QR.</Text>
        </View>
        {days.length > 1 && (
          <Text style={styles.count} accessibilityLabel={`Present ${present} of ${sofar.length} days so far`}>
            {present}/{sofar.length} days
          </Text>
        )}
      </View>

      <Surface radius={22} style={styles.card}>
        {days.map((d, i) => {
          const st = statusOf(d.key);
          const look = LOOK[st];
          const isToday = d.key === todayKey;
          const text =
            st === 'present'
              ? `Present · ${clockTime(new Date(marks[d.key].at))}`
              : st === 'absent'
                ? 'Absent'
                : st === 'waiting'
                  ? 'Not marked yet'
                  : 'Upcoming';
          return (
            <View
              key={d.key}
              style={[styles.row, i > 0 && styles.divider]}
              accessible
              accessibilityLabel={`${isToday ? 'Today, ' : ''}${d.label}: ${text}`}>
              <View style={[styles.mark, {backgroundColor: look.bg}]}>
                {look.icon ? <Icon d={look.icon} size={13} color={look.fg} strokeWidth={2.6} /> : <View style={[styles.dot, {backgroundColor: look.fg}]} />}
              </View>
              <View style={styles.flex}>
                <Text style={[styles.day, st === 'upcoming' && styles.dim]}>{d.label}</Text>
                {days.length > 1 && <Text style={styles.dayNo}>Day {i + 1}{isToday ? ' · Today' : ''}</Text>}
              </View>
              <View style={[styles.chip, {backgroundColor: look.bg}]}>
                <Text style={[styles.chipText, {color: look.fg}]}>{text}</Text>
              </View>
            </View>
          );
        })}

        {todayWaiting && onShowQr && (
          <View style={styles.callout}>
            <View style={styles.calloutRow}>
              <Icon d={PATHS.qr} size={16} color={C.tagText} strokeWidth={1.8} />
              <Text style={styles.calloutText}>When you reach the site, show your QR to the field coordinator.</Text>
            </View>
            <PrimaryButton
              label="Show my QR"
              icon={<Icon d={PATHS.qr} size={16} color={C.white} strokeWidth={1.8} />}
              height={44}
              fontSize={14}
              onPress={onShowQr}
            />
          </View>
        )}
      </Surface>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {marginHorizontal: 20, rowGap: 10},
  head: {flexDirection: 'row', alignItems: 'flex-end', columnGap: 12},
  flex: {flex: 1, minWidth: 0},
  title: {...font('700', 18, C.ink, 22), letterSpacing: -0.2},
  sub: {...font('400', 13, C.sub, 17), marginTop: 2},
  count: font('600', 13, C.tagText),
  card: {paddingVertical: 4, overflow: 'hidden'},
  row: {flexDirection: 'row', alignItems: 'center', columnGap: 12, paddingVertical: 12, paddingHorizontal: 16},
  divider: {borderTopWidth: 1, borderTopColor: C.hair},
  mark: {width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center'},
  dot: {width: 6, height: 6, borderRadius: 3},
  day: font('600', 14, C.ink, 18),
  dim: {color: C.sub},
  dayNo: {...font('400', 12, C.sub, 16), marginTop: 1},
  chip: {height: 24, paddingHorizontal: 9, borderRadius: 12, justifyContent: 'center'},
  chipText: font('600', 11.5),
  callout: {margin: 12, marginTop: 4, padding: 12, borderRadius: 16, backgroundColor: C.tint, rowGap: 10},
  calloutRow: {flexDirection: 'row', alignItems: 'center', columnGap: 8},
  calloutText: {...font('500', 12.5, C.tagText, 17), flex: 1},
});
