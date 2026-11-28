import { useState } from "react";
import { TradeChips, SAMPLE_JOBS } from "narvent";
import type { TradeFilter } from "narvent";

const frame = { width: 360, paddingTop: 12, background: "var(--nv-flat-bg)", overflow: "hidden" };

/** Interactive filter row; counts come from the full job list. */
export const FilterRow = () => {
  const [value, setValue] = useState<TradeFilter>("All");
  return (
    <div style={frame}>
      <TradeChips jobs={SAMPLE_JOBS} value={value} onChange={setValue} />
    </div>
  );
};

/** hideEmpty drops trades with no jobs; "Plumbing" active. */
export const HideEmpty = () => (
  <div style={frame}>
    <TradeChips jobs={SAMPLE_JOBS.slice(0, 3)} value="Plumbing" onChange={() => {}} hideEmpty />
  </div>
);
