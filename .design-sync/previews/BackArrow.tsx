import { BackArrow } from "narvent";

const row = { background: "var(--nv-flat-bg)", padding: 16, display: "flex", gap: 24, alignItems: "center" };

/** Page-header back arrow: ink (default) and violet. */
export const Colors = () => (
  <div style={row}>
    <BackArrow />
    <BackArrow color="#7D3BFF" />
  </div>
);
