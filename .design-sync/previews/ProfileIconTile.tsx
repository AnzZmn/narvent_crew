import { ProfileIconTile, PROFILE_PATHS } from "narvent";

const row = { background: "#FFFFFF", padding: 16, display: "flex", gap: 12, alignItems: "center" };

/** Violet-tint tiles: default 34px, and 40px with a 12px corner. */
export const Tiles = () => (
  <div style={row}>
    <ProfileIconTile d={PROFILE_PATHS.briefcase} />
    <ProfileIconTile d={PROFILE_PATHS.bank} />
    <ProfileIconTile d={PROFILE_PATHS.doc} size={40} iconSize={20} radius={12} />
    <ProfileIconTile d={PROFILE_PATHS.card} size={40} iconSize={20} radius={12} />
  </div>
);
