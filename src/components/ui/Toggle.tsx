import { useEffect, useState } from "react";
import { Animated, Pressable, StyleSheet } from "react-native";
import { C } from "./theme";

type Props = {
  value: boolean;
  /** omit when the parent row handles the press (the switch is then purely visual) */
  onChange?: (v: boolean) => void;
  disabled?: boolean;
  accessibilityLabel?: string;
  /** "avail": teal track, for the Home availability card */
  tone?: "light" | "avail";
};

/** 44×26 switch. */
export default function Toggle({
  value,
  onChange,
  disabled,
  accessibilityLabel,
  tone = "light",
}: Props) {
  const avail = tone === "avail";
  const [a] = useState(() => new Animated.Value(value ? 1 : 0));
  useEffect(() => {
    Animated.spring(a, {
      toValue: value ? 1 : 0,
      speed: 18,
      bounciness: 8,
      useNativeDriver: false,
    }).start();
  }, [value, a]);
  const bg = a.interpolate({
    inputRange: [0, 1],
    outputRange: avail
      ? [C.availOff, C.availAccent]
      : [C.toggleOff, C.violet],
  });
  const x = a.interpolate({ inputRange: [0, 1], outputRange: [0, 18] });
  const track = (
    <Animated.View
      style={[styles.track, { backgroundColor: bg }, disabled && styles.off]}
    >
      <Animated.View
        style={[styles.knob, { transform: [{ translateX: x }] }]}
      />
    </Animated.View>
  );
  if (!onChange) return track;
  return (
    <Pressable
      onPress={() => onChange(!value)}
      disabled={disabled}
      hitSlop={8}
      accessibilityRole="switch"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ checked: value, disabled: !!disabled }}
    >
      {track}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  track: { width: 44, height: 26, borderRadius: 13, padding: 3 },
  knob: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: C.white,
    elevation: 2,
    shadowColor: "#1E1450",
    shadowOpacity: 0.25,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 2 },
  },
  off: { opacity: 0.55 },
});
