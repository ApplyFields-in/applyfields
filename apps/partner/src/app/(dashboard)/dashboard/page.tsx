'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePartnerAuth } from '@/lib/auth-context';
import { listPartnerBookings } from '@/lib/api';
import {
  AlertCircle,
  ArrowRight,
  Award,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Compass,
  FileCheck2,
  Layers,
  MapPin,
  MessageSquare,
  Phone,
  Power,
  ShieldCheck,
  TrendingUp,
  Users,
} from 'lucide-react';

export default function PartnerDashboardPage() {
  const { partner, user } = usePartnerAuth();
  const [todayCount, setTodayCount] = useState<number>(0);
  const [totalRevenue, setTotalRevenue] = useState<number>(0);

  useEffect(() => {
    async function loadStats() {
      try {
        const res = await listPartnerBookings();
        if (res.data?.items) {
          const items = res.data.items;
          const todayIso = new Date().toISOString().slice(0, 10);
          const todays = items.filter(
            (b) =>
              (b.appointment_at && b.appointment_at.slice(0, 10) === todayIso) ||
              (b.created_at && b.created_at.slice(0, 10) === todayIso),
          );
          setTodayCount(todays.length);

          // This month's completed work only (accepted/in-progress jobs aren't earned yet).
          const monthIso = todayIso.slice(0, 7);
          const rev = items.reduce((acc, b) => {
            if (b.status === 'completed' && b.completed_at?.slice(0, 7) === monthIso) {
              return acc + (b.final_paise ?? b.quoted_paise ?? 0) / 100;
            }
            return acc;
          }, 0);
          setTotalRevenue(rev);
        }
      } catch {}
    }

    loadStats();
  }, []);

  const businessName = partner?.business_name || 'Your centre';
  const ownerName = partner?.owner_name || user?.email?.split('@')[0] || 'Center Operator';
  const category = partner?.type || 'meeseva';
  const isAvailable = partner?.is_available ?? true;
  const isVerified = partner?.verification_status === 'verified';
  const stateCode = partner?.state_code || '';
  // Only the centre's own details; gaps say so instead of showing an invented address.
  const district = partner?.district || '';
  const city = partner?.city || '';
  const pincode = partner?.pincode || '';
  const phone = partner?.phone || user?.phone || 'Not added yet';
  const address = partner?.address || 'Address not added yet';
  const lat = partner?.latitude ?? null;
  const lng = partner?.longitude ?? null;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-r from-white via-white to-emerald-50 p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-600">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Operator Command Workspace</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#082046] tracking-tight">
              Welcome back, {ownerName}!
            </h1>
            <p className="text-xs sm:text-sm text-slate-700 max-w-2xl leading-relaxed">
              Your center <span className="font-semibold text-emerald-600">{businessName}</span> is{' '}
              {isAvailable ? (
                <span className="font-semibold text-emerald-700">Online & ready for bookings</span>
              ) : (
                <span className="font-semibold text-rose-700">currently Offline</span>
              )}
              . Citizens reserving slots on <span className="font-mono text-emerald-700">service.applyfields.com</span> arrive with pre-filled forms.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
            <Link
              href="/schedule"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 transition shadow-md shadow-emerald-500/20"
            >
              <Calendar className="h-4 w-4" /> Set Operating Hours
            </Link>
            <Link
              href="/services"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-slate-100/80 px-4 py-2.5 text-xs font-semibold text-[#082046] hover:bg-slate-200 transition"
            >
              <Layers className="h-4 w-4" /> Rate Card
            </Link>
          </div>
        </div>
      </div>

      {/* 4 Metric KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* KPI 1 */}
        <div className="rounded-2xl border border-slate-200 bg-white/70 p-5 backdrop-blur-sm">
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>Today&apos;s Bookings</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600">
              <FileCheck2 className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 text-3xl font-black text-[#082046]">{todayCount}</div>
          <div className="mt-1 text-[11px] text-slate-500">
            {todayCount > 0 ? `${todayCount} citizen appointments queued` : 'Awaiting citizen appointments today'}
          </div>
        </div>

        {/* KPI 2 */}
        <div className="rounded-2xl border border-slate-200 bg-white/70 p-5 backdrop-blur-sm">
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>Earned This Month</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-500/10 text-teal-600">
              <TrendingUp className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 text-3xl font-black text-[#082046]">
            ₹{totalRevenue.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className="mt-1 text-[11px] text-slate-500">Completed bookings this month</div>
        </div>

        {/* KPI 3 */}
        <div className="rounded-2xl border border-slate-200 bg-white/70 p-5 backdrop-blur-sm">
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>Center Availability</span>
            <div
              className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                isAvailable ? 'bg-emerald-500/10 text-emerald-600' : 'bg-rose-500/10 text-rose-600'
              }`}
            >
              <Power className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 flex items-center gap-2 text-2xl font-black text-[#082046]">
            <span
              className={`h-3 w-3 rounded-full ${
                isAvailable ? 'bg-emerald-400 animate-pulse' : 'bg-rose-400'
              }`}
            />
            {isAvailable ? 'Online' : 'Offline'}
          </div>
          <div className="mt-1 text-[11px] text-slate-500">Toggle anytime in top header</div>
        </div>

        {/* KPI 4 */}
        <div className="rounded-2xl border border-slate-200 bg-white/70 p-5 backdrop-blur-sm">
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>Customer Rating</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600">
              <Award className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 text-3xl font-black text-amber-700">
            {partner?.rating_avg && partner.rating_avg > 0 ? `${partner.rating_avg.toFixed(1)} / 5.0` : 'No ratings yet'}
          </div>
          <div className="mt-1 text-[11px] text-slate-500">
            {partner?.verification_status === 'verified' ? 'Verified Partner Badge active' : 'Badge shows once verified'}
          </div>
        </div>
      </div>

      {/* Main Grid: Details & Features */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left Column (2 Cols): Center Details & Next Sessions Preview */}
        <div className="lg:col-span-2 space-y-6">
          {/* Location & GPS Discovery Card */}
          <div className="rounded-2xl border border-slate-200 bg-white/80 p-6">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <div>
                <h2 className="text-base font-bold text-[#082046] flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-emerald-600" />
                  Center Location & GPS Coordinates
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Used by the citizen discovery engine on <span className="font-mono text-emerald-700">service.applyfields.com</span>
                </p>
              </div>
              <Link
                href="/settings"
                className="text-xs font-semibold text-emerald-600 hover:text-emerald-700"
              >
                Edit Location →
              </Link>
            </div>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="rounded-xl border border-slate-200 bg-[#F0F4F8] p-4">
                <span className="text-slate-500 uppercase tracking-wider text-[10px] font-bold">
                  Physical Address
                </span>
                <p className="mt-1 font-medium text-[#082046] leading-relaxed">{address}</p>
                <p className="text-slate-500 mt-0.5">
                  {[city, district, stateCode].filter(Boolean).join(', ')}{pincode ? ` - ${pincode}` : ''}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-[#F0F4F8] p-4">
                <span className="text-slate-500 uppercase tracking-wider text-[10px] font-bold">
                  GPS Pinpoint Coordinates
                </span>
                {lat != null && lng != null ? (
                  <>
                    <div className="mt-2 space-y-1 font-mono text-xs">
                      <div className="text-emerald-600">LAT: {lat}</div>
                      <div className="text-emerald-600">LNG: {lng}</div>
                    </div>
                    <div className="mt-2 flex items-center gap-1.5 text-[11px] text-emerald-600 font-semibold">
                      <CheckCircle2 className="h-3 w-3" /> Citizens nearby can find you
                    </div>
                  </>
                ) : (
                  <p className="mt-2 text-[11px] text-amber-700">
                    No location pinned yet. Set it in Settings so nearby citizens can find you.
                  </p>
                )}
              </div>
            </div>
          </div>

        </div>

        {/* Right Column (1 Col): Verification & Contact Card */}
        <div className="space-y-6">
          {/* KYC Status Card */}
          <div className="rounded-2xl border border-slate-200 bg-white/80 p-6">
            <h2 className="text-base font-bold text-[#082046] flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              KYC & Compliance Status
            </h2>

            <div className="mt-4 space-y-3 text-xs">
              <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-[#F0F4F8] p-3">
                <span className="text-slate-500">Verification:</span>
                {isVerified ? (
                  <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 font-bold text-emerald-600 text-[11px]">
                    Verified Center
                  </span>
                ) : (
                  <span className="rounded-full bg-amber-500/20 px-2.5 py-0.5 font-bold text-amber-600 text-[11px]">
                    Under Review
                  </span>
                )}
              </div>

              <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-[#F0F4F8] p-3">
                <span className="text-slate-500">Storefront Listing:</span>
                <span className="text-[#082046] font-semibold">
                  {partner?.is_listed ? 'Public on service.applyfields.com' : 'Internal Preview Only'}
                </span>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-[#F0F4F8] p-3">
                <span className="text-slate-500">Center Classification:</span>
                <span className="font-bold text-emerald-600 uppercase">
                  {category.replace('_', ' ')}
                </span>
              </div>
            </div>

            <div className="mt-5 border-t border-slate-200 pt-4">
              <Link
                href="/settings"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-100 py-2.5 text-xs font-semibold text-[#082046] hover:bg-slate-200 transition"
              >
                View Documents & Settings <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {/* Quick Help Card */}
          <div className="rounded-2xl border border-slate-200 bg-white/80 p-6">
            <h2 className="text-sm font-bold text-[#082046] flex items-center gap-2">
              <Phone className="h-4 w-4 text-emerald-600" />
              Partner Support
            </h2>
            <p className="mt-2 text-xs text-slate-500 leading-relaxed">
              Need assistance with equipment, software configuration, or slot scheduling? Email the partner desk and we will get back to you.
            </p>
            <div className="mt-4 flex flex-col gap-2">
              <a
                href="mailto:support@applyfields.com?subject=Partner%20desk%20help"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600/20 border border-emerald-500/30 py-2.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-600/30 transition"
              >
                <MessageSquare className="h-3.5 w-3.5" /> Email support@applyfields.com
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
