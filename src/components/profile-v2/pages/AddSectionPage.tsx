import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Card from "../components/Card";
import PageHeader, { HEADER_H } from "../components/PageHeader";
import IconTile from "../../ui/IconTile";
import { Icon, PATHS } from "../../ui/icons";
import { C, font } from "../../ui/theme";

export type AddSectionItem = {
  id: string;
  icon: string;
  name: string;
  desc: string;
  onPress: () => void;
};

type Props = { items: AddSectionItem[]; onBack: () => void };

/** "Add to profile": one card per missing piece (photo, skills, documents…), tap to add it. */
export default function AddSectionPage({ items, onBack }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.root}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + HEADER_H + 4,
          paddingBottom: insets.bottom + 40,
          paddingHorizontal: 14,
          rowGap: 12,
        }}
        showsVerticalScrollIndicator={false}
      >
        {items.length ? (
          <>
            <Text style={styles.lead}>Profiles with these filled in get matched to more jobs.</Text>
            {items.map((it) => (
              <AddCard key={it.id} item={it} />
            ))}
          </>
        ) : (
          <Card radius={16} style={styles.done}>
            <IconTile d={PATHS.check} size={48} iconSize={22} radius={13} />
            <Text style={styles.doneTitle}>Your profile is complete</Text>
            <Text style={styles.lead}>Keep your documents and payout details up to date.</Text>
          </Card>
        )}
      </ScrollView>
      <PageHeader title="Add to profile" onBack={onBack} />
    </View>
  );
}

function AddCard({ item }: { item: AddSectionItem }) {
  const [pressed, setPressed] = useState(false);
  return (
    <Pressable
      onPress={item.onPress}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      accessibilityRole="button"
      accessibilityLabel={`Add ${item.name}. ${item.desc}`}
    >
      <Card radius={16} style={[styles.card, pressed && styles.cardPressed]}>
        <View style={styles.row}>
          <IconTile d={item.icon} size={48} iconSize={22} radius={13} />
          <Text style={styles.name}>{item.name}</Text>
          <Icon d={PATHS.plus} size={22} color={C.ink} strokeWidth={2} />
        </View>
        <Text style={styles.desc}>{item.desc}</Text>
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  lead: font("400", 13, C.sub, 18),
  card: { padding: 16, rowGap: 12 },
  cardPressed: { opacity: 0.8 },
  row: { flexDirection: "row", alignItems: "center", columnGap: 12 },
  name: { ...font("600", 16, C.ink, 21), flex: 1 },
  desc: font("400", 14, C.body, 20),
  done: { padding: 20, alignItems: "center", rowGap: 10 },
  doneTitle: font("700", 16, C.ink),
});
