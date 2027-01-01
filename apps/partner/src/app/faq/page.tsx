import type { Metadata } from 'next';
import { FaqPage, type FaqGroup } from '@applyfields/ui';
import { PublicHeader } from '@/components/public-header';

export const metadata: Metadata = {
  title: 'FAQs',
  description: 'How to join ApplyFields as a centre or college, and how bookings, prices, schedules and earnings work.',
  alternates: { canonical: '/faq' },
};

// Only what the portal really does today. Commission and payout days are not decided, so they are not answered here.
const GROUPS: FaqGroup[] = [
  {
    title: 'Joining',
    items: [
      {
        q: 'How do I join as a centre?',
        a: 'Registering takes a few minutes.',
        steps: [
          'Register your centre’s name, address, services and prices',
          'Upload your trade licence, a shop-front photo and the owner’s Aadhaar or PAN',
          'Our staff check your documents',
          'Once approved and listed, citizens can find and book you',
        ],
      },
      {
        q: 'Who can join?',
        a: 'MeeSeva and CSC centres, Aadhaar and PAN desks, xerox and typing shops, photo studios, consultants, colleges and universities.',
      },
      {
        q: 'How long does approval take?',
        a: 'Usually within two working days. You can see your status after you sign in, and set up your services and schedule while you wait.',
      },
      {
        q: 'How does a college join?',
        a: 'Choose “Register your college” and upload an authorisation letter from your institution. You then get your own desk for programmes, your college page and student enquiries.',
      },
    ],
  },
  {
    title: 'Bookings and the counter',
    items: [
      {
        q: 'What happens when someone books me?',
        a: 'The booking appears on your desk with the time, the service and the customer’s details. Accept it, or reject it with a reason.',
      },
      {
        q: 'What is the 4-digit start code?',
        a: 'The customer has it on their booking. Ask for it at the counter and enter it to start the work. It proves the right person came.',
      },
      {
        q: 'Can I add walk-in customers?',
        a: 'Yes. Use Walk-in counter, and they join the same list as your bookings.',
      },
      {
        q: 'A document is not right. What do I do?',
        a: 'Send the booking back and say what needs fixing. The customer is told, and you can also message them from the booking.',
      },
      {
        q: 'How do I close for a holiday?',
        a: 'Open Schedule and add the date as closed. You can also set your working hours there, and slots of 15, 30, 45 or 60 minutes. To stop for now, switch your centre offline.',
      },
    ],
  },
  {
    title: 'Prices and earnings',
    items: [
      {
        q: 'Who decides my prices?',
        a: 'You do, in Services & Rates. A new or renamed service is checked by our staff before citizens see it. A price change shows straight away.',
      },
      {
        q: 'How do customers pay?',
        a: 'At your counter. Online payment is not available yet.',
      },
      {
        q: 'Where do I see what I earned?',
        a: 'In Settlement. It counts the bookings you marked completed. Only the owner can see it, not counter staff.',
      },
      {
        q: 'Why do you ask for PAN and bank details?',
        a: 'So we can pay you once online payment starts. You can skip this while registering and add it later in Settings. Your account number is encrypted.',
      },
    ],
  },
  {
    title: 'Customer documents',
    items: [
      {
        q: 'How long can I open a customer’s documents?',
        a: 'Until 7 days after their slot, or until they stop sharing. Each time you open one, it is recorded. Use documents only for the work they booked.',
      },
    ],
  },
];

export default function Page() {
  return (
    <div className="min-h-screen bg-white text-zinc-900">
      <PublicHeader />
      <main className="px-5 pb-20 pt-10 sm:px-8 sm:pt-14">
        <FaqPage
          intro="Short answers for centres and colleges that work with ApplyFields."
          groups={GROUPS}
          about={{
            q: 'About ApplyFields Partners',
            a: 'ApplyFields Partners is the desk for local centres and colleges. Citizens see your services and prices, book a time and arrive with their details filled in, and you keep bookings and walk-ins in one list.',
          }}
          contact={
            <>
              Didn’t find your answer? Write to <a href="mailto:partners@applyfields.com">partners@applyfields.com</a>.
            </>
          }
        />
      </main>
    </div>
  );
}
