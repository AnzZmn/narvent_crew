import { useState } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import DateTimePicker, { DateTimePickerAndroid } from "@react-native-community/datetimepicker";
import BottomSheet from "./BottomSheet";
import PrimaryButton from "../../ui/PrimaryButton";
import { Icon, PATHS } from "../../ui/icons";
import { C, font } from "../../ui/theme";
import { CLASS_DAY_ORDER, formatClassSchedule, formatHHMM } from "../profileRows";
import type { ClassSchedule } from "../types";

type Props = {
  open: boolean;
  onClose: () => void;
  value?: ClassSchedule;
  onSave: (s: ClassSchedule) => void;
};

const DEFAULT: ClassSchedule = { days: [1, 2, 3, 4, 5], from: "09:00", to: "13:00" };
const SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const toDate = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  const d = new Date();
  d.setHours(h, m, 0, 0);
  return d;
};
const toHHMM = (d: Date) =>
  `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;

/** Class timing: the days classes run, and from / to times (native time picker). */
export default function ClassTimeSheet(p: Props) {
  return (
    <BottomSheet open={p.open} onClose={p.onClose}>
      {p.open ? <Body {...p} /> : null}
    </BottomSheet>
  );
}

function Body({ value, onSave }: Props) {
  const [s, setS] = useState<ClassSchedule>(value ?? DEFAULT);
  // iOS: which time the inline spinner edits
  const [editing, setEditing] = useState<"from" | "to" | null>(null);

  const toggleDay = (d: number) =>
    setS((x) => ({ ...x, days: x.days.includes(d) ? x.days.filter((y) => y !== d) : [...x.days, d] }));
  const setTime = (which: "from" | "to", d: Date) => setS((x) => ({ ...x, [which]: toHHMM(d) }));

  const openTime = (which: "from" | "to") => {
    if (Platform.OS === "android") {
      DateTimePickerAndroid.open({
        value: toDate(s[which]),
        mode: "time",
        is24Hour: false,
        minuteInterval: 5,
        onValueChange: (_e, d) => d && setTime(which, d),
      });
    } else setEditing((e) => (e === which ? null : which));
  };

  const valid = s.days.length > 0 && s.to > s.from;
  const problem = !s.days.length
    ? "Pick at least one day."
    : s.to <= s.from
      ? "The end time must be after the start time."
      : null;

  return (
    <View>
      <Text style={styles.title} accessibilityRole="header">
        Class timings
      </Text>
      <Text style={styles.sub}>When you have classes, so jobs don&apos;t clash with them.</Text>

      <Text style={styles.label}>Days</Text>
      <View style={styles.days}>
        {CLASS_DAY_ORDER.map((d) => (
          <DayChip key={d} label={SHORT[d]} on={s.days.includes(d)} onPress={() => toggleDay(d)} />
        ))}
      </View>

      <Text style={styles.label}>Time</Text>
      <View style={styles.times}>
        <TimeBox label="From" value={formatHHMM(s.from)} active={editing === "from"} onPress={() => openTime("from")} />
        <Icon d={PATHS.chevronRight} size={16} color={C.sub} strokeWidth={2} />
        <TimeBox label="To" value={formatHHMM(s.to)} active={editing === "to"} onPress={() => openTime("to")} />
      </View>

      {Platform.OS === "ios" && editing ? (
        <DateTimePicker
          value={toDate(s[editing])}
          mode="time"
          display="spinner"
          minuteInterval={5}
          themeVariant="light"
          textColor={C.ink}
          onValueChange={(_e, d) => d && setTime(editing, d)}
          style={styles.spinner}
        />
      ) : null}

      <Text style={[styles.preview, problem && styles.problem]} accessibilityLiveRegion="polite">
        {problem ?? formatClassSchedule(s)}
      </Text>

      <PrimaryButton label="Save timings" height={48} disabled={!valid} onPress={() => onSave(s)} style={styles.save} />
    </View>
  );
}

function DayChip({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  const [pressed, setPressed] = useState(false);
  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: on }}
      accessibilityLabel={label}
      style={[styles.day, on && styles.dayOn, pressed && styles.pressed]}
    >
      <Text style={[styles.dayText, on && styles.dayTextOn]}>{label}</Text>
    </Pressable>
  );
}

function TimeBox({ label, value, active, onPress }: { label: string; value: string; active: boolean; onPress: () => void }) {
  const [pressed, setPressed] = useState(false);
  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      accessibilityRole="button"
      accessibilityLabel={`${label}: ${value}`}
      accessibilityHint="Opens the time picker"
      style={[styles.timeBox, active && styles.timeBoxOn, pressed && styles.pressed]}
    >
      <Text style={styles.timeLabel}>{label}</Text>
      <View style={styles.timeRow}>
        <Icon d={PATHS.clock} size={15} color={C.tagText} strokeWidth={2} />
        <Text style={styles.timeValue}>{value}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  title: { ...font("700", 16, C.ink), marginTop: 12, textAlign: "center" },
  sub: { ...font("400", 12.5, C.sub, 17), marginTop: 2, textAlign: "center" },
  label: { ...font("600", 13, C.ink), marginTop: 18, marginBottom: 8 },
  days: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  day: {
    minWidth: 44,
    height: 40,
    paddingHorizontal: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: C.flatLine,
    backgroundColor: C.white,
    alignItems: "center",
    justifyContent: "center",
    flexGrow: 1,
  },
  dayOn: { backgroundColor: C.violet, borderColor: C.violet },
  dayText: font("600", 13, C.body),
  dayTextOn: { color: C.white },
  times: { flexDirection: "row", alignItems: "center", columnGap: 8 },
  timeBox: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: C.flatLine,
    backgroundColor: C.white,
  },
  timeBoxOn: { borderColor: C.violet, borderWidth: 1.5 },
  timeLabel: font("500", 11.5, C.sub),
  timeRow: { flexDirection: "row", alignItems: "center", columnGap: 6, marginTop: 4 },
  timeValue: font("700", 16, C.ink),
  spinner: { alignSelf: "stretch", marginTop: 6 },
  preview: { ...font("500", 13, C.tagText, 18), marginTop: 16, textAlign: "center" },
  problem: { color: C.dangerText },
  save: { marginTop: 14 },
  pressed: { opacity: 0.75 },
});
