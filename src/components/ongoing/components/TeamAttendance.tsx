import {useMemo, useState} from 'react';
import {Alert, Linking, Pressable, ScrollView, StyleSheet, Text, View} from 'react-native';
import Surface from '../../worker-home/components/Surface';
import PrimaryButton from '../../ui/PrimaryButton';
import {Icon, PATHS} from '../../ui/icons';
import {C, MONO, font} from '../../ui/theme';
import {initials} from '../../discover/utils/format';
import {whatsappUrl} from '../../discover/utils/whatsapp';
import {clockTime} from '../utils/fromJob';
import type {ArrivalLog, AssignmentDay, AttendanceLog, TeamMember} from '../types';

type Filter = 'all' | 'present' | 'missing';

type Props = {
  teamName: string;
  members: TeamMember[];
  days: AssignmentDay[];
  log: AttendanceLog;
  todayKey: string;
  /** sign-in selfie sent: the scanner is open */
  unlocked: boolean;
  /** signed off: no more scanning */
  closed: boolean;
  signInBusy: boolean;
  onSignIn: () => void;
  onScan: () => void;
  /** dev builds: mark the next person without a camera */
  onDevScan?: () => void;
  /** sign-in selfies taken on site; arrived but unmarked people are flagged and listed first */
  arrivals?: ArrivalLog;
  /** dev builds: pretend the next person took their sign-in selfie */
  onDevArrive?: () => void;
};

/** Rows shown before "Show all". */
const PREVIEW = 8;

/**
 * Coordinator portal: the crew's attendance. Multi-day jobs get a day strip with each day's count;
 * today has the Scan QR button (after the sign-in selfie), past days are read-only.
 */
