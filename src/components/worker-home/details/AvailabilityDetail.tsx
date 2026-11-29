import {useState} from 'react';
import {Pressable, ScrollView, StyleSheet, Text, View} from 'react-native';
import DetailScreen from '../components/DetailScreen';
import Surface from '../components/Surface';
import Toggle from '../../ui/Toggle';
import PrimaryButton from '../../ui/PrimaryButton';
import {Icon, PATHS} from '../../ui/icons';
import {C, font, useGlass, type Variant} from '../../ui/theme';
import type {Availability, DaySchedule} from '../types';

export type AvailabilityDetailProps = {
  value: Availability;
  onBack: () => void;
  onSave: (value: Availability) => void;
  variant?: Variant;
};

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
/** Monday first, like a work week; values index into `week` (Sunday = 0). */
const ORDER = [1, 2, 3, 4, 5, 6, 0];

const PRESETS: {label: string; range: string}[] = [
  {label: 'Morning', range: '7:00 AM – 12:00 PM'},
  {label: 'Afternoon', range: '12:00 PM – 5:00 PM'},
  {label: 'Evening', range: '5:00 PM – 10:00 PM'},
  {label: 'Full day', range: '9:00 AM – 6:00 PM'},
];

/** 6 AM … 11 PM on the hour, for the custom range picker. */
const HOURS = Array.from({length: 18}, (_, i) => i + 6);
const hourLabel = (h: number) => `${h % 12 === 0 ? 12 : h % 12}:00 ${h < 12 ? 'AM' : 'PM'}`;

/** "7:00 PM – 11:00 PM" → minutes from midnight of the start, for sorting */
function startMinutes(range: string) {
  const m = /^(\d{1,2}):(\d{2}) (AM|PM)/.exec(range);
  if (!m) return 0;
  return ((+m[1] % 12) + (m[3] === 'PM' ? 12 : 0)) * 60 + +m[2];
}

const clone = (a: Availability): Availability => ({
  available: a.available,
  week: a.week.map(d => ({on: d.on, slots: [...d.slots]})),
});

/** Weekly booking slots: a switch per day, its time ranges, quick-add presets and a custom range. */
export default function AvailabilityDetail({value, onBack, onSave, variant}: AvailabilityDetailProps) {
  const [draft, setDraft] = useState(() => clone(value));
  const [adding, setAdding] = useState<number | null>(null);

  const dirty = JSON.stringify(draft) !== JSON.stringify(value);
  const openDays = draft.week.filter(d => d.on).length;

  const updateDay = (i: number, fn: (d: DaySchedule) => DaySchedule) =>
    setDraft(prev => ({...prev, week: prev.week.map((d, k) => (k === i ? fn({on: d.on, slots: [...d.slots]}) : d))}));

  const addSlot = (i: number, range: string) => {
    updateDay(i, d =>
      d.slots.includes(range) ? d : {...d, slots: [...d.slots, range].sort((a, b) => startMinutes(a) - startMinutes(b))},
    );
    setAdding(null);
  };

  return (
    <DetailScreen title="Availability" onBack={onBack} variant={variant} scroll={false}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <Surface tone="tint" radius={18} style={styles.master}>
          <View style={styles.flex}>
            <Text style={styles.masterTitle}>{"I'm available for work"}</Text>
            <Text style={styles.masterSub}>
              {draft.available ? 'Clients can book you in the slots below.' : 'Paused. You won’t get new job requests.'}
            </Text>
          </View>
          <Toggle
            value={draft.available}
            onChange={v => setDraft(prev => ({...prev, available: v}))}
            accessibilityLabel="I'm available for work"
          />
        </Surface>

        <View style={styles.head}>
          <View style={styles.flex}>
            <Text style={styles.title} accessibilityRole="header">
              Weekly booking slots
            </Text>
            <Text style={styles.sub}>Choose the days and times clients can book you.</Text>
          </View>
          <Text style={styles.count}>{openDays} of 7 days open</Text>
        </View>

        <Surface radius={22} style={!draft.available && styles.paused}>
          {ORDER.map((i, row) => (
            <DayRow
              key={i}
              name={DAY_NAMES[i]}
              day={draft.week[i]}
              first={row === 0}
              adding={adding === i}
              onToggle={() => {
                updateDay(i, d => ({...d, on: !d.on}));
                if (adding === i) setAdding(null);
              }}
              onRemove={k => updateDay(i, d => ({...d, slots: d.slots.filter((_, j) => j !== k)}))}
              onStartAdd={() => setAdding(i)}
              onCancelAdd={() => setAdding(null)}
              onAdd={range => addSlot(i, range)}
            />
          ))}
        </Surface>

      </ScrollView>

      <View style={styles.footer}>
        <PrimaryButton
          label="Save availability"
          height={52}
          fontSize={15}
          disabled={!dirty}
          onPress={() => {
            onSave(draft);
            onBack();
          }}
        />
      </View>
    </DetailScreen>
  );
}

