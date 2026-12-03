import type { FieldRow } from "./components/FieldCell";
import { DOCUMENT_TYPES } from "./catalog";
import {
  Address,
  BankAccount,
  DocumentItem,
  Education,
  Personal,
  ProfileData,
} from "./types";

/** Turns profile data into the rows each tab shows. Edit labels / order here. */

/** "Electrician · Diploma (ITI), studying B.Voc Renewable Energy" */
export function headlineOf(p: ProfileData): string {
  if (p.headline) return p.headline;
  // the latest finished qualification, plus what they're studying now
  const done = p.education.find((e) => !e.studying);
  const now = p.education.find((e) => e.studying && e.course);
  const trade = p.skills?.trade || done?.stream || now?.stream;
  const q = done?.qualification;
  return [trade, q].filter(Boolean).join(" · ") + (now ? `, studying ${now.course}` : "");
}

/** "Thrissur, Kerala" */
export const locationOf = (p: ProfileData) =>
  [p.address.city, p.address.state].filter(Boolean).join(", ");

/** Tabs of the Edit profile page. */
export const EDIT_TABS = ["About", "Personal", "Address", "Education"] as const;
export type EditTab = (typeof EDIT_TABS)[number];

export const maskAccount = (a: string) => (a ? "XXXX " + a.slice(-4) : "—");

export const docStatusLabel = (d: DocumentItem) =>
  d.status === "verified" ? "Verified" : "Under review";

/** Numbers as shown once submitted: Aadhaar keeps only its last 4 digits ("XXXX XXXX 5512"). */
export function maskDocNumber(d: Pick<DocumentItem, "id" | "number">): string {
  const n = (d.number ?? "").trim();
  if (d.id !== "aadhaar") return n;
  const digits = n.replace(/\D/g, "");
  return digits.length >= 4 ? `XXXX XXXX ${digits.slice(-4)}` : n;
}

/** Name, date of birth, gender and phone are locked: only Narvent can change them. Email stays editable. */
export function personalRows(p: Personal): FieldRow[] {
  return [
    { key: "fullName", label: "Full Name", value: p.fullName, locked: true },
    { key: "dob", label: "Date of birth", value: p.dob, half: true, locked: true },
    { key: "gender", label: "Gender", value: p.gender, half: true, locked: true },
    { key: "phone", label: "Phone", value: p.phone, keyboardType: "phone-pad", locked: true },
    {
      key: "email",
      label: "Email",
      value: p.email,
      keyboardType: "email-address",
    },
  ];
}

/** The address is locked: only Narvent can change it. */
export function addressRows(a: Address): FieldRow[] {
  return [
    { key: "line", label: "Address", value: a.line, locked: true },
    { key: "city", label: "City", value: a.city, half: true, locked: true },
    {
      key: "pin",
      label: "PIN",
      value: a.pin,
      half: true,
      keyboardType: "number-pad",
      locked: true,
    },
    { key: "district", label: "District", value: a.district, half: true, locked: true },
    { key: "state", label: "State", value: a.state, half: true, locked: true },
  ];
}

/**
 * "Still studying" swaps current-year fields for year-of-passing fields. Qualification, state,
 * city, current year, class timing and mode are pickers (EditProfilePage opens their sheets).
 */
export function educationRows(e: Education): FieldRow[] {
  const head: FieldRow[] = [
    {
      key: "qualification",
      label: "Qualification",
      value: e.qualification,
      half: true,
      picker: true,
      placeholder: "Choose",
    },
    { key: "stream", label: "Stream", value: e.stream, half: true },
    {
      key: "studying",
      label: "Still studying",
      value: e.studying ? "Yes" : "No",
      toggle: true,
      toggleValue: e.studying,
    },
    { key: "institution", label: "Institution", value: e.institution },
    { key: "board", label: "Board / University", value: e.board },
    {
      key: "institutionState",
      label: "Institution state",
      value: e.institutionState ?? "",
      half: true,
      picker: true,
      placeholder: "Choose a state",
    },
    {
      key: "institutionCity",
      label: "Institution city",
      value: e.institutionCity,
      half: true,
      picker: true,
      placeholder: "Choose a city",
    },
    { key: "course", label: "Course", value: e.course },
  ];
  if (e.studying) {
    return [
      ...head,
      {
        key: "currentYear",
        label: "Current year",
        value: e.currentYear ?? "",
        half: true,
        picker: true,
      },
      { key: "mode", label: "Mode", value: e.mode ?? "", half: true, picker: true },
      {
        key: "classTimings",
        label: "Class timings",
        value: e.classTimings ?? "",
        picker: true,
        placeholder: "Choose days and time",
      },
      {
        key: "expectedCompletion",
        label: "Expected completion",
        value: e.expectedCompletion ?? "",
        picker: true,
        placeholder: "Choose month and year",
      },
    ];
  }
  return [
    ...head,
    {
      key: "yearOfPassing",
      label: "Year of passing",
      value: e.yearOfPassing ?? "",
      half: true,
      keyboardType: "number-pad",
    },
    { key: "grade", label: "Grade / %", value: e.grade ?? "", half: true },
    {
      key: "certificate",
      label: "Certificate",
      value: e.certificate ?? "",
      chip: e.certificateVerified ? "Verified" : undefined,
      locked: !!e.certificateVerified,
    },
  ];
}

