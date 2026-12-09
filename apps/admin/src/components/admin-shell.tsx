'use client';

import React, { useEffect, useMemo, useState } from 'react';
import type { AdminMeResponse } from '@applyfields/types';
import { buttonClass, Card, ScrollToTopButton, Shell, Sidebar } from '@applyfields/ui';
import {
  Bell,
  Building,
  ChevronDown,
  Crown,
  ExternalLink,
  Globe,
  HandHelping,
  Inbox,
  LayoutGrid,
  Lock,
  LogIn,
  Search,
  ShieldAlert,
  ShieldCheck,
  Store,
  WifiOff,
  Zap,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import type { ReactNode } from 'react';
import { BACKEND_API_URL, PARTNER_URL, SERVICE_URL, WEB_URL } from '@/lib/api';
import {
  DEPARTMENTS,
  canOpenPath,
  departmentForPath,
  departmentsForRoles,
  getNavForDepartment,
  type DepartmentType,
} from '@/lib/nav';
import { StaffLogoutButton } from './staff-logout-button';
import { ApiStatus } from './api-status';

export function AdminShell({
  children,
  staff,
}: {
  children: ReactNode;
  staff?: AdminMeResponse | null;
}) {
  const pathname = usePathname();
  const router = useRouter();

  // Dashboards come from the server-verified roles (/admin/me), never from what the login page picked.
  const departments = useMemo(() => departmentsForRoles(staff?.roles), [staff?.roles]);
  const homeDepartment = departments[0] ?? 'super_admin';

  // The last department the user picked wins while it owns the current page; otherwise the page decides.
  const [chosenDepartment, setChosenDepartment] = useState<DepartmentType>(homeDepartment);
  const activeDepartment = departmentForPath(departments, pathname, chosenDepartment);

  const handleSwitchDepartment = (dept: DepartmentType) => {
    setChosenDepartment(dept);
    router.push(DEPARTMENTS[dept].homePath);
  };

  const [navSearch, setNavSearch] = useState('');
  const navGroups = useMemo(() => {
    const q = navSearch.trim().toLowerCase();
    const groups = getNavForDepartment(activeDepartment);
    if (!q) return groups;
    return groups
      .map((g) => ({ ...g, items: g.items.filter((it) => it.label.toLowerCase().includes(q)) }))
      .filter((g) => g.items.length > 0);
  }, [activeDepartment, navSearch]);
  const currentDeptMeta = DEPARTMENTS[activeDepartment] || DEPARTMENTS.super_admin;

  // The API enforces the same mapping; this just shows a clear page instead of empty 403 widgets.
  const isRestricted = !canOpenPath(departments, pathname);
  const userScopedDepartment: DepartmentType | null = isRestricted ? homeDepartment : null;

  return (
    <Shell
      sidebar={
        <Sidebar
          groups={navGroups}
          subtitle={currentDeptMeta.name}
          search={
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-zinc-400" aria-hidden="true" />
              <input
                type="search"
                value={navSearch}
                onChange={(e) => setNavSearch(e.target.value)}
                placeholder="Search menu"
                aria-label="Search menu"
                className="w-full rounded-lg border border-zinc-200 bg-white py-1.5 pl-8 pr-3 text-xs text-zinc-900 placeholder:text-zinc-400 outline-none transition focus:border-zinc-400"
              />
            </div>
          }
          footer={<SidebarFooter department={currentDeptMeta} />}
        />
      }
      topbar={
        <Topbar
          staff={staff}
          activeDepartment={activeDepartment}
          departments={departments}
          onSwitchDepartment={handleSwitchDepartment}
        />
      }
      footer={<Footer />}
    >
      {isRestricted && userScopedDepartment ? (
        <div className="mx-auto max-w-xl py-16 text-center space-y-5">
          <div className="mx-auto grid size-14 place-items-center rounded-xl border border-zinc-200 bg-[#F5F5F5] text-zinc-700">
            <ShieldAlert className="size-8" />
          </div>
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white text-zinc-600 border border-zinc-200">
              <Lock className="size-3.5" /> Department Boundary Enforced
            </div>
            <h2 className="text-lg font-bold text-zinc-900">
              Access Restricted to {DEPARTMENTS[userScopedDepartment].name} Staff
            </h2>
            <p className="text-xs text-zinc-500 leading-relaxed max-w-md mx-auto">
              Your account can open <strong>{DEPARTMENTS[userScopedDepartment].name}</strong> pages only. Ask an admin
              if you need access to this page.
            </p>
          </div>
          <div className="pt-2 flex justify-center">
            <Link
              href={DEPARTMENTS[userScopedDepartment].homePath}
              className={buttonClass({ variant: 'primary', size: 'md' })}
            >
              Back to {DEPARTMENTS[userScopedDepartment].shortLabel}
            </Link>
          </div>
        </div>
      ) : (
        children
      )}
    </Shell>
  );
}

function SidebarFooter({ department }: { department: typeof DEPARTMENTS.super_admin }) {
  return (
    <div className="flex flex-col gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-700">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 font-semibold text-zinc-900">
          <ShieldCheck className="size-3.5 shrink-0 text-zinc-500" aria-hidden="true" />
          <span>{department.shortLabel}</span>
        </div>
        <span className="rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] font-medium text-zinc-600">
          {department.badge}
        </span>
      </div>
      <p className="text-[11px] leading-relaxed text-zinc-500">
        {department.description}
      </p>
    </div>
  );
}

const DEPARTMENT_TABS: Record<DepartmentType, string> = {
  super_admin: 'Everything',
  partners: 'Partners',
  services: 'Citizen services',
  apply: 'Content',
  career: 'Colleges & careers',
};

const DEPARTMENT_ICONS: Record<DepartmentType, ReactNode> = {
  super_admin: <Crown className="size-3.5" />,
  partners: <Store className="size-3.5" />,
  services: <HandHelping className="size-3.5" />,
  apply: <Inbox className="size-3.5" />,
  career: <Building className="size-3.5" />,
};

interface TopbarProps {
  staff?: AdminMeResponse | null;
  activeDepartment: DepartmentType;
  departments: DepartmentType[];
  onSwitchDepartment: (dept: DepartmentType) => void;
}

function Topbar({ staff, activeDepartment, departments, onSwitchDepartment }: TopbarProps) {
  const primaryRole = staff?.roles?.[0]?.replace('_', ' ') ?? 'Global Administrator';
  const displayName = staff?.name || staff?.email || 'Admin';
  const initials = displayName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();

  // The Portals / account menus are <details>: close them on an outside click or Esc.
  useEffect(() => {
    const close = (e: Event) => {
      document.querySelectorAll<HTMLDetailsElement>('header details[open]').forEach((d) => {
        if (e instanceof KeyboardEvent ? e.key === 'Escape' : !d.contains(e.target as Node)) d.open = false;
      });
    };
    document.addEventListener('click', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('click', close);
      document.removeEventListener('keydown', close);
    };
  }, []);

  return (
    <>
      {/* Search Input */}
      <form action="/opportunities" role="search" className="relative hidden max-w-xs flex-1 md:block">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-zinc-400" aria-hidden="true" />
        <input
          name="q"
          type="search"
          aria-label="Search the portal"
          placeholder="Search records, users, IDs…"
          className="h-8 w-full rounded-lg border border-zinc-200 bg-[#F5F5F5] pl-8 pr-8 text-xs text-zinc-900 placeholder:text-zinc-400 outline-none transition focus:border-zinc-400 focus:bg-white"
        />
        <kbd className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded border border-zinc-200 bg-white px-1.5 py-0.5 text-[10px] font-medium text-zinc-500">
          /
        </kbd>
      </form>

      {/* DEPARTMENT SWITCHER (only the user's own departments) OR LOCKED BADGE */}
      {departments.length > 1 ? (
        <div className="hidden lg:flex items-center rounded-lg border border-zinc-200 bg-[#F5F5F5] p-0.5">
          {departments.map((dept) => (
            <button
              key={dept}
              type="button"
              onClick={() => onSwitchDepartment(dept)}
              aria-pressed={activeDepartment === dept}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
                activeDepartment === dept ? 'bg-zinc-900 text-white' : 'text-zinc-500 hover:text-zinc-900'
              }`}
            >
              {DEPARTMENT_ICONS[dept]}
              <span>{DEPARTMENT_TABS[dept]}</span>
            </button>
          ))}
        </div>
      ) : (
        <div className="hidden sm:inline-flex items-center gap-2 rounded-lg border border-zinc-200 bg-[#F5F5F5] px-2.5 py-1 text-xs font-semibold text-zinc-900">
          <ShieldCheck className="size-3.5 text-zinc-500" />
          <span>{DEPARTMENTS[activeDepartment].name}</span>
          <span className="rounded border border-zinc-200 bg-white px-1.5 py-0.5 text-[10px] font-medium text-zinc-500">
            {DEPARTMENTS[activeDepartment].badge}
          </span>
        </div>
      )}

      <div className="ml-auto flex items-center gap-1.5">
        {/* Other portals: one menu instead of three pills */}
        <details className="group relative hidden md:block">
          <summary className="flex cursor-pointer list-none items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-[11px] font-semibold text-zinc-700 transition hover:bg-zinc-50 hover:text-zinc-900 [&::-webkit-details-marker]:hidden">
            <LayoutGrid className="size-3.5 text-zinc-500" aria-hidden="true" />
            Portals
            <ChevronDown className="size-3 text-zinc-400 transition-transform group-open:rotate-180" aria-hidden="true" />
          </summary>
          <div className="absolute right-0 top-full z-50 mt-2 w-64 rounded-xl border border-zinc-200 bg-white p-1 shadow-lg shadow-black/5">
            {[
              { href: WEB_URL, icon: <Globe className="size-4" />, name: 'Citizen website', hint: 'Jobs, exams, careers' },
              { href: SERVICE_URL, icon: <Zap className="size-4" />, name: 'Services portal', hint: 'PAN, Aadhaar, MeeSeva bookings' },
              { href: PARTNER_URL, icon: <Store className="size-4" />, name: 'Partner portal', hint: 'Centres and institutions' },
            ].map((p) => (
              <a
                key={p.name}
                href={p.href}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-3 rounded-lg px-2.5 py-2 transition-colors hover:bg-[#F5F5F5]"
              >
                <span className="grid size-8 shrink-0 place-items-center rounded-lg border border-zinc-200 bg-white text-zinc-600">{p.icon}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-semibold text-zinc-900">{p.name}</span>
                  <span className="block truncate text-[11px] text-zinc-500">{p.hint}</span>
                </span>
                <ExternalLink className="size-3 shrink-0 text-zinc-400" aria-hidden="true" />
              </a>
            ))}
          </div>
        </details>

        <Link
          href="/notifications"
          className="rounded-lg p-2 text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900"
          title="Notifications"
          aria-label="Notifications"
        >
          <Bell className="size-4" />
        </Link>

        {staff ? (
          /* Account menu: name + role + log out in one place */
          <details className="group relative">
            <summary
              className="flex cursor-pointer list-none items-center gap-2 rounded-lg border border-zinc-200 bg-white py-1 pl-1 pr-2 transition-colors hover:bg-zinc-50 [&::-webkit-details-marker]:hidden"
              aria-label={`Account menu for ${displayName}`}
            >
              <span className="flex size-6 items-center justify-center rounded-md bg-zinc-900 text-[10px] font-bold text-white">
                {initials}
              </span>
              <span className="hidden flex-col text-left sm:flex">
                <span className="max-w-[140px] truncate text-xs font-semibold leading-tight text-zinc-900">{displayName}</span>
                <span className="text-[10px] capitalize leading-none text-zinc-500">{primaryRole}</span>
              </span>
              <ChevronDown className="size-3 text-zinc-400 transition-transform group-open:rotate-180" aria-hidden="true" />
            </summary>
            <div className="absolute right-0 top-full z-50 mt-2 w-60 rounded-xl border border-zinc-200 bg-white p-1 shadow-lg shadow-black/5">
              <div className="border-b border-zinc-100 px-3 pb-2.5 pt-2">
                <p className="truncate text-xs font-semibold text-zinc-900">{displayName}</p>
                {staff.email && <p className="truncate text-[11px] text-zinc-500">{staff.email}</p>}
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {staff.roles.map((r) => (
                    <span key={r} className="rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] font-medium capitalize text-zinc-700">
                      {r.replace(/_/g, ' ')}
                    </span>
                  ))}
                </div>
              </div>
              <StaffLogoutButton className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-zinc-700 transition-colors hover:bg-[#F5F5F5] hover:text-zinc-900 disabled:opacity-50" />
            </div>
          </details>
        ) : (
          <Link href="/login" className={buttonClass({ size: 'sm', className: 'bg-zinc-900 hover:bg-zinc-800 text-white' })}>
            <LogIn aria-hidden="true" className="size-3.5" /> Staff log in
          </Link>
        )}
      </div>
    </>
  );
}

function Footer() {
  return (
    <footer className="flex flex-col gap-3 border-t border-zinc-200 bg-white px-4 py-4 text-[11px] text-zinc-400 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center gap-2">
        <span>ApplyFields Admin Workspace</span>
      </div>
      <div className="flex items-center gap-4">
        <ScrollToTopButton className="text-zinc-500 hover:text-zinc-900 border-zinc-200 hover:border-zinc-400" />
        <ApiStatus />
      </div>
    </footer>
  );
}

/** `status`/`error` from apiGetWithStatus: a non-zero status means the API answered with an error, not that it is down. */
export function ApiOffline({ status = 0, error }: { status?: number; error?: string }) {
  if (status > 0) {
    return (
      <Card tone="tea" className="flex items-start gap-3 p-5 border-amber-300 bg-amber-50/80">
        <WifiOff className="mt-0.5 size-5 shrink-0 text-amber-700" aria-hidden="true" />
        <div>
          <p className="font-bold text-amber-900">This page couldn&apos;t load its data</p>
          <p className="mt-1 text-sm text-amber-800">{error ?? 'No details.'}</p>
        </div>
      </Card>
    );
  }
  return (
    <Card tone="tea" className="flex items-start gap-3 p-5 border-amber-300 bg-amber-50/80">
      <WifiOff className="mt-0.5 size-5 shrink-0 text-amber-700" aria-hidden="true" />
      <div>
        <p className="font-bold text-amber-900">Can’t reach the API</p>
        {error && <p className="mt-1 text-sm text-amber-800">{error}</p>}
        <p className="mt-1 text-sm text-amber-800">
          This portal reads from <code className="font-mono">{BACKEND_API_URL}</code>. Start it with{' '}
          <code className="font-mono font-semibold">pnpm dev:api</code>.
        </p>
      </div>
    </Card>
  );
}
