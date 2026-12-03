import React, { useState } from "react";
import {
  Image,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from "react-native";
import Card from "./Card";
import IconTile from "../../ui/IconTile";
import { Icon, PATHS } from "../../ui/icons";
import { C, font } from "../../ui/theme";

export type SectionAction = { icon: string; label: string; onPress: () => void };

/** 44px round icon button (section + / pencil). */
export function IconButton({
  icon,
  label,
  onPress,
  color = C.body,
  size = 21,
  style,
}: SectionAction & {
  color?: string;
  size?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const [pressed, setPressed] = useState(false);
  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      hitSlop={4}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={[styles.iconBtn, pressed && styles.iconBtnPressed, style]}
    >
      <Icon d={icon} size={size} color={color} strokeWidth={1.9} />
    </Pressable>
  );
}

type Props = {
  title: string;
  /** one line under the title, e.g. "2 verified · 1 required missing" */
  sub?: string;
  /** text on the right instead of buttons, e.g. "24 jobs" */
  aside?: string;
  actions?: SectionAction[];
  /** body padding; rows that run edge to edge pass false */
  padded?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
};

/** LinkedIn-style profile section: title (and sub) on the left, + / pencil on the right, body below. */
export default function SectionCard({
  title,
  sub,
  aside,
  actions = [],
  padded = true,
  style,
  children,
}: Props) {
  return (
    <Card radius={20} style={[styles.card, style]}>
      <View style={styles.head}>
        <View style={styles.flex}>
          <Text style={styles.title} accessibilityRole="header">
            {title}
          </Text>
          {sub ? <Text style={styles.sub}>{sub}</Text> : null}
        </View>
        {aside ? <Text style={styles.aside}>{aside}</Text> : null}
        {actions.map((a) => (
          <IconButton
            key={a.label}
            {...a}
            size={a.icon === PATHS.pencil ? 19 : 22}
          />
        ))}
      </View>
      {children ? (
        <View style={padded ? styles.body : styles.bodyFlush}>{children}</View>
      ) : null}
    </Card>
  );
}

type RowProps = {
  icon: string;
  title: string;
  sub?: string;
  meta?: string;
  /** right side: an amount, a chip… */
  trailing?: React.ReactNode;
  photoUri?: string;
  first?: boolean;
  tile?: number;
  onPress?: () => void;
  accessibilityLabel?: string;
};

/** Item inside a section: 48px icon tile (like a company logo), title, sub, meta. */
export function ItemRow({
  icon,
  title,
  sub,
  meta,
  trailing,
  photoUri,
  first,
  tile = 48,
  onPress,
  accessibilityLabel,
}: RowProps) {
  const [pressed, setPressed] = useState(false);
  const body = (
    <>
      {photoUri ? (
        <Image
          source={{ uri: photoUri }}
          style={{ width: tile, height: tile, borderRadius: tile * 0.27 }}
        />
      ) : (
        <IconTile
          d={icon}
          size={tile}
          iconSize={Math.round(tile * 0.46)}
          radius={tile * 0.27}
        />
      )}
      <View style={styles.flex}>
        <Text style={styles.rowTitle} numberOfLines={2}>
          {title}
        </Text>
        {sub ? <Text style={styles.rowSub}>{sub}</Text> : null}
        {meta ? <Text style={styles.rowMeta}>{meta}</Text> : null}
      </View>
      {trailing}
    </>
  );
  const style = [styles.row, !first && styles.divider];
  return onPress ? (
    <Pressable
      onPress={onPress}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      style={[...style, pressed && styles.rowPressed]}
    >
      {body}
    </Pressable>
  ) : (
    <View style={style} accessible accessibilityLabel={accessibilityLabel}>
      {body}
    </View>
  );
}

/** "Show all 6 documents ›" at the foot of a section. */
export function FooterLink({
  label,
  onPress,
}: {
  label: string;
  onPress: () => void;
}) {
  const [pressed, setPressed] = useState(false);
  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      accessibilityRole="button"
      style={[styles.footer, pressed && styles.rowPressed]}
    >
      <Text style={styles.footerText}>{label}</Text>
      <Icon d={PATHS.chevronRight} size={16} color={C.tagText} strokeWidth={2} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { marginHorizontal: 12 },
  flex: { flex: 1, minWidth: 0 },
  head: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: 14,
    paddingLeft: 18,
    paddingRight: 8,
    minHeight: 58,
  },
  title: { ...font("700", 18, C.ink, 22), letterSpacing: -0.2 },
  sub: { ...font("400", 12.5, C.sub, 17), marginTop: 2 },
  aside: { ...font("500", 13, C.sub), marginRight: 10 },
  body: { paddingHorizontal: 18, paddingBottom: 18, paddingTop: 4 },
  bodyFlush: { paddingTop: 2 },
  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  iconBtnPressed: { backgroundColor: C.tint },
  row: {
    flexDirection: "row",
    alignItems: "center",
    columnGap: 12,
    paddingVertical: 14,
    paddingHorizontal: 18,
  },
  divider: { borderTopWidth: 1, borderTopColor: C.hair },
  rowPressed: { backgroundColor: "rgba(125,59,255,0.06)" },
  rowTitle: font("600", 15, C.ink, 20),
  rowSub: { ...font("400", 13, C.body, 18), marginTop: 2 },
  rowMeta: { ...font("400", 12.5, C.sub, 17), marginTop: 2 },
  footer: {
    height: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    columnGap: 4,
    borderTopWidth: 1,
    borderTopColor: C.hair,
  },
  footerText: font("600", 14, C.tagText),
});