export default function TeamAttendance({teamName, members, days, log, todayKey, unlocked, closed, signInBusy, onSignIn, onScan, onDevScan, arrivals, onDevArrive}: Props) {
  const startIdx = Math.max(0, days.findIndex(d => d.key === todayKey));
  const [picked, setPicked] = useState(startIdx);
  const [filter, setFilter] = useState<Filter>('all');
  const [expanded, setExpanded] = useState(false);
  const [devPressed, setDevPressed] = useState(false);
  const [arrivePressed, setArrivePressed] = useState(false);
  const [morePressed, setMorePressed] = useState(false);

  const day = days[Math.min(picked, days.length - 1)];
  const marks = useMemo(() => log[day.key] ?? {}, [log, day.key]);
  const arrived = useMemo(() => arrivals?.[day.key] ?? {}, [arrivals, day.key]);
  const isToday = day.key === todayKey;
  const isPast = day.key < todayKey;
  const isFuture = day.key > todayKey;
  const present = members.filter(m => marks[m.nuId]).length;
  const arrivedWaiting = members.filter(m => arrived[m.nuId] && !marks[m.nuId]).length;
  const missingWord = isPast ? 'Absent' : 'Not yet';

  const rows = useMemo(() => {
    const list = members.filter(m => (filter === 'all' ? true : filter === 'present' ? !!marks[m.nuId] : !marks[m.nuId]));
    // arrived-but-unscanned first (they're waiting), then the rest still missing, then present
    // (latest first)
    const rank = (m: TeamMember) => (marks[m.nuId] ? 2 : arrived[m.nuId] ? 0 : 1);
    return list.sort((a, b) => {
      const ra = rank(a);
      const rb = rank(b);
      if (ra !== rb) return ra - rb;
      if (ra === 2) return marks[b.nuId].at.localeCompare(marks[a.nuId].at);
      if (ra === 0) return arrived[a.nuId].at.localeCompare(arrived[b.nuId].at);
      return a.name.localeCompare(b.name);
    });
  }, [members, marks, arrived, filter]);
  const shown = expanded ? rows : rows.slice(0, PREVIEW);

  return (
    <View style={styles.section}>
      <View style={styles.head}>
        <View style={styles.flex}>
          <Text style={styles.title} accessibilityRole="header">
            Team attendance
          </Text>
          <Text style={styles.sub}>
            {teamName} · {members.length} people{days.length > 1 ? ` · ${days.length} days` : ''}
          </Text>
        </View>
      </View>

      <Surface radius={22} style={styles.card}>
        {days.length > 1 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.days} style={styles.daysWrap}>
            {days.map((d, i) => (
              <DayTile
                key={d.key}
                day={d}
                todayKey={todayKey}
                selected={d.key === day.key}
                count={members.filter(m => log[d.key]?.[m.nuId]).length}
                total={members.length}
                onPress={() => {
                  setPicked(i);
                  setExpanded(false);
                }}
              />
            ))}
          </ScrollView>
        )}

        <View
          style={styles.summary}
          accessible
          accessibilityLabel={`${day.label}: ${present} of ${members.length} present${arrivedWaiting ? `, ${arrivedWaiting} arrived and waiting to be scanned` : ''}`}>
          <Text style={styles.big}>{present}</Text>
          <View style={styles.flex}>
            <Text style={styles.of}>of {members.length} present</Text>
            <Text style={styles.dayLabel}>{isToday ? `Today, ${day.label}` : day.label}</Text>
          </View>
          {arrivedWaiting > 0 && (
            <View style={styles.arrivedChip}>
              <Icon d={PATHS.camera} size={12} color={C.white} strokeWidth={2} />
              <Text style={styles.arrivedText}>{arrivedWaiting} arrived</Text>
            </View>
          )}
        </View>
        <View style={styles.bar}>
          <View style={[styles.barFill, {width: `${members.length ? (present / members.length) * 100 : 0}%`}]} />
        </View>

        {isToday && !unlocked ? (
          <View style={styles.notice}>
            <View style={styles.noticeRow}>
              <Icon d={PATHS.lock} size={15} color={C.tagText} strokeWidth={1.8} />
              <Text style={styles.noticeText}>Sign in with a selfie to unlock the QR scanner.</Text>
            </View>
            <PrimaryButton
              label="Take sign-in selfie"
              icon={<Icon d={PATHS.camera} size={16} color={C.white} strokeWidth={1.8} />}
              height={44}
              fontSize={14}
              loading={signInBusy}
              onPress={onSignIn}
            />
          </View>
        ) : isToday && closed ? (
          <Note icon={PATHS.check} text="You've signed off. Today's attendance is closed." />
        ) : isToday ? (
          <View style={styles.scanBox}>
            <PrimaryButton
              label="Scan QR"
              icon={<Icon d={PATHS.scan} size={18} color={C.white} strokeWidth={2} />}
              height={48}
              onPress={onScan}
            />
            <Text style={styles.hint}>Ask each person to tap Show my QR on their Ongoing screen.</Text>
            {onDevScan && present < members.length && (
              <Pressable
                onPress={onDevScan}
                onPressIn={() => setDevPressed(true)}
                onPressOut={() => setDevPressed(false)}
                hitSlop={6}
                accessibilityRole="button"
                style={devPressed && styles.pressed}>
                <Text style={styles.dev}>Simulate a scan (dev)</Text>
              </Pressable>
            )}
            {onDevArrive && present < members.length && (
              <Pressable
                onPress={onDevArrive}
                onPressIn={() => setArrivePressed(true)}
                onPressOut={() => setArrivePressed(false)}
                hitSlop={6}
                accessibilityRole="button"
                style={arrivePressed && styles.pressed}>
                <Text style={styles.dev}>Simulate someone arriving (dev)</Text>
              </Pressable>
            )}
          </View>
        ) : isPast ? (
          <Note icon={PATHS.lock} text="This day is over. Attendance is read-only." />
        ) : isFuture ? (
          <Note icon={PATHS.clock} text={`Scanning opens on ${day.label}.`} />
        ) : null}

        <View style={styles.filters} accessibilityRole="tablist">
          <FilterChip label={`All ${members.length}`} on={filter === 'all'} onPress={() => setFilter('all')} />
          <FilterChip label={`Present ${present}`} on={filter === 'present'} onPress={() => setFilter('present')} />
          <FilterChip label={`${missingWord} ${members.length - present}`} on={filter === 'missing'} onPress={() => setFilter('missing')} />
        </View>

        {shown.length === 0 ? (
          <Text style={styles.empty}>{filter === 'present' ? 'Nobody marked yet.' : 'Everyone is marked present.'}</Text>
        ) : (
          shown.map((m, i) => <MemberRow key={m.nuId} teamName={teamName} member={m} at={marks[m.nuId]?.at} arrivedAt={arrived[m.nuId]?.at} missingWord={isFuture ? null : missingWord} first={i === 0} />)
        )}

        {rows.length > PREVIEW && (
          <Pressable
            onPress={() => setExpanded(e => !e)}
            onPressIn={() => setMorePressed(true)}
            onPressOut={() => setMorePressed(false)}
            accessibilityRole="button"
            style={[styles.more, morePressed && styles.pressed]}>
            <Text style={styles.moreText}>{expanded ? 'Show less' : `Show all ${rows.length}`}</Text>
            <View style={expanded && styles.flip}>
              <Icon d={PATHS.chevronDown} size={16} color={C.tagText} strokeWidth={2} />
            </View>
          </Pressable>
        )}
      </Surface>
    </View>
  );
}

