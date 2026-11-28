import { Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Card from "../profile-v2/components/Card";
import PageHeader, { HEADER_H } from "../profile-v2/components/PageHeader";
import ScreenBackground from "../ui/ScreenBackground";
import Segmented from "../profile-v2/components/Segmented";
import SoftPill from "../profile-v2/components/SoftPill";
import {
  C,
  Variant,
  VariantContext,
  font,
} from "../ui/theme";
import { PROFILE_TABS } from "../profile-v2/profileRows";
import { Bone, ShimmerProvider } from "./Shimmer";

const noop = () => {};

/** Personal tab rows, as in profileRows.personalRows. `w` is the value bone width. */
const FIELDS: { label: string; w: `${number}%`; half?: boolean }[] = [
  { label: "Full Name", w: "56%" },
  { label: "Date of birth", w: "70%", half: true },
  { label: "Gender", w: "42%", half: true },
  { label: "Phone", w: "40%" },
  { label: "Email", w: "64%" },
];

/**
 * Profile v2 while data loads. Real chrome (background, header, card surfaces, the
 * Personal · Address · Education · ID & Bank control, field and section labels) renders
 * as-is; only data is bones, sized and spaced like ProfileScreen so nothing shifts on
 * arrival. No tab bar: the layout owns it.
 */
export default function ProfileSkeleton({
  variant,
  onBack,
}: {
  variant?: Variant;
  /** shows the back arrow, as ProfileFlow's onBack does */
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
            contentContainerStyle={{ paddingTop: insets.top + HEADER_H }}
          >
            {/* IdentityCard */}
            <Card radius={18} style={styles.idCard}>
              <Bone width={96} height={96} radius={48} />
              <View style={styles.nameRow}>
                <Bone width="52%" height={16} radius={8} />
              </View>
              <View style={styles.chips}>
                <Bone width={128} height={26} radius={13} />
                <Bone width={76} height={26} radius={13} />
              </View>
              <View style={styles.stats}>
                {[0, 1, 2].map((i) => (
                  <View key={i} style={[styles.stat, i > 0 && styles.divider]}>
                    <Bone width={38} height={16} radius={6} />
                    <Bone
                      width={48}
                      height={9}
                      radius={4}
                      style={styles.statLabel}
                    />
                  </View>
                ))}
              </View>
              <Bone height={46} radius={23} style={styles.qr} />
            </Card>

            {/* CompletionCard */}
            <Card radius={16} style={styles.completion}>
              <View style={styles.titleRow}>
                <Text style={styles.title}>Profile completion</Text>
                <Bone width={34} height={13} radius={6} />
              </View>
              <View style={styles.track} />
              <Bone width="62%" height={9} radius={4} style={styles.sub} />
            </Card>

            <Segmented
              options={PROFILE_TABS}
              index={0}
              onChange={noop}
              style={styles.tabs}
            />

            {/* FieldGrid: Personal */}
            <Card style={styles.fields}>
              <View style={styles.grid}>
                {FIELDS.map((f, i) => (
                  <View
                    key={f.label}
                    style={[
                      styles.cell,
                      f.half ? styles.half : styles.full,
                      i < FIELDS.length - 1 && styles.border,
                    ]}
                  >
                    <Text style={styles.label}>{f.label}</Text>
                    <View style={styles.valueRow}>
                      <Bone width={f.w} height={12} radius={6} />
                    </View>
                  </View>
                ))}
              </View>
            </Card>

            {/* SkillsSection head */}
            <View style={styles.skillsHead}>
              <SoftPill height={26} style={styles.skillsLabel}>
                <Text style={styles.skillsLabelText}>Skills & experience</Text>
              </SoftPill>
              <Bone width={92} height={26} radius={13} />
            </View>
          </ScrollView>

          <PageHeader
            title="My Profile"
            onBack={onBack}
            right={<Bone width={36} height={36} radius={18} />}
          />
        </View>
      </ShimmerProvider>
    </VariantContext.Provider>
  );
}

/** Spacing mirrors IdentityCard, CompletionCard, ProfileScreen, FieldGrid/FieldCell and SkillsSection. */
const styles = StyleSheet.create({
  root: { flex: 1, overflow: "hidden" },

  idCard: {
    marginTop: 12,
    marginHorizontal: 14,
    paddingTop: 20,
    paddingHorizontal: 16,
    paddingBottom: 16,
    alignItems: "center",
  },
  nameRow: {
    marginTop: 12,
    height: 22,
    alignSelf: "stretch",
    alignItems: "center",
    justifyContent: "center",
  },
  chips: { marginTop: 8, flexDirection: "row", gap: 6 },
  stats: {
    marginTop: 14,
    alignSelf: "stretch",
    flexDirection: "row",
    borderTopWidth: 1,
    borderTopColor: C.hair,
    paddingTop: 14,
  },
  stat: { flex: 1, alignItems: "center" },
  divider: { borderLeftWidth: 1, borderLeftColor: C.hair },
  statLabel: { marginTop: 7 },
  qr: { marginTop: 16, alignSelf: "stretch" },

  completion: {
    marginTop: 12,
    marginHorizontal: 14,
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  title: font("700", 13.5),
  track: {
    marginTop: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: C.track,
  },
  sub: { marginTop: 10 },

  tabs: { marginTop: 18, marginHorizontal: 14 },

  fields: {
    marginTop: 10,
    marginHorizontal: 14,
    paddingHorizontal: 16,
    paddingVertical: 2,
  },
  grid: { flexDirection: "row", flexWrap: "wrap", columnGap: 14 },
  cell: { paddingVertical: 11, minWidth: 0 },
  full: { flexBasis: "100%" },
  half: { flexBasis: "40%", flexGrow: 1 },
  border: { borderBottomWidth: 1, borderBottomColor: C.hair },
  label: font("400", 10.5, C.muted),
  valueRow: { marginTop: 4, minHeight: 20, justifyContent: "center" },

  skillsHead: {
    marginTop: 22,
    marginHorizontal: 14,
    marginBottom: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  skillsLabel: { paddingHorizontal: 14 },
  skillsLabelText: font("500", 11, C.violet),
});
