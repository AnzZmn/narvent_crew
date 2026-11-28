import { DetailRow, IconTile, Panel, PATHS } from "narvent";

const frame = { width: 340, padding: 12, background: "#FFFFFF" };

/** Rows inside a sheet panel: location and schedule, the second with a divider. */
export const InPanel = () => (
  <div style={frame}>
    <Panel style={{ paddingLeft: 14, paddingRight: 14 }}>
      <DetailRow leading={<IconTile d={PATHS.pin} size={36} iconSize={17} />} title="Kadavanthra, Kochi" subtitle="Exact address shared after the client confirms" />
      <DetailRow divider leading={<IconTile d={PATHS.clock} size={36} iconSize={17} />} title="Tmrw, 10:00 AM" subtitle="About 4 hrs" />
    </Panel>
  </div>
);
