import type {Trade} from '../discover/types';
import {inr} from './components/money';

export type Stat = {label: string; value: string};

export type OngoingWork = {
  id: string;
  title: string;
  amount: string;
  date: string;
  reportingTime: string;
  location: string;
};

export type Payment = {id: string; title: string; amount: string; meta: string};

export type PayoutStatus = 'pending' | 'processing' | 'paid' | 'failed' | 'cancelled';

/** All amounts in whole rupees. Deductions are a positive number (shown as −). */
export type PaymentBreakdown = {
  gross: number;
  base: number;
  travel: number;
  food: number;
  other: number;
  bonus: number;
  overtime: number;
  deductions: number;
  net: number;
  paid: number;
  pending: number;
  route: {
    clientPayment: number;
    clientReceived: boolean;
    clientPaymentDate?: string;
    workerEarnings: number;
    narventFee: number;
    payoutStatus: PayoutStatus;
    expectedPayoutDate?: string;
    payoutMethod: string;
    payoutReference?: string;
    amountReceived?: number;
    actualPayoutDate?: string;
  };
};

export type PaymentEntry = Payment & {status?: 'paid' | 'pending' | 'cancelled'; breakdown?: PaymentBreakdown};

export type ActivityNote = {id: string; text: string; date: string};

export type DayPayout = {day: string; value: number};

export type ChatItem =
  | {id: string; kind: 'day'; text: string}
  | {id: string; kind: 'message'; from: 'bot' | 'me'; text: string}
  | {id: string; kind: 'replies'; options: string[]};

/** One submitted assignment and its payout. Status lives in breakdown.route.payoutStatus. */
export type PayoutItem = {
  id: string;
  title: string;
  trade: Trade;
  /** e.g. "22 Nov" */
  date: string;
  location: string;
  hours: number;
  breakdown: PaymentBreakdown;
};

/** PaymentBreakdownDetail's shape for a payout row. Processing and failed payouts show as pending (money still owed). */
export function payoutToPayment(item: PayoutItem): PaymentEntry {
  const s = item.breakdown.route.payoutStatus;
  return {
    id: item.id,
    title: item.title,
    amount: inr(item.breakdown.net),
    meta: `${item.date} · ${item.location} · ${item.hours} hr`,
    status: s === 'paid' ? 'paid' : s === 'cancelled' ? 'cancelled' : 'pending',
    breakdown: item.breakdown,
  };
}

export type PayoutMonth = {
  /** e.g. "November 2026" */
  month: string;
  items: PayoutItem[];
};

export type EarningsPayoutsData = {
  /** month in the summary card's picker, e.g. "Nov 2026" */
  monthLabel: string;
  /** e.g. "1–30 Nov" */
  rangeLabel: string;
  nextPayout?: {amount: number; date: string; laterAmount?: number; laterDate?: string; method: string};
  /** newest month first; the first month feeds the summary card */
  history: PayoutMonth[];
};

export type WorkerDetailsData = {
  payments: PaymentEntry[];
  payouts: EarningsPayoutsData;
  completed: CompletedWork[];
  performance: {description: string; activity: ActivityNote[]};
  earnings: {total: string; month: string; max: number; days: DayPayout[]; activity: ActivityNote[]};
  chat: ChatItem[];
};

export type CompletedWork = {
  id: string;
  title: string;
  amount: string;
  date: string;
  location: string;
  hours: string;
  incentive: string;
  travel: string;
};

/** One period on the Home earnings card. Amounts in whole rupees. */
export type EarningsPeriod = {
  /** e.g. "This week · 23–29 Nov" */
  label: string;
  earned: number;
  goal: number;
  pending: number;
  /** days (week) or weeks (month) */
  bars: {label: string; value: number}[];
  /** bar drawn in solid violet (today / current week) */
  highlight?: number;
};

/** Time ranges for one weekday, e.g. "9:00 AM – 5:00 PM". */
export type DaySchedule = {on: boolean; slots: string[]};

export type Availability = {
  /** master switch: off pauses all new job requests */
  available: boolean;
  /** 7 entries, Sunday first (matches Date#getDay) */
  week: DaySchedule[];
};

