import { Icon, PATHS } from "narvent";

const row = { display: "flex", gap: 14, alignItems: "center", padding: 14, background: "#FFFFFF" };

/** The stroke icon set (24px grid), default violet. */
export const Set = () => (
  <div style={row}>
    <Icon d={PATHS.bolt} size={22} />
    <Icon d={PATHS.wrench} size={22} />
    <Icon d={PATHS.hammer} size={22} />
    <Icon d={PATHS.roller} size={22} />
    <Icon d={PATHS.box} size={22} />
    <Icon d={PATHS.clock} size={22} />
    <Icon d={PATHS.map} size={22} />
    <Icon d={PATHS.pin} size={22} />
    <Icon d={PATHS.locate} size={22} />
    <Icon d={PATHS.check} size={22} />
  </div>
);

/** Filled and colored: the rating star. */
export const Filled = () => (
  <div style={row}>
    <Icon d={PATHS.star} size={22} color="#F5A524" fill />
    <Icon d={PATHS.close} size={22} color="#4A4766" strokeWidth={2} />
  </div>
);
