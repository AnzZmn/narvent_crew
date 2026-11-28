import { Toggle } from "narvent";

const noop = () => {};
const row = { background: "#FFFFFF", padding: 16, display: "flex", gap: 18, alignItems: "center" };

/** On, off, and disabled. */
export const States = () => (
  <div style={row}>
    <Toggle value onChange={noop} accessibilityLabel="Currently studying" />
    <Toggle value={false} onChange={noop} accessibilityLabel="Night shifts" />
    <Toggle value disabled accessibilityLabel="Locked" />
  </div>
);
