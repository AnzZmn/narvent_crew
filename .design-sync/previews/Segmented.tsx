import { Segmented, ProfileVariantContext } from "narvent";

const noop = () => {};
const col = { background: "var(--nv-flat-bg)", padding: 14, width: 362, display: "flex", flexDirection: "column" as const, gap: 14 };
const glass = { ...col, background: "linear-gradient(190deg, #E6DEFF 0%, #F3F0FF 45%, #E9E3FF 100%)" };

/** Profile tabs and the payout-mode switch (Android). */
export const Flat = () => (
  <div style={col}>
    <Segmented options={["Personal", "Address", "Education", "ID & Bank"]} index={0} onChange={noop} />
    <Segmented options={["Bank account", "UPI ID"]} index={0} onChange={noop} height={44} fontSize={13} />
  </div>
);

/** Glass thumb (iOS). */
export const Glass = () => (
  <ProfileVariantContext.Provider value="glass">
    <div style={glass}>
      <Segmented options={["Personal", "Address", "Education", "ID & Bank"]} index={0} onChange={noop} />
      <Segmented options={["Yes, full kit", "Some tools", "No"]} index={0} onChange={noop} />
    </div>
  </ProfileVariantContext.Provider>
);
