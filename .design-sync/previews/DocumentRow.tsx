import { DocumentRow, Card, sampleProfile } from "narvent";

const noop = () => {};
const frame = { background: "var(--nv-flat-bg)", padding: 14, width: 362 };
const docs = sampleProfile.documents;

/** Verified, in review, required and optional rows, as on the Documents page. */
export const Statuses = () => (
  <div style={frame}>
    <Card style={{ paddingHorizontal: 14 }}>
      {[docs[0], docs[5], docs[2], docs[3]].map((d, i) => <DocumentRow key={d.id} doc={d} first={i === 0} onAction={noop} />)}
    </Card>
  </div>
);
