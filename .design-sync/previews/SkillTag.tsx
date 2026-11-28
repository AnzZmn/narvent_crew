import { SkillTag } from "narvent";

const noop = () => {};
const row = { background: "#FFFFFF", padding: 16, width: 330, display: "flex", flexWrap: "wrap" as const, gap: 6 };

/** Read-only tags, as in the skills summary. */
export const ReadOnly = () => (
  <div style={row}>
    {["House wiring", "MCB fitting", "Inverter install", "Fan repair"].map((s) => <SkillTag key={s} label={s} />)}
  </div>
);

/** Editable: each tag has a remove (×) button. */
export const Removable = () => (
  <div style={row}>
    {["House wiring", "MCB fitting", "Earthing"].map((s) => <SkillTag key={s} label={s} onRemove={noop} />)}
  </div>
);
