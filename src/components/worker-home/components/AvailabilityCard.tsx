import {useMemo, useState} from 'react';
import {Pressable, ScrollView, StyleSheet, Text, View} from 'react-native';
import Surface from './Surface';
import Toggle from '../../ui/Toggle';
import {Icon, PATHS} from '../../ui/icons';
import {C, font, useGlass} from '../../ui/theme';
import DayPill from '../../discover/components/DayPill';
import {buildDays} from '../../discover/utils/slots';
import type {Availability} from '../types';

type Props = {
  value: Availability;
  onToggle: (available: boolean) => void;
  onEdit?: () => void;
};

/** Master availability switch, the next 7 days and the slots for the picked day. */
export default function AvailabilityCard({value, onToggle, onEdit}: Props) {
  const glass = useGlass();
  const days = useMemo(() => buildDays(7), []);
  const [picked, setPicked] = useState(0);
  const [pressed, setPressed] = useState(false);

  const day = days[picked];
  const schedule = value.week[day.date.getDay()];
  const slots = value.available && schedule?.on ? schedule.slots : [];

  return (
    <Surface radius={22} style={styles.card}>
      <View style={styles.top}>
        <View style={styles.text}>
          <Text style={styles.title} accessibilityRole="header">
            Your availability
          </Text>
          <Text style={styles.sub}>
            {value.available ? 'Clients can book you in these slots' : 'Paused · you won’t get new requests'}
          </Text>
        </View>
        <Toggle value={value.available} onChange={onToggle} accessibilityLabel="I'm available for work" />
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.strip} style={styles.stripWrap}>
        {days.map((d, i) => {
          const open = value.available && value.week[d.date.getDay()]?.on && value.week[d.date.getDay()].slots.length > 0;
          return (
            <View key={d.key} style={styles.dayCol}>
              <DayPill day={d} selected={i === picked} onPress={() => setPicked(i)} />
              <View style={[styles.dot, open && styles.dotOn]} />
            </View>
          );
        })}
      </ScrollView>

      <View style={[styles.slotsBox, glass ? styles.insetGlass : styles.insetFlat]}>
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
          <Icon d={PATHS.calendar} size={18} color={C.tagText} strokeWidth={2} />
          <Text style={styles.editText}>Set days & time slots</Text>
        </Pressable>
      )}
    </Surface>
  );
}

const styles = StyleSheet.create({
  card: {marginHorizontal: 20, padding: 16, rowGap: 14},
  top: {flexDirection: 'row', alignItems: 'center', columnGap: 12},
  text: {flex: 1, rowGap: 2},
  title: {...font('700', 18, C.ink, 22), letterSpacing: -0.2},
  sub: font('400', 13, C.sub, 17),
  stripWrap: {marginHorizontal: -16},
  strip: {paddingHorizontal: 16, columnGap: 8},
  dayCol: {alignItems: 'center', rowGap: 6},
  dot: {width: 6, height: 6, borderRadius: 3},
  dotOn: {backgroundColor: C.violet},
  slotsBox: {paddingVertical: 12, paddingHorizontal: 14, borderRadius: 14, rowGap: 8},
  insetFlat: {backgroundColor: C.flatBg},
  insetGlass: {backgroundColor: 'rgba(255,255,255,0.42)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.6)'},
  dayLong: font('600', 13, C.body),
  slots: {flexDirection: 'row', flexWrap: 'wrap', gap: 8},
  slot: {
    height: 32,
    paddingHorizontal: 12,
    borderRadius: 12,
    justifyContent: 'center',
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.flatLine,
  },
  slotText: font('600', 13, C.ink),
  none: font('400', 13, C.sub, 18),
  edit: {
    height: 46,
    borderRadius: 14,
    backgroundColor: C.chipBg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    columnGap: 8,
  },
  editText: font('600', 15, C.tagText),
  pressed: {opacity: 0.75},
});
