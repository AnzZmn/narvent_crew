import { SoftPill, Icon, PROFILE_PATHS, ProfileVariantContext } from "narvent";

const noop = () => {};
const row = { background: "var(--nv-flat-bg)", padding: 16, display: "flex", gap: 10, alignItems: "center" };
const glass = { ...row, background: "linear-gradient(190deg, #E6DEFF 0%, #F3F0FF 45%, #E9E3FF 100%)" };
const label = { fontFamily: "DMSans_500Medium, var(--nv-font-sans)", fontSize: 12, color: "var(--nv-violet)", padding: "0 12px" };

/** Edit (icon), Done and Add pills (Android: lavender). */
export const Flat = () => (
  <div style={row}>
    <SoftPill height={36} onPress={noop} accessibilityLabel="Edit profile" style={{ width: 36 }}><Icon d={PROFILE_PATHS.pencil} size={15} strokeWidth={1.8} /></SoftPill>
    <SoftPill onPress={noop}><span style={label}>Done</span></SoftPill>
    <SoftPill onPress={noop}><span style={label}>Add</span></SoftPill>
  </div>
);

/** Frosted white (iOS). */
export const Glass = () => (
  <ProfileVariantContext.Provider value="glass">
    <div style={glass}>
      <SoftPill height={36} onPress={noop} accessibilityLabel="Edit profile" style={{ width: 36 }}><Icon d={PROFILE_PATHS.pencil} size={15} strokeWidth={1.8} /></SoftPill>
      <SoftPill onPress={noop}><span style={label}>Edit</span></SoftPill>
    </div>
  </ProfileVariantContext.Provider>
);
