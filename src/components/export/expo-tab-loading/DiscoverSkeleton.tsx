import React from "react";
import { Platform, StyleSheet, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import GradientFill from "../expo-discover/components/GradientFill";
import LocateButton from "../expo-discover/components/LocateButton";
import Panel from "../expo-discover/components/Panel";
import {
  Variant,
  VariantContext,
} from "../expo-discover/components/theme";
import { TAB_BAR_HEIGHT } from "../expo-discover/tabbar/TabBar";
import { Bone, ShimmerProvider } from "./Shimmer";

/** Same numbers as JobCarousel / DiscoverFlow, so the cards land where the real ones will. */
const SIDE = 24;
const GAP = 10;
const LIST_PAD = 8; // JobCarousel contentContainerStyle paddingVertical
const CARD_H = 172; // JobCard: 2-line title, one chip row
const noop = () => {};

/** Price-marker bones, as fractions of the screen. */
const MARKERS = [
  { x: 0.12, y: 0.18, w: 74 },
  { x: 0.6, y: 0.23, w: 82 },
  { x: 0.33, y: 0.36, w: 66 },
  { x: 0.71, y: 0.42, w: 70 },
  { x: 0.09, y: 0.5, w: 78 },
];

/** Faint roads: [left, top, width, thickness, rotation], fractions of the screen. */
const ROADS: [number, number, number, number, number][] = [
  [-0.2, 0.25, 1.6, 14, -16],
  [-0.15, 0.56, 1.55, 9, 9],
  [-0.1, 0.14, 0.77, 6, 24],
];
const AVENUES: [number, number, number, number, number][] = [
  [0.38, -0.05, 0.83, 10, 12],
  [0.77, 0.07, 0.62, 7, -7],
];

/**
 * Discover while jobs load. Real chrome (map ground, LocateButton, card surfaces) renders
 * as-is; only data is bones: price markers and the JobCard contents, sized like the real
 * card so nothing shifts on arrival. Matches the "Discover Loading Skeleton" design.
 * No tab bar: the layout owns it.
 */
export default function DiscoverSkeleton({
  variant,
  tabBarBottom,
}: {
  variant?: Variant;
  /** Same as DiscoverFlow's prop. Default: safe-area + 14 (matches the layout). */
  tabBarBottom?: number;
}) {
  const look: Variant = variant ?? (Platform.OS === "ios" ? "glass" : "flat");
  const glass = look === "glass";
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();

  // Bottom stack, exactly as DiscoverFlow: tab bar → carousel → locate button
  const barBottom = tabBarBottom ?? Math.max(insets.bottom, 10) + 14;
  const carouselBottom = barBottom + TAB_BAR_HEIGHT + 6;
  const locateBottom = carouselBottom + CARD_H + LIST_PAD * 2 + 4;
  const cardW = width - SIDE * 2;

  const road = glass ? styles.roadGlass : styles.roadFlat;

  return (
    <VariantContext.Provider value={look}>
      <ShimmerProvider glass={glass}>
        <View
          style={[styles.root, !glass && styles.rootFlat]}
          accessible
          accessibilityLabel="Loading jobs near you"
          accessibilityState={{ busy: true }}
        >
          {glass && (
            <GradientFill
              colors={["#E6DEFF", "#EFEAFB", "#E4DCF8"]}
              stops={[0, 0.55, 1]}
              from={[0.2, 0]}
              to={[0.8, 1]}
            />
          )}

          <View pointerEvents="none" style={StyleSheet.absoluteFill}>
            {!glass && (
              <>
                <View style={[styles.park, { left: -width * 0.1, top: height * 0.07, transform: [{ rotate: "-12deg" }] }]} />
                <View style={[styles.park, { left: width * 0.59, top: height * 0.5, transform: [{ rotate: "8deg" }] }]} />
              </>
            )}
            {ROADS.map(([l, t, w, h, r], i) => (
              <View
                key={"r" + i}
                style={[
                  road,
                  i === 0 && !glass && styles.highway,
                  { left: width * l, top: height * t, width: width * w, height: h, borderRadius: h / 2, transform: [{ rotate: r + "deg" }] },
                ]}
              />
            ))}
            {AVENUES.map(([l, t, h, w, r], i) => (
              <View
                key={"a" + i}
                style={[
                  road,
                  { left: width * l, top: height * t, width: w, height: height * h, borderRadius: w / 2, transform: [{ rotate: r + "deg" }] },
                ]}
              />
            ))}

            {MARKERS.map((m, i) =>
              glass ? (
                <Bone
                  key={"m" + i}
                  width={m.w}
                  height={30}
                  radius={15}
                  style={[styles.marker, { left: width * m.x, top: height * m.y }]}
                />
              ) : (
                <View
                  key={"m" + i}
                  style={[styles.marker, styles.markerFlat, { width: m.w, left: width * m.x, top: height * m.y }]}
                >
                  <Bone width={20} height={20} radius={10} />
                  <Bone width={undefined} height={9} radius={5} style={styles.flex} />
                </View>
              ),
            )}
          </View>

          {/* Real button, inert while loading */}
          <View pointerEvents="none" style={StyleSheet.absoluteFill}>
            <LocateButton bottom={locateBottom} onPress={noop} />
          </View>

          <View pointerEvents="none" style={[styles.row, { bottom: carouselBottom + LIST_PAD }]}>
            <CardBones width={cardW} />
            <CardBones width={cardW} short />
          </View>
        </View>
      </ShimmerProvider>
    </VariantContext.Provider>
  );
}

/** JobCard layout with bones in place of the data. */
function CardBones({ width, short }: { width: number; short?: boolean }) {
  return (
    <Panel blur radius={20} style={[styles.card, { width }]}>
      <View style={styles.top}>
        <Bone width={40} height={40} radius={12} />
        <View style={styles.mid}>
          <Bone width={short ? "70%" : "82%"} height={12} />
          {!short && <Bone width="54%" height={12} />}
          <Bone width={short ? "40%" : "44%"} height={9} radius={5} style={styles.area} />
        </View>
        {!short && (
          <View style={styles.payBox}>
            <Bone width={58} height={15} />
            <Bone width={34} height={9} radius={5} />
          </View>
        )}
      </View>
      <View style={styles.chips}>
        <Bone width={98} height={24} radius={12} />
        {!short && <Bone width={58} height={24} radius={12} />}
        {!short && <Bone width={76} height={24} radius={12} />}
      </View>
      <View style={styles.actions}>
        <Bone width={undefined} height={42} radius={21} style={styles.dir} />
        <Bone width={undefined} height={42} radius={21} style={styles.view} />
      </View>
    </Panel>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, overflow: "hidden" },
  rootFlat: { backgroundColor: "#F3F0FA" }, // MAP_STYLE land colour
  flex: { flex: 1, flexBasis: 0 },
  park: { position: "absolute", width: 230, height: 180, borderRadius: 40, backgroundColor: "#EEEAF8" },
  roadGlass: { position: "absolute", backgroundColor: "rgba(255,255,255,0.55)" },
  roadFlat: { position: "absolute", backgroundColor: "#FFFFFF" },
  highway: { backgroundColor: "#E4DDFB", borderTopWidth: 1, borderBottomWidth: 1, borderColor: "#D3C9F7" },
  marker: { position: "absolute" },
  markerFlat: {
    height: 30,
    borderRadius: 15,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "rgba(125,59,255,0.2)",
    paddingLeft: 4,
    paddingRight: 9,
    flexDirection: "row",
    alignItems: "center",
    columnGap: 5,
  },
  row: {
    position: "absolute",
    left: 0,
    right: 0,
    zIndex: 4,
    flexDirection: "row",
    columnGap: GAP,
    paddingHorizontal: SIDE,
    overflow: "visible",
  },
  card: { padding: 14, height: CARD_H },
  top: { flexDirection: "row", alignItems: "flex-start", columnGap: 12 },
  mid: { flex: 1, minWidth: 0, rowGap: 6, paddingTop: 2 },
  area: { marginTop: 3 },
  payBox: { alignItems: "flex-end", rowGap: 6, paddingTop: 2 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 12 },
  actions: { flexDirection: "row", columnGap: 8, marginTop: "auto" },
  // flexBasis 0: Bone defaults to width 100%; the 1 : 1.4 split must come from flex alone
  dir: { flex: 1, flexBasis: 0 },
  view: { flex: 1.4, flexBasis: 0 },
});
