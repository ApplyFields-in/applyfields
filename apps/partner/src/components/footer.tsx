'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { MAIN_WEB_URL } from '@/lib/api';

// Public pages only; the operator and institution desks render their own footer.
const PUBLIC_PATHS = ['/', '/faq', '/onboard', '/login', '/under-review', '/institution/onboard', '/institution/under-review'];

export function Footer() {
  const pathname = usePathname();
  if (!PUBLIC_PATHS.includes(pathname)) return null;

  const SERVICE_URL = process.env.NEXT_PUBLIC_SERVICE_PORTAL_URL || 'https://service.applyfields.com';

  return (
    <footer className="border-t border-zinc-200 bg-white text-sm text-zinc-500">
      <div className="mx-auto max-w-6xl space-y-10 px-5 py-12 sm:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 md:grid-cols-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <Image src="/logo-mark.png" alt="" width={32} height={32} className="size-8 object-contain" />
              <span className="text-[15px] font-semibold tracking-tight text-zinc-900">ApplyFields Partners</span>
            </div>
            <p className="leading-relaxed">
              The operator desk for MeeSeva centres, CSC kiosks, xerox and typing shops, consultants and colleges.
            </p>
            <a href="mailto:partners@applyfields.com" className="inline-block font-medium text-zinc-900 underline underline-offset-4">
              partners@applyfields.com
            </a>
          </div>

          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-zinc-900">Join</h4>
            <ul className="space-y-2">
              <li><Link href="/onboard" className="hover:text-zinc-900">Register your centre</Link></li>
              <li><Link href="/institution/onboard" className="hover:text-zinc-900">Register a college or university</Link></li>
              <li><Link href="/under-review" className="hover:text-zinc-900">Check verification status</Link></li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-zinc-900">Partners</h4>
            <ul className="space-y-2">
              <li><Link href="/login" className="hover:text-zinc-900">Operator login</Link></li>
              <li><Link href="/" className="hover:text-zinc-900">How it works</Link></li>
              <li><Link href="/faq" className="hover:text-zinc-900">FAQs</Link></li>
              <li><a href={`${MAIN_WEB_URL}/help`} className="hover:text-zinc-900">Help</a></li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-zinc-900">ApplyFields</h4>
            <ul className="space-y-2">
              <li><a href={MAIN_WEB_URL} className="hover:text-zinc-900">Citizen Portal</a></li>
              <li><a href={SERVICE_URL} className="hover:text-zinc-900">Services Hub</a></li>
              <li><a href={`${MAIN_WEB_URL}/privacy`} className="hover:text-zinc-900">Privacy Policy</a></li>
              <li><a href={`${MAIN_WEB_URL}/cookie-policy`} className="hover:text-zinc-900">Cookie Policy</a></li>
              <li><a href={`${MAIN_WEB_URL}/terms`} className="hover:text-zinc-900">Terms of Service</a></li>
              <li><a href={`${MAIN_WEB_URL}/partner-terms`} className="hover:text-zinc-900">Partner Terms</a></li>
              <li><a href={`${MAIN_WEB_URL}/grievance`} className="hover:text-zinc-900">Grievance Redressal</a></li>
              <li><a href={`${MAIN_WEB_URL}/contact`} className="hover:text-zinc-900">Contact Us</a></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-zinc-200 pt-6 text-xs text-zinc-400">
          <p>© 2026 ApplyFields Technologies Inc. · partners.applyfields.com</p>
        </div>
      </div>
    </footer>
  );
}
