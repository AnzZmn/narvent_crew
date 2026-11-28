import { SoftButton, PATHS } from "narvent";

const row = { display: "flex", gap: 10, padding: 12, background: "#FFFFFF", width: 340 };

/** Secondary actions: with an icon (Directions) and text-only. */
export const Variants = () => (
  <div style={row}>
    <SoftButton label="Directions" icon={PATHS.map} onPress={() => {}} style={{ flex: 1 }} />
    <SoftButton label="Change slot" onPress={() => {}} style={{ flex: 1 }} />
  </div>
);
