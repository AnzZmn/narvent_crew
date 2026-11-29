import type {LiveAssignment} from './types';

/** Mockup content — replace with API data. */
export const sampleLiveAssignment: LiveAssignment = {
  id: 'a-2611-01',
  title: 'Painting Work',
  trade: 'Painting',
  summary: '2BHK repaint · Sobha City, Thrissur',
  pay: 700,
  payUnit: 'fixed',
  dateLabel: 'Today, Sun 29 Nov',
  bookedLabel: 'Fri 27 Nov',
  reportingTime: '7:00 AM',
  expectedFinish: '1:00 PM',
  duration: '6 hrs',
  location: {
    line1: 'Tower B, Flat 704, Sobha City',
    line2: 'Puzhakkal, Thrissur, Kerala 680553',
    coordinate: {latitude: 10.5446, longitude: 76.1909},
    distance: '3.2 km away',
    entryNote: 'Enter by Gate 2. Show your Narvent ID at the security desk and ask for the service lift.',
  },
  poc: {
    name: 'Rahul Nair',
    role: 'Site coordinator · Narvent Thrissur',
    phone: '+910000000000',
    status: 'On site',
    note: 'Call Rahul when you reach the site and again when the work is done. He gives you the instructions and verifies your sign-in and sign-off selfies.',
  },
  signIn: {status: 'todo'},
  signOff: {status: 'todo'},
  // Most jobs have no extra steps. When the API sends some, each one asks for geotagged proof photos, e.g.
  // {id: 's1', title: 'Before and after photos', detail: 'Each wall from the doorway, in good light.', photos: []}
  steps: [],
  bring: ['Narvent ID card', 'Safety shoes', 'Brushes & rollers', 'Masking tape'],
  rules: [
    "Paint and materials are on site. Don't bring your own paint.",
    'Use the service lift only. No smoking anywhere on the premises.',
    'Residents are home; keep noise down before 8:00 AM.',
  ],
};
