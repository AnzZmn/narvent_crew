import { WorkCard } from "narvent";

const noop = () => {};
const col = { background: "var(--nv-flat-bg)", padding: 14, width: 362, display: "flex", flexDirection: "column" as const, gap: 10 };

/** Work-history entries on the Skills page, each with delete. */
export const Entries = () => (
  <div style={col}>
    <WorkCard entry={{ role: "Electrician", org: "Kerala Electricals, Thrissur", from: "2021", current: true }} onRemove={noop} />
    <WorkCard entry={{ role: "Apprentice electrician", org: "KSEB contractor", from: "2017", to: "2021" }} onRemove={noop} />
  </div>
);
