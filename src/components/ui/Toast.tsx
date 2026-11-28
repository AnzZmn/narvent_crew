import { useEffect, useState } from "react";
import { Animated, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { C, font } from "./theme";

type Props = {
  /** pass null to fade it out */
  message: string | null;
  /** distance below the safe-area top. Default sits under a PageHeader. */
  offset?: number;
};

/** Dark pill under the header. */
export default function Toast({ message, offset = 50 }: Props) {
  const insets = useSafeAreaInsets();
  const [a] = useState(() => new Animated.Value(0));
  const [text, setText] = useState(message);
  useEffect(() => {
    if (message) setText(message);
    Animated.timing(a, {
      toValue: message ? 1 : 0,
      duration: message ? 200 : 250,
      useNativeDriver: true,
    }).start();
  }, [message, a]);
  return (
    <View pointerEvents="none" style={[styles.wrap, { top: insets.top + offset }]}>
      <Animated.View
        style={[styles.pill, { opacity: a }]}
        accessibilityLiveRegion="polite"
      >
        <Text style={styles.text}>{text}</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: "absolute",
    left: 0,
    right: 0,
    alignItems: "center",
    zIndex: 30,
  },
  pill: {
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 18,
    backgroundColor: "rgba(20,16,40,0.88)",
  },
  text: font("500", 12, C.white),
});
