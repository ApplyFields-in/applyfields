import type { Metadata } from 'next';
import Link from 'next/link';
import { FaqPage } from '@applyfields/ui';
import { FAQS } from '@/lib/faqs';

export const metadata: Metadata = {
  title: 'FAQs',
  description: 'How ApplyFields works, what it costs, when reminders come, and how your documents are kept.',
  alternates: { canonical: '/faq' },
};

export default function Page() {
  return (
    <FaqPage
      intro="Short answers about finding, checking and applying for opportunities."
      groups={FAQS}
      about={{
        q: 'About ApplyFields',
        a: 'Government jobs, exams, scholarships and admissions are announced on many different websites, and a last date is easy to miss. ApplyFields puts them in one place, in plain words, with the official link on every page.',
      }}
      contact={
        <>
          Didn’t find your answer? <Link href="/help">Ask us on the Help page</Link>.
        </>
      }
    />
  );
}
