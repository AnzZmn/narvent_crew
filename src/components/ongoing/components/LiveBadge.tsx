import {useEffect} from 'react';
import {StyleSheet, Text, View} from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import {C, font} from '../../ui/theme';

/** One breath: in, then out (the loop reverses), so a full pulse is 2 × this. */
const BREATH_MS = 1100;
const EASE_IN_OUT = Easing.inOut(Easing.ease);

/**
 * Red "Live" pill for the assignment header. The dot breathes and a ring ripples out from it,
 * both ease-in-out on the UI thread. With Reduce Motion on, it stays still.
 */
export default function LiveBadge({label = 'Live'}: {label?: string}) {
  const reduced = useReducedMotion();
  const t = useSharedValue(0); // dot: 0 → 1 → 0, reversing
  const r = useSharedValue(0); // ring: 0 → 1, then restarts from the dot

  useEffect(() => {
    if (reduced) {
      cancelAnimation(t);
      cancelAnimation(r);
      t.value = 0;
      r.value = 1; // ring hidden
      return;
    }
    t.value = 0;
    r.value = 0;
    t.value = withRepeat(withTiming(1, {duration: BREATH_MS, easing: EASE_IN_OUT}), -1, true);
    // one ripple per full breath, so the two stay in step
    r.value = withRepeat(withTiming(1, {duration: BREATH_MS * 2, easing: EASE_IN_OUT}), -1, false);
    return () => {
      cancelAnimation(t);
      cancelAnimation(r);
    };
  }, [reduced, t, r]);

  const dot = useAnimatedStyle(() => ({
    opacity: interpolate(t.value, [0, 1], [1, 0.6]),
    transform: [{scale: interpolate(t.value, [0, 1], [1, 0.8])}],
  }));
  // grows and fades to nothing, then restarts hidden behind the dot
  const ring = useAnimatedStyle(() => ({
    opacity: interpolate(r.value, [0, 1], [0.45, 0]),
    transform: [{scale: interpolate(r.value, [0, 1], [1, 2.6])}],
  }));

  return (
    <View style={styles.pill} accessible accessibilityRole="text" accessibilityLabel="Live assignment">
      <View style={styles.dotBox}>
        <Animated.View style={[styles.ring, ring]} />
        <Animated.View style={[styles.dot, dot]} />
      </View>
      <Text style={styles.text}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    marginTop: 4,
    height: 28,
    paddingLeft: 10,
    paddingRight: 12,
    borderRadius: 14,
    backgroundColor: C.dangerBg,
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: 6,
  },
  dotBox: {width: 8, height: 8, alignItems: 'center', justifyContent: 'center'},
  ring: {position: 'absolute', width: 8, height: 8, borderRadius: 4, backgroundColor: C.danger},
  dot: {width: 8, height: 8, borderRadius: 4, backgroundColor: C.danger},
  text: font('600', 13, C.dangerText),
});
