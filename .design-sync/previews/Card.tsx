import { Card, ProfileVariantContext } from "narvent";

const flat = { background: "var(--nv-flat-bg)", padding: 14, width: 340 };
const glass = { ...flat, background: "linear-gradient(190deg, #E6DEFF 0%, #F3F0FF 45%, #E9E3FF 100%)" };
const text = { position: "relative" as const, margin: 0, padding: 16, fontFamily: "DMSans_400Regular, var(--nv-font-sans)", fontSize: 13, color: "var(--nv-body)" };

/** Android: white card with a hairline border. */
export const Flat = () => (
  <div style={flat}>
    <Card><p style={text}>White card with a hairline border, the profile's base surface.</p></Card>
  </div>
);

/** iOS: blur, white wash, bright top edge and a deep violet shadow. */
export const Glass = () => (
  <ProfileVariantContext.Provider value="glass">
    <div style={glass}>
      <Card radius={18}><p style={text}>Frosted glass card over the lavender profile background.</p></Card>
    </div>
  </ProfileVariantContext.Provider>
);
