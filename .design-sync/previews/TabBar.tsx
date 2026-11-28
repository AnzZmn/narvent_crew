import { useState } from "react";
import { TabBar } from "narvent";
import type { Tab } from "narvent";

const frame = { position: "relative" as const, width: 390, height: 110, background: "#E9E6F5" };

/** Floating three-tab bar, centred above the bottom edge. Interactive. */
export const Discover = () => {
  const [tab, setTab] = useState<Tab>("discover");
  return (
    <div style={frame}>
      <TabBar active={tab} bottom={20} onChange={setTab} />
    </div>
  );
};

/** Home active. */
export const Home = () => (
  <div style={frame}>
    <TabBar active="home" bottom={20} onChange={() => {}} />
  </div>
);
