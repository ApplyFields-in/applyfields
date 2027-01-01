import { FaqPage, type FaqGroup } from '@applyfields/ui';
import Link from 'next/link';

export const metadata = { title: 'FAQs' };

/** For staff. Page and button names match the admin screens: change them together. */
const GROUPS: FaqGroup[] = [
  {
    title: 'Your account',
    items: [
      {
        q: 'Why do I need a code every time I sign in?',
        a: 'Staff accounts can see citizens’ details, so each sign-in needs a code as well. Never share it, even with another staff member.',
      },
      {
        q: 'Why can’t I see some pages?',
        a: 'Your role decides it. Support staff see Partners and Citizen services. Reviewers and content editors see Content and Colleges & careers. Admins see everything. Ask an admin if you need more.',
      },
    ],
  },
  {
    title: 'Content',
    items: [
      {
        q: 'How do I publish a new notice?',
        a: 'New notices arrive as drafts in the Review queue.',
        steps: [
          'Open a draft in the Review queue',
          'Compare it with the official notice: dates, fees, posts and who can apply',
          'Fix mistakes and fill in what is missing',
          'Publish it, or reject it',
        ],
      },
      {
        q: 'What does “Check carefully” mean?',
        a: 'The reader was less than 60% sure of what it read. Check every field against the official notice.',
      },
      {
        q: 'What is a possible duplicate?',
        a: 'A draft that looks like another listing. Open both, keep the better one and reject the other.',
      },
      {
        q: 'Which source can I trust?',
        a: 'Only the official website or PDF. Never copy dates or details from another job site.',
      },
    ],
  },
  {
    title: 'Partners',
    items: [
      {
        q: 'How do I approve a centre?',
        a: 'Open Service centres and choose the centre. Check the licence, the shop-front photo and the owner’s ID, then approve it or reject it with a reason.',
      },
      {
        q: 'I approved a centre, but citizens can’t find it. Why?',
        a: 'Approving does not list it. Open the centre in Service centres and turn on “Publish & List on Citizen Search Directory”.',
      },
      {
        q: 'Why is a service not showing for an approved centre?',
        a: 'New and renamed services need their own approval. Use the “Services to approve” filter in Service centres.',
      },
    ],
  },
  {
    title: 'Helping citizens',
    items: [
      {
        q: 'Where do messages from the Help page go?',
        a: 'To the Support inbox. Reply by email, then mark the message as resolved.',
      },
      {
        q: 'What may I ask a citizen for?',
        a: 'Their booking ID and what went wrong. Never ask for a password, OTP, UPI PIN or card number.',
      },
      {
        q: 'Can others see what I change?',
        a: 'Important changes are saved in the Activity log with your name and the time.',
      },
    ],
  },
];

export default function Page() {
  return (
    <FaqPage
      intro="Short answers for ApplyFields staff."
      groups={GROUPS}
      about={{
        q: 'About this portal',
        a: 'This is where staff check notices, approve centres and colleges, and help citizens. What you publish here appears on the live websites and apps.',
      }}
      contact={
        <>
          Still stuck? Ask your admin, or go back to <Link href="/">your dashboard</Link>.
        </>
      }
    />
  );
}
