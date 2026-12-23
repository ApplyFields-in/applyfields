import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { MAIN_WEB_URL, SERVICE_PORTAL_URL } from '@/lib/urls';
import { STAGES, type StageKey } from '@/lib/stages';

export function Footer() {
  return (
    <footer className="mt-16 border-t border-[#0d2a58] bg-[#082046] py-12 text-xs text-[#e0edfb] print:hidden">
      <div className="mx-auto grid max-w-[1360px] grid-cols-1 gap-8 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-[1.5fr_1fr_1fr_1fr] lg:px-8">
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Image src="/logo-mark.png" alt="" width={28} height={28} className="size-7 object-contain" />
            <span className="text-sm font-black tracking-tight text-white">ApplyFields Career</span>
          </div>
          <p className="leading-relaxed text-[#a8c1de]">
            Careers, courses, colleges and step-by-step roadmaps, linked to the exams, scholarships and jobs on each path.
          </p>
        </div>

        <div className="space-y-2.5">
          <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-white">Start here</h4>
          <ul className="space-y-2 text-[#a8c1de]">
            {(Object.keys(STAGES) as StageKey[]).map((key) => (
              <li key={key}><Link href={STAGES[key].path} className="transition hover:text-white">{STAGES[key].label}</Link></li>
            ))}
            <li><Link href="/guidance" className="transition hover:text-white">Ask AI</Link></li>
          </ul>
        </div>

        <div className="space-y-2.5">
          <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-white">Career</h4>
          <ul className="space-y-2 text-[#a8c1de]">
            <li><Link href="/explore" className="transition hover:text-white">Explore careers</Link></li>
            <li><Link href="/roadmaps" className="transition hover:text-white">Roadmaps</Link></li>
            <li><Link href="/courses" className="transition hover:text-white">Courses</Link></li>
            <li><Link href="/colleges" className="transition hover:text-white">Colleges</Link></li>
            <li><Link href="/skills" className="transition hover:text-white">Skills</Link></li>
          </ul>
        </div>

        <div className="space-y-2.5">
          <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-white">ApplyFields</h4>
          <ul className="space-y-2 text-[#a8c1de]">
            <li>
              <a href={MAIN_WEB_URL} className="inline-flex items-center gap-1 transition hover:text-white">
                Jobs, exams &amp; scholarships <ArrowUpRight className="size-3 text-[#38bdf8]" />
              </a>
            </li>
            <li><a href={SERVICE_PORTAL_URL} className="transition hover:text-white">Citizen services</a></li>
            <li><a href={`${MAIN_WEB_URL}/privacy`} className="transition hover:text-white">Privacy</a></li>
            <li><a href={`${MAIN_WEB_URL}/terms`} className="transition hover:text-white">Terms</a></li>
            <li><a href={`${MAIN_WEB_URL}/disclaimer`} className="transition hover:text-white">Disclaimer</a></li>
            <li><a href={`${MAIN_WEB_URL}/contact`} className="transition hover:text-white">Contact</a></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
