import { useRef, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Card from "../components/Card";
import FieldGrid from "../components/FieldGrid";
import HeaderAction from "../components/HeaderAction";
import InfoNote from "../components/InfoNote";
import OptionSheet from "../components/OptionSheet";
import ClassTimeSheet from "../components/ClassTimeSheet";
import MonthYearSheet from "../components/MonthYearSheet";
import { IconButton } from "../components/SectionCard";
import IconTile from "../../ui/IconTile";
import ActionToast, { ActionToastData } from "../../ui/ActionToast";
import PrimaryButton from "../../ui/PrimaryButton";
import SoftButton from "../../discover/components/SoftButton";
import InfoChip from "../../discover/components/InfoChip";
import { PATHS } from "../../ui/icons";
import {
  CITIES_BY_STATE,
  INDIAN_STATES,
  QUALIFICATIONS,
  STUDY_MODES,
  STUDY_YEARS,
} from "../catalog";
import PageHeader, { HEADER_H } from "../components/PageHeader";
import Segmented from "../components/Segmented";
import TextField from "../components/TextField";
import { C, font } from "../../ui/theme";
import {
  EDIT_TABS,
  EditTab,
  addressRows,
  educationRows,
  educationSummary,
  formatClassSchedule,
  newEducation,
  personalRows,
} from "../profileRows";
import type { ClassSchedule, Education, EditDraft } from "../types";

/** Education fields chosen from a list */
type PickKey = "qualification" | "institutionState" | "institutionCity" | "currentYear" | "mode";

/** The education entry open in the form: an existing one (by id) or a new one. */
type EduForm = { isNew: boolean; value: Education };

export type EditProfilePageProps = {
  initial: EditDraft;
  /** tab to open on (a section's pencil opens its own) */
  tab?: EditTab;
  onBack: () => void;
  /** resolve to close the page; reject (or return false) to stay */
  onSave: (d: EditDraft) => Promise<boolean | void> | boolean | void;
};

const ABOUT_MAX = 300;

/** Saved entries only change their class timings (a new entry is fully editable). */
const OPEN_WHEN_SAVED = new Set(["classTimings"]);

/** An entry needs at least a qualification or an institution. */
const filled = (e: Education) => !!(e.qualification.trim() || e.institution.trim());

/**
 * Edit profile: About, Personal, Address and Education, one tab at a time. Education lists
 * every entry (edit / delete) with "Add new education" below; an entry opens in a form.
 * Save keeps all tabs.
 */
export default function EditProfilePage({ initial, tab = "About", onBack, onSave }: EditProfilePageProps) {
  const insets = useSafeAreaInsets();
  const [draft, setDraft] = useState<EditDraft>(initial);
  const [index, setIndex] = useState(Math.max(0, EDIT_TABS.indexOf(tab)));
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<EduForm | null>(null);
  const [picking, setPicking] = useState<PickKey | null>(null);
  const [timeOpen, setTimeOpen] = useState(false);
  const [monthOpen, setMonthOpen] = useState(false);
  const [toast, setToast] = useState<ActionToastData | null>(null);
  const toastSeq = useRef(0);
  const current = EDIT_TABS[index];

  // ---- education entry form ----
  const ed = form?.value;
  const setEd = (patch: Partial<Education>) =>
    setForm((f) => (f ? { ...f, value: { ...f.value, ...patch } } : f));
  const cities = ed?.institutionState ? (CITIES_BY_STATE[ed.institutionState] ?? []) : [];
  const sheet: Record<PickKey, { title: string; options: string[]; sub?: string; searchable?: boolean; allowCustom?: boolean }> = {
    qualification: { title: "Qualification", options: QUALIFICATIONS, allowCustom: true },
    institutionState: { title: "Institution state", options: INDIAN_STATES, searchable: true },
    institutionCity: {
      title: "Institution city",
      options: cities,
      sub: ed?.institutionState ? `Cities in ${ed.institutionState}` : undefined,
      searchable: true,
      allowCustom: true,
    },
    currentYear: { title: "Current year", options: STUDY_YEARS },
    mode: { title: "Mode of study", options: STUDY_MODES },
  };
  const onPick = (key: string) => {
    if (key === "classTimings") return setTimeOpen(true);
    if (key === "expectedCompletion") return setMonthOpen(true);
    // a city list needs a state: ask for the state first
    if (key === "institutionCity" && !ed?.institutionState) return setPicking("institutionState");
    setPicking(key as PickKey);
  };
  const choose = (key: PickKey, v: string) => {
    if (key === "institutionState") {
      // a city from another state no longer fits
      const city = ed?.institutionCity ?? "";
      const keepCity = (CITIES_BY_STATE[v] ?? []).includes(city);
      setEd({ institutionState: v, institutionCity: keepCity ? city : "" });
      setPicking(keepCity ? null : "institutionCity");
      return;
    }
    setEd({ [key]: v });
    setPicking(null);
  };
  const saveTimings = (s: ClassSchedule) => {
    setEd({ classSchedule: s, classTimings: formatClassSchedule(s) });
    setTimeOpen(false);
  };

  /** the education list with the open form's entry in it (added or replaced) */
  const withForm = (list: Education[], f: EduForm) =>
    f.isNew ? [...list, f.value] : list.map((e) => (e.id === f.value.id ? f.value : e));
  const commitForm = () => {
    if (!form || !filled(form.value)) return;
    setDraft((d) => ({ ...d, education: withForm(d.education, form) }));
    setForm(null);
  };
  // Delete at once; the toast's Undo puts it back where it was. Nothing is saved until Save.
  const deleteEducation = (e: Education) => {
    const at = draft.education.findIndex((x) => x.id === e.id);
    setDraft((d) => ({ ...d, education: d.education.filter((x) => x.id !== e.id) }));
    setToast({
      id: `${e.id}-${++toastSeq.current}`,
      message: `${educationSummary(e).title} deleted`,
      icon: PATHS.trash,
      tone: "danger",
      actionLabel: "Undo",
      onAction: () =>
        setDraft((d) =>
          d.education.some((x) => x.id === e.id)
            ? d
            : { ...d, education: [...d.education.slice(0, at), e, ...d.education.slice(at)] },
        ),
    });
  };

  // ---- other tabs ----
  const rows =
    current === "Personal"
      ? personalRows(draft.personal)
      : current === "Address"
        ? addressRows(draft.address)
        : current === "Education" && ed
          ? educationRows(ed).map((r) =>
              form?.isNew || OPEN_WHEN_SAVED.has(r.key) ? r : { ...r, locked: true },
            )
          : [];

  const onChange = (key: string, value: string) => {
    if (rows.find((r) => r.key === key)?.locked) return;
    if (current === "Personal") setDraft((d) => ({ ...d, personal: { ...d.personal, [key]: value } }));
    if (current === "Address") setDraft((d) => ({ ...d, address: { ...d.address, [key]: value } }));
    if (current === "Education") setEd({ [key]: value });
  };
  const onToggle = (key: string) => {
    if (rows.find((r) => r.key === key)?.locked) return;
    if (key === "studying" && ed) setEd({ studying: !ed.studying });
  };

  const save = async () => {
    if (saving) return;
    setSaving(true);
    // an entry still open in the form is saved with the rest
    const education = form && filled(form.value) ? withForm(draft.education, form) : draft.education;
    try {
      await onSave({ ...draft, education, about: draft.about.trim() });
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.root}>
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + HEADER_H, paddingBottom: insets.bottom + 40 }}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
      >
        <Segmented options={[...EDIT_TABS]} index={index} onChange={setIndex} style={styles.tabs} />

        {current === "About" ? (
          <Card radius={20} style={styles.aboutCard}>
            <Text style={styles.label}>About</Text>
            <TextField
              value={draft.about}
              onChangeText={(t) => setDraft((d) => ({ ...d, about: t.slice(0, ABOUT_MAX) }))}
              placeholder="e.g. Licensed electrician with 8 years of house wiring and MCB work. Neat, on time, own tools."
              multiline
              height={140}
              style={styles.aboutInput}
              accessibilityLabel="About"
            />
            <Text style={styles.hint}>
              Two or three lines clients see first. {draft.about.length}/{ABOUT_MAX}
            </Text>
          </Card>
        ) : current === "Education" ? (
          form ? (
            <>
              <Text style={styles.formTitle} accessibilityRole="header">
                {form.isNew ? "New education" : "Edit education"}
              </Text>
              <FieldGrid rows={rows} editing onChange={onChange} onToggle={onToggle} onPick={onPick} />
              {!form.isNew ? (
                <InfoNote>
                  Only your class timings can be changed here. Contact Narvent HR to correct any other detail.
                </InfoNote>
              ) : null}
              <View style={styles.formActions}>
                <SoftButton label="Cancel" height={46} onPress={() => setForm(null)} style={styles.flex} />
                <PrimaryButton
                  label={form.isNew ? "Add education" : "Done"}
                  height={46}
                  fontSize={14}
                  disabled={!filled(form.value)}
                  onPress={commitForm}
                  style={styles.flex}
                />
              </View>
              {!filled(form.value) ? (
                <Text style={styles.formHint}>Choose a qualification or enter the institution.</Text>
              ) : null}
            </>
          ) : (
            <View style={styles.eduList}>
              {draft.education.length ? (
                draft.education.map((e) => (
                  <EducationCard
                    key={e.id}
                    entry={e}
                    // only an entry still being studied can be edited (its class timings)
                    onEdit={e.studying ? () => setForm({ isNew: false, value: e }) : undefined}
                    onDelete={() => deleteEducation(e)}
                  />
                ))
              ) : (
                <Card radius={18} style={styles.empty}>
                  <Text style={styles.emptyText}>No education added yet.</Text>
                </Card>
              )}
              <SoftButton
                label="Add new education"
                icon={PATHS.plus}
                height={48}
                onPress={() => setForm({ isNew: true, value: newEducation() })}
              />
            </View>
          )
        ) : (
          <>
            <FieldGrid rows={rows} editing onChange={onChange} onToggle={onToggle} onPick={onPick} />
            <InfoNote>
              {current === "Personal"
                ? "Your name, date of birth, gender and phone number can't be changed in the app. Contact Narvent HR to correct them."
                : "Your address can't be changed in the app. Contact Narvent HR to update it."}
            </InfoNote>
          </>
        )}
      </ScrollView>
      <OptionSheet
        open={!!picking}
        onClose={() => setPicking(null)}
        title={picking ? sheet[picking].title : ""}
        sub={picking ? sheet[picking].sub : undefined}
        options={picking ? sheet[picking].options : []}
        value={picking && ed ? String(ed[picking] ?? "") : ""}
        searchable={picking ? sheet[picking].searchable : false}
        allowCustom={picking ? sheet[picking].allowCustom : false}
        onPick={(v) => picking && choose(picking, v)}
      />
      <ClassTimeSheet open={timeOpen} onClose={() => setTimeOpen(false)} value={ed?.classSchedule} onSave={saveTimings} />
      <MonthYearSheet
        open={monthOpen}
        onClose={() => setMonthOpen(false)}
        title="Expected completion"
        value={ed?.expectedCompletion}
        onSave={(v) => {
          setEd({ expectedCompletion: v });
          setMonthOpen(false);
        }}
      />
      <ActionToast toast={toast} onHide={() => setToast(null)} />
      <PageHeader
        title="Edit profile"
        onBack={onBack}
        right={<HeaderAction label={saving ? "Saving" : "Save"} disabled={saving} onPress={save} />}
      />
    </View>
  );
}

