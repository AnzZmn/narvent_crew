import { useRef, useState } from "react";
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Card from "../components/Card";
import BottomSheet from "../components/BottomSheet";
import PageHeader, { HEADER_H } from "../components/PageHeader";
import SectionTitle from "../components/SectionTitle";
import UploadSheet from "../components/UploadSheet";
import { IconButton } from "../components/SectionCard";
import IconTile from "../../ui/IconTile";
import InfoChip from "../../discover/components/InfoChip";
import SoftButton from "../../discover/components/SoftButton";
import ActionToast, { ActionToastData } from "../../ui/ActionToast";
import { Icon, PATHS } from "../../ui/icons";
import { C, font } from "../../ui/theme";
import { DOCUMENT_TYPES } from "../catalog";
import { docSummary, maskDocNumber } from "../profileRows";
import { ProfileServices } from "../services/profileServices";
import { DocumentItem, DocumentType, DocumentUpload } from "../types";

export type DocumentsPageProps = {
  /** documents the worker added (none at first) */
  documents: DocumentItem[];
  onBack: () => void;
  /** Upload the photos, then resolve (the document is then "Under review"). Throw to keep the sheet open. */
  onSubmit: (u: DocumentUpload) => Promise<void> | void;
  /** Delete a document still under review (verified ones can't be). Called once Undo has passed. */
  onDelete: (id: string) => Promise<void> | void;
  services: Pick<ProfileServices, "pickDocumentPhoto">;
  /** open the upload sheet for this type right away (e.g. from "Add to profile") */
  startWith?: string;
  /** dev builds: stand in for the backend team verifying a document */
  onDevVerify?: (id: string) => void;
};

const ICON = { card: PATHS.card, doc: PATHS.doc, car: PATHS.car } as const;

/**
 * Documents: starts empty. "Add document" picks a type, then the upload sheet takes its number and
 * the front / back photos (capture or upload). Submitted documents wait for approval ("Under
 * review"); verified ones are locked: they can't be replaced or deleted.
 */
export default function DocumentsPage({
  documents,
  onBack,
  onSubmit,
  onDelete,
  services,
  startWith,
  onDevVerify,
}: DocumentsPageProps) {
  const insets = useSafeAreaInsets();
  const [choosing, setChoosing] = useState(false);
  const [uploading, setUploading] = useState<DocumentType | null>(
    () => DOCUMENT_TYPES.find((t) => t.id === startWith && !documents.some((d) => d.id === t.id)) ?? null,
  );
  // delete waits for the Undo toast to pass before it's sent
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);
  const undone = useRef(false);
  const toastSeq = useRef(0);
  const [toast, setToast] = useState<ActionToastData | null>(null);

  const shown = documents.filter((d) => d.id !== pendingDelete);
  const sum = docSummary(shown);
  const addable = DOCUMENT_TYPES.filter((t) => !shown.some((d) => d.id === t.id)).sort(
    (a, b) => Number(b.required) - Number(a.required),
  );
  const existing = uploading ? documents.find((d) => d.id === uploading.id) : undefined;

  const remove = (d: DocumentItem) => {
    if (d.status === "verified") return; // locked
    undone.current = false;
    setPendingDelete(d.id);
    setToast({
      id: `${d.id}-${++toastSeq.current}`,
      message: `${d.name} deleted`,
      icon: PATHS.trash,
      tone: "danger",
      actionLabel: "Undo",
      onAction: () => {
        undone.current = true;
        setPendingDelete(null);
      },
    });
  };
  const hideToast = () => {
    const id = pendingDelete;
    setToast(null);
    if (id && !undone.current) {
      setPendingDelete(null);
      onDelete(id);
    }
  };

  return (
    <View style={styles.root}>
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + HEADER_H, paddingBottom: insets.bottom + 100 }}
        showsVerticalScrollIndicator={false}
      >
        <Card radius={18} style={styles.summary}>
          <Text style={styles.sumTitle}>{shown.length ? `${shown.length} added` : "No documents yet"}</Text>
          <Text style={styles.sumSub}>{sum.sub}</Text>
          {sum.missing.length ? (
            <View style={styles.missing}>
              {sum.missing.map((t) => (
                <InfoChip key={t.id} label={t.name} tone="danger" />
              ))}
            </View>
          ) : null}
        </Card>

        {shown.length ? <SectionTitle>Your documents</SectionTitle> : null}
        <View style={styles.list}>
          {shown.map((d) => (
            <DocumentCard
              key={d.id}
              doc={d}
              onReplace={() => setUploading(DOCUMENT_TYPES.find((t) => t.id === d.id) ?? d)}
              onDelete={() => remove(d)}
              onDevVerify={onDevVerify && d.status === "review" ? () => onDevVerify(d.id) : undefined}
            />
          ))}
          {!shown.length ? (
            <Card radius={18} style={styles.empty}>
              <IconTile d={PATHS.doc} size={48} iconSize={22} radius={13} />
              <Text style={styles.emptyTitle}>Add your documents</Text>
              <Text style={styles.emptyText}>
                Upload or capture the front and back of each one. Narvent’s team checks them, usually
                within 24 hours.
              </Text>
            </Card>
          ) : null}
          {addable.length ? (
            <SoftButton label="Add document" icon={PATHS.plus} height={48} onPress={() => setChoosing(true)} />
          ) : (
            <Text style={styles.allAdded}>Every document type is added.</Text>
          )}
        </View>

        <Text style={styles.foot}>
          Clear photos, under 5 MB. Documents are only shared with Narvent’s verification team. Verified
          documents can’t be changed or deleted.
        </Text>
      </ScrollView>
      <PageHeader title="Documents" onBack={onBack} />

      <TypeSheet
        open={choosing}
        types={addable}
        onClose={() => setChoosing(false)}
        onPick={(t) => {
          setChoosing(false);
          setUploading(t);
        }}
      />
      <UploadSheet
        type={uploading}
        existing={existing}
        onClose={() => setUploading(null)}
        pickPhoto={services.pickDocumentPhoto}
        onSubmit={async (u) => {
          await onSubmit(u);
          setUploading(null);
        }}
      />
      <ActionToast toast={toast} onHide={hideToast} />
    </View>
  );
}

