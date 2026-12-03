import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import BottomSheet from "./BottomSheet";
import { Icon, PATHS } from "../../ui/icons";
import { C, font } from "../../ui/theme";

type Props = {
  open: boolean;
  onClose: () => void;
  title: string;
  options: string[];
  value: string;
  onPick: (v: string) => void;
  /** search box over long lists (states, cities) */
  searchable?: boolean;
  /** let the worker use what they typed when it isn't in the list */
  allowCustom?: boolean;
  /** line under the title, e.g. "Cities in Kerala" */
  sub?: string;
};

/** Bottom sheet with one choice per row; the current value is ticked. */
export default function OptionSheet(p: Props) {
  return (
    <BottomSheet open={p.open} onClose={p.onClose}>
      {/* remounts on open so the search starts empty */}
      {p.open ? <Body {...p} /> : null}
    </BottomSheet>
  );
}

function Body({ title, sub, options, value, onPick, searchable, allowCustom }: Props) {
  const [q, setQ] = useState("");
  const query = q.trim();
  const shown = query
    ? options.filter((o) => o.toLowerCase().includes(query.toLowerCase()))
    : options;
  const exact = options.some((o) => o.toLowerCase() === query.toLowerCase());
  return (
    <View>
      <Text style={styles.title} accessibilityRole="header">
        {title}
      </Text>
      {sub ? <Text style={styles.sub}>{sub}</Text> : null}
      {searchable || allowCustom ? (
        <View style={styles.search}>
          <Icon d={PATHS.search} size={16} color={C.sub} strokeWidth={1.9} />
          <TextInput
            value={q}
            onChangeText={setQ}
            placeholder={allowCustom ? "Search or type a name" : "Search"}
            placeholderTextColor={C.sub}
            autoCorrect={false}
            accessibilityLabel={`Search ${title.toLowerCase()}`}
            style={styles.searchInput}
          />
        </View>
      ) : null}
      <View style={styles.list}>
        {allowCustom && query && !exact ? (
          <Row label={`Use “${query}”`} icon={PATHS.plus} onPress={() => onPick(query)} first />
        ) : null}
        {shown.map((o, i) => (
          <Row
            key={o}
            label={o}
            selected={o === value}
            first={i === 0 && !(allowCustom && query && !exact)}
            onPress={() => onPick(o)}
          />
        ))}
        {!shown.length && !(allowCustom && query) ? (
          <Text style={styles.empty}>No matches</Text>
        ) : null}
      </View>
    </View>
  );
}

function Row({
  label,
  selected,
  icon,
  first,
  onPress,
}: {
  label: string;
  selected?: boolean;
  icon?: string;
  first?: boolean;
  onPress: () => void;
}) {
  const [pressed, setPressed] = useState(false);
  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      accessibilityRole="button"
      accessibilityState={{ selected: !!selected }}
      style={[styles.row, !first && styles.divider, pressed && styles.pressed]}
    >
      {icon ? <Icon d={icon} size={16} color={C.tagText} strokeWidth={2} /> : null}
      <Text style={[styles.label, (selected || icon) && styles.labelOn]}>{label}</Text>
      {selected ? <Icon d={PATHS.check} size={17} color={C.violet} strokeWidth={2.6} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  title: { ...font("700", 16, C.ink), marginTop: 12, textAlign: "center" },
  sub: { ...font("400", 12.5, C.sub), marginTop: 2, textAlign: "center" },
  search: {
    marginTop: 12,
    height: 42,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: C.flatLine,
    backgroundColor: C.white,
    flexDirection: "row",
    alignItems: "center",
    columnGap: 8,
    paddingHorizontal: 12,
  },
  searchInput: { flex: 1, height: 42, ...font("500", 14, C.ink) },
  list: {
    marginTop: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: C.flatLine,
    backgroundColor: C.white,
    overflow: "hidden",
  },
  row: { minHeight: 48, flexDirection: "row", alignItems: "center", columnGap: 10, paddingHorizontal: 14 },
  divider: { borderTopWidth: 1, borderTopColor: C.hair },
  pressed: { backgroundColor: "rgba(125,59,255,0.06)" },
  label: { ...font("500", 14.5, C.ink), flex: 1 },
  labelOn: font("700", 14.5, C.tagText),
  empty: { ...font("400", 13, C.sub), padding: 16, textAlign: "center" },
});