/** One education entry as a summary, with delete, and edit while it's still being studied. */
function EducationCard({ entry, onEdit, onDelete }: { entry: Education; onEdit?: () => void; onDelete: () => void }) {
  const s = educationSummary(entry);
  return (
    <Card radius={18} style={styles.eduCard}>
      <IconTile d={PATHS.cap} size={44} iconSize={20} radius={12} />
      <View style={styles.flex} accessible accessibilityLabel={[s.title, s.sub, s.meta].filter(Boolean).join(", ")}>
        <Text style={styles.eduTitle}>{s.title}</Text>
        {s.sub ? <Text style={styles.eduSub}>{s.sub}</Text> : null}
        {s.meta ? <Text style={styles.eduMeta}>{s.meta}</Text> : null}
        <View style={styles.eduChips}>
          {entry.studying ? <InfoChip label="Studying" /> : null}
          {entry.certificateVerified ? (
            <InfoChip label="Verified" tone="solid" icon={PATHS.checkSm} iconViewBox="0 0 12 12" />
          ) : null}
        </View>
      </View>
      <View style={styles.eduActions}>
        {onEdit ? (
          <IconButton icon={PATHS.pencil} label={`Edit class timings for ${s.title}`} onPress={onEdit} size={18} />
        ) : null}
        <IconButton icon={PATHS.trash} label={`Delete ${s.title}`} onPress={onDelete} color={C.dangerText} size={19} />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  flex: { flex: 1, minWidth: 0 },
  tabs: { marginTop: 8, marginHorizontal: 14 },
  aboutCard: { marginTop: 14, marginHorizontal: 14, padding: 16, rowGap: 8 },
  label: font("600", 13, C.ink),
  aboutInput: { textAlignVertical: "top", paddingTop: 10 },
  hint: font("400", 12, C.sub, 17),
  eduList: { marginTop: 14, marginHorizontal: 14, rowGap: 10 },
  eduCard: { flexDirection: "row", alignItems: "flex-start", columnGap: 12, paddingVertical: 14, paddingLeft: 14, paddingRight: 4 },
  eduTitle: font("600", 15, C.ink, 20),
  eduSub: { ...font("400", 13, C.body, 18), marginTop: 2 },
  eduMeta: { ...font("400", 12.5, C.sub, 17), marginTop: 2 },
  eduChips: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 6 },
  eduActions: { marginTop: -6 },
  empty: { padding: 18, alignItems: "center" },
  emptyText: font("400", 13.5, C.sub),
  formTitle: { ...font("700", 16, C.ink, 21), marginTop: 16, marginHorizontal: 18 },
  formActions: { flexDirection: "row", columnGap: 8, marginTop: 14, marginHorizontal: 14 },
  formHint: { ...font("400", 12, C.sub, 17), marginTop: 8, marginHorizontal: 18, textAlign: "center" },
});
