import { CompletionCard, ProfileVariantContext, sampleProfile } from "narvent";

const noop = () => {};
const flat = { background: "var(--nv-flat-bg)", padding: 14, width: 362 };
const glass = { ...flat, background: "linear-gradient(190deg, #E6DEFF 0%, #F3F0FF 45%, #E9E3FF 100%)" };
const { total, missing } = sampleProfile.completion;

/** 9 of 12 done; tap the bar to list the three missing items, each with Add. */
export const Missing = () => (
  <div style={flat}>
    <CompletionCard total={total} missing={missing} onAdd={noop} />
  </div>
);

/** Glass (iOS). */
export const Glass = () => (
  <ProfileVariantContext.Provider value="glass">
    <div style={glass}>
      <CompletionCard total={total} missing={missing} onAdd={noop} />
    </div>
  </ProfileVariantContext.Provider>
);

/** Everything filled in. */
export const Complete = () => (
  <div style={flat}>
    <CompletionCard total={total} missing={[]} onAdd={noop} />
  </div>
);
