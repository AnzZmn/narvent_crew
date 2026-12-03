import { PATHS } from "../ui/icons";
import { DocumentType, SkillsData, ToolsAnswer, WorkEntry } from "./types";

/** Icons for the "Profile completion" missing items, by item id */
export const MISSING_ICONS: Record<string, string> = {
  photo: PATHS.camera,
  emergency: PATHS.phone,
  skills: PATHS.briefcase,
};

/** Skills page option lists. Swap for a backend catalogue if you have one. */
export const TRADES = [
  "Electrician",
  "Plumber",
  "Painter",
  "Carpenter",
  "Delivery",
  "Mason",
];

export const SUGGESTIONS: Record<string, string[]> = {
  Electrician: [
    "Electrical wiring",
    "Panel installation",
    "Solar fitting",
    "Appliance repair",
    "CCTV setup",
    "Inverter servicing",
    "Earthing",
  ],
  Plumber: [
    "Pipe fitting",
    "Leak repair",
    "Bathroom fitting",
    "Water tank cleaning",
    "Motor installation",
  ],
  Painter: [
    "Interior painting",
    "Exterior painting",
    "Texture finish",
    "Waterproofing",
    "Wood polish",
  ],
  Carpenter: [
    "Furniture assembly",
    "Door fitting",
    "Modular kitchen",
    "Wood repair",
    "Cabinet making",
  ],
  Delivery: [
    "Two-wheeler",
    "Route planning",
    "Cash handling",
    "Parcel handling",
  ],
  Mason: ["Brickwork", "Plastering", "Tiling", "Concrete work"],
};

export const LANGUAGES = ["Malayalam", "English", "Hindi", "Tamil", "Kannada"];

export const TOOLS: ToolsAnswer[] = ["Yes, full kit", "Some tools", "No"];

export const EMPTY_SKILLS: SkillsData = {
  trade: "",
  years: 0,
  skills: [],
  languages: [],
  tools: "Some tools",
  history: [],
};

export const whenLabel = (w: WorkEntry) =>
  `${w.from || "—"} – ${w.current ? "present" : w.to || "—"}`;

export const yearsLabel = (n: number) => `${n} ${n === 1 ? "yr" : "yrs"}`;

/** Education: highest qualification options. "Other" lets the worker type one. */
export const QUALIFICATIONS = [
  "Below 10th",
  "10th (SSLC)",
  "12th (Plus Two)",
  "ITI",
  "Diploma",
  "Diploma (ITI)",
  "B.Voc",
  "BA",
  "BCom",
  "BSc",
  "BCA",
  "BBA",
  "BE",
  "BTech",
  "BArch",
  "MA",
  "MCom",
  "MSc",
  "MCA",
  "MBA",
  "ME",
  "MTech",
  "PhD",
];

export const STUDY_YEARS = ["1st year", "2nd year", "3rd year", "4th year", "5th year"];

export const STUDY_MODES = ["Regular", "Part-time", "Evening", "Distance", "Online"];

/** States and union territories of India */
export const INDIAN_STATES = [
  "Andaman and Nicobar Islands",
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chandigarh",
  "Chhattisgarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jammu and Kashmir",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Ladakh",
  "Lakshadweep",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Puducherry",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
];

/**
 * Main cities and towns per state, for the institution city picker. Not exhaustive: the picker
 * lets the worker type a city that isn't listed. Swap for a backend list if you have one.
 */
