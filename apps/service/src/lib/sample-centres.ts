import type { VerifiedCenter } from '@/app/home-client';

/**
 * Demo centres for Visakhapatnam, shown only when someone picks a Visakhapatnam area or 530xxx PIN
 * and no real centre there is verified yet. Marked "Sample" on the card and cannot be booked.
 * No phone numbers or ratings: made-up ones could belong to real people or read as real reviews.
 * ponytail: hard-coded demo; delete this file (and its one use in app/page.tsx) once real Vizag centres are live.
 */
export const isVisakhapatnam = (text: string) => /visakhapatnam|vishakhapatnam|vizag|\b530\d{3}\b/i.test(text);

const base = { rating: 0, reviewCount: 0, distanceKm: null, city: 'Visakhapatnam', district: 'Visakhapatnam', phone: '', isOpenToday: true, slotDurationMinutes: 30, sample: true } as const;

export const VIZAG_SAMPLE_CENTRES: VerifiedCenter[] = [
  {
    ...base,
    id: 'sample-vizag-1',
    slug: 'sample-vizag-dwaraka-nagar',
    name: 'Sample MeeSeva Centre, Dwaraka Nagar',
    type: 'meeseva',
    typeLabel: 'MeeSeva Hub',
    address: 'Dwaraka Nagar Main Road',
    pincode: '530016',
    openHours: '9:30 am – 6:00 pm',
    lat: 17.729,
    lng: 83.305,
    rateCard: [
      { title: 'Income certificate', price: 45, turnaround: '7 days' },
      { title: 'Integrated (caste) certificate', price: 45, turnaround: '15 days' },
      { title: 'Residence certificate', price: 45, turnaround: '7 days' },
    ],
  },
  {
    ...base,
    id: 'sample-vizag-2',
    slug: 'sample-vizag-mvp-colony',
    name: 'Sample CSC Digital Seva, MVP Colony',
    type: 'csc',
    typeLabel: 'CSC Digital Seva',
    address: 'Sector 6, MVP Colony',
    pincode: '530017',
    openHours: '10:00 am – 7:00 pm',
    lat: 17.7425,
    lng: 83.3376,
    rateCard: [
      { title: 'PAN card application', price: 150, turnaround: '15 days' },
      { title: 'Aadhaar address update', price: 75, turnaround: 'Same day' },
      { title: 'Voter ID registration', price: 50, turnaround: '30 days' },
    ],
  },
  {
    ...base,
    id: 'sample-vizag-3',
    slug: 'sample-vizag-gajuwaka',
    name: 'Sample Xerox & Print, Gajuwaka',
    type: 'xerox_printing',
    typeLabel: 'Xerox & Print Desk',
    address: 'Near Gajuwaka Junction',
    pincode: '530026',
    openHours: '8:00 am – 9:00 pm',
    lat: 17.6905,
    lng: 83.2165,
    rateCard: [
      { title: 'Xerox, per page', price: 2, turnaround: 'While you wait' },
      { title: 'Colour print, per page', price: 10, turnaround: 'While you wait' },
      { title: 'Passport photos (8)', price: 60, turnaround: '10 minutes' },
    ],
  },
  {
    ...base,
    id: 'sample-vizag-4',
    slug: 'sample-vizag-madhurawada',
    name: 'Sample Browsing & Applications, Madhurawada',
    type: 'browsing_centre',
    typeLabel: 'Cyber & Application Hub',
    address: 'Madhurawada Main Road',
    pincode: '530048',
    openHours: '9:00 am – 9:00 pm',
    lat: 17.813,
    lng: 83.356,
    rateCard: [
      { title: 'SSC exam form', price: 100, turnaround: 'Same day' },
      { title: 'APPSC exam form', price: 100, turnaround: 'Same day' },
      { title: 'Scholarship application', price: 80, turnaround: 'Same day' },
    ],
  },
];
