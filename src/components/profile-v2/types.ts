/** Data shapes for the reimagined Profile. Map your API response onto ProfileData (see README). */

export type Personal = {
  fullName: string;
  dob: string;
  gender: string;
  phone: string;
  email: string;
};

export type Address = {
  line: string;
  city: string;
  pin: string;
  district: string;
  state: string;
};

/** One education entry (a profile can list several). */
export type Education = {
  /** stable id for the list (server id, or a local one for a new entry) */
  id: string;
  qualification: string;
  stream: string;
  studying: boolean;
  institution: string;
  board: string;
  institutionCity: string;
  /** e.g. "Kerala"; picks the city list */
  institutionState?: string;
  course: string;
  // while studying
  currentYear?: string;
  /** display text, e.g. "Mon–Fri, 9:00 AM – 1:00 PM" (from classSchedule when it's set) */
  classTimings?: string;
  /** the class days and hours the timing picker edits */
  classSchedule?: ClassSchedule;
  expectedCompletion?: string;
  mode?: string;
  // after passing
  yearOfPassing?: string;
  grade?: string;
  certificate?: string;
  certificateVerified?: boolean;
};

/** Class days (0 = Sunday … 6 = Saturday) and hours ("HH:MM", 24 h). */
export type ClassSchedule = { days: number[]; from: string; to: string };

export type AccountType = "Savings" | "Current";

/** review: added, waiting for Narvent's team to verify it · verified: payouts can go to it */
export type BankAccountStatus = "review" | "verified";

/** One bank account. Locked once added: a wrong one is replaced by adding another. */
export type BankAccount = {
  id: string;
  holder: string;
  accountNumber: string;
  ifsc: string;
  /** filled by IFSC lookup */
  bankName?: string;
  branch?: string;
  accountType: AccountType;
  status: BankAccountStatus;
};

/** The worker's payout details: bank accounts, and which one payouts go to. */
export type BankDetails = {
  accounts: BankAccount[];
  /** the bank account payouts go to (verified accounts only) */
  defaultAccountId?: string;
};

/** review: submitted, waiting for approval · verified: approved; can't be changed or deleted */
export type DocStatus = "review" | "verified";
export type DocIcon = "card" | "doc" | "car";

/** A kind of document the worker can add (catalog.ts: DOCUMENT_TYPES). */
export type DocumentType = {
  id: string;
  name: string;
  required: boolean;
  hasBack: boolean;
  hasExpiry?: boolean;
  icon: DocIcon;
  numberLabel: string;
  numberPlaceholder: string;
  hint: string;
};

/** A document the worker added: the type, what they entered, its photos and where review stands. */
export type DocumentItem = DocumentType & {
  number?: string;
  expiry?: string;
  status: DocStatus;
  /** local file or uploaded URL of each side */
  frontUri?: string;
  backUri?: string;
  /** ISO time it was submitted */
  submittedAt?: string;
};

/** What the upload sheet hands back. Upload the photos, then set status to "review". */
export type DocumentUpload = {
  id: string;
  number: string;
  expiry?: string;
  frontUri: string;
  backUri?: string;
};

export type ToolsAnswer = "Yes, full kit" | "Some tools" | "No";

export type WorkEntry = {
  role: string;
  org: string;
  from: string;
  to?: string;
  current?: boolean;
};

export type SkillsData = {
  trade: string;
  years: number;
  skills: string[];
  languages: string[];
  tools: ToolsAnswer;
  history: WorkEntry[];
};

/** Narvent work shown on the profile ("Your work" and "Work on Narvent"). */
export type ProfileWork = {
  /** e.g. { value: "₹7,950", label: "earned in Dec" } */
  earned?: { value: string; label: string };
  /** latest first */
  recent: {
    id: string;
    title: string;
    amount: string;
    date: string;
    location: string;
    hours: string;
    incentive: string;
  }[];
};

/** A row in the "Profile completion" dropdown. id "skills" opens the Skills page. */
export type MissingItem = { id: string; label: string; sub: string };

export type ProfileData = {
  name: string;
  /** line under the name; default built from trade + qualification (headlineOf) */
  headline?: string;
  /** "About" section: a short intro clients see first */
  about?: string;
  initials: string;
  photoUri?: string;
  nuId: string;
  verified: boolean;
  /** 0–1, drawn as the ring around the photo */
  workDone: number;
  rating: number;
  jobs: number;
  personal: Personal;
  address: Address;
  /** every qualification, current studies included */
  education: Education[];
  bank: BankDetails;
  documents: DocumentItem[];
  /** null → "Add your skills" empty state */
  skills: SkillsData | null;
  completion: { total: number; missing: MissingItem[] };
};

/** Editable copy of the Edit profile page's tabs. */
export type EditDraft = {
  about: string;
  personal: Personal;
  address: Address;
  education: Education[];
};
