'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { usePartnerAuth } from '@/lib/auth-context';
import { updatePartner } from '@/lib/api';
import { ReviewGate } from '@/components/review-gate';
import {
  AlertCircle,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Compass,
  FileCheck2,
  HelpCircle,
  Layers,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  MessageSquare,
  Power,
  Settings,
  ShieldCheck,
  User,
  X,
  Camera,
  Receipt,
  Wallet,
  Zap,
} from 'lucide-react';

export default function PartnerDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, partner, logout, setPartnerOptimistic, activeRole, switchRole } = usePartnerAuth();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [updatingAvailability, setUpdatingAvailability] = useState(false);
  const [statusToast, setStatusToast] = useState<string | null>(null);

  // Fallback partner details if still fetching or previewing
  const centerName = partner?.business_name || 'Sri Balaji MeeSeva & Xerox Centre';
  const centerType = partner?.type || 'meeseva';
  const isAvailable = partner?.is_available ?? true;
  const isVerified = partner?.verification_status === 'verified';

  async function handleToggleAvailability(newState: boolean) {
    setUpdatingAvailability(true);
    // Optimistic UI update
    setPartnerOptimistic((prev) => (prev ? { ...prev, is_available: newState } : null));

    try {
      await updatePartner({ is_available: newState });
      setStatusToast(
        newState
          ? 'Center is now Online and accepting bookings.'
          : 'Center marked as Offline / Closed for today.',
      );
      setTimeout(() => setStatusToast(null), 3000);
    } catch {
      setStatusToast('Failed to update availability status.');
    } finally {
      setUpdatingAvailability(false);
    }
  }

  const navItems = [
    {
      name: 'Counter POS & Intake',
      href: '/counter',
      icon: Receipt,
      badge: 'Walk-In',
    },
    {
      name: 'Document Scanner & Resizer',
      href: '/scanner',
      icon: Camera,
      badge: 'Assets',
    },
    {
      name: activeRole === 'staff' ? 'Cash Drawer (Owner Only)' : 'Cash Drawer & Settlement',
      href: '/settlement',
      icon: Wallet,
      badge: activeRole === 'staff' ? 'Locked' : 'Wallet',
    },
    {
      name: 'Overview Dashboard',
      href: '/dashboard',
      icon: LayoutDashboard,
    },
    {
      name: 'Online Bookings Desk',
      href: '/bookings',
      icon: FileCheck2,
    },
    {
      name: 'Services & Rate Card',
      href: '/services',
      icon: Layers,
    },
    {
      name: 'Operating Schedule',
      href: '/schedule',
      icon: Calendar,
    },
    {
      name: 'Communication Desk',
      href: '/messages',
      icon: MessageSquare,
    },
    {
      name: 'Center Settings & KYC',
      href: '/settings',
      icon: Settings,
    },
  ];

  return (
    <div className="flex min-h-screen bg-[#F0F4F8] text-[#082046]">
      {/* Sidebar Desktop */}
      <aside className="hidden lg:flex lg:w-72 lg:flex-col lg:border-r lg:border-slate-200 lg:bg-white/80 lg:backdrop-blur-xl">
        {/* Brand / Center Box */}
        <div className="border-b border-slate-200 p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 shadow-lg shadow-emerald-500/20">
              <Zap className="size-5 text-[#082046] fill-slate-950" />
            </div>
            <div className="overflow-hidden">
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-sm text-[#082046] tracking-tight">ApplyFields</span>
                <span className="rounded bg-emerald-500/20 px-1.5 py-0.2 text-[10px] font-bold uppercase text-emerald-600">
                  PARTNER
                </span>
              </div>
              <p className="truncate text-xs font-medium text-slate-700 mt-0.5">{centerName}</p>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500">
            <span className="rounded bg-slate-100 px-2 py-0.5 font-mono uppercase text-slate-700">
              {centerType.replace('_', ' ')}
            </span>
            {isVerified ? (
              <span className="flex items-center gap-1 text-emerald-600 font-semibold">
                <CheckCircle2 className="h-3 w-3" /> Verified
              </span>
            ) : (
              <span className="flex items-center gap-1 text-amber-600 font-semibold">
                <Clock className="h-3 w-3" /> Under Review
              </span>
            )}
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 p-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`group flex items-center justify-between rounded-xl px-3.5 py-2.5 text-xs font-semibold transition ${
                  isActive
                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-500/10'
                    : 'text-slate-500 hover:bg-slate-100 hover:text-[#082046]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`h-4 w-4 ${isActive ? 'text-[#082046]' : 'text-slate-500 group-hover:text-emerald-600'}`} />
                  <span>{item.name}</span>
                </div>
                {item.badge && (
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                      isActive
                        ? 'bg-[#F0F4F8]/20 text-[#082046]'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Footer info & Logout */}
        <div className="border-t border-slate-200 p-4">
          <div className="rounded-xl border border-slate-200 bg-[#F0F4F8]/50 p-3 text-xs mb-3 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-slate-500">Desk Session</span>
              <span className={`rounded px-1.5 py-0.2 text-[10px] font-bold uppercase ${
                activeRole === 'owner'
                  ? 'bg-emerald-500/20 text-emerald-600 border border-emerald-500/30'
                  : 'bg-amber-500/20 text-amber-600 border border-amber-500/30'
              }`}>
                {activeRole === 'owner' ? 'Owner Account' : 'Counter Operator'}
              </span>
            </div>
            <div className="text-[#082046] font-medium truncate mt-0.5">
              {partner?.owner_name || user?.email || 'Center Operator'}
            </div>
            <div className="text-[10px] text-slate-500 font-mono mt-0.5">
              {partner?.phone || user?.phone || ''}
            </div>

            {/* Quick Role Switcher for Testing / Sub-account Simulation */}
            <div className="pt-2 border-t border-slate-200/80 flex items-center justify-between">
              <span className="text-[10px] text-slate-500">Role View:</span>
              <button
                type="button"
                onClick={() => switchRole(activeRole === 'owner' ? 'staff' : 'owner')}
                className="text-[10px] font-semibold text-emerald-600 hover:text-emerald-700 underline"
              >
                {activeRole === 'owner' ? 'Switch to Staff View' : 'Switch to Owner View'}
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => logout().then(() => router.push('/login'))}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 py-2.5 text-xs font-semibold text-slate-500 hover:bg-rose-500/10 hover:border-rose-500/30 hover:text-rose-700 transition"
          >
            <LogOut className="h-3.5 w-3.5" /> Sign Out of Desk
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Top Operator Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/90 px-4 sm:px-6 lg:px-8 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-[#082046] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden sm:block">
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-bold text-[#082046] tracking-tight">{centerName}</h1>
                <span className={`rounded px-1.5 py-0.2 text-[10px] font-bold uppercase ${
                  activeRole === 'owner'
                    ? 'bg-emerald-500/20 text-emerald-600'
                    : 'bg-amber-500/20 text-amber-600'
                }`}>
                  [{activeRole === 'owner' ? 'Owner' : 'Counter Staff'}]
                </span>
              </div>
              <p className="text-[11px] text-slate-500">
                {partner?.city || 'Ameerpet'}, {partner?.state_code || 'TS'} -{' '}
                <span className="font-mono text-emerald-600">{partner?.pincode || '500016'}</span>
              </p>
            </div>
          </div>

          {/* Quick Actions & Live Availability Toggle */}
          <div className="flex items-center gap-3 sm:gap-4">
            {/* Availability Switch */}
            <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-[#F0F4F8] p-1">
              <button
                type="button"
                onClick={() => handleToggleAvailability(true)}
                disabled={updatingAvailability}
                className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                  isAvailable
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-500 hover:text-[#082046]'
                }`}
              >
                <span className="h-2 w-2 rounded-full bg-emerald-300 animate-pulse" />
                Online
              </button>

              <button
                type="button"
                onClick={() => handleToggleAvailability(false)}
                disabled={updatingAvailability}
                className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                  !isAvailable
                    ? 'bg-rose-500 text-white shadow-sm'
                    : 'text-slate-500 hover:text-[#082046]'
                }`}
              >
                <span className="h-2 w-2 rounded-full bg-rose-300" />
                Offline
              </button>
            </div>

            {/* View Citizen Storefront Preview */}
            <a
              href={`https://service.applyfields.com/partners/${partner?.slug || 'preview'}`}
              target="_blank"
              rel="noreferrer"
              className="hidden md:inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-100/80 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200 hover:text-[#082046] transition"
            >
              <Compass className="h-3.5 w-3.5 text-emerald-600" /> Storefront Preview
            </a>
          </div>
        </header>

        {/* Status Toast */}
        {statusToast && (
          <div className="bg-emerald-600 px-4 py-2 text-center text-xs font-semibold text-white transition-all">
            {statusToast}
          </div>
        )}

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-[#082046]/30 backdrop-blur-sm"
              onClick={() => setMobileMenuOpen(false)}
            />
            <div className="relative flex w-full max-w-xs flex-1 flex-col bg-white border-r border-slate-200 p-5">
              <div className="flex items-center justify-between pb-4 border-b border-slate-200">
                <div className="font-bold text-[#082046] text-sm">ApplyFields Partner</div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-[#082046]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <nav className="mt-4 space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-xs font-semibold ${
                        isActive
                          ? 'bg-emerald-600 text-white font-bold'
                          : 'text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Icon className="h-4 w-4" />
                        <span>{item.name}</span>
                      </div>
                      {item.badge && (
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-500">
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </nav>
            </div>
          </div>
        )}

        {/* Page Content Body */}
        <main className="flex-1 overflow-y-auto bg-[#F0F4F8] p-4 sm:p-6 lg:p-8 flex flex-col justify-between">
          <div className="flex-1">
            <ReviewGate
              banner="Citizens can't see or book your centre yet. Set up your services, prices and schedule now; you go live as soon as staff approve you."
              locked={['/counter', '/settlement']}
              lockedText="The counter and cash drawer open once ApplyFields approves your centre."
            >
              {children}
            </ReviewGate>
          </div>
          <footer className="mt-12 pt-6 border-t border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
            <span>ApplyFields Partner Operator Desk - Real-time Workspace</span>
          </footer>
        </main>

      </div>
    </div>
  );
}
