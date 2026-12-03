import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import SectionCard from "./SectionCard";
import IconTile from "../../ui/IconTile";
import { PATHS } from "../../ui/icons";
import { C, font } from "../../ui/theme";
import type { MissingItem } from "../types";

/** Icon for a missing profile item */
export const MISSING_ICON: Record<string, string> = {
  photo: PATHS.camera,
  emergency: PATHS.phone,
  skills: PATHS.wrench,
  about: PATHS.info,
};

type Props = {
  total: number;
  missing: MissingItem[];
  onAdd: (id: string) => void;
  /** "N more suggestions" → Add to profile */
  onMore: () => void;
};

/** "Suggested for you": profile progress and the next missing item. Hidden when complete. */
export default function SuggestedCard({ total, missing, onAdd, onMore }: Props) {
  const [addPressed, setAddPressed] = useState(false);
  const [morePressed, setMorePressed] = useState(false);
  if (!missing.length) return null;
  const next = missing[0];
  const done = Math.max(0, total - missing.length);
  const verb = next.id === "photo" ? "Add photo" : "Add";
  return (
    <SectionCard title="Suggested for you" sub="Private to you">
      <View
        style={styles.progress}
        accessible
        accessibilityLabel={`Profile ${done} of ${total} done`}
      >
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${(done / total) * 100}%` }]} />
        </View>
        <Text style={styles.count}>
          {done} of {total} done
        </Text>
      </View>

      <View style={styles.item}>
        <View style={styles.itemRow}>
          <IconTile d={MISSING_ICON[next.id] ?? PATHS.plus} size={44} iconSize={20} radius={12} />
          <View style={styles.flex}>
            <Text style={styles.itemTitle}>{next.label}</Text>
            <Text style={styles.itemSub}>{next.sub}</Text>
          </View>
        </View>
        <Pressable
          onPress={() => onAdd(next.id)}
          onPressIn={() => setAddPressed(true)}
          onPressOut={() => setAddPressed(false)}
          accessibilityRole="button"
          accessibilityLabel={`${verb}: ${next.label}`}
          style={[styles.add, addPressed && styles.addPressed]}
        >
          <Text style={styles.addText}>{verb}</Text>
        </Pressable>
      </View>

      {missing.length > 1 && (
        <Pressable
          onPress={onMore}
          onPressIn={() => setMorePressed(true)}
          onPressOut={() => setMorePressed(false)}
          hitSlop={8}
          accessibilityRole="button"
          style={[styles.more, morePressed && styles.pressed]}
        >
          <Text style={styles.moreText}>
            {missing.length - 1} more suggestion{missing.length - 1 === 1 ? "" : "s"}
          </Text>
        </Pressable>
      )}
    </SectionCard>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  progress: { flexDirection: "row", alignItems: "center", columnGap: 10 },
  track: {
    flex: 1,
    height: 8,
    borderRadius: 4,
    backgroundColor: C.flatLine,
    overflow: "hidden",
  },
  fill: { height: 8, borderRadius: 4, backgroundColor: C.violet },
  count: font("600", 13, C.tagText),
  item: {
    marginTop: 14,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: C.flatLine,
    rowGap: 12,
  },
  itemRow: { flexDirection: "row", alignItems: "flex-start", columnGap: 12 },
  itemTitle: font("600", 15, C.ink, 20),
  itemSub: { ...font("400", 13, C.body, 18), marginTop: 2 },
  add: {
    alignSelf: "flex-start",
    height: 38,
    paddingHorizontal: 16,
    borderRadius: 19,
    borderWidth: 1.5,
    borderColor: C.violet,
    justifyContent: "center",
  },
  addPressed: { backgroundColor: C.tint },
  addText: font("600", 13.5, C.violet),
  more: { marginTop: 12, alignSelf: "flex-start" },
  moreText: font("600", 13.5, C.tagText),
  pressed: { opacity: 0.7 },
});
