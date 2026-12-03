import { Pressable, StyleSheet, Text, View } from "react-native";
import { C, font, useGlass } from "../../ui/theme";
import type { Day } from "../types";

type Props = {
  day: Day;
  selected: boolean;
  onPress: () => void;
  /** "avail": white pill, teal when selected (Home availability card) */
  tone?: "light" | "avail";
};

/** 56×62 day tile: weekday over date. */
export default function DayPill({
  day,
  selected,
  onPress,
  tone = "light",
}: Props) {
  const glass = useGlass();
  const avail = tone === "avail";
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={day.long}
      style={[
        styles.pill,
        avail ? styles.avail : glass ? styles.glass : styles.flat,
      ]}
    >
      {selected && (
        <View pointerEvents="none" style={[styles.on, avail && styles.onAvail]} />
      )}
      <Text
        style={[
          styles.wk,
          {
            color: avail
              ? selected
                ? C.availOnAccent
                : C.availSub
              : selected
                ? "rgba(255,255,255,0.82)"
                : C.muted,
          },
        ]}
      >
        {day.short}
      </Text>
      <Text
        style={[
          styles.num,
          {
            color: avail
              ? selected
                ? C.white
                : C.markerInk
              : selected
                ? C.white
                : C.markerInk,
          },
        ]}
      >
        {day.dayNum}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    width: 56,
    height: 62,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    rowGap: 3,
  },
  // Selected fill is its own layer, mounted only while selected, instead of
  // swapping the pill's own background/border colours (which left stale fills).
  // inset -1 covers the pill's 1px border.
  on: {
    position: "absolute",
    top: -1,
    left: -1,
    right: -1,
    bottom: -1,
    borderRadius: 16,
    backgroundColor: C.violet,
  },
  glass: {
    backgroundColor: "rgba(255,255,255,0.72)",
    borderColor: "rgba(255,255,255,0.95)",
  },
  flat: { backgroundColor: C.flatBg, borderColor: C.flatLine },
  avail: { backgroundColor: C.availRaised, borderColor: C.availLine },
  onAvail: { backgroundColor: C.availAccent },
  wk: font("500", 10.5),
  num: font("700", 17),
});
