import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import BottomSheet from "./BottomSheet";
import PrimaryButton from "../../ui/PrimaryButton";
import { C, font } from "../../ui/theme";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
/** years offered after this one */
const AHEAD = 8;

type Props = {
  open: boolean;
  onClose: () => void;
  title: string;
  /** "May 2028" (also reads "May, 2028" and full month names) */
  value?: string;
  /** saves "May 2028" */
  onSave: (v: string) => void;
};

/** "May 2028" → { m: 4, y: 2028 } */
function parse(v?: string): { m: number; y: number } | null {
  const match = v?.match(/([A-Za-z]{3,})\.?,?\s*(\d{4})/);
  if (!match) return null;
  const m = MONTHS.findIndex((x) => match[1].toLowerCase().startsWith(x.toLowerCase()));
  return m >= 0 ? { m, y: Number(match[2]) } : null;
}

/** Month and year, for a date in the future (e.g. expected course completion). */
export default function MonthYearSheet(p: Props) {
  return (
    <BottomSheet open={p.open} onClose={p.onClose}>
      {p.open ? <Body {...p} /> : null}
    </BottomSheet>
  );
}

function Body({ title, value, onSave }: Props) {
  const now = new Date();
  const thisYear = now.getFullYear();
  const thisMonth = now.getMonth();
  const start = parse(value);
  const [year, setYear] = useState(start && start.y >= thisYear ? start.y : thisYear);
  const [month, setMonth] = useState<number | null>(start && start.y >= thisYear ? start.m : null);
  const years = Array.from({ length: AHEAD + 1 }, (_, i) => thisYear + i);
  const past = (m: number) => year === thisYear && m < thisMonth;
  const chosen = month != null && !past(month);

  return (
    <View>
      <Text style={styles.title} accessibilityRole="header">
        {title}
      </Text>

      <Text style={styles.label}>Year</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.years}>
        {years.map((y) => (
          <Chip key={y} label={String(y)} on={y === year} onPress={() => setYear(y)} wide />
        ))}
      </ScrollView>

      <Text style={styles.label}>Month</Text>
      <View style={styles.months} accessibilityRole="radiogroup">
        {MONTHS.map((m, i) => (
          <Chip
            key={m}
            label={m}
            a11y={`${LONG[i]} ${year}`}
            on={chosen && i === month}
            disabled={past(i)}
            onPress={() => setMonth(i)}
          />
        ))}
      </View>

      <Text style={styles.preview} accessibilityLiveRegion="polite">
        {chosen ? `${LONG[month!]} ${year}` : "Pick a month"}
      </Text>
      <PrimaryButton
        label="Save"
        height={48}
        disabled={!chosen}
        onPress={() => chosen && onSave(`${MONTHS[month!]} ${year}`)}
        style={styles.save}
      />
    </View>
  );
}

function Chip({
  label,
  a11y,
  on,
  disabled,
  wide,
  onPress,
}: {
  label: string;
  a11y?: string;
  on: boolean;
  disabled?: boolean;
  wide?: boolean;
  onPress: () => void;
}) {
  const [pressed, setPressed] = useState(false);
  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      disabled={disabled}
      accessibilityRole="radio"
      accessibilityLabel={a11y ?? label}
      accessibilityState={{ selected: on, disabled: !!disabled }}
      style={[
        styles.chip,
        wide ? styles.wide : styles.cell,
        on && styles.chipOn,
        disabled && styles.chipOff,
        pressed && styles.pressed,
      ]}
    >
      <Text style={[styles.chipText, on && styles.chipTextOn, disabled && styles.chipTextOff]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  title: { ...font("700", 16, C.ink), marginTop: 12, textAlign: "center" },
  label: { ...font("600", 13, C.ink), marginTop: 18, marginBottom: 8 },
  years: { columnGap: 8 },
  months: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    height: 44,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: C.flatLine,
    backgroundColor: C.white,
    alignItems: "center",
    justifyContent: "center",
  },
  wide: { paddingHorizontal: 16 },
  cell: { flexBasis: "22%", flexGrow: 1 },
  chipOn: { backgroundColor: C.violet, borderColor: C.violet },
  chipOff: { backgroundColor: C.flatBg },
  chipText: font("600", 14, C.body),
  chipTextOn: { color: C.white },
  chipTextOff: { color: C.faint, textDecorationLine: "line-through" },
  preview: { ...font("500", 13, C.tagText), marginTop: 16, textAlign: "center" },
  save: { marginTop: 12 },
  pressed: { opacity: 0.75 },
});
