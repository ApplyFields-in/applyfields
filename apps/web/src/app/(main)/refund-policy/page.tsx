import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Refund & Cancellation Policy',
  description:
    'How cancellations and refunds work for ApplyFields Plus and for service-centre bookings paid online, and how services are delivered.',
  alternates: { canonical: '/refund-policy' },
};

const SECTIONS: { title: string; body: React.ReactNode }[] = [
  {
    title: '1. ApplyFields Plus (₹50 a month)',
    body: (
      <>
        You can cancel Plus at any time from your account. Cancelling stops the next renewal; Plus stays active until the
        end of the month you already paid for. If you were charged twice or by mistake, contact us and we refund the extra
        charge in full.
      </>
    ),
  },
  {
    title: '2. Service-centre bookings you cancel',
    body: (
      <>
        You can cancel a booking from <strong>My Bookings</strong> while it is waiting for the centre or after the centre
        accepts it, as long as work has not started. If you paid online, the full amount (the centre&apos;s charge and the
        ApplyFields counter fee) is refunded automatically. Once the centre has started or finished the work, contact the
        centre or our support team.
      </>
    ),
  },
  {
    title: '3. Bookings the centre rejects or cancels',
    body: <>If a centre rejects or cancels your booking, the full online payment is refunded automatically.</>,
  },
  {
    title: '4. How long refunds take',
    body: (
      <>
        Refunds go back to the card, UPI or bank account you paid with, through Razorpay. They usually reach you in 5–7
        working days, depending on your bank. If a refund has not arrived after that, write to us with your booking ID.
      </>
    ),
  },
  {
    title: '5. Government fees',
    body: (
      <>
        Application, exam and government service fees are paid on the official government website, not to ApplyFields.
        Refunds of those fees are decided by the department that collected them.
      </>
    ),
  },
  {
    title: '6. How services are delivered',
    body: (
      <>
        Nothing is shipped. ApplyFields Plus features are delivered online in your account straight after payment.
        Service-centre work is done at the centre you booked, at your chosen slot, or online where the centre offers it.
      </>
    ),
  },
  {
    title: '7. Contact',
    body: (
      <>
        Refund questions: <a href="mailto:support@applyfields.com" className="font-semibold text-sea underline">support@applyfields.com</a>{' '}
        or the contact form on the <Link href="/help" className="font-semibold text-sea underline">Help page</Link>. Please
        include your booking ID or payment ID.
      </>
    ),
  },
];

export default function RefundPolicyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-line bg-canvas p-8 shadow-clay sm:p-12">
        <p className="text-xs font-semibold uppercase tracking-wider text-sea">Legal</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-teal sm:text-4xl">Refund &amp; Cancellation Policy</h1>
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
