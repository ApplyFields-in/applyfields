'use client';

import Image from 'next/image';
import { CAREER_PORTAL_URL, MAIN_WEB_URL, PARTNER_PORTAL_URL as PARTNER_URL } from '@/lib/api';
import { useLanguage } from '@/lib/i18n';

/* Quiet footer in the partner portal's style. Only links and facts that are true today. */
const link = 'rounded text-zinc-600 hover:text-zinc-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azure';

export function Footer() {
  const { tr } = useLanguage();
  const columns: { title: string; links: [string, string][] }[] = [
    {
      title: tr('Services', 'సేవలు'),
      links: [
        [tr('Find a centre', 'కేంద్రాన్ని కనుగొనండి'), '/'],
        [tr('My bookings', 'నా బుకింగ్‌లు'), '/my-bookings'],
        [tr('Step-by-step guides', 'దశలవారీ గైడ్‌లు'), `${MAIN_WEB_URL}/services`],
      ],
    },
    {
      title: 'ApplyFields',
      links: [
        [tr('Home', 'హోమ్'), MAIN_WEB_URL],
        [tr('Apply', 'దరఖాస్తు'), `${MAIN_WEB_URL}/apply`],
        [tr('Career', 'కెరీర్'), CAREER_PORTAL_URL],
      ],
    },
    {
      title: tr('For centres', 'కేంద్రాల కోసం'),
      links: [[tr('Register your centre', 'మీ కేంద్రాన్ని నమోదు చేయండి'), `${PARTNER_URL}/onboard`]],
    },
  ];

  return (
    <footer className="mt-20 border-t border-zinc-200 bg-white text-sm">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:grid-cols-2 sm:px-8 md:grid-cols-4">
        <div>
          <div className="flex items-center gap-2.5">
            <Image src="/services-mark.png" alt="" width={24} height={24} className="size-6 object-contain" />
            <span className="font-semibold tracking-tight text-zinc-900">ApplyFields Services</span>
          </div>
          <p className="mt-3 max-w-[16rem] leading-relaxed text-zinc-600">
            {tr(
              'Book a time at a verified MeeSeva, CSC or xerox centre near you.',
              'మీ దగ్గరలోని ధృవీకరించిన మీసేవ, CSC లేదా జిరాక్స్ కేంద్రంలో సమయం బుక్ చేసుకోండి.',
            )}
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
            <a href={`${MAIN_WEB_URL}/help`} className={link}>{tr('Help', 'సహాయం')}</a>
            <a href={`${MAIN_WEB_URL}/privacy`} className={link}>{tr('Privacy', 'గోప్యత')}</a>
            <a href={`${MAIN_WEB_URL}/terms`} className={link}>{tr('Terms', 'నిబంధనలు')}</a>
            <a href={`${MAIN_WEB_URL}/refund-policy`} className={link}>{tr('Refunds', 'రీఫండ్‌లు')}</a>
            <a href={`${MAIN_WEB_URL}/safety`} className={link}>{tr('Safety', 'భద్రత')}</a>
            <a href={`${MAIN_WEB_URL}/grievance`} className={link}>{tr('Grievance', 'ఫిర్యాదు')}</a>
            <a href={`${MAIN_WEB_URL}/contact`} className={link}>{tr('Contact', 'సంప్రదించండి')}</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
