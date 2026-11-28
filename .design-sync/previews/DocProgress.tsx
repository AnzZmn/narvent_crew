import { DocProgress, sampleProfile } from "narvent";

const frame = { background: "var(--nv-flat-bg)", padding: 14, width: 362 };

/** "2 of 6 verified" with one segment per document. */
export const Sample = () => (
  <div style={frame}><DocProgress documents={sampleProfile.documents} /></div>
);

/** All documents verified. */
export const AllVerified = () => (
  <div style={frame}><DocProgress documents={sampleProfile.documents.map((d) => ({ ...d, status: "verified" as const }))} /></div>
);
