import { BookingConfirmed, SAMPLE_JOBS } from "narvent";

const job = SAMPLE_JOBS[2];
const frame = { width: 390, padding: "16px 18px 24px", background: "#FFFFFF" };

/** Sheet body after a slot is booked: check, message, summary rows, Change slot / Done. */
export const Confirmed = () => (
  <div style={frame}>
    <BookingConfirmed job={job} booking={{ jobId: job.id, date: "2026-10-04", time: "10:00 AM", label: "Tmrw, 10:00 AM" }} onChange={() => {}} onDone={() => {}} />
  </div>
);