export const CITIES_BY_STATE: Record<string, string[]> = {
  "Andaman and Nicobar Islands": ["Port Blair"],
  "Andhra Pradesh": ["Visakhapatnam", "Vijayawada", "Guntur", "Nellore", "Tirupati", "Kurnool", "Kakinada", "Rajahmundry", "Anantapur"],
  "Arunachal Pradesh": ["Itanagar", "Naharlagun", "Pasighat", "Tawang"],
  Assam: ["Guwahati", "Dibrugarh", "Silchar", "Jorhat", "Tezpur", "Nagaon"],
  Bihar: ["Patna", "Gaya", "Bhagalpur", "Muzaffarpur", "Darbhanga", "Purnia"],
  Chandigarh: ["Chandigarh"],
  Chhattisgarh: ["Raipur", "Bhilai", "Bilaspur", "Korba", "Durg"],
  "Dadra and Nagar Haveli and Daman and Diu": ["Daman", "Diu", "Silvassa"],
  Delhi: ["New Delhi", "Delhi"],
  Goa: ["Panaji", "Margao", "Vasco da Gama", "Mapusa"],
  Gujarat: ["Ahmedabad", "Surat", "Vadodara", "Rajkot", "Gandhinagar", "Bhavnagar", "Jamnagar"],
  Haryana: ["Gurugram", "Faridabad", "Panipat", "Ambala", "Hisar", "Rohtak", "Karnal"],
  "Himachal Pradesh": ["Shimla", "Dharamshala", "Mandi", "Solan", "Kullu"],
  "Jammu and Kashmir": ["Srinagar", "Jammu", "Anantnag", "Baramulla"],
  Jharkhand: ["Ranchi", "Jamshedpur", "Dhanbad", "Bokaro", "Hazaribagh"],
  Karnataka: ["Bengaluru", "Mysuru", "Mangaluru", "Hubballi", "Belagavi", "Davanagere", "Udupi", "Shivamogga"],
  Kerala: [
    "Thiruvananthapuram",
    "Kollam",
    "Pathanamthitta",
    "Alappuzha",
    "Kottayam",
    "Thodupuzha",
    "Kochi",
    "Ernakulam",
    "Aluva",
    "Kalamassery",
    "Perumbavoor",
    "Thrissur",
    "Irinjalakuda",
    "Palakkad",
    "Malappuram",
    "Kozhikode",
    "Kalpetta",
    "Kannur",
    "Thalassery",
    "Kasaragod",
  ],
  Ladakh: ["Leh", "Kargil"],
  Lakshadweep: ["Kavaratti"],
  "Madhya Pradesh": ["Bhopal", "Indore", "Gwalior", "Jabalpur", "Ujjain", "Sagar"],
  Maharashtra: ["Mumbai", "Pune", "Nagpur", "Nashik", "Thane", "Aurangabad", "Kolhapur", "Solapur"],
  Manipur: ["Imphal", "Thoubal", "Churachandpur"],
  Meghalaya: ["Shillong", "Tura", "Jowai"],
  Mizoram: ["Aizawl", "Lunglei", "Champhai"],
  Nagaland: ["Kohima", "Dimapur", "Mokokchung"],
  Odisha: ["Bhubaneswar", "Cuttack", "Rourkela", "Berhampur", "Sambalpur", "Puri"],
  Puducherry: ["Puducherry", "Karaikal", "Mahe", "Yanam"],
  Punjab: ["Ludhiana", "Amritsar", "Jalandhar", "Patiala", "Bathinda", "Mohali"],
  Rajasthan: ["Jaipur", "Jodhpur", "Udaipur", "Kota", "Ajmer", "Bikaner"],
  Sikkim: ["Gangtok", "Namchi", "Gyalshing"],
  "Tamil Nadu": ["Chennai", "Coimbatore", "Madurai", "Tiruchirappalli", "Salem", "Tirunelveli", "Vellore", "Erode", "Nagercoil"],
  Telangana: ["Hyderabad", "Warangal", "Karimnagar", "Nizamabad", "Khammam"],
  Tripura: ["Agartala", "Udaipur", "Dharmanagar"],
  "Uttar Pradesh": ["Lucknow", "Kanpur", "Noida", "Ghaziabad", "Varanasi", "Agra", "Prayagraj", "Meerut"],
  Uttarakhand: ["Dehradun", "Haridwar", "Roorkee", "Haldwani", "Nainital"],
  "West Bengal": ["Kolkata", "Howrah", "Durgapur", "Siliguri", "Asansol", "Kharagpur"],
};

/** Every document a worker can add. Required ones are listed first in "Add document". */
export const DOCUMENT_TYPES: DocumentType[] = [
  {
    id: "aadhaar",
    name: "Aadhaar Card",
    required: true,
    hasBack: true,
    icon: "card",
    numberLabel: "Aadhaar number",
    numberPlaceholder: "1234 5678 9012",
    hint: "Front and back of your Aadhaar card or e-Aadhaar.",
  },
  {
    id: "pan",
    name: "PAN Card",
    required: true,
    hasBack: true,
    icon: "card",
    numberLabel: "PAN number",
    numberPlaceholder: "ABCDE1234F",
    hint: "Needed for payouts above ₹50,000 a year.",
  },
  {
    id: "pcc",
    name: "Police clearance certificate",
    required: true,
    hasBack: true,
    icon: "doc",
    numberLabel: "Certificate number",
    numberPlaceholder: "e.g. PCC/TSR/2026/0412",
    hint: "Required for jobs inside clients’ homes. Get it from Kerala Police Thuna.",
  },
  {
    id: "dl",
    name: "Driving License",
    required: false,
    hasBack: true,
    hasExpiry: true,
    icon: "car",
    numberLabel: "Licence number",
    numberPlaceholder: "KL08 20190012345",
    hint: "Unlocks delivery and driving jobs.",
  },
  {
    id: "voter",
    name: "Voter ID",
    required: false,
    hasBack: true,
    icon: "card",
    numberLabel: "EPIC number",
    numberPlaceholder: "ABC1234567",
    hint: "Optional extra address proof.",
  },
  {
    id: "cert",
    name: "Education certificate",
    required: false,
    hasBack: true,
    icon: "doc",
    numberLabel: "Certificate / register number",
    numberPlaceholder: "e.g. ITI/TSR/2017/221",
    hint: "Your highest qualification certificate.",
  },
];
