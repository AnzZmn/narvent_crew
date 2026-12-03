import { Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Card from "../profile-v2/components/Card";
import ScreenBackground from "../ui/ScreenBackground";
import GradientFill from "../ui/GradientFill";
import { C, Variant, VariantContext, font } from "../ui/theme";
import { Bone, ShimmerProvider } from "./Shimmer";

/** Section cards after the intro: title, then rows of tile + two lines. */
const SECTIONS: { title: string; rows: number }[] = [
  { title: "Suggested for you", rows: 1 },
  { title: "Your work", rows: 0 },
  { title: "About", rows: 0 },
  { title: "Work on Narvent", rows: 3 },
];

/**
 * Profile while data loads, shaped like the LinkedIn-style ProfileScreen: the "Profile" title,
 * intro card (cover band, photo, name, headline, buttons) and the first section cards. Real
 * chrome (background, cards, titles) renders as-is; only data is bones. No tab bar: the layout
 * owns it.
 */
export default function ProfileSkeleton({
  variant,
}: {
  variant?: Variant;
  onBack?: () => void;
}) {
  const look: Variant = variant ?? (Platform.OS === "ios" ? "glass" : "flat");
  const insets = useSafeAreaInsets();

  return (
    <VariantContext.Provider value={look}>
      <ShimmerProvider glass={look === "glass"}>
        <View
          style={styles.root}
          accessible
          accessibilityLabel="Loading profile"
          accessibilityState={{ busy: true }}
        >
          <ScreenBackground />
          <ScrollView
            scrollEnabled={false}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingTop: insets.top + 12, rowGap: 12 }}
          >
            <View style={styles.top}>
              <Text style={styles.h1}>Profile</Text>
            </View>

            <Card radius={20} style={styles.card}>
              {/* the real cover band (chrome, not data), so nothing changes colour on arrival */}
              <View style={styles.cover}>
                <GradientFill
                  colors={[C.coverFrom, C.coverMid, C.coverTo]}
                  stops={[0, 0.5, 1]}
                  from={[1, 0]}
                  to={[0, 1]}
                />
              </View>
              <View style={styles.introBody}>
                <View style={styles.avatar}>
                  <Bone width={100} height={100} radius={50} />
                </View>
                <Bone width="58%" height={20} radius={8} />
                <Bone width="82%" height={13} radius={6} style={styles.gap8} />
                <Bone width="34%" height={11} radius={5} style={styles.gap8} />
                <Bone width={132} height={30} radius={15} style={styles.gap12} />
                <View style={styles.actions}>
                  <Bone height={44} radius={22} style={styles.flex} />
                  <Bone height={44} radius={22} style={styles.flex} />
                </View>
              </View>
            </Card>

            {SECTIONS.map((s) => (
              <Card key={s.title} radius={20} style={styles.card}>
                <Text style={styles.title}>{s.title}</Text>
                {s.rows === 0 ? (
                  <View style={styles.pad}>
                    <Bone height={12} radius={6} />
                    <Bone width="70%" height={12} radius={6} style={styles.gap8} />
                  </View>
                ) : (
                  Array.from({ length: s.rows }, (_, i) => (
                    <View key={i} style={[styles.row, i > 0 && styles.divider]}>
                      <Bone width={48} height={48} radius={13} />
                      <View style={styles.flex}>
                        <Bone width="62%" height={13} radius={6} />
                        <Bone width="44%" height={11} radius={5} style={styles.gap8} />
                      </View>
                    </View>
                  ))
                )}
              </Card>
            ))}
          </ScrollView>
        </View>
      </ShimmerProvider>
    </VariantContext.Provider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  flex: { flex: 1 },
  top: { paddingHorizontal: 20, minHeight: 44, justifyContent: "center" },
  h1: { ...font("700", 26, C.ink, 32), letterSpacing: -0.3 },
  card: { marginHorizontal: 12, overflow: "hidden" },
  cover: {
    height: 92,
    backgroundColor: C.coverMid,
    borderTopLeftRadius: 19,
    borderTopRightRadius: 19,
    overflow: "hidden",
  },
  introBody: { paddingHorizontal: 18, paddingBottom: 18 },
  avatar: {
    width: 108,
    height: 108,
    marginTop: -54,
    marginBottom: 12,
    borderRadius: 54,
    borderWidth: 4,
    borderColor: C.white,
    overflow: "hidden",
  },
  actions: { flexDirection: "row", columnGap: 8, marginTop: 16 },
  title: { ...font("700", 18, C.ink, 22), paddingHorizontal: 18, paddingTop: 18, paddingBottom: 10 },
  pad: { paddingHorizontal: 18, paddingBottom: 18 },
  row: { flexDirection: "row", alignItems: "center", columnGap: 12, paddingVertical: 14, paddingHorizontal: 18 },
  divider: { borderTopWidth: 1, borderTopColor: C.hair },
  gap8: { marginTop: 8 },
  gap12: { marginTop: 12 },
});