type RowProps = {
  name: string;
  day: DaySchedule;
  first: boolean;
  adding: boolean;
  onToggle: () => void;
  onRemove: (index: number) => void;
  onStartAdd: () => void;
  onCancelAdd: () => void;
  onAdd: (range: string) => void;
};

function DayRow({name, day, first, adding, onToggle, onRemove, onStartAdd, onCancelAdd, onAdd}: RowProps) {
  const glass = useGlass();
  const [pressed, setPressed] = useState(false);
  const inset = glass ? styles.insetGlass : styles.insetFlat;
  return (
    <View style={[styles.row, !first && styles.divider]}>
      <View style={styles.rowTop}>
        <View style={styles.switch}>
          <Toggle value={day.on} onChange={onToggle} accessibilityLabel={`${name} available`} />
        </View>
        <Text style={styles.dayName}>{name}</Text>
        <View style={styles.slots}>
          {!day.on && (
            <View style={[styles.slot, styles.center, inset]}>
              <Text style={styles.unavailable}>Unavailable</Text>
            </View>
          )}
          {day.on &&
            day.slots.map((s, k) => (
              <View key={s} style={[styles.slot, inset]}>
                <Text style={styles.slotText} numberOfLines={1}>
                  {s}
                </Text>
                <Pressable
                  onPress={() => onRemove(k)}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel={`Remove ${name} ${s}`}
                  style={styles.remove}>
                  <View style={styles.removeDot}>
                    <Icon d={PATHS.close} size={10} color={C.white} strokeWidth={3.5} />
                  </View>
                </Pressable>
              </View>
            ))}
          {day.on && !adding && (
            <Pressable
              onPress={onStartAdd}
              onPressIn={() => setPressed(true)}
              onPressOut={() => setPressed(false)}
              accessibilityRole="button"
              accessibilityLabel={`Add time slot for ${name}`}
              style={[styles.add, pressed && styles.pressed]}>
              <Icon d={PATHS.plus} size={14} color={C.tagText} strokeWidth={2.6} />
              <Text style={styles.addText}>{day.slots.length ? 'Add more' : 'Add time slot'}</Text>
            </Pressable>
          )}
        </View>
      </View>
      {adding && <AddSlot name={name} taken={day.slots} onCancel={onCancelAdd} onAdd={onAdd} />}
    </View>
  );
}

function AddSlot({name, taken, onCancel, onAdd}: {name: string; taken: string[]; onCancel: () => void; onAdd: (range: string) => void}) {
  const [custom, setCustom] = useState(false);
  const [from, setFrom] = useState<number | null>(null);
  const [pressed, setPressed] = useState(false);
  const presets = PRESETS.filter(p => !taken.includes(p.range));

  return (
    <View style={styles.addBox}>
      <View style={styles.addHead}>
        <Text style={styles.addTitle}>{custom ? (from === null ? 'Start time' : 'End time') : `Quick add for ${name}`}</Text>
        <Pressable onPress={onCancel} hitSlop={10} accessibilityRole="button">
          <Text style={styles.cancel}>Cancel</Text>
        </Pressable>
      </View>

      {!custom ? (
        <>
          <View style={styles.presetGrid}>
            {presets.map(p => (
              <PresetButton key={p.label} label={p.label} range={p.range} onPress={() => onAdd(p.range)} />
            ))}
          </View>
          <Pressable
            onPress={() => setCustom(true)}
            onPressIn={() => setPressed(true)}
            onPressOut={() => setPressed(false)}
            accessibilityRole="button"
            style={[styles.customBtn, pressed && styles.pressed]}>
            <Text style={styles.addText}>Custom time…</Text>
          </Pressable>
        </>
      ) : (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hours}>
          {HOURS.filter(h => from === null || h > from).map(h => (
            <HourButton
              key={h}
              label={hourLabel(h)}
              onPress={() => (from === null ? setFrom(h) : onAdd(`${hourLabel(from)} – ${hourLabel(h)}`))}
            />
          ))}
        </ScrollView>
      )}
      {custom && from !== null && <Text style={styles.fromNote}>From {hourLabel(from)} — pick when you finish</Text>}
    </View>
  );
}