/** One added document: photos, number, status. Under review: Replace / delete. Verified: locked. */
function DocumentCard({
  doc: d,
  onReplace,
  onDelete,
  onDevVerify,
}: {
  doc: DocumentItem;
  onReplace: () => void;
  onDelete: () => void;
  onDevVerify?: () => void;
}) {
  const [devPressed, setDevPressed] = useState(false);
  const verified = d.status === "verified";
  const number = maskDocNumber(d);
  return (
    <Card radius={18} style={styles.card}>
      <View style={styles.cardHead}>
        <IconTile d={ICON[d.icon]} size={44} iconSize={20} radius={12} />
        <View
          style={styles.flex}
          accessible
          accessibilityLabel={`${d.name}${number ? `, ${number}` : ""}, ${verified ? "verified" : "under review, waiting for approval"}`}
        >
          <View style={styles.nameRow}>
            <Text style={styles.name}>{d.name}</Text>
            {verified ? <Icon d={PATHS.lock} size={13} color={C.sub} strokeWidth={1.8} /> : null}
          </View>
          {number ? <Text style={styles.number}>{number}</Text> : null}
          {d.expiry ? <Text style={styles.meta}>Valid till {d.expiry}</Text> : null}
          <View style={styles.chips}>
            {verified ? (
              <InfoChip label="Verified" tone="solid" icon={PATHS.checkSm} iconViewBox="0 0 12 12" />
            ) : (
              <InfoChip label="Under review · Waiting for approval" tone="awaiting" icon={PATHS.clock} />
            )}
          </View>
        </View>
        {!verified ? (
          <IconButton icon={PATHS.trash} label={`Delete ${d.name}`} onPress={onDelete} color={C.dangerText} size={19} style={styles.trash} />
        ) : null}
      </View>

      {d.frontUri || d.backUri ? (
        <View style={styles.thumbs}>
          {[
            { label: "Front", uri: d.frontUri },
            { label: "Back", uri: d.backUri },
          ].map(({ label, uri }) =>
            uri ? (
              <View key={label} style={styles.thumbBox}>
                {uri.startsWith("mock://") ? (
                  <View style={[styles.thumb, styles.thumbMock]}>
                    <Icon d={PATHS.check} size={16} color={C.white} strokeWidth={2.4} />
                  </View>
                ) : (
                  <Image source={{ uri }} style={styles.thumb} accessibilityLabel={`${d.name} ${label.toLowerCase()} side`} />
                )}
                <Text style={styles.thumbLabel}>{label}</Text>
              </View>
            ) : null,
          )}
        </View>
      ) : null}

      {verified ? (
        <Text style={styles.lockedNote}>Verified documents can’t be changed or deleted.</Text>
      ) : (
        <>
          <Text style={styles.reviewNote}>Submitted. Narvent’s team will approve it, usually within 24 hours.</Text>
          <SoftButton label="Replace" icon={PATHS.camera} height={40} onPress={onReplace} />
        </>
      )}

      {onDevVerify ? (
        <Pressable
          onPress={onDevVerify}
          onPressIn={() => setDevPressed(true)}
          onPressOut={() => setDevPressed(false)}
          hitSlop={8}
          accessibilityRole="button"
          style={devPressed && styles.pressed}
        >
          <Text style={styles.devText}>Dev only: simulate verification from the backend</Text>
        </Pressable>
      ) : null}
    </Card>
  );
}

