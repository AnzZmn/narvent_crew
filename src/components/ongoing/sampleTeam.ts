import type { ArrivalLog, AttendanceLog, TeamRoster } from "./types";

/**
 * Mockup crew for the field coordinator portal (32 supporting staff). Days before today get
 * attendance with a few absentees, so the multi-day view has something to show; today starts empty.
 * Includes the sample profile's Narvent Id (KL11ST03AK), so scanning that Profile QR from a second
 * phone marks someone. Replace with the roster API.
 */
const NAMES = [
  "Abdul Bathwin Nasar",
  "Akhil Raj",
  "Anjali Menon",
  "Arjun Pillai",
  "Aswathy Nair",
  "Basil Joseph",
  "Devika Suresh",
  "Fathima Rinsha",
  "Gokul Krishnan",
  "Hari Prasad",
  "Irfan Ali",
  "Jithin Thomas",
  "Kavya Mohan",
  "Lakshmi Priya",
  "Midhun Das",
  "Nandana Ajith",
  "Nikhil Varghese",
  "Parvathy Unni",
  "Rahul Chandran",
  "Reshma Babu",
  "Sanju Samson",
  "Sneha George",
  "Sreejith Kumar",
  "Swathi Ravi",
  "Thasni Shareef",
  "Vishnu Mohan",
  "Vinitha Paul",
  "Yadhu Krishna",
  "Alan Mathew",
  "Divya Sasi",
  "Fahad Rahman",
  "Meenu Joy",
];

const L = "ABCDEFGHJKLMNPQRSTUVWXYZ";
const nuIdOf = (i: number) =>
  i === 0
    ? "KL11ST03AK"
    : `KL07ST${String(10 + i).padStart(2, "0")}${L[(i * 7) % L.length]}${L[(i * 11) % L.length]}`;

/** One worker's marks from the same mockup crew (default: the sample profile). Replace with the API. */
export function sampleOwnAttendance(
  dayKeys: string[],
  todayKey: string,
  nuId = "KL11ST03AK",
): Record<string, { at: string; method: "qr" }> {
  const log = sampleTeam("", dayKeys, todayKey).attendance;
  const out: Record<string, { at: string; method: "qr" }> = {};
  Object.entries(log).forEach(([day, marks]) => {
    if (marks[nuId]) out[day] = marks[nuId];
  });
  return out;
}

export function sampleTeam(
  name: string,
  dayKeys: string[],
  todayKey: string,
): TeamRoster {
  const members = NAMES.map((n, i) => ({
    nuId: nuIdOf(i),
    name: n,
    phone: "+9190000" + String(10000 + i),
  }));
  const attendance: AttendanceLog = {};
  dayKeys.forEach((key, d) => {
    if (key >= todayKey) return;
    const [y, m, day] = key.split("-").map(Number);
    attendance[key] = {};
    members.forEach((mb, i) => {
      if ((i * 7 + d * 3) % 11 === 4) return; // absent
      const at = new Date(y, m - 1, day, 7, 2 + ((i * 13 + d * 7) % 38));
      attendance[key][mb.nuId] = { at: at.toISOString(), method: "qr" };
    });
  });
  // Today: four people have taken their sign-in selfie and wait to be scanned.
  const arrivals: ArrivalLog = {};
  if (dayKeys.includes(todayKey)) {
    const now = Date.now();
    arrivals[todayKey] = {};
    [3, 8, 15, 22].forEach((i, n) => {
      arrivals[todayKey][members[i].nuId] = {
        at: new Date(now - (26 - n * 7) * 60000).toISOString(),
      };
    });
  }
  return { name, members, attendance, arrivals };
}
