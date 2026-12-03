import React, { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from "react-native";
import GradientFill from "./GradientFill";
import { C, font, useGlass } from "./theme";

type Props = {
  label: string;
  onPress?: () => void;
  disabled?: boolean;
  loading?: boolean;
  height?: number;
  fontSize?: number;
  icon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  /** "booked": green (approved booking) · "awaiting": blue (waiting for HR approval) */
  tone?: "violet" | "booked" | "awaiting";
};

/** Glass: violet gradient pill with an inner top highlight. Flat: solid violet. */
export default function PrimaryButton({
  label,
  onPress,
  disabled,
  loading,
  height = 48,
  fontSize = 14,
  icon,
  style,
  tone = "violet",
}: Props) {
  const booked = tone === "booked";
  const awaiting = tone === "awaiting";
  const [pressed, setPressed] = useState(false);
  const glass = useGlass();
  const r = height / 2;
  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      disabled={disabled || loading}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled, busy: !!loading }}
      style={[
        styles.btn,
        { height, borderRadius: r },
        glass ? styles.glass : styles.flat,
        booked && styles.booked,
        awaiting && styles.awaiting,
        disabled && styles.disabled,
        pressed && styles.pressed,
        style,
      ]}
    >
      {glass && (
        <View
          pointerEvents="none"
          style={[
            StyleSheet.absoluteFill,
            { borderRadius: r, overflow: "hidden" },
          ]}
        >
          <GradientFill
            colors={
              booked
                ? [C.bookedTop, C.booked]
                : awaiting
                  ? [C.awaitingTop, C.awaiting]
                  : [C.violetTop, C.violet]
            }
            stops={[0, 1]}
          />
          <View style={[styles.shine, { left: r, right: r }]} />
        </View>
      )}
      {loading ? <ActivityIndicator size="small" color={C.white} /> : icon}
      <Text style={[styles.label, { fontSize }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 18,
    backgroundColor: C.violet,
  },
  glass: {
    shadowColor: C.violet,
    shadowOpacity: 0.45,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 12 },
  },
  flat: {
    elevation: 3,
    shadowColor: C.violet,
    shadowOpacity: 0.4,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 8 },
  },
  shine: {
    position: "absolute",
    top: 0,
    height: 1,
    backgroundColor: "rgba(255,255,255,0.4)",
  },
  awaiting: {
    backgroundColor: C.awaiting,
    shadowColor: C.awaiting,
    shadowOpacity: 0.3,
  },
  booked: {
    backgroundColor: C.booked,
    shadowColor: C.booked,
    shadowOpacity: 0.3,
  },
  disabled: { opacity: 0.45 },
  pressed: { opacity: 0.85, transform: [{ scale: 0.985 }] },
  label: font("500", 14, C.white),
});