function PresetButton({label, range, onPress}: {label: string; range: string; onPress: () => void}) {
  const [pressed, setPressed] = useState(false);
  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      accessibilityRole="button"
      accessibilityLabel={`${label}, ${range}`}
      style={[styles.preset, pressed && styles.pressed]}>
      <Text style={styles.presetLabel}>{label}</Text>
      <Text style={styles.presetRange}>{range}</Text>
    </Pressable>
  );
}

function HourButton({label, onPress}: {label: string; onPress: () => void}) {
  const [pressed, setPressed] = useState(false);
  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      accessibilityRole="button"
      style={[styles.hour, pressed && styles.pressed]}>
      <Text style={styles.hourText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: {paddingHorizontal: 20, paddingTop: 10, paddingBottom: 24, rowGap: 14},
  flex: {flex: 1, minWidth: 0},
  master: {flexDirection: 'row', alignItems: 'center', columnGap: 12, paddingVertical: 14, paddingLeft: 16, paddingRight: 14},
  masterTitle: font('600', 15, C.ink),
  masterSub: {...font('400', 13, C.body, 17), marginTop: 2},
  head: {flexDirection: 'row', alignItems: 'flex-end', columnGap: 12, marginTop: 10},
  title: {...font('700', 18, C.ink, 22), letterSpacing: -0.2},
  sub: {...font('400', 13, C.sub, 17), marginTop: 2},
  count: font('600', 13, C.tagText),
  paused: {opacity: 0.5},
  row: {paddingVertical: 10, paddingRight: 12, paddingLeft: 8, rowGap: 8},
  divider: {borderTopWidth: 1, borderTopColor: C.flatLine},
  rowTop: {flexDirection: 'row', alignItems: 'flex-start', columnGap: 4},
  switch: {height: 44, width: 52, alignItems: 'center', justifyContent: 'center'},
  dayName: {...font('600', 15, C.ink, 44), width: 88},
  slots: {flex: 1, minWidth: 0, rowGap: 8},
  slot: {height: 44, borderRadius: 12, flexDirection: 'row', alignItems: 'center', paddingLeft: 12},
  center: {justifyContent: 'center', paddingLeft: 0},
  insetFlat: {backgroundColor: C.flatBg, borderWidth: 1, borderColor: C.flatLine},
  insetGlass: {backgroundColor: 'rgba(255,255,255,0.5)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.7)'},
  unavailable: font('400', 14, C.sub),
  slotText: {...font('600', 13, C.ink), flex: 1},
  remove: {width: 40, height: 42, alignItems: 'center', justifyContent: 'center'},
  removeDot: {width: 20, height: 20, borderRadius: 10, backgroundColor: C.muted, alignItems: 'center', justifyContent: 'center'},
  add: {
    height: 40,
    borderRadius: 12,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: C.violetTop,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    columnGap: 6,
  },
  addText: font('600', 13, C.tagText),
  addBox: {marginLeft: 56, padding: 12, borderRadius: 14, backgroundColor: C.flatSoft, rowGap: 10},
  addHead: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'},
  addTitle: font('600', 13, C.body),
  cancel: font('600', 13, C.tagText),
  presetGrid: {flexDirection: 'row', flexWrap: 'wrap', gap: 8},
  preset: {
    width: '48%',
    flexGrow: 1,
    height: 52,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: C.outline,
    backgroundColor: C.white,
    justifyContent: 'center',
    paddingHorizontal: 12,
    rowGap: 2,
  },
  presetLabel: font('600', 13, C.ink),
  presetRange: font('400', 12, C.sub),
  customBtn: {height: 40, borderRadius: 12, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center'},
  hours: {columnGap: 8},
  hour: {height: 40, paddingHorizontal: 12, borderRadius: 12, backgroundColor: C.white, borderWidth: 1, borderColor: C.outline, justifyContent: 'center'},
  hourText: font('600', 13, C.ink),
  fromNote: font('400', 12, C.sub),
  footer: {paddingHorizontal: 20, paddingTop: 12, paddingBottom: 12},
  pressed: {opacity: 0.75},
});
