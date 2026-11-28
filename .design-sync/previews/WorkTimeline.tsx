import { WorkTimeline } from "narvent";

const frame = { background: "#FFFFFF", padding: 16, width: 330 };

/** Read-only history; the newest entry has a filled dot. */
export const History = () => (
  <div style={frame}>
    <WorkTimeline history={[
      { role: "Electrician", org: "Kerala Electricals, Thrissur", from: "2021", current: true },
      { role: "Apprentice electrician", org: "KSEB contractor", from: "2017", to: "2021" },
      { role: "ITI trainee", org: "Govt. ITI Chalakudy", from: "2015", to: "2017" },
    ]} />
  </div>
);
