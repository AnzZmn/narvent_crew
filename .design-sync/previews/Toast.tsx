import { Toast } from "narvent";

const frame = { position: "relative" as const, width: 360, height: 180, background: "#E9E6F5" };

/** Error toast shown when a booking fails (positioned 118px below the top inset). */
export const Error = () => (
  <div style={frame}>
    <Toast message="Couldn’t book that slot. Try again." offset={118} />
  </div>
);
