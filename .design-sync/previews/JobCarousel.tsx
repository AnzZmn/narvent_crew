import { JobCarousel, SAMPLE_JOBS } from "narvent";

const distances = { e1: "1.3 km", p1: "2.1 km", c1: "850 m", a1: "3.4 km", h1: "1.9 km" } as Record<string, string>;
const frame = { position: "relative" as const, width: 390, height: 230, background: "#E4E1F0", overflow: "hidden" };

/** Snapping card row at the bottom of Discover; the next card peeks in. */
export const Row = () => (
  <div style={frame}>
    <JobCarousel
      jobs={SAMPLE_JOBS}
      width={390}
      bottom={8}
      distances={distances}
      bookings={{}}
      onIndexChange={() => {}}
      onDirections={() => {}}
      onView={() => {}}
    />
  </div>
);
