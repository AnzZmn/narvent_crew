import { StatStrip } from "narvent";

const frame = { width: 340, padding: 12, background: "var(--nv-flat-bg)" };

/** Pay (accent), duration and distance, as in the job sheet. */
export const JobStats = () => (
  <div style={frame}>
    <StatStrip items={[{ value: "₹650", label: "fixed", accent: true }, { value: "1–2 hrs", label: "duration" }, { value: "2.1 km", label: "from you" }]} />
  </div>
);
