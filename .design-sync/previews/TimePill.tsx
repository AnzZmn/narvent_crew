import { TimePill } from "narvent";

const grid = { display: "flex", flexWrap: "wrap" as const, gap: 8, width: 320, padding: 12, background: "#FFFFFF" };

/** Open, selected and full start times in the 3-column grid. */
export const States = () => (
  <div style={grid}>
    <TimePill slot={{ time: "8:00 AM", full: false }} selected={false} onPress={() => {}} />
    <TimePill slot={{ time: "10:00 AM", full: false }} selected onPress={() => {}} />
    <TimePill slot={{ time: "12:00 PM", full: true }} selected={false} onPress={() => {}} />
  </div>
);
