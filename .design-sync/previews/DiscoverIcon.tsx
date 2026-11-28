import { DiscoverIcon } from "narvent";

const row = { display: "flex", gap: 16, alignItems: "center", padding: 14, background: "#FFFFFF" };

/** Tab-bar icon: outline (idle) and filled (active). */
export const States = () => (
  <div style={row}>
    <DiscoverIcon filled={false} color="#7B7795" size={28} />
    <DiscoverIcon filled color="#7D3BFF" size={28} />
  </div>
);