export type WorkerHomeData = {
  name: string;
  photoUri?: string;
  verified: boolean;
  /** shown under the name, e.g. "Electrician · Kochi" */
  headline?: string;
  earningsGoal: {week: EarningsPeriod; month: EarningsPeriod};
  /** e.g. "Today, 2 PM"; omit when nothing is booked */
  nextJob?: string;
  hoursThisWeek: number;
  availability: Availability;
  performance: {score: number; label: string};
  earnings: {monthTotal: string; bars: number[]};
  rating: {value: number; subtitle: string};
  stats: Stat[];
  ongoing: OngoingWork;
  payments: Payment[];
  completed: CompletedWork;
};

/** Mockup content — replace with API data. */
export const sampleWorkerHome: WorkerHomeData = {
  name: 'Adhil ck',
  verified: true,
  headline: 'Electrician · Kochi',
  earningsGoal: {
    week: {
      label: 'This week',
      earned: 2150,
      goal: 3000,
      pending: 700,
      bars: [['M', 450], ['T', 300], ['W', 600], ['T', 0], ['F', 800], ['S', 0], ['S', 0]].map(([label, value]) => ({label: label as string, value: value as number})),
      highlight: 4,
    },
    month: {
      label: 'This month',
      earned: 7950,
      goal: 10000,
      pending: 1200,
      bars: [['W1', 1800], ['W2', 2200], ['W3', 1800], ['W4', 2150]].map(([label, value]) => ({label: label as string, value: value as number})),
      highlight: 3,
    },
  },
  nextJob: 'Today, 2 PM',
  hoursThisWeek: 18,
  availability: {
    available: true,
    week: [
      {on: false, slots: []},
      {on: true, slots: ['9:00 AM – 5:00 PM', '7:00 PM – 11:00 PM']},
      {on: true, slots: ['9:00 AM – 1:00 PM']},
      {on: true, slots: ['11:00 AM – 5:00 PM']},
      {on: true, slots: ['9:00 AM – 5:00 PM']},
      {on: true, slots: ['2:00 PM – 8:00 PM']},
      {on: false, slots: []},
    ],
  },
  performance: {score: 64, label: 'average'},
  earnings: {monthTotal: '₹ 7,950', bars: [86, 60, 50, 46, 100, 66, 86, 50, 16, 38, 36, 20, 10, 16, 36]},
  rating: {value: 3.5, subtitle: 'Lulu work'},
  stats: [
    {label: 'Earned', value: '₹ 7,950'},
    {label: 'Pending', value: '₹ 7,950'},
    {label: 'Works done', value: '24'},
    {label: 'Works pending', value: '2'},
  ],
  ongoing: {id: 'w1', title: 'Painting Work', amount: '₹ 700', date: 'March 15', reportingTime: '7:00 am', location: 'Thrissur'},
  payments: [
    {id: 'p1', title: 'Painting Work', amount: '₹ 700', meta: 'March 15'},
    {id: 'p2', title: 'Delivery Work', amount: '₹ 500', meta: 'Thrissur'},
  ],
  completed: {
    id: 'c1',
    title: 'Painting Work',
    amount: '₹ 700',
    date: 'March 15',
    location: 'Thrissur',
    hours: '6 hr',
    incentive: '₹50',
    travel: '₹100',
  },
};

const SCORE_TEXT =
  'A performance score is a quantifiable metric used to evaluate how effectively an individual, team, or organization completes specific tasks or meets defined goals.';
const LULU_TEXT =
  'Lulu Work score is a quantifiable metric used to evaluate how effectively an individual, team, or organization completes specific tasks or meets defined goals.';

type BreakdownInput = {
  base: number; travel?: number; food?: number; other?: number; bonus?: number; overtime?: number;
  deductions?: number; paid: number; fee: number; status: PayoutStatus;
  clientDate?: string; expected?: string; actual?: string; ref?: string; method?: string;
};