/** "Add document": every type not added yet, required first. */
function TypeSheet({
  open,
  types,
  onClose,
  onPick,
}: {
  open: boolean;
  types: DocumentType[];
  onClose: () => void;
  onPick: (t: DocumentType) => void;
}) {
  return (
    <BottomSheet open={open} onClose={onClose}>
      <Text style={styles.sheetTitle} accessibilityRole="header">
        Add a document
      </Text>
      <View style={styles.typeList}>
        {types.map((t, i) => (
          <TypeRow key={t.id} type={t} first={i === 0} onPress={() => onPick(t)} />
        ))}
      </View>
    </BottomSheet>
  );
}

function TypeRow({ type: t, first, onPress }: { type: DocumentType; first: boolean; onPress: () => void }) {
  const [pressed, setPressed] = useState(false);
  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      accessibilityRole="button"
      accessibilityLabel={`${t.name}${t.required ? ", required" : ""}. ${t.hint}`}
      style={[styles.typeRow, !first && styles.divider, pressed && styles.rowPressed]}
    >
      <IconTile d={ICON[t.icon]} size={38} iconSize={18} radius={11} />
      <View style={styles.flex}>
        <View style={styles.nameRow}>
          <Text style={styles.typeName}>{t.name}</Text>
          {t.required ? <InfoChip label="Required" tone="danger" /> : null}
        </View>
        <Text style={styles.typeHint} numberOfLines={2}>
          {t.hint}
        </Text>
      </View>
      <Icon d={PATHS.plus} size={20} color={C.ink} strokeWidth={2} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  flex: { flex: 1, minWidth: 0 },
  summary: { marginTop: 8, marginHorizontal: 14, padding: 16, rowGap: 4 },
  sumTitle: font("700", 16, C.ink, 21),
  sumSub: font("400", 12.5, C.sub, 17),
  missing: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 8 },
  list: { marginHorizontal: 14, rowGap: 10, marginTop: 12 },
  card: { padding: 14, rowGap: 10 },
  cardHead: { flexDirection: "row", alignItems: "flex-start", columnGap: 12 },
  nameRow: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 6 },
  name: font("600", 15, C.ink, 20),
  number: { ...font("500", 13, C.body, 18), marginTop: 2, letterSpacing: 0.3 },
  meta: { ...font("400", 12, C.sub, 16), marginTop: 2 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 8 },
  trash: { marginTop: -8, marginRight: -8 },
  thumbs: { flexDirection: "row", columnGap: 10 },
  thumbBox: { alignItems: "center", rowGap: 4 },
  thumb: { width: 96, height: 62, borderRadius: 10, backgroundColor: C.line },
  thumbMock: { backgroundColor: C.violet, alignItems: "center", justifyContent: "center" },
  thumbLabel: font("500", 11, C.sub),
  reviewNote: { ...font("400", 12, C.awaitingSub, 17), padding: 10, borderRadius: 12, backgroundColor: C.awaitingBg },
  lockedNote: font("400", 12, C.sub, 17),
  devText: { ...font("500", 11.5, C.sub), textDecorationLine: "underline" },
  pressed: { opacity: 0.7 },
  empty: { padding: 20, alignItems: "center", rowGap: 8 },
  emptyTitle: { ...font("700", 16, C.ink), marginTop: 4 },
  emptyText: { ...font("400", 13, C.body, 19), textAlign: "center" },
  allAdded: { ...font("400", 12.5, C.sub), textAlign: "center", paddingVertical: 8 },
  foot: { marginTop: 16, marginHorizontal: 18, ...font("400", 11, C.sub, 16) },
  sheetTitle: { ...font("700", 16, C.ink), marginTop: 12, textAlign: "center" },
  typeList: {
    marginTop: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: C.flatLine,
    backgroundColor: C.white,
    overflow: "hidden",
  },
  typeRow: { flexDirection: "row", alignItems: "center", columnGap: 12, paddingVertical: 12, paddingHorizontal: 14 },
  divider: { borderTopWidth: 1, borderTopColor: C.hair },
  rowPressed: { backgroundColor: "rgba(125,59,255,0.06)" },
  typeName: font("600", 14.5, C.ink, 19),
  typeHint: { ...font("400", 12, C.sub, 16), marginTop: 2 },
});
