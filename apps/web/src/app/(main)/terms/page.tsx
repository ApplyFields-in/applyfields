import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Terms of Service',
  description:
    'The terms for using ApplyFields: accounts, information from official sources, service-centre bookings, payments and your responsibilities.',
  alternates: { canonical: '/terms' },
};

const SECTIONS: { title: string; body: React.ReactNode }[] = [
  {
    title: '1. What ApplyFields is',
    body: (
      <>
        ApplyFields helps you find government jobs, exams, scholarships, admissions and government services, check your
        eligibility, and reach the <strong>official</strong> application page. We are not a government body, we do not
        submit applications for you, and we never collect government application or exam fees.
      </>
    ),
  },
  {
    title: '2. Information from official sources',
    body: (
      <>
        We take dates, fees, eligibility and vacancies from official notifications. Departments can change them at any
        time, so always confirm the details in the official notice before you apply. Where a detail is not published, we
        say so instead of guessing. Eligibility results are a guide; the recruiting body makes the final decision.
      </>
    ),
  },
  {
    title: '3. Your account',
    body: (
      <>
        Use your own details and keep your login private. One account is for one person. You are responsible for what
        happens through your account. You can delete your account at any time from Settings.
      </>
    ),
  },
  {
    title: '4. Documents you store',
    body: (
      <>
        Documents you upload stay private to your account. A service centre can see a document only when you share it
        with a booking. Only upload documents that belong to you or that you are allowed to share.
      </>
    ),
  },
  {
    title: '5. Service-centre bookings',
    body: (
      <>
        MeeSeva, CSC, Xerox, typing and other centres on ApplyFields are independent businesses. Each centre is
        responsible for the service it provides and the price it lists. ApplyFields adds a small counter fee to online
        payments (₹5 for orders under ₹50, ₹10 from ₹50) and shows it before you pay.
      </>
    ),
  },
  {
    title: '6. ApplyFields Plus and payments',
    body: (
      <>
        ApplyFields Plus costs ₹50 a month and renews every month until you cancel. Payments are processed by Razorpay.
        Cancellations and refunds follow our <Link href="/refund-policy" className="font-semibold text-sea underline">Refund &amp; Cancellation Policy</Link>.
      </>
    ),
  },
  {
    title: '7. Fair use',
    body: (
      <>
        Do not misuse ApplyFields: no fake accounts or bookings, no copying the site with bots, no attempts to break
        security, and no harassment of centres, other users or our team. We may suspend accounts that do.
      </>
    ),
  },
  {
    title: '8. Changes to these terms',
    body: (
      <>
        We may update these terms as ApplyFields grows. We change the date at the top when we do, and tell you about big
        changes in the app or by email.
      </>
    ),
  },
  {
    title: '9. Contact',
    body: (
      <>
        Questions about these terms: <a href="mailto:support@applyfields.com" className="font-semibold text-sea underline">support@applyfields.com</a>{' '}
        or the contact form on the <Link href="/help" className="font-semibold text-sea underline">Help page</Link>. These
        terms are governed by the laws of India.
      </>
    ),
  },
];

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-line bg-canvas p-8 shadow-clay sm:p-12">
        <p className="text-xs font-semibold uppercase tracking-wider text-sea">Legal</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-teal sm:text-4xl">Terms of Service</h1>
        <p className="mt-2 text-sm text-[#536780]">Last updated: 30 November 2026</p>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-[#536780]">
          {SECTIONS.map((s) => (
            <section key={s.title}>
              <h2 className="text-base font-bold text-teal">{s.title}</h2>
              <p className="mt-1">{s.body}</p>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