function DayTile({day, todayKey, selected, count, total, onPress}: {day: AssignmentDay; todayKey: string; selected: boolean; count: number; total: number; onPress: () => void}) {
  const [pressed, setPressed] = useState(false);
  const [wk, dnum] = day.label.split(' ');
  const future = day.key > todayKey;
  const name = day.key === todayKey ? 'Today' : wk;
  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      accessibilityRole="tab"
      accessibilityState={{selected}}
      accessibilityLabel={`${day.label}${future ? ', upcoming' : `, ${count} of ${total} present`}`}
      style={[styles.dayTile, selected && styles.dayOn, pressed && styles.pressed]}>
      <Text style={[styles.dayWk, selected && styles.onSub]}>{name}</Text>
      <Text style={[styles.dayNum, selected && styles.onText]}>{dnum}</Text>
      <Text style={[styles.dayCount, selected && styles.onSub]}>{future ? '—' : `${count}/${total}`}</Text>
    </Pressable>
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
      <Text style={[styles.filterText, on && styles.onText]}>{label}</Text>
    </Pressable>
  );
}

function MemberRow({teamName, member: m, at, arrivedAt, missingWord, first}: {teamName: string; member: TeamMember; at?: string; arrivedAt?: string; missingWord: string | null; first: boolean}) {
  const absent = missingWord === 'Absent';
  const [callPressed, setCallPressed] = useState(false);
  const [waPressed, setWaPressed] = useState(false);
  const openWhatsApp = () => {
    const url = m.phone && whatsappUrl(m.phone, `Hi ${m.name.split(/\s+/)[0]}, this is your Narvent field coordinator for ${teamName}.`);
    if (url) Linking.openURL(url).catch(() => Alert.alert("Couldn't open WhatsApp", `Call ${m.name} instead, or try again.`));
  };
  return (
    <View style={[styles.row, !first && styles.divider]}>
      {/* name, Narvent Id and status read as one item; the call button stays its own */}
      <View
        style={styles.rowInfo}
        accessible
        accessibilityLabel={`${m.name}, Narvent Id ${m.nuId.split('').join(' ')}, ${at ? `present at ${clockTime(new Date(at))}` : arrivedAt ? `arrived, sign-in selfie at ${clockTime(new Date(arrivedAt))}, not scanned yet` : (missingWord ?? 'upcoming')}`}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initials(m.name)}</Text>
        </View>
        <View style={styles.flex}>
          <Text style={styles.name} numberOfLines={1}>
            {m.name}
          </Text>
          <View style={styles.metaRow}>
            <Text style={styles.nuId}>{m.nuId}</Text>
            {at ? (
              <View style={[styles.chip, {backgroundColor: C.paidBg}]}>
                <Icon d={PATHS.checkSm} viewBox="0 0 12 12" size={10} color={C.paidText} strokeWidth={2.2} />
                <Text style={[styles.chipText, {color: C.paidText}]}>{clockTime(new Date(at))}</Text>
              </View>
            ) : arrivedAt ? (
              <View style={[styles.chip, {backgroundColor: C.arrived}]}>
                <Icon d={PATHS.camera} size={10} color={C.white} strokeWidth={2} />
                <Text style={[styles.chipText, {color: C.white}]}>Arrived {clockTime(new Date(arrivedAt))}</Text>
              </View>
            ) : missingWord ? (
              <View style={[styles.chip, {backgroundColor: absent ? C.dangerBg : C.chipBg}]}>
                <Text style={[styles.chipText, {color: absent ? C.dangerText : C.tagText}]}>{missingWord}</Text>
              </View>
            ) : null}
          </View>
        </View>
      </View>
      {m.phone ? (
        <Pressable
          onPress={openWhatsApp}
          onPressIn={() => setWaPressed(true)}
          onPressOut={() => setWaPressed(false)}
          hitSlop={4}
          accessibilityRole="button"
          accessibilityLabel={`WhatsApp ${m.name}`}
          accessibilityHint="Opens a WhatsApp chat"
          style={[styles.call, waPressed && styles.pressed]}>
          <Icon d={PATHS.chat} size={17} color={C.tagText} strokeWidth={1.8} />
        </Pressable>
      ) : null}
      {m.phone ? (
        <Pressable
          onPress={() => Linking.openURL(`tel:${m.phone}`)}
          onPressIn={() => setCallPressed(true)}
          onPressOut={() => setCallPressed(false)}
          hitSlop={4}
          accessibilityRole="button"
          accessibilityLabel={`Call ${m.name}`}
          accessibilityHint={`Dials ${m.phone}`}
          style={[styles.call, callPressed && styles.pressed]}>
          <Icon d={PATHS.phone} size={17} color={C.tagText} strokeWidth={1.8} />
        </Pressable>
      ) : null}
    </View>
  );
}

