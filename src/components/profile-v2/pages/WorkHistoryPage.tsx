import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Card from "../components/Card";
import PageHeader, { HEADER_H } from "../components/PageHeader";
import { ItemRow } from "../components/SectionCard";
import { workIcon } from "../ProfileScreen";
import { C, font } from "../../ui/theme";
import type { ProfileWork } from "../types";

type Props = { work: ProfileWork; totalJobs: number; onBack: () => void };

/** Every recent Narvent job, from "Show all" on the profile. */
export default function WorkHistoryPage({ work, totalJobs, onBack }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.root}>
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + HEADER_H + 4, paddingBottom: insets.bottom + 40 }}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.lead}>
          {work.recent.length} recent of {totalJobs} jobs on Narvent
        </Text>
        <Card radius={20} style={styles.card}>
          {work.recent.map((w, i) => (
            <ItemRow
              key={w.id}
              first={i === 0}
              icon={workIcon(w.title)}
              title={w.title}
              sub={`${w.location} · ${w.date}`}
              meta={`${w.hours} worked · ${w.incentive} incentive`}
              trailing={<Text style={styles.amount}>{w.amount}</Text>}
              accessibilityLabel={`${w.title}, ${w.location}, ${w.date}, ${w.amount}`}
            />
          ))}
        </Card>
      </ScrollView>
      <PageHeader title="Work on Narvent" onBack={onBack} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  lead: { ...font("400", 13, C.sub, 18), marginHorizontal: 18, marginBottom: 10 },
  card: { marginHorizontal: 12, overflow: "hidden" },
  amount: font("700", 14, C.violet),
});