/** Derives gross / net / pending and the route amounts so sample numbers always add up. */
export function buildBreakdown(b: BreakdownInput): PaymentBreakdown {
  const [travel, food, other, bonus, overtime, deductions] = [b.travel ?? 0, b.food ?? 0, b.other ?? 0, b.bonus ?? 0, b.overtime ?? 0, b.deductions ?? 0];
  const gross = b.base + travel + food + other + bonus + overtime;
  const net = gross - deductions;
  const done = b.status === 'paid';
  return {
    gross, base: b.base, travel, food, other, bonus, overtime, deductions, net,
    paid: b.paid,
    pending: Math.max(net - b.paid, 0),
    route: {
      clientPayment: net + b.fee,
      clientReceived: !!b.clientDate,
      clientPaymentDate: b.clientDate,
      workerEarnings: net,
      narventFee: b.fee,
      payoutStatus: b.status,
      expectedPayoutDate: b.expected,
      payoutMethod: b.method ?? 'Bank Transfer',
      payoutReference: b.ref,
      amountReceived: done ? b.paid : undefined,
      actualPayoutDate: done ? b.actual : undefined,
    },
  };
}

const BANK = 'SBI ••4821';
const payout = (id: string, title: string, trade: Trade, date: string, location: string, hours: number, b: BreakdownInput): PayoutItem => ({
  id,
  title,
  trade,
  date,
  location,
  hours,
  breakdown: buildBreakdown({method: BANK, ...b}),
});

const samplePayouts: EarningsPayoutsData = {
  monthLabel: 'Nov 2026',
  rangeLabel: '1–30 Nov',
  nextPayout: {amount: 500, date: '1 Dec', laterAmount: 700, laterDate: '2 Dec', method: BANK},
  history: [
    {
      month: 'November 2026',
      items: [
        payout('n7', 'Electrical Maintenance', 'Electrical', '27 Nov', 'Ernakulam', 4, {base: 550, travel: 100, food: 50, paid: 0, fee: 80, status: 'pending', expected: '2 Dec'}),
        payout('n6', 'Furniture Assembly', 'Carpentry', '25 Nov', 'Kakkanad', 3, {base: 350, travel: 100, food: 50, paid: 0, fee: 60, status: 'processing', clientDate: '26 Nov', expected: '1 Dec'}),
        payout('n5', 'Installation Work', 'Electrical', '22 Nov', 'Kochi', 8, {base: 2200, travel: 150, food: 100, bonus: 200, deductions: 50, paid: 2600, fee: 290, status: 'paid', clientDate: '23 Nov', expected: '24 Nov', actual: '24 Nov', ref: 'NRV-PO-N5-2611'}),
        payout('n4', 'Carpentry Work', 'Carpentry', '18 Nov', 'Kochi', 5, {base: 950, travel: 100, food: 50, paid: 1100, fee: 120, status: 'paid', clientDate: '19 Nov', actual: '20 Nov', ref: 'NRV-PO-N4-2611'}),
        payout('n3', 'Painting Work', 'Painting', '14 Nov', 'Thrissur', 6, {base: 550, travel: 100, food: 50, paid: 700, fee: 80, status: 'paid', clientDate: '15 Nov', actual: '16 Nov', ref: 'NRV-PO-N3-2611'}),
        payout('n2', 'Bathroom Leak Repair', 'Plumbing', '10 Nov', 'Panampilly Nagar', 2, {base: 500, travel: 100, food: 50, paid: 650, fee: 70, status: 'paid', clientDate: '11 Nov', actual: '12 Nov', ref: 'NRV-PO-N2-2611'}),
        payout('n1', 'Rewiring, 1BHK', 'Electrical', '6 Nov', 'Kadavanthra', 6, {base: 1550, travel: 100, food: 50, paid: 1700, fee: 190, status: 'paid', clientDate: '7 Nov', actual: '8 Nov', ref: 'NRV-PO-N1-2611'}),
      ],
    },
    {
      month: 'October 2026',
      items: [
        payout('o2', 'Delivery Work', 'Helper', '28 Oct', 'Thrissur', 5, {base: 350, travel: 100, food: 50, paid: 500, fee: 60, status: 'paid', clientDate: '29 Oct', actual: '30 Oct', ref: 'NRV-PO-O2-2610'}),
        payout('o1', 'Painting Work', 'Painting', '21 Oct', 'Kochi', 7, {base: 700, travel: 100, food: 50, paid: 850, fee: 90, status: 'paid', clientDate: '22 Oct', actual: '23 Oct', ref: 'NRV-PO-O1-2610'}),
      ],
    },
  ],
};

