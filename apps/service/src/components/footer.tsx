import Image from 'next/image';
import { CAREER_PORTAL_URL, MAIN_WEB_URL, PARTNER_PORTAL_URL as PARTNER_URL } from '@/lib/api';

/* Quiet footer in the partner portal's style. Only links and facts that are true today. */
const link = 'rounded text-zinc-600 hover:text-zinc-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900';

export function Footer() {
  const columns: { title: string; links: [string, string][] }[] = [
    {
      title: 'Services',
      links: [
        ['Find a centre', '/'],
        ['My bookings', '/my-bookings'],
        ['Step-by-step guides', `${MAIN_WEB_URL}/services`],
      ],
    },
    {
      title: 'ApplyFields',
      links: [
        ['Home', MAIN_WEB_URL],
        ['Apply', `${MAIN_WEB_URL}/apply`],
        ['Career', CAREER_PORTAL_URL],
      ],
    },
    {
      title: 'For centres',
      links: [['Register your centre', `${PARTNER_URL}/onboard`]],
    },
  ];

  return (
    <footer className="mt-20 border-t border-zinc-200 bg-white text-sm">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:grid-cols-2 sm:px-8 md:grid-cols-4">
        <div>
          <div className="flex items-center gap-2.5">
            <Image src="/logo-mark.png" alt="" width={24} height={24} className="size-6 object-contain" />
            <span className="font-semibold tracking-tight text-zinc-900">ApplyFields Services</span>
          </div>
          <p className="mt-3 max-w-[16rem] leading-relaxed text-zinc-600">
            Book a time at a verified MeeSeva, CSC or xerox centre near you.
          </p>
        </div>
        {columns.map((c) => (
          <div key={c.title}>
            <h2 className="font-medium text-zinc-900">{c.title}</h2>
            <ul className="mt-3 space-y-2">
              {c.links.map(([label, href]) => (
                <li key={label}>
                  <a href={href} className={link}>
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-zinc-200">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-6 text-[13px] text-zinc-500 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p>© {new Date().getFullYear()} ApplyFields</p>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            <a href={`${MAIN_WEB_URL}/help`} className={link}>Help</a>
            <a href={`${MAIN_WEB_URL}/privacy`} className={link}>Privacy</a>
            <a href={`${MAIN_WEB_URL}/terms`} className={link}>Terms</a>
            <a href={`${MAIN_WEB_URL}/refund-policy`} className={link}>Refunds</a>
            <a href={`${MAIN_WEB_URL}/safety`} className={link}>Safety</a>
            <a href={`${MAIN_WEB_URL}/grievance`} className={link}>Grievance</a>
            <a href={`${MAIN_WEB_URL}/contact`} className={link}>Contact</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
