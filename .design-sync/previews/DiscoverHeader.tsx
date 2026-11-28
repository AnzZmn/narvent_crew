import { useState } from "react";
import { DiscoverHeader } from "narvent";

const trades = [
  { label: "All", count: 9 },
  { label: "Electrical", count: 3 },
  { label: "Plumbing", count: 2 },
  { label: "Carpentry", count: 2 },
  { label: "Painting", count: 1 },
  { label: "Helper", count: 1 },
];
const frame = { position: "relative" as const, width: 390, height: 190, background: "#E9E6F5", overflow: "hidden" };

/** Android look: solid dark violet panel with white text. */
export const Dark = () => {
  const [active, setActive] = useState("All");
  return (
    <div style={frame}>
      <DiscoverHeader variant="dark" subtitle="9 jobs near you" trades={trades} activeTrade={active} onTradeChange={setActive} />
    </div>
  );
};

/** iOS look: light fade over the map, dark text. */
export const Fade = () => (
  <div style={frame}>
    <DiscoverHeader variant="fade" subtitle="3 jobs near Ernakulam" trades={trades} activeTrade="Electrical" onTradeChange={() => {}} />
  </div>
);
