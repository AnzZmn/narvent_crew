import { PriceMarker, TRADE_ICON } from "narvent";

const row = { display: "flex", gap: 12, alignItems: "flex-end", padding: 14, background: "#E4E1F0" };

/** Map pins: idle, urgent (red dot) and selected (solid violet, larger). */
export const States = () => (
  <div style={row}>
    <PriceMarker label="₹650" icon={TRADE_ICON.Plumbing} selected={false} />
    <PriceMarker label="₹2,400" icon={TRADE_ICON.Electrical} selected={false} urgent />
    <PriceMarker label="₹900" icon={TRADE_ICON.Carpentry} selected />
  </div>
);
