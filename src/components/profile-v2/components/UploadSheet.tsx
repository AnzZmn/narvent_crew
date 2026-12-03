import { useState } from "react";
import { Alert, Linking, Pressable, StyleSheet, Text, View } from "react-native";
import BottomSheet from "./BottomSheet";
import OutlineButton from "./OutlineButton";
import PhotoSlot from "./PhotoSlot";
import PrimaryButton from "../../ui/PrimaryButton";
import TextField from "./TextField";
import { Icon, PATHS } from "../../ui/icons";
import { C, font } from "../../ui/theme";
import { DocumentItem, DocumentType, DocumentUpload } from "../types";
import { PhotoPermissionError, PhotoSide } from "../services/profileServices";

type Props = {
  /** the document type being added or replaced; null closes the sheet */
  type: DocumentType | null;
  /** set when replacing a document still under review */
  existing?: DocumentItem;
  onClose: () => void;
  /** upload, then resolve; reject to keep the sheet open */
  onSubmit: (u: DocumentUpload) => Promise<void> | void;
  pickPhoto: (docId: string, side: PhotoSide, source: "camera" | "library") => Promise<string | null>;
};

/** DD-MM-YYYY as you type */
const dateMask = (v: string) => {
  const d = v.replace(/\D/g, "").slice(0, 8);
  return [d.slice(0, 2), d.slice(2, 4), d.slice(4)].filter(Boolean).join("-");
};

/**
 * Add (or replace) a document: its number, expiry when it has one, and a photo of the front and
 * the back, each captured with the camera or uploaded from the gallery. Submit sends it for review.
 */
export default function UploadSheet(p: Props) {
  return (
    <BottomSheet open={!!p.type} onClose={p.onClose}>
      {/* remounts per document, so every sheet starts clean */}
      {p.type ? <Body key={p.type.id} {...p} type={p.type} /> : null}
    </BottomSheet>
  );
}

function Body({ type: d, existing, onClose, onSubmit, pickPhoto }: Props & { type: DocumentType }) {
  const [num, setNum] = useState("");
  const [exp, setExp] = useState(existing?.expiry ?? "");
  const [front, setFront] = useState<string>();
  const [back, setBack] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [picking, setPicking] = useState<string | null>(null);

  const ok =
    num.trim().length >= 4 &&
    !!front &&
    (!d.hasBack || !!back) &&
    (!d.hasExpiry || exp.length === 10);

  const pick = async (side: PhotoSide, source: "camera" | "library") => {
    if (picking) return;
    setPicking(`${side}-${source}`);
    try {
      const uri = await pickPhoto(d.id, side, source);
      if (uri) (side === "front" ? setFront : setBack)(uri);
    } catch (e) {
      if (e instanceof PhotoPermissionError) {
        Alert.alert(
          e.source === "camera" ? "Camera needed" : "Photos access needed",
          `Allow ${e.source === "camera" ? "camera" : "photos"} access for Narvent to add your ${d.name}.`,
          e.canAskAgain
            ? [{ text: "OK" }]
            : [
                { text: "Cancel", style: "cancel" },
                { text: "Open Settings", onPress: () => Linking.openSettings() },
              ],
        );
      } else Alert.alert("Couldn’t open the camera or gallery", "Please try again.");
    } finally {
      setPicking(null);
    }
  };

  const submit = async () => {
    if (!ok || busy) return;
    setBusy(true);
    try {
      await onSubmit({
        id: d.id,
        number: num.trim(),
        expiry: d.hasExpiry ? exp : undefined,
        frontUri: front!,
        backUri: d.hasBack ? back : undefined,
      });
    } finally {
      setBusy(false);
    }
  };

  const missing = [
    num.trim().length < 4 && d.numberLabel.toLowerCase(),
    !front && "front photo",
    d.hasBack && !back && "back photo",
    d.hasExpiry && exp.length !== 10 && "expiry date",
  ].filter(Boolean);

  return (
    <View>
      <Text style={styles.title} accessibilityRole="header">
        {existing ? "Replace" : "Add"} {d.name}
      </Text>
      <Text style={styles.hint}>{d.hint}</Text>
      <TextField
        containerStyle={styles.gap14}
        label={d.numberLabel}
        value={num}
        onChangeText={setNum}
        placeholder={d.numberPlaceholder}
        autoCapitalize="characters"
        autoCorrect={false}
        mono
      />
      {d.hasExpiry ? (
        <TextField
          containerStyle={styles.gap12}
          label="Valid till"
          value={exp}
          onChangeText={(v) => setExp(dateMask(v))}
          placeholder="DD-MM-YYYY"
          keyboardType="number-pad"
        />
      ) : null}

      <Text style={[styles.label, styles.gap14]}>Photos</Text>
      <View style={styles.sides}>
        <Side label="Front side" uri={front} file={`front_${d.id}.jpg`} busy={picking} side="front" onPick={pick} />
        {d.hasBack ? (
          <Side label="Back side" uri={back} file={`back_${d.id}.jpg`} busy={picking} side="back" onPick={pick} />
        ) : null}
      </View>
      <Text style={styles.note}>Clear photos, all four corners in view, no glare.</Text>

      {missing.length && (num || front || back) ? (
        <Text style={styles.todo}>Still needed: {missing.join(", ")}</Text>
      ) : null}

      <View style={styles.actions}>
        <OutlineButton label="Cancel" onPress={onClose} style={styles.grow} />
        <PrimaryButton
          label="Submit for review"
          height={44}
          fontSize={13}
          disabled={!ok}
          loading={busy}
          onPress={submit}
          style={styles.grow}
        />
      </View>
    </View>
  );
}

