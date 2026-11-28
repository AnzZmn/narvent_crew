import { JobCard, SAMPLE_JOBS } from "narvent";

const [rewire, leak, wardrobe] = SAMPLE_JOBS;
const noop = () => {};
const frame = { background: "var(--nv-flat-bg)", padding: 16, display: "flex", flexDirection: "column" as const, gap: 12 };

/** Urgent job, as the first card in the Discover carousel. */
export const Urgent = () => (
  <div style={frame}>
    <JobCard job={rewire} width={342} distance="1.3 km" onDirections={noop} onView={noop} />
  </div>
);

/** A regular job with a slots note. */
export const Standard = () => (
  <div style={frame}>
    <JobCard job={{ ...leak, slotsNote: "3 of 4 slots open" }} width={342} distance="2.1 km" onDirections={noop} onView={noop} />
  </div>
);

/** After the worker books a slot: the solid "Booked" chip joins the schedule chips. */
export const Booked = () => (
  <div style={frame}>
    <JobCard
      job={wardrobe}
      width={342}
      distance="850 m"
      booking={{ jobId: wardrobe.id, date: "2026-10-04", time: "10:00 AM", label: "Tmrw, 10:00 AM" }}
      onDirections={noop}
      onView={noop}
    />
  </div>
);
