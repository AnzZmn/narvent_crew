import { useState } from "react";
import { SlotPicker, buildDays } from "narvent";
import type { TimeSlot } from "narvent";

// Fixed start date so the card renders the same every day.
const days = buildDays(6, new Date(2026, 9, 3));
const times: TimeSlot[] = [
  { time: "8:00 AM", full: false },
  { time: "10:00 AM", full: true },
  { time: "12:00 PM", full: false },
  { time: "2:00 PM", full: false },
  { time: "4:00 PM", full: true },
  { time: "6:00 PM", full: false },
];
const frame = { background: "#FFFFFF", padding: "0 18px 18px", width: 360, overflow: "hidden" };

/** Interactive: pick a day, then an open start time. Full slots are struck through. */
export const Picking = () => {
  const [dayIndex, setDay] = useState(1);
  const [timeIndex, setTime] = useState<number | null>(2);
  return (
    <div style={frame}>
      <SlotPicker days={days} dayIndex={dayIndex} onDay={(i) => { setDay(i); setTime(null); }} times={times} timeIndex={timeIndex} onTime={setTime} />
    </div>
  );
};

/** Availability still loading for the chosen day (times = null). */
export const Loading = () => (
  <div style={frame}>
    <SlotPicker days={days} dayIndex={0} onDay={() => {}} times={null} timeIndex={null} onTime={() => {}} />
  </div>
);

/** Every slot on the day is taken. */
export const NoneOpen = () => (
  <div style={frame}>
    <SlotPicker days={days} dayIndex={3} onDay={() => {}} times={times.map((t) => ({ ...t, full: true }))} timeIndex={null} onTime={() => {}} />
  </div>
);
