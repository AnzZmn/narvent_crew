import { ProfileData } from "./types";

/** Mockup data. Replace with your API response. */
export const sampleProfile: ProfileData = {
  name: "Abdul Bathwin Nasar",
  initials: "AB",
  nuId: "KL11ST03AK",
  verified: true,
  workDone: 0.65,
  rating: 4.8,
  jobs: 24,
  personal: {
    fullName: "Abdul Bathwin Nasar",
    dob: "31-12-1996",
    gender: "Male",
    phone: "+91 91234 56789",
    email: "bathwin.nasar@example.com",
  },
  address: {
    line: "House No. 14, Kuttanellur Road",
    city: "Thrissur",
    pin: "680014",
    district: "Thrissur",
    state: "Kerala",
  },
  education: [
    {
      id: "edu-bvoc",
      qualification: "B.Voc",
      stream: "Renewable Energy",
      studying: true,
      institution: "Govt. Polytechnic College, Thrissur",
      board: "University of Calicut",
      institutionCity: "Thrissur",
      institutionState: "Kerala",
      course: "B.Voc Renewable Energy",
      currentYear: "2nd year",
      classTimings: "Mon–Fri, 9:00 AM – 1:00 PM",
      classSchedule: { days: [1, 2, 3, 4, 5], from: "09:00", to: "13:00" },
      expectedCompletion: "May 2028",
      mode: "Regular",
    },
    {
      id: "edu-iti",
      qualification: "Diploma (ITI)",
      stream: "Electrician",
      studying: false,
      institution: "",
      board: "SBTE Kerala",
      institutionCity: "Thrissur",
      institutionState: "Kerala",
      course: "Electrician",
      yearOfPassing: "2017",
      grade: "78%",
      certificate: "Uploaded 12 Sep 2026",
      certificateVerified: true,
    },
  ],
  bank: {
    accounts: [
      {
        id: "acc-sbi",
        holder: "Abdul Bathwin Nasar",
        accountNumber: "30214567894821",
        ifsc: "SBIN0070123",
        bankName: "State Bank of India",
        branch: "Thrissur",
        accountType: "Savings",
        status: "verified",
      },
    ],
    defaultAccountId: "acc-sbi",
  },
  // none added yet: the worker adds each one from Profile → Documents
  documents: [],
  skills: null,
  completion: {
    total: 12,
    missing: [
      {
        id: "photo",
        label: "Profile photo",
        sub: "Clients trust workers with a clear face photo",
      },
      {
        id: "emergency",
        label: "Emergency contact",
        sub: "Someone we can call if you’re unreachable on a job",
      },
      {
        id: "skills",
        label: "Skills & experience",
        sub: "Helps match you to the right jobs",
      },
    ],
  },
};
