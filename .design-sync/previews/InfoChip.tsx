import { InfoChip, PATHS, TRADE_ICON } from "narvent";

const row = { display: "flex", flexWrap: "wrap" as const, gap: 6, alignItems: "center" };

/** The three tones as they appear on a job card. */
export const Tones = () => (
  <div style={row}>
    <InfoChip label="Today · 2–6 PM" icon={PATHS.clock} />
    <InfoChip label="Urgent" tone="danger" />
    <InfoChip label="Booked · Tmrw, 10:00 AM" tone="solid" icon={PATHS.checkSm} iconViewBox="0 0 12 12" />
  </div>
);

/** Schedule and slot notes: the default violet tone, with and without an icon. */
export const MetaChips = () => (
  <div style={row}>
    <InfoChip label="Tomorrow · 10 AM" icon={PATHS.clock} />
    <InfoChip label="3 of 4 slots open" />
    <InfoChip label="Electrical" icon={TRADE_ICON.Electrical} />
    <InfoChip label="Plumbing" icon={TRADE_ICON.Plumbing} />
  </div>
);
