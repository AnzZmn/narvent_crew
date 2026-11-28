import { LocateButton, VariantContext } from "narvent";

const frame = { position: "relative" as const, width: 120, height: 80, background: "#E4E1F0" };

/** Floating 44px button over the map (flat). Positioned absolutely from the bottom-right. */
export const Flat = () => (
  <div style={frame}>
    <LocateButton bottom={16} onPress={() => {}} />
  </div>
);

/** Glass (iOS): frosted with a bright rim. */
export const Glass = () => (
  <VariantContext.Provider value="glass">
    <div style={{ ...frame, background: "linear-gradient(135deg, #C9C1EE, #E9E4FA)" }}>
      <LocateButton bottom={16} onPress={() => {}} />
    </div>
  </VariantContext.Provider>
);
