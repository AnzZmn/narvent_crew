import { TradeChip } from "narvent";

const row = { display: "flex", gap: 6, padding: 12, background: "var(--nv-flat-bg)" };

/** Active filter (violet) next to idle ones, each with its job count. */
export const ActiveAndIdle = () => (
  <div style={row}>
    <TradeChip label="All" count={9} active onPress={() => {}} />
    <TradeChip label="Electrical" count={3} active={false} onPress={() => {}} />
    <TradeChip label="Plumbing" count={2} active={false} onPress={() => {}} />
  </div>
);
