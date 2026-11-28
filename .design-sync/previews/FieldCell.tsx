import { FieldCell, Card } from "narvent";

const noop = () => {};
const frame = { background: "var(--nv-flat-bg)", padding: 14, width: 362 };

/** Cells: half-width, with a Verified chip, locked (edit mode), and a toggle. */
export const Cells = () => (
  <div style={frame}>
    <Card style={{ paddingHorizontal: 16, paddingVertical: 2, flexDirection: "row", flexWrap: "wrap", columnGap: 14 }}>
        <FieldCell row={{ key: "city", label: "City", value: "Thrissur", half: true }} editing={false} last={false} onChange={noop} onToggle={noop} />
        <FieldCell row={{ key: "nuid", label: "Nu.Id", value: "KL11ST03AK", locked: true, half: true }} editing last={false} onChange={noop} onToggle={noop} />
        <FieldCell row={{ key: "phone", label: "Phone", value: "+91 91234 56789", chip: "Verified" }} editing={false} last={false} onChange={noop} onToggle={noop} />
        <FieldCell row={{ key: "studying", label: "Currently studying", value: "", toggle: true, toggleValue: true }} editing={false} last onChange={noop} onToggle={noop} />
    </Card>
  </div>
);