const WEEK = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
/** Monday-first order for class days */
export const CLASS_DAY_ORDER = [1, 2, 3, 4, 5, 6, 0];

/** "09:00" → "9:00 AM" */
export function formatHHMM(t: string): string {
  const [h, m] = t.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
}

/** [1,2,3,4,5] → "Mon–Fri"; [1,3,5] → "Mon, Wed, Fri" (Monday first) */
export function formatClassDays(days: number[]): string {
  const idx = CLASS_DAY_ORDER.map((d, i) => (days.includes(d) ? i : -1)).filter((i) => i >= 0);
  if (!idx.length) return "";
  const runs: number[][] = [];
  idx.forEach((i) => {
    const last = runs[runs.length - 1];
    if (last && i === last[last.length - 1] + 1) last.push(i);
    else runs.push([i]);
  });
  const name = (i: number) => WEEK[CLASS_DAY_ORDER[i]];
  return runs
    .map((r) => (r.length >= 3 ? `${name(r[0])}–${name(r[r.length - 1])}` : r.map(name).join(", ")))
    .join(", ");
}

/** A blank entry for "Add new education" */
export const newEducation = (): Education => ({
  id: `edu-${Date.now()}`,
  qualification: "",
  stream: "",
  studying: false,
  institution: "",
  board: "",
  institutionCity: "",
  course: "",
});

/** Card title / lines for one education entry (profile section and the edit list). */
export function educationSummary(e: Education) {
  const qual = [e.qualification, e.stream].filter(Boolean).join(" · ");
  const place = [e.institutionCity, e.institutionState].filter(Boolean).join(", ");
  return {
    title: e.institution || qual || "Education",
    sub: e.studying
      ? [e.course || (e.institution ? qual : ""), e.currentYear].filter(Boolean).join(" · ")
      : [e.institution ? qual : "", e.board].filter(Boolean).join(" · "),
    meta: e.studying
      ? [place, e.classTimings && `Classes ${e.classTimings}`, e.expectedCompletion && `Completes ${e.expectedCompletion}`]
          .filter(Boolean)
          .join(" · ")
      : [e.yearOfPassing && `Passed ${e.yearOfPassing}`, e.grade, place].filter(Boolean).join(" · "),
  };
}

/** "Mon–Fri, 9:00 AM – 1:00 PM" */
export const formatClassSchedule = (s: { days: number[]; from: string; to: string }) =>
  `${formatClassDays(s.days)}, ${formatHHMM(s.from)} – ${formatHHMM(s.to)}`;

/** Counts for the documents header: verified, under review, and required types not added yet. */
export function docSummary(docs: DocumentItem[]) {
  const verified = docs.filter((d) => d.status === "verified").length;
  const review = docs.filter((d) => d.status === "review").length;
  const missing = DOCUMENT_TYPES.filter((t) => t.required && !docs.some((d) => d.id === t.id));
  const parts = [
    verified && `${verified} verified`,
    review && `${review} under review`,
    missing.length ? `${missing.length} required missing` : docs.length ? "all required added" : "",
  ].filter(Boolean);
  return {
    verified,
    review,
    missing,
    requiredLeft: missing.length,
    sub: docs.length ? parts.join(" · ") : `No documents yet · ${missing.length} required`,
  };
}

/**
 * An account already in the list with this number at the same bank (an IFSC's first 4 letters
 * are the bank), or undefined. Leading zeros count: "0012…" and "12…" are different accounts.
 */
export function findDuplicateAccount(
  accounts: BankAccount[],
  accountNumber: string,
  ifsc: string,
): BankAccount | undefined {
  const num = accountNumber.replace(/\D/g, "");
  const bankCode = ifsc.trim().toUpperCase().slice(0, 4);
  if (num.length < 9 || bankCode.length < 4) return undefined;
  return accounts.find(
    (a) => a.accountNumber.replace(/\D/g, "") === num && a.ifsc.toUpperCase().slice(0, 4) === bankCode,
  );
}

/** "Savings · XXXX 4821 · SBIN0070123" */
export const accountLine = (a: BankAccount) =>
  [a.accountType, maskAccount(a.accountNumber), a.ifsc].filter(Boolean).join(" · ");
