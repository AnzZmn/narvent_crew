import { ProfilePrimaryButton, ProfileVariantContext } from "narvent";

const noop = () => {};
const col = { background: "var(--nv-flat-bg)", padding: 16, width: 330, display: "flex", flexDirection: "column" as const, gap: 12 };
const glass = { ...col, background: "linear-gradient(190deg, #E6DEFF 0%, #F3F0FF 45%, #E9E3FF 100%)" };

/** Android: solid violet. Default, loading and disabled. */
export const Flat = () => (
  <div style={col}>
    <ProfilePrimaryButton label="Save bank details" onPress={noop} />
    <ProfilePrimaryButton label="Verifying…" loading onPress={noop} />
    <ProfilePrimaryButton label="Upload document" disabled onPress={noop} />
  </div>
);

/** iOS: violet gradient pill with an inner top highlight. */
export const Glass = () => (
  <ProfileVariantContext.Provider value="glass">
    <div style={glass}>
      <ProfilePrimaryButton label="Show QR to get rated" onPress={noop} />
      <ProfilePrimaryButton label="Save" height={44} fontSize={13} onPress={noop} />
    </div>
  </ProfileVariantContext.Provider>
);
