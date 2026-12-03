import { useState } from "react";
import {
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  ViewStyle,
} from "react-native";
import { Icon } from "../../ui/icons";
import { C, font, useGlass } from "../../ui/theme";

type Props = {
  label: string;
  onPress?: () => void;
  icon?: string;
  height?: number;
  style?: StyleProp<ViewStyle>;
  /** "booked": green on mint (approved) · "awaiting": blue (waiting for HR approval) */
  tone?: "violet" | "booked" | "awaiting";
};

/** Secondary pill: violet text on a soft violet tint. */
export default function SoftButton({
  label,
  onPress,
  icon,
  height = 42,
  style,
  tone = "violet",
}: Props) {
  const booked = tone === "booked";
  const awaiting = tone === "awaiting";
  const glass = useGlass();
  const [pressed, setPressed] = useState(false);
  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      accessibilityRole="button"
      style={[
        styles.base,
        { height, borderRadius: height / 2, opacity: pressed ? 0.75 : 1 },
        booked
          ? styles.booked
          : awaiting
            ? styles.awaiting
            : glass
              ? styles.glass
              : styles.flat,
        style,
      ]}
    >
      {icon && (
        <Icon
          d={icon}
          size={15}
          strokeWidth={1.8}
          color={booked ? C.booked : awaiting ? C.awaiting : C.violet}
        />
      )}
      <Text
        style={[
          styles.label,
          booked && styles.bookedLabel,
          awaiting && styles.awaitingLabel,
        ]}
        numberOfLines={1}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    columnGap: 6,
    paddingHorizontal: 14,
  },
  glass: {
    backgroundColor: C.glassTint,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.72)",
  },
  flat: { backgroundColor: C.flatSoft },
  booked: { backgroundColor: C.bookedTile },
  awaiting: { backgroundColor: C.awaitingTile },
  label: font("500", 13, C.violet),
  bookedLabel: { color: C.booked },
  awaitingLabel: { color: C.awaiting },
});
