import type { Metadata } from 'next';
import { FaqPage, type FaqGroup } from '@applyfields/ui';
import { MAIN_WEB_URL } from '@/lib/api';

export const metadata: Metadata = {
  title: 'FAQs',
  description: 'How to book a MeeSeva, CSC or xerox centre, what it costs, printing options, cancelling and document safety.',
  alternates: { canonical: '/faq' },
};

// Only what the site really does today. Online payment is not live yet.
const GROUPS: FaqGroup[] = [
  {
    title: 'Booking a centre',
    items: [
      {
        q: 'How does booking work?',
        a: 'You choose a centre and a time here, then get the work done at that centre.',
        steps: [
          'Set your location and choose a centre near you',
          'Add the services you need to your cart',
          'Pick a date and time, and fill in the details',
          'Confirm the booking',
          'Go to the centre at your time and show your token',
          'Give your 4-digit start code when they are ready to begin',
        ],
      },
      {
        q: 'Which centres can I book?',
        a: 'MeeSeva and CSC centres, Aadhaar and PAN desks, and xerox and typing shops. We check each centre’s documents before you can book it.',
      },
      {
        q: 'I can’t find a centre near me. Why?',
        a: 'We are still adding centres. Try your PIN code or a nearby town. If nothing shows, there is no centre on ApplyFields there yet.',
      },
      {
        q: 'Do I need an account to book?',
        a: 'No. But sign in if you want to see the booking in My bookings, cancel it, chat with the centre or share saved documents.',
      },
      {
        q: 'What is the start code?',
        a: 'A 4-digit code on your booking. The centre needs it to start the work, so share it only at the counter, when you are ready.',
      },
    ],
  },
  {
    title: 'Price and payment',
    items: [
      {
        q: 'How much does it cost?',
        a: 'Each centre sets its own prices, and you see them before you book. ApplyFields adds a counter fee: ₹5 when the services cost under ₹50, and ₹10 from ₹50 up.',
      },
      {
        q: 'How do I pay?',
        a: 'At the centre’s counter. Online payment is not available yet.',
      },
      {
        q: 'Are government fees included?',
        a: 'Government fees are separate. They go to the department, not to ApplyFields. Ask the centre for the exact amount before the work starts.',
      },
      {
        q: 'Can I cancel a booking?',
        a: 'Yes, from My bookings, until the centre starts the work. After that, please talk to the centre.',
      },
    ],
  },
  {
    title: 'Printing and xerox',
    items: [
      {
        q: 'What printing options can I choose?',
        a: 'Black and white or colour, one side or both sides, the number of copies, and A4, Legal or A3 paper. You can also ask for stapling, spiral binding, hard-cover binding or lamination. The centre confirms what it can do.',
      },
      {
        q: 'How do I give the centre my file?',
        a: 'Sign in and add it while booking: PDF, Word (DOCX), JPG or PNG, up to 10 MB each. It is saved in My documents and shared only with the centre you book. For a bigger file, or if you book without signing in, bring it on your phone or a pen drive.',
      },
      {
        q: 'Do you deliver prints to my home?',
        a: 'No. You collect them at the centre you booked.',
      },
    ],
  },
  {
    title: 'Your documents',
    items: [
      {
        q: 'Who can see the documents I share?',
        a: 'Only the centre you booked. Every time they open one, it is recorded. Their access ends 7 days after your slot, and you can stop sharing sooner from the booking.',
      },
      {
        q: 'Are my documents deleted after the work is done?',
        a: 'The centre’s access ends, but your own copy stays in My documents until you delete it, so you can use it again.',
      },
      {
        q: 'What should I never share?',
        a: 'Your password, UPI PIN or bank details. ApplyFields staff never ask for them by phone, WhatsApp, SMS or email.',
      },
    ],
  },
];

export default function Page() {
  return (
    <div className="px-5 pt-10 sm:px-8 sm:pt-14">
      <FaqPage
        intro="Short answers about booking a centre, prices, printing and your documents."
        groups={GROUPS}
        about={{
          q: 'About ApplyFields Services',
          a: 'Getting a certificate, a PAN card or a simple printout often means waiting in a line without knowing the price. ApplyFields Services lets you see a centre’s services and prices first, and book a time before you go.',
        }}
        contact={
          <>
            Didn’t find your answer? <a href={`${MAIN_WEB_URL}/help`}>Ask us on the Help page</a>.
          </>
        }
      />
    </div>
  );
}
