'use client';

import React, { useMemo, useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { usePartnerAuth } from '@/lib/auth-context';
import { getPartnerInstitutionDesk } from '@/lib/api';
import { ReviewGate } from '@/components/review-gate';
import { NotificationBell } from '@/components/notification-bell';
import {
  Building2,
  CircleHelp,
  Compass,
  ExternalLink,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  Settings,
  Users,
  X,
} from 'lucide-react';
import type { InstitutionPartnerProfile } from '@applyfields/types';

export default function InstitutionWorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, partner, logout } = usePartnerAuth();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [navSearch, setNavSearch] = useState('');
  const [instProfile, setInstProfile] = useState<InstitutionPartnerProfile | null>(null);
  const [admissionsActive, setAdmissionsActive] = useState(true);
  const [statusToast, setStatusToast] = useState<string | null>(null);

  useEffect(() => {
    async function loadDesk() {
      try {
        const res = await getPartnerInstitutionDesk();
        if (res.data) setInstProfile(res.data);
      } catch {
        // ignore network errors
      }
    }
    loadDesk();
  }, []);

  const collegeName = instProfile?.name || partner?.business_name || 'Your college';
  const collegeSlug = instProfile?.slug;
  const ownership = instProfile?.ownership;
  const inquiriesCount = instProfile?.enquiries_count ?? 0;
  const officerName = partner?.owner_name || user?.email || '';
  const isVerified = partner?.verification_status === 'verified';

  const navGroups = useMemo(
    () => [
      {
        heading: 'Desk',
        items: [
          { name: 'Overview', href: '/institution/dashboard', icon: LayoutDashboard, badge: undefined },
          {
            name: 'Student Inquiries',
            href: '/institution/inquiries',
            icon: Users,
            badge: String(inquiriesCount),
          },
        ],
      },
      {
        heading: 'Campus',
        items: [
          {
            name: 'Programs',
            href: '/institution/programs',
            icon: GraduationCap,
            badge: String(instProfile?.courses_count ?? 0),
          },
          { name: 'Campus Profile', href: '/institution/profile', icon: Building2, badge: undefined },
          { name: 'FAQs', href: '/faq', icon: CircleHelp, badge: undefined },
        ],
      },
    ],
    [inquiriesCount, instProfile?.courses_count],
  );

  const q = navSearch.trim().toLowerCase();
  const filteredGroups = navGroups
    .map((group) => ({
      ...group,
      items: q ? group.items.filter((it) => it.name.toLowerCase().includes(q)) : group.items,
    }))
    .filter((group) => group.items.length > 0);

  function toggleAdmissions(status: boolean) {
    setAdmissionsActive(status);
    setStatusToast(
      status
        ? 'Admissions cycle marked open.'
        : 'Admissions cycle marked closed.',
    );
    setTimeout(() => setStatusToast(null), 3000);
  }

  // The college's public page is on the career site (apps/career).
  const CAREER_URL =
    process.env.NEXT_PUBLIC_CAREER_PORTAL_URL ||
    (process.env.NODE_ENV === 'production' ? 'https://applyfields-career.vercel.app' : 'http://localhost:3005');

  const renderSidebarContent = (onNavigate?: () => void) => (
    <div className="flex h-full flex-col justify-between bg-[#F5F5F5] p-4 text-zinc-900">
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2 px-1 pb-2 border-b border-zinc-200">
          <Link href="/institution/dashboard" onClick={onNavigate} className="flex items-center gap-2 min-w-0">
            <Image
              src="/logo-mark.png"
              alt="ApplyFields"
              width={26}
              height={26}
              className="size-6.5 shrink-0 object-contain"
            />
            <div className="min-w-0 leading-tight">
              <span className="block text-sm font-bold tracking-tight text-zinc-900">
                ApplyFields
              </span>
              <p className="truncate text-[11px] font-medium text-zinc-500">{collegeName}</p>
            </div>
          </Link>
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-2 py-0.5 text-[10px] font-semibold text-zinc-600">
            <span className={`size-1.5 rounded-full ${isVerified ? 'bg-zinc-900' : 'bg-zinc-400'}`} />
            {isVerified ? 'Verified' : 'Pending'}
          </span>
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={navSearch}
            onChange={(e) => setNavSearch(e.target.value)}
            placeholder="Search"
            className="w-full rounded-lg border border-zinc-200/80 bg-white py-1.5 pl-8 pr-3 text-xs text-zinc-900 placeholder:text-zinc-400 outline-none focus:border-zinc-400 transition"
          />
        </div>

        <nav className="space-y-5 pt-1">
          {filteredGroups.map((group) => (
            <div key={group.heading} className="space-y-1">
              <p className="px-2.5 text-[10px] font-bold text-zinc-400">
                {group.heading}
              </p>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={onNavigate}
                      className={`group flex items-center justify-between rounded-lg px-2.5 py-2 text-xs transition ${
                        isActive
                          ? 'bg-[#E5E5E5] font-semibold text-zinc-900'
                          : 'font-medium text-zinc-600 hover:bg-[#ECECEC] hover:text-zinc-900'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 truncate">
                        <Icon
                          className={`h-4 w-4 shrink-0 ${
                            isActive ? 'text-zinc-900' : 'text-zinc-500 group-hover:text-zinc-900'
                          }`}
                        />
                        <span className="truncate">{item.name}</span>
                      </span>
                      {item.badge && (
                        <span
                          className={`rounded px-1.5 py-0.5 text-[10px] font-medium tabular-nums ${
                            isActive
                              ? 'bg-white text-zinc-800'
                              : 'bg-zinc-200/70 text-zinc-600'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </div>

      <div className="space-y-2 border-t border-zinc-200 pt-3">
        <div className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-[11px]">
          <p className="truncate font-medium text-zinc-800">{officerName || 'Admissions Officer'}</p>
          <p className="mt-0.5 truncate text-[10px] font-mono text-zinc-400">
            {instProfile?.contact_email || user?.email || 'Institution Desk'}
          </p>
        </div>

        <Link
          href="/institution/settings"
          onClick={onNavigate}
          className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs transition ${
            pathname === '/institution/settings'
              ? 'bg-[#E5E5E5] font-semibold text-zinc-900'
              : 'font-medium text-zinc-600 hover:bg-[#ECECEC] hover:text-zinc-900'
          }`}
        >
          <Settings className="h-4 w-4 text-zinc-500" />
          <span>Settings</span>
        </Link>

        <button
          type="button"
          onClick={() => logout().then(() => router.push('/login'))}
          className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium text-zinc-600 hover:bg-[#ECECEC] hover:text-zinc-900 transition"
        >
          <LogOut className="h-4 w-4 text-zinc-500" />
          <span>Sign out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-white text-zinc-900">
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:border-r lg:border-zinc-200 lg:bg-[#F5F5F5]">
        {renderSidebarContent()}
      </aside>

      <div className="flex flex-1 flex-col overflow-hidden bg-white">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-zinc-200 bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="rounded-lg p-1.5 text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <Link href="/institution/dashboard" className="flex items-center gap-2 lg:hidden">
              <Image src="/logo-mark.png" alt="ApplyFields" width={22} height={22} className="size-5.5 object-contain" />
              <span className="text-xs font-bold text-zinc-900 truncate max-w-[140px]">{collegeName}</span>
            </Link>
            <div className="hidden lg:flex items-center gap-2 text-xs">
              <span className="font-semibold text-zinc-900">{collegeName}</span>
              {ownership && (
                <>
                  <span className="text-zinc-300">·</span>
                  <span className=" text-zinc-500">{ownership}</span>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="flex items-center rounded-lg border border-zinc-200 bg-[#F5F5F5] p-0.5">
              <button
                type="button"
                onClick={() => toggleAdmissions(true)}
                className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
                  admissionsActive ? 'bg-zinc-900 text-white' : 'text-zinc-500 hover:text-zinc-900'
                }`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${admissionsActive ? 'bg-white' : 'bg-zinc-400'}`} />
                Open
              </button>
              <button
                type="button"
                onClick={() => toggleAdmissions(false)}
                className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
                  !admissionsActive ? 'bg-zinc-900 text-white' : 'text-zinc-500 hover:text-zinc-900'
                }`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${!admissionsActive ? 'bg-white' : 'bg-zinc-400'}`} />
                Closed
              </button>
            </div>

            {collegeSlug && (
              <a
                href={`${CAREER_URL}/colleges/${collegeSlug}`}
                target="_blank"
                rel="noreferrer"
                className="hidden md:inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-[11px] font-semibold text-zinc-700 hover:bg-zinc-50 hover:text-zinc-900 transition"
              >
                <Compass className="h-3.5 w-3.5 text-zinc-500" />
                <span>Public Profile</span>
                <ExternalLink className="h-3 w-3 text-zinc-400" />
              </a>
            )}
            <NotificationBell />
          </div>
        </header>

        {statusToast && (
          <div className="border-b border-zinc-200 bg-zinc-900 px-4 py-1.5 text-center text-xs font-medium text-white">
            {statusToast}
          </div>
        )}

        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-black/25 backdrop-blur-[1px]"
              onClick={() => setMobileMenuOpen(false)}
            />
            <div className="relative flex w-full max-w-xs flex-1 flex-col border-r border-zinc-200 bg-[#F5F5F5]">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
                className="absolute right-3 top-3 z-10 rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-200 hover:text-zinc-900"
              >
                <X className="h-4 w-4" />
              </button>
              {renderSidebarContent(() => setMobileMenuOpen(false))}
            </div>
          </div>
        )}

        <main className="flex-1 overflow-y-auto bg-white p-5 sm:p-7 lg:p-8 flex flex-col justify-between">
          <div className="flex-1">
            <ReviewGate
              banner="Your desk is read-only and students don't see anything from it yet. Editing and student enquiries open as soon as staff approve your college."
              locked={[]}
              lockedText=""
              readOnly
            >
              {children}
            </ReviewGate>
          </div>
          <footer className="mt-10 pt-5 border-t border-zinc-200 flex items-center justify-between text-[11px] text-zinc-400">
            <span>ApplyFields Institutional Admissions Desk</span>
            <a href="mailto:partners@applyfields.com" className="hover:text-zinc-700 transition">
              partners@applyfields.com
            </a>
          </footer>
        </main>
      </div>
    </div>
  );
}
