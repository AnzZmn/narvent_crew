import {useMemo, useState} from 'react';
import {Pressable, ScrollView, StyleSheet, Text, View} from 'react-native';
import Toggle from '../../ui/Toggle';
import {Icon, PATHS} from '../../ui/icons';
import {C, font} from '../../ui/theme';
import DayPill from '../../discover/components/DayPill';
import {buildDays} from '../../discover/utils/slots';
import type {Availability} from '../types';

type Props = {
  value: Availability;
  onToggle: (available: boolean) => void;
  onEdit?: () => void;
};

/**
 * Master availability switch, the next 7 days and the slots for the picked day.
 * The one teal card on Home (C.avail*), so it stands apart from the violet / amber cards.
 */
export default function AvailabilityCard({value, onToggle, onEdit}: Props) {
  const days = useMemo(() => buildDays(7), []);
  const [picked, setPicked] = useState(0);
  const [pressed, setPressed] = useState(false);

  const day = days[picked];
  const schedule = value.week[day.date.getDay()];
  const slots = value.available && schedule?.on ? schedule.slots : [];

  return (
    <View style={styles.card}>
      <View style={styles.top}>
        <View style={styles.icon}>
          <Icon d={PATHS.calendar} size={20} color={C.availAccent} strokeWidth={2} />
        </View>
        <View style={styles.text}>
          <Text style={styles.title} accessibilityRole="header">
            Your availability
          </Text>
          <Text style={styles.sub}>
            {value.available ? 'Clients can book you in these slots' : 'Paused · you won’t get new requests'}
          </Text>
        </View>
        <Toggle tone="avail" value={value.available} onChange={onToggle} accessibilityLabel="I'm available for work" />
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.strip} style={styles.stripWrap}>
        {days.map((d, i) => {
          const open = value.available && value.week[d.date.getDay()]?.on && value.week[d.date.getDay()].slots.length > 0;
          return (
            <View key={d.key} style={styles.dayCol}>
              <DayPill tone="avail" day={d} selected={i === picked} onPress={() => setPicked(i)} />
              <View style={[styles.dot, open && styles.dotOn]} />
            </View>
          );
        })}
      </ScrollView>

      <View style={styles.slotsBox}>
        <Text style={styles.dayLong}>{day.long}</Text>
        {slots.length ? (
          <View style={styles.slots}>
            {slots.map(s => (
              <View key={s} style={styles.slot}>
                <Text style={styles.slotText}>{s}</Text>
              </View>
            ))}
          </View>
        ) : (
          <Text style={styles.none}>{"Unavailable. Clients can't book you on this day."}</Text>
        )}
      </View>

      {onEdit && (
        <Pressable
          onPress={onEdit}
          onPressIn={() => setPressed(true)}
          onPressOut={() => setPressed(false)}
          accessibilityRole="button"
          style={[styles.edit, pressed && styles.pressed]}>
          <Icon d={PATHS.calendar} size={18} color={C.availAccent} strokeWidth={2} />
          <Text style={styles.editText}>Set days & time slots</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 20,
    padding: 16,
    rowGap: 14,
    borderRadius: 22,
    backgroundColor: C.availBg,
    borderWidth: 1.5,
    borderColor: C.availLine,
    elevation: 6,
    shadowColor: C.availAccent,
    shadowOpacity: 0.16,
    shadowRadius: 16,
    shadowOffset: {width: 0, height: 10},
  },
  icon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: C.availTile,
  },
  top: {flexDirection: 'row', alignItems: 'center', columnGap: 12},
  text: {flex: 1, rowGap: 2},
  title: {...font('700', 18, C.ink, 22), letterSpacing: -0.2},
  sub: font('400', 13, C.availSub, 17),
  stripWrap: {marginHorizontal: -16},
  strip: {paddingHorizontal: 16, columnGap: 8},
  dayCol: {alignItems: 'center', rowGap: 6},
  dot: {width: 6, height: 6, borderRadius: 3},
  dotOn: {backgroundColor: C.availAccent},
  slotsBox: {
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 14,
    rowGap: 8,
    backgroundColor: C.availRaised,
    borderWidth: 1,
    borderColor: C.availLine,
  },
  dayLong: font('600', 13, C.availSub),
  slots: {flexDirection: 'row', flexWrap: 'wrap', gap: 8},
  slot: {
    height: 32,
    paddingHorizontal: 12,
    borderRadius: 12,
    justifyContent: 'center',
    backgroundColor: C.availTile,
    borderWidth: 1,
    borderColor: C.availLine,
  },
  slotText: font('600', 13, C.availAccent),
  none: font('400', 13, C.availSub, 18),
  edit: {
    height: 46,
    borderRadius: 14,
    backgroundColor: C.availRaised,
    borderWidth: 1,
    borderColor: C.availLine,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    columnGap: 8,
  },
  editText: font('600', 15, C.availAccent),
  pressed: {opacity: 0.75},
});