/** One side: the photo, then Capture (camera) and Upload (gallery). */
function Side({
  label,
  uri,
  file,
  side,
  busy,
  onPick,
}: {
  label: string;
  uri?: string;
  file: string;
  side: PhotoSide;
  busy: string | null;
  onPick: (side: PhotoSide, source: "camera" | "library") => void;
}) {
  return (
    <View style={styles.side}>
      <PhotoSlot label={label} uri={uri} fileName={file} />
      <View style={styles.sideBtns}>
        <SideButton
          icon={PATHS.camera}
          label={uri ? "Retake" : "Capture"}
          a11y={`${uri ? "Retake" : "Capture"} ${label.toLowerCase()} with the camera`}
          disabled={!!busy}
          onPress={() => onPick(side, "camera")}
        />
        <SideButton
          icon={PATHS.image}
          label="Upload"
          a11y={`Upload ${label.toLowerCase()} from the gallery`}
          disabled={!!busy}
          onPress={() => onPick(side, "library")}
        />
      </View>
    </View>
  );
}

function SideButton({
  icon,
  label,
  a11y,
  disabled,
  onPress,
}: {
  icon: string;
  label: string;
  a11y: string;
  disabled: boolean;
  onPress: () => void;
}) {
  const [pressed, setPressed] = useState(false);
  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={a11y}
      style={[styles.sideBtn, pressed && styles.pressed, disabled && styles.off]}
    >
      <Icon d={icon} size={15} color={C.tagText} strokeWidth={1.9} />
      <Text style={styles.sideBtnText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  title: { marginTop: 14, ...font("700", 16) },
  hint: { marginTop: 4, ...font("400", 12, C.sub, 17) },
  gap14: { marginTop: 14 },
  gap12: { marginTop: 12 },
  label: { marginBottom: 6, ...font("400", 10.5, C.sub) },
  sides: { flexDirection: "row", gap: 8 },
  side: { flex: 1, rowGap: 6 },
  sideBtns: { flexDirection: "row", gap: 6 },
  sideBtn: {
    flex: 1,
    height: 36,
    borderRadius: 18,
    backgroundColor: C.tint,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    columnGap: 4,
  },
  sideBtnText: font("600", 12, C.tagText),
  note: { marginTop: 8, ...font("400", 11, C.sub, 15) },
  todo: { marginTop: 8, ...font("500", 11.5, C.dangerText, 16) },
  actions: { marginTop: 16, flexDirection: "row", gap: 8 },
  grow: { flex: 1 },
  pressed: { opacity: 0.75 },
  off: { opacity: 0.5 },
});
