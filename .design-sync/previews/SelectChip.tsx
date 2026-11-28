import { SelectChip } from "narvent";

const noop = () => {};
const row = { background: "#FFFFFF", padding: 16, width: 330, display: "flex", flexWrap: "wrap" as const, gap: 8 };

/** Single choice: trade. */
export const Trade = () => (
  <div style={row}>
    {["Electrician", "Plumber", "Carpenter", "Painter", "Helper"].map((t, i) => <SelectChip key={t} label={t} selected={i === 0} onPress={noop} />)}
  </div>
);

/** Multi-select: languages. */
export const Languages = () => (
  <div style={row}>
    {["Malayalam", "English", "Hindi", "Tamil", "Kannada"].map((t, i) => <SelectChip key={t} label={t} selected={i < 2} onPress={noop} multi />)}
  </div>
);
