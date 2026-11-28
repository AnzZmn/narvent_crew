import { FieldGrid, ProfileVariantContext } from "narvent";

const noop = () => {};
const flat = { background: "var(--nv-flat-bg)", padding: 14, width: 362 };
const glass = { ...flat, background: "linear-gradient(190deg, #E6DEFF 0%, #F3F0FF 45%, #E9E3FF 100%)" };
const rows = [
  { key: "fullName", label: "Full name", value: "Abdul Bathwin Nasar", locked: true },
  { key: "dob", label: "Date of birth", value: "31-12-1996", half: true },
  { key: "gender", label: "Gender", value: "Male", half: true },
  { key: "phone", label: "Phone", value: "+91 91234 56789", chip: "Verified", locked: true },
  { key: "email", label: "Email", value: "bathwin.nasar@example.com", keyboardType: "email-address" as const },
];
const edu = [
  { key: "qualification", label: "Qualification", value: "Diploma (ITI)", half: true },
  { key: "stream", label: "Stream", value: "Electrician", half: true },
  { key: "studying", label: "Currently studying", value: "", toggle: true, toggleValue: true },
];

/** Personal tab, reading: two-column label/value grid. */
export const Reading = () => (
  <div style={flat}><FieldGrid rows={rows} editing={false} onChange={noop} onToggle={noop} /></div>
);

/** Same rows in edit mode: inputs, with locks on fields that can't change. */
export const Editing = () => (
  <div style={flat}><FieldGrid rows={rows} editing onChange={noop} onToggle={noop} /></div>
);

/** Glass, with a toggle row (Education tab). */
export const GlassWithToggle = () => (
  <ProfileVariantContext.Provider value="glass">
    <div style={glass}><FieldGrid rows={edu} editing={false} onChange={noop} onToggle={noop} /></div>
  </ProfileVariantContext.Provider>
);
