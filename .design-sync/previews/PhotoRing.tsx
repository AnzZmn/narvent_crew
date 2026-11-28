import { PhotoRing } from "narvent";

const noop = () => {};
const row = { background: "#FFFFFF", padding: 16, display: "flex", gap: 20, alignItems: "center" };

/** Initials inside the work-done ring at 20%, 65% and 100%, with the edit-photo badge. */
export const Progress = () => (
  <div style={row}>
    <PhotoRing progress={0.2} initials="MK" onEditPhoto={noop} />
    <PhotoRing progress={0.65} initials="AB" onEditPhoto={noop} />
    <PhotoRing progress={1} initials="RS" size={64} />
  </div>
);
