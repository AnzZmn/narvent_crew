import { SkillsSummary, ProfileVariantContext } from "narvent";

const flat = { background: "var(--nv-flat-bg)", padding: 14, width: 362 };
const glass = { ...flat, background: "linear-gradient(190deg, #E6DEFF 0%, #F3F0FF 45%, #E9E3FF 100%)" };
const skills = {
  trade: "Electrician",
  years: 7,
  skills: ["House wiring", "MCB fitting", "Inverter install", "Earthing"],
  languages: ["Malayalam", "English"],
  tools: "Yes, full kit" as const,
  history: [
    { role: "Electrician", org: "Kerala Electricals, Thrissur", from: "2021", current: true },
    { role: "Apprentice electrician", org: "KSEB contractor", from: "2017", to: "2021" },
  ],
};

/** Read-only skills card under the profile tabs. */
export const Flat = () => <div style={flat}><SkillsSummary skills={skills} /></div>;

/** Glass (iOS). */
export const Glass = () => (
  <ProfileVariantContext.Provider value="glass">
    <div style={glass}><SkillsSummary skills={skills} /></div>
  </ProfileVariantContext.Provider>
);
