import { IdentityCard, ProfileVariantContext, sampleProfile } from "narvent";

const noop = () => {};
const flat = { background: "var(--nv-flat-bg)", padding: 14, width: 362 };
const glass = { ...flat, background: "linear-gradient(190deg, #E6DEFF 0%, #F3F0FF 45%, #E9E3FF 100%)" };
const p = sampleProfile;
const stats = [
  { value: `${Math.round(p.workDone * 100)}%`, label: "Work done" },
  { value: p.rating.toFixed(1), label: "Rating" },
  { value: String(p.jobs), label: "Jobs" },
];

/** Top of My Profile (Android): photo ring, name, Nu.Id, Verified, stats, QR button. */
export const Flat = () => (
  <div style={flat}>
    <IdentityCard name={p.name} initials={p.initials} nuId={p.nuId} verified workDone={p.workDone} stats={stats} onCopyId={noop} onShowQr={noop} />
  </div>
);

/** iOS glass card on the lavender profile background. */
export const Glass = () => (
  <ProfileVariantContext.Provider value="glass">
    <div style={glass}>
      <IdentityCard name={p.name} initials={p.initials} nuId={p.nuId} verified workDone={p.workDone} stats={stats} onCopyId={noop} onShowQr={noop} />
    </div>
  </ProfileVariantContext.Provider>
);

/** Not yet verified, low work-done ring. */
export const Unverified = () => (
  <div style={flat}>
    <IdentityCard name="Meera Krishnan" initials="MK" nuId="KL07ER11QM" verified={false} workDone={0.2}
      stats={[{ value: "20%", label: "Work done" }, { value: "—", label: "Rating" }, { value: "0", label: "Jobs" }]} onCopyId={noop} onShowQr={noop} />
  </div>
);
