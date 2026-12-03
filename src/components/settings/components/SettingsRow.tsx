import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Chevron, Icon, IconName, PATHS } from "../../ui/icons";
import { C, font } from "../../ui/theme";

type Props = {
  icon: IconName;
  label: string;
  sub?: string;
  /** icon tile background */
  tile: string;
  /** icon colour */
  ink: string;
  onPress?: () => void;
};

/** 48px coloured icon tile, bold title, grey subtitle, chevron; hairline underneath. */
export default function SettingsRow({ icon, label, sub, tile, ink, onPress }: Props) {
  const [pressed, setPressed] = useState(false);
  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      style={[styles.row, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={sub}
    >
      <View style={[styles.tile, { backgroundColor: tile }]}>
        <Icon d={PATHS[icon]} size={22} color={ink} strokeWidth={1.8} />
      </View>
      <View style={styles.text}>
        <Text style={styles.label} numberOfLines={1}>
          {label}
        </Text>
        {!!sub && (
          <Text style={styles.sub} numberOfLines={1}>
            {sub}
          </Text>
        )}
      </View>
      <Chevron />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 84,
    paddingVertical: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "rgba(14,14,20,0.14)",
  },
  pressed: { opacity: 0.6 },
  tile: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  text: { flex: 1, minWidth: 0, gap: 4 },
  label: font("700", 16.5, C.ink, 21),
  sub: font("400", 14, C.sub, 19),
});
