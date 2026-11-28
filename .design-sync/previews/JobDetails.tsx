import { useState } from "react";
import { JobDetails, SAMPLE_JOBS, buildDays } from "narvent";
import type { TimeSlot } from "narvent";

const days = buildDays(6, new Date(2026, 9, 3));
const times: TimeSlot[] = [
  { time: "8:00 AM", full: false },
  { time: "10:00 AM", full: false },
  { time: "12:00 PM", full: true },
  { time: "2:00 PM", full: false },
  { time: "4:00 PM", full: false },
  { time: "6:00 PM", full: true },
];
const frame = { width: 390, padding: "16px 18px 18px", background: "#FFFFFF", overflow: "hidden" };

/** Sheet body before booking: summary, stats, description, client, location and the slot picker. */
export const Urgent = () => {
  const [day, setDay] = useState(1);
  const [time, setTime] = useState<number | null>(1);
  return (
    <div style={frame}>
      <JobDetails job={SAMPLE_JOBS[0]} distance="1.3 km" days={days} dayIndex={day} onDay={(i) => { setDay(i); setTime(null); }} times={times} timeIndex={time} onTime={setTime} />
    </div>
  );
};
