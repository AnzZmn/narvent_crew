import { Panel, StatStrip, VariantContext } from "narvent";

const frame = { padding: 16, width: 340, background: "#FFFFFF" };
const text = { position: "relative" as const, fontFamily: "var(--nv-font-sans)", fontSize: 13, color: "var(--nv-body)", margin: 0 };

/** Flat surface inside a sheet, holding a stat strip. */
export const InSheet = () => (
  <div style={frame}>
    <Panel>
      <StatStrip items={[{ value: "₹2,400", label: "fixed", accent: true }, { value: "4 hrs", label: "duration" }, { value: "1.3 km", label: "from you" }]} />
    </Panel>
  </div>
);

/** Glass surface with blur, as used for cards over the map. */
export const GlassOverMap = () => (
  <VariantContext.Provider value="glass">
    <div style={{ ...frame, background: "linear-gradient(135deg, #CFC6F2, #EDE9FB)" }}>
      <Panel blur radius={20} style={{ padding: 14 }}>
        <p style={text}>Frosted white with a bright rim.</p>
      </Panel>
    </div>
  </VariantContext.Provider>
);
