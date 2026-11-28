import { ManageRow, Card, PROFILE_PATHS } from "narvent";

const noop = () => {};
const frame = { background: "var(--nv-flat-bg)", padding: 14, width: 362 };

/** ID & Bank tab: rows that open Bank details and Documents (badge = items needing action). */
export const Rows = () => (
  <div style={frame}>
    <Card style={{ paddingHorizontal: 14 }}>
      <ManageRow icon={PROFILE_PATHS.bank} label="Bank details" sub="State Bank of India · XXXX 4821" first onPress={noop} />
      <ManageRow icon={PROFILE_PATHS.doc} label="Documents" sub="2 of 6 verified" badge={1} onPress={noop} />
    </Card>
  </div>
);
