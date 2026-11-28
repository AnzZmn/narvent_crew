import { DayPill, buildDays } from "narvent";

const days = buildDays(4, new Date(2026, 9, 3));
const row = { display: "flex", gap: 8, padding: 12, background: "#FFFFFF" };

/** A day strip with "Tmrw" selected (selected = solid violet). */
export const Strip = () => (
  <div style={row}>
    {days.map((d, i) => <DayPill key={d.key} day={d} selected={i === 1} onPress={() => {}} />)}
  </div>
);

/** Idle vs selected. */
export const States = () => (
  <div style={row}>
    <DayPill day={days[0]} selected={false} onPress={() => {}} />
    <DayPill day={days[0]} selected onPress={() => {}} />
  </div>
);
