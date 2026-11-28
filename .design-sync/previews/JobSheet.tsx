import { JobSheet, JobDetails, PrimaryButton, SAMPLE_JOBS, buildDays } from "narvent";

const days = buildDays(6, new Date(2026, 9, 3));
const times = [
  { time: "8:00 AM", full: false },
  { time: "10:00 AM", full: false },
  { time: "12:00 PM", full: true },
  { time: "2:00 PM", full: false },
  { time: "4:00 PM", full: false },
  { time: "6:00 PM", full: false },
];
const frame = { position: "relative" as const, width: 390, height: 700, background: "#E4E1F0", overflow: "hidden" };

/** Open bottom sheet over the map: scrim, slide-up panel, scrolling job details, pinned Book button. */
export const Open = () => (
  <div style={frame}>
    <JobSheet
      open
      onClose={() => {}}
      footer={<PrimaryButton height={50} label="Book slot · Tmrw, 10:00 AM" onPress={() => {}} />}
    >
      <JobDetails job={SAMPLE_JOBS[1]} distance="2.1 km" days={days} dayIndex={1} onDay={() => {}} times={times} timeIndex={1} onTime={() => {}} />
    </JobSheet>
  </div>
);