/** Mockup content for the detail screens — replace with API data. */
export const sampleWorkerDetails: WorkerDetailsData = {
  payouts: samplePayouts,
  payments: [
    {id: 'p1', title: 'Painting Work', amount: '₹ 700', meta: 'March 15', status: 'paid',
      breakdown: buildBreakdown({base: 500, travel: 100, food: 50, bonus: 50, paid: 700, fee: 30, status: 'paid', clientDate: '15 Mar 2026', expected: '18 Mar 2026', actual: '18 Mar 2026', ref: 'NRT-3C71D'})},
    {id: 'p2', title: 'Delivery Work', amount: '₹ 500', meta: 'Thrissur', status: 'paid',
      breakdown: buildBreakdown({base: 400, travel: 80, food: 40, deductions: 20, paid: 500, fee: 25, status: 'paid', clientDate: '20 Mar 2026', expected: '23 Mar 2026', actual: '22 Mar 2026', ref: 'NRT-5A02E', method: BANK})},
    {id: 'p3', title: 'Electrical Maintenance', amount: '₹ 1,550', meta: 'April 2', status: 'pending',
      breakdown: buildBreakdown({base: 1100, travel: 150, food: 100, other: 50, bonus: 100, overtime: 100, deductions: 50, paid: 0, fee: 50, status: 'processing', clientDate: '26 Sep 2026', expected: '29 Sep 2026', ref: 'NRT-8F29A'})},
    {id: 'p4', title: 'Installation Work', amount: '₹ 2,600', meta: 'Kochi', status: 'pending',
      breakdown: buildBreakdown({base: 2000, travel: 300, food: 150, other: 100, bonus: 200, overtime: 250, deductions: 400, paid: 2100, fee: 120, status: 'processing', clientDate: '24 Sep 2026', expected: '30 Sep 2026', ref: 'NRT-9B14C'})},
    {id: 'p5', title: 'Carpentry', amount: '₹ 1,100', meta: 'April 10', status: 'pending',
      breakdown: buildBreakdown({base: 900, travel: 100, food: 50, bonus: 50, paid: 0, fee: 60, status: 'pending', expected: '4 Oct 2026'})},
    {id: 'p6', title: 'Furniture Assembly', amount: '₹ 800', meta: 'Calicut', status: 'cancelled',
      breakdown: buildBreakdown({base: 700, travel: 100, paid: 0, fee: 40, status: 'cancelled'})},
  ],
  completed: [
    {id: 'c1', title: 'Painting Work', amount: '₹ 700', date: 'March 15', location: 'Thrissur', hours: '6 hr', incentive: '₹50', travel: '₹100'},
    {id: 'c2', title: 'Electrical Maintenance', amount: '₹ 850', date: 'March 16', location: 'Ernakulam', hours: '7 hr', incentive: '₹75', travel: '₹150'},
    {id: 'c3', title: 'Carpentry Work', amount: '₹ 650', date: 'March 17', location: 'Kochi', hours: '5 hr', incentive: '₹60', travel: '₹80'},
  ],
  performance: {
    description: SCORE_TEXT,
    activity: [
      {id: 'a1', text: LULU_TEXT, date: '12/10/26'},
      {id: 'a2', text: LULU_TEXT, date: '12/10/26'},
      {id: 'a3', text: LULU_TEXT, date: '12/10/26'},
    ],
  },
  earnings: {
    total: '₹7950',
    month: 'December',
    max: 1000,
    days: [86, 60, 50, 46, 100, 66, 86, 50, 16, 38, 36, 20, 10, 16, 36].map((v, i) => ({day: String(10 + i), value: v * 10})),
    activity: [
      {id: 'e1', text: 'Lulu Work', date: '12/10/26'},
      {id: 'e2', text: 'Painting workp', date: '12/10/26'},
    ],
  },
  chat: [
    {id: 'd1', kind: 'day', text: 'Thursday'},
    {id: 'm1', kind: 'message', from: 'bot', text: 'Hi, I am here to assist you'},
    {id: 'r1', kind: 'replies', options: ['contact us', 'how to provide proof']},
    {id: 'm2', kind: 'message', from: 'me', text: 'What about my previous work payment?'},
    {id: 'm3', kind: 'message', from: 'bot', text: 'We will connect you to Narvent help center'},
    {id: 'd2', kind: 'day', text: 'Thursday'},
  ],
};
