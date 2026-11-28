import { Pressable, StyleProp, StyleSheet, Text, View, ViewStyle } from "react-native";
import { BackArrow } from "./icons";
import { C } from "./theme";

type Props = {
  title: string;
  onBack: () => void;
  style?: StyleProp<ViewStyle>;
};

/** Back arrow + centred title (44 / 1fr / 44 grid in the mockup). */
export default function DetailHeader({ title, onBack, style }: Props) {
  return (
    <View style={[styles.row, style]}>
      <Pressable
        onPress={onBack}
        hitSlop={8}
        style={styles.side}
        accessibilityRole="button"
        accessibilityLabel="Back"
      >
        <BackArrow />
      </Pressable>
      <Text style={styles.title} numberOfLines={1} accessibilityRole="header">
        {title}
      </Text>
      <View style={styles.side} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingTop: 14,
  },
  side: { width: 44, height: 44, justifyContent: "center" },
  title: {
    flex: 1,
    textAlign: "center",
    fontSize: 16,
    lineHeight: 19,
    fontWeight: "700",
    color: C.ink,
    letterSpacing: -0.16,
  },
});
