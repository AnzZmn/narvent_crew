import { OutlineButton } from "narvent";

const noop = () => {};
const col = { background: "#FFFFFF", padding: 16, width: 330, display: "flex", flexDirection: "column" as const, gap: 12 };

/** Secondary action, e.g. Cancel next to a primary button. */
export const Default = () => (
  <div style={col}>
    <OutlineButton label="Cancel" onPress={noop} />
    <OutlineButton label="Replace photo" height={38} onPress={noop} />
  </div>
);
