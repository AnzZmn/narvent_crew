import { useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Icon } from "./icons";
import { C, font } from "./theme";

export type ActionToastData = {
  /** new id = a new toast (restarts the timer) */
  id: string;
  message: string;
  /** icon path for the round badge on the left */
  icon?: string;
  /** "danger" tints the badge red (deletes) */
  tone?: "danger" | "neutral";
  actionLabel?: string;
  onAction?: () => void;
};

type Props = {
  toast: ActionToastData | null;
  /** called when it times out or after the action; clear `toast` here */
  onHide: () => void;
  /** ms on screen; default 5000 */
  duration?: number;
  /** gap above the safe-area bottom */
  bottom?: number;
};

const SHOW_MS = 220;
const HIDE_MS = 180;

/**
 * Dark pill that slides up from the bottom with an optional action (e.g. Undo). Ease-out in,
 * ease-in out, on the UI thread; with Reduce Motion on it fades instead of sliding.
 */
export default function ActionToast({ toast, onHide, duration = 5000, bottom = 16 }: Props) {
  const insets = useSafeAreaInsets();
  const reduced = useReducedMotion();
  const t = useSharedValue(0);
  // keeps the last toast on screen while it animates out (adjusted during render, not in an effect)
  const [shown, setShown] = useState<ActionToastData | null>(toast);
  if (toast && toast !== shown) setShown(toast);
  const [pressed, setPressed] = useState(false);
  const hideRef = useRef(onHide);
  useEffect(() => {
    hideRef.current = onHide;
  }, [onHide]);

  useEffect(() => {
    if (!toast) {
      t.value = withTiming(0, { duration: HIDE_MS, easing: Easing.in(Easing.quad) }, (done) => {
        if (done) runOnJS(setShown)(null);
      });
      return;
    }
    t.value = withTiming(1, { duration: SHOW_MS, easing: Easing.out(Easing.cubic) });
    const timer = setTimeout(() => hideRef.current(), duration);
    return () => clearTimeout(timer);
  }, [toast, duration, t]);

  const style = useAnimatedStyle(() => ({
    opacity: t.value,
    transform: [{ translateY: reduced ? 0 : (1 - t.value) * 24 }],
  }));

  if (!shown) return null;
  const danger = shown.tone === "danger";
  return (
    <View pointerEvents="box-none" style={[styles.wrap, { bottom: insets.bottom + bottom }]}>
      <Animated.View style={[styles.pill, style]} accessibilityLiveRegion="polite" accessibilityRole="alert">
        {shown.icon ? (
          <View style={[styles.badge, danger && styles.badgeDanger]}>
            <Icon d={shown.icon} size={15} color={danger ? "#FF9EA2" : C.white} strokeWidth={2} />
          </View>
        ) : null}
        <Text style={styles.text} numberOfLines={2}>
          {shown.message}
        </Text>
        {shown.actionLabel && shown.onAction ? (
          <Pressable
            onPress={() => {
              shown.onAction?.();
              hideRef.current();
            }}
            onPressIn={() => setPressed(true)}
            onPressOut={() => setPressed(false)}
            hitSlop={8}
            accessibilityRole="button"
            style={[styles.action, pressed && styles.actionPressed]}
          >
            <Text style={styles.actionText}>{shown.actionLabel}</Text>
          </Pressable>
        ) : null}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: "absolute", left: 12, right: 12, alignItems: "center", zIndex: 40 },
  pill: {
    alignSelf: "stretch",
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    columnGap: 10,
    paddingLeft: 10,
    paddingRight: 6,
    paddingVertical: 8,
    borderRadius: 18,
    backgroundColor: "#1C1830",
    elevation: 10,
    shadowColor: "#0E0E14",
    shadowOpacity: 0.3,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
  },
  badge: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "rgba(255,255,255,0.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  badgeDanger: { backgroundColor: "rgba(229,72,77,0.22)" },
  text: { ...font("500", 13.5, C.white, 18), flex: 1 },
  action: { height: 38, paddingHorizontal: 14, borderRadius: 12, justifyContent: "center" },
  actionPressed: { backgroundColor: "rgba(255,255,255,0.1)" },
  actionText: font("700", 14, "#C9B8FF"),
});
