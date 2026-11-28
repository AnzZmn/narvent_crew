import { PageHeader, HeaderAction, ProfileVariantContext } from "narvent";

const noop = () => {};
const flat = { position: "relative" as const, height: 92, width: 390, background: "var(--nv-flat-bg)" };
const glass = { ...flat, background: "linear-gradient(190deg, #E6DEFF 0%, #F3F0FF 45%, #E9E3FF 100%)" };

/** Sticky page header with back arrow and a Save action (Android: solid bar). */
export const Flat = () => (
  <div style={flat}>
    <PageHeader title="Bank details" onBack={noop} right={<HeaderAction label="Save" onPress={noop} />} />
  </div>
);

/** iOS: frosted header. */
export const Glass = () => (
  <ProfileVariantContext.Provider value="glass">
    <div style={glass}>
      <PageHeader title="Skills & experience" onBack={noop} right={<HeaderAction label="Save" onPress={noop} disabled />} />
    </div>
  </ProfileVariantContext.Provider>
);