function Note({icon, text}: {icon: string; text: string}) {
  return (
    <View style={[styles.notice, styles.noticeRow]}>
      <Icon d={icon} size={15} color={C.tagText} strokeWidth={1.8} />
      <Text style={styles.noticeText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {marginHorizontal: 20, rowGap: 10},
  head: {flexDirection: 'row', alignItems: 'flex-end'},
  flex: {flex: 1, minWidth: 0},
  title: {...font('700', 18, C.ink, 22), letterSpacing: -0.2},
  sub: {...font('400', 13, C.sub, 17), marginTop: 2},
  card: {paddingVertical: 14, overflow: 'hidden'},
  daysWrap: {marginBottom: 14},
  days: {paddingHorizontal: 14, columnGap: 8},
  dayTile: {
    width: 64,
    paddingVertical: 8,
    borderRadius: 16,
    alignItems: 'center',
    rowGap: 1,
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.line,
  },
  dayOn: {backgroundColor: C.violet, borderColor: C.violet},
  dayWk: font('500', 11, C.sub),
  dayNum: font('700', 17, C.markerInk, 22),
  dayCount: font('600', 11, C.tagText),
  onText: {color: C.white},
  onSub: {color: 'rgba(255,255,255,0.88)'},
  summary: {flexDirection: 'row', alignItems: 'center', columnGap: 10, paddingHorizontal: 16},
  big: {...font('700', 32, C.ink, 36), letterSpacing: -0.5},
  of: font('600', 14, C.ink, 18),
  dayLabel: font('400', 12, C.sub, 16),
  arrivedChip: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: 4,
    height: 26,
    paddingHorizontal: 10,
    borderRadius: 13,
    backgroundColor: C.arrived,
  },
  arrivedText: font('600', 12, C.white),
  bar: {height: 6, borderRadius: 3, backgroundColor: C.line, marginHorizontal: 16, marginTop: 10, overflow: 'hidden'},
  barFill: {height: 6, borderRadius: 3, backgroundColor: C.ok},
  notice: {marginHorizontal: 16, marginTop: 14, padding: 12, borderRadius: 14, backgroundColor: C.tint, rowGap: 10},
  noticeRow: {flexDirection: 'row', alignItems: 'center', columnGap: 8},
  noticeText: {...font('500', 12.5, C.tagText, 17), flex: 1},
  scanBox: {marginHorizontal: 16, marginTop: 14, rowGap: 8, alignItems: 'stretch'},
  hint: {...font('400', 12, C.sub, 16), textAlign: 'center'},
  dev: {...font('500', 12, C.tagText), textAlign: 'center', textDecorationLine: 'underline'},
  filters: {flexDirection: 'row', flexWrap: 'wrap', gap: 6, paddingHorizontal: 16, marginTop: 16, marginBottom: 4},
  filter: {height: 30, paddingHorizontal: 12, borderRadius: 15, justifyContent: 'center', backgroundColor: C.white, borderWidth: 1, borderColor: C.line},
  filterOn: {backgroundColor: C.violet, borderColor: C.violet},
  filterText: font('600', 12, C.body),
  empty: {...font('400', 13, C.sub), paddingHorizontal: 16, paddingVertical: 16},
  row: {flexDirection: 'row', alignItems: 'center', columnGap: 8, paddingVertical: 10, paddingLeft: 16, paddingRight: 12},
  rowInfo: {flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', columnGap: 10, marginRight: 2},
  call: {width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: C.tint},
  divider: {borderTopWidth: 1, borderTopColor: C.hair},
  avatar: {width: 36, height: 36, borderRadius: 18, backgroundColor: C.chipBg, alignItems: 'center', justifyContent: 'center'},
  avatarText: font('700', 12.5, C.tagText),
  name: font('600', 13.5, C.ink, 18),
  metaRow: {flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6, marginTop: 3},
  nuId: {...font('500', 11, C.sub), fontFamily: MONO},
  chip: {height: 20, paddingHorizontal: 7, borderRadius: 10, flexDirection: 'row', alignItems: 'center', columnGap: 3},
  chipText: font('600', 11),
  more: {flexDirection: 'row', alignItems: 'center', justifyContent: 'center', columnGap: 4, paddingTop: 12, borderTopWidth: 1, borderTopColor: C.hair},
  moreText: font('600', 13, C.tagText),
  flip: {transform: [{rotate: '180deg'}]},
  pressed: {opacity: 0.75},
});
