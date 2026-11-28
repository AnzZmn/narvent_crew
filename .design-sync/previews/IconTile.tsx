import { IconTile, TRADE_ICON } from "narvent";

const row = { display: "flex", gap: 10, alignItems: "center", padding: 12, background: "#FFFFFF" };

/** One tile per trade, at the card size (40px). */
export const Trades = () => (
  <div style={row}>
    <IconTile d={TRADE_ICON.Electrical} />
    <IconTile d={TRADE_ICON.Plumbing} />
    <IconTile d={TRADE_ICON.Carpentry} />
    <IconTile d={TRADE_ICON.Painting} />
    <IconTile d={TRADE_ICON.Helper} />
  </div>
);

/** Smaller tile used in sheet rows (36px, 17px icon). */
export const Small = () => (
  <div style={row}>
    <IconTile d={TRADE_ICON.Electrical} size={36} iconSize={17} />
  </div>
);
