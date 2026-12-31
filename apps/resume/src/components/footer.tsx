'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, ShieldCheck } from 'lucide-react';
import { MAIN_WEB_URL, SERVICE_PORTAL_URL } from '@/lib/api';

export function Footer() {
  return (
    <footer className="border-t border-[#0d2a58] bg-[#082046] text-[#e0edfb] py-12 text-xs mt-16 print:hidden">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Image src="/logo-mark-on-dark.png" alt="ApplyFields Logo" width={28} height={28} className="size-7 object-contain" />
              <span className="text-sm font-black tracking-tight text-white">ApplyFields Resume Maker</span>
            </div>
            <p className="text-[#a8c1de] leading-relaxed">
              Free ATS-friendly A4 resume builder for students, govt/bank aspirants, and job seekers across India.
            </p>
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#38bdf8]">
              <ShieldCheck className="size-4" />
              <span>Selectable-text A4 PDF · Synced with your profile</span>
            </div>
          </div>

          <div className="space-y-2.5">
            <h4 className="text-white font-extrabold uppercase tracking-wider text-[11px]">Resume Maker</h4>
            <ul className="space-y-2 text-[#a8c1de]">
              <li><Link href="/" className="hover:text-white transition">All 6 Free Templates</Link></li>
              <li><Link href="/edit" className="hover:text-white transition">Open Resume Editor</Link></li>
              <li><a href={`${MAIN_WEB_URL}/profile#resume`} className="hover:text-white transition">Autofill Profile from Resume</a></li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h4 className="text-white font-extrabold uppercase tracking-wider text-[11px]">ApplyFields Ecosystem</h4>
            <ul className="space-y-2 text-[#a8c1de]">
              <li>
                <a href={MAIN_WEB_URL} className="hover:text-white transition inline-flex items-center gap-1">
                  <span>Jobs, Exams &amp; Scholarships</span>
                  <ArrowUpRight className="size-3 text-[#38bdf8]" />
                </a>
              </li>
              <li>
                <a href={`${MAIN_WEB_URL}/documents`} className="hover:text-white transition">My Document Locker</a>
              </li>
              <li>
                <a href={SERVICE_PORTAL_URL} className="hover:text-white transition">Citizen Services Hub</a>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}
