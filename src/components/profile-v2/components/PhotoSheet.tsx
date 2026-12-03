import { useState } from "react";
import { ActivityIndicator, Image, Pressable, StyleSheet, Text, View } from "react-native";
import BottomSheet from "./BottomSheet";
import { Icon, PATHS } from "../../ui/icons";
import { C, font } from "../../ui/theme";

export type PhotoChoice = "camera" | "library" | "remove";

type Props = {
  open: boolean;
  onClose: () => void;
  photoUri?: string;
  initials: string;
  /** the choice being handled (spinner on that row) */
  busy: PhotoChoice | null;
  onChoose: (c: PhotoChoice) => void;
};

/** Profile photo: take one with the front camera, pick from the gallery, or remove it. */
export default function PhotoSheet({ open, onClose, photoUri, initials, busy, onChoose }: Props) {
  return (
    <BottomSheet open={open} onClose={onClose}>
      <View style={styles.head}>
        {photoUri ? (
          <Image source={{ uri: photoUri }} style={styles.preview} accessibilityLabel="Current profile photo" />
        ) : (
          <View style={[styles.preview, styles.initials]}>
            <Text style={styles.initialsText}>{initials}</Text>
          </View>
        )}
        <Text style={styles.title} accessibilityRole="header">
          Profile photo
        </Text>
        <Text style={styles.sub}>A clear, front-facing photo helps clients trust you.</Text>
      </View>
      <View style={styles.list}>
        <Row icon={PATHS.camera} label="Take photo" busy={busy === "camera"} disabled={!!busy} onPress={() => onChoose("camera")} first />
        <Row icon={PATHS.image} label="Choose from gallery" busy={busy === "library"} disabled={!!busy} onPress={() => onChoose("library")} />
        {photoUri ? (
          <Row icon={PATHS.trash} label="Remove photo" danger busy={busy === "remove"} disabled={!!busy} onPress={() => onChoose("remove")} />
        ) : null}
      </View>
      <Row label="Cancel" center disabled={!!busy} onPress={onClose} style={styles.cancel} />
    </BottomSheet>
  );
}

function Row({
  icon,
  label,
  danger,
  center,
  busy,
  disabled,
  first,
  onPress,
  style,
}: {
  icon?: string;
  label: string;
  danger?: boolean;
  center?: boolean;
  busy?: boolean;
  disabled?: boolean;
  first?: boolean;
  onPress: () => void;
  style?: object;
}) {
  const [pressed, setPressed] = useState(false);
  const color = danger ? C.dangerText : C.ink;
  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled, busy: !!busy }}
      style={[styles.row, !first && !center && styles.divider, center && styles.center, pressed && styles.pressed, style]}
    >
      {icon ? (
        <View style={[styles.icon, danger && styles.iconDanger]}>
          <Icon d={icon} size={18} color={danger ? C.dangerText : C.tagText} strokeWidth={1.9} />
        </View>
      ) : null}
      <Text style={[styles.label, { color }, center && styles.cancelText]}>{label}</Text>
      {busy ? <ActivityIndicator color={C.violet} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  head: { alignItems: "center", paddingTop: 12, paddingBottom: 14 },
  preview: { width: 72, height: 72, borderRadius: 36 },
  initials: { backgroundColor: C.chipBg, alignItems: "center", justifyContent: "center" },
  initialsText: font("700", 24, C.tagText),
  title: { ...font("700", 16, C.ink), marginTop: 10 },
  sub: { ...font("400", 12.5, C.sub, 17), marginTop: 4, textAlign: "center" },
  list: { borderRadius: 16, borderWidth: 1, borderColor: C.flatLine, backgroundColor: C.white, overflow: "hidden" },
  row: { minHeight: 52, flexDirection: "row", alignItems: "center", columnGap: 12, paddingHorizontal: 14 },
  divider: { borderTopWidth: 1, borderTopColor: C.hair },
  center: { justifyContent: "center" },
  pressed: { backgroundColor: "rgba(125,59,255,0.06)" },
  icon: { width: 34, height: 34, borderRadius: 10, backgroundColor: C.tint, alignItems: "center", justifyContent: "center" },
  iconDanger: { backgroundColor: C.dangerBg },
  label: { ...font("600", 15), flex: 1 },
  cancel: { marginTop: 10, borderRadius: 16, borderWidth: 1, borderColor: C.flatLine, backgroundColor: C.white },
  cancelText: { flex: 0, color: C.body },
});
