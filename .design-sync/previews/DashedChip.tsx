import { DashedChip } from "narvent";

const noop = () => {};
const col = { background: "#FFFFFF", padding: 16, width: 330, display: "flex", flexDirection: "column" as const, gap: 12 };
const row = { display: "flex", flexWrap: "wrap" as const, gap: 6 };

/** Skill suggestions to add, and the full-width "Add work experience" (the + is built in). */
export const Uses = () => (
  <div style={col}>
    <div style={row}>
      {["Earthing", "CCTV wiring", "Solar panel"].map((s) => <DashedChip key={s} label={s} onPress={noop} />)}
    </div>
    <DashedChip label="Add work experience" onPress={noop} height={44} radius={12} fontSize={13} />
  </div>
);
