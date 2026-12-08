'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePartnerAuth } from '@/lib/auth-context';
import { listPartnerBookings } from '@/lib/api';
import {
  ArrowRight,
  Calendar,
  ChevronRight,
  Clock,
  FileCheck2,
  Layers,
  MapPin,
  MessageSquare,
  Plus,
  Settings,
} from 'lucide-react';

interface QueueItem {
  id: string;
  title: string;
  subtitle: string;
  timeLabel: string;
  tag: string;
  feeRupees: number;
  status: string;
}

export default function PartnerDashboardPage() {
  const { partner, user } = usePartnerAuth();
  const [todayCount, setTodayCount] = useState<number>(0);
  const [totalRevenue, setTotalRevenue] = useState<number>(0);
  const [queueItems, setQueueItems] = useState<QueueItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);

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

          const mapped: QueueItem[] = items.slice(0, 8).map((b) => ({
            id: b.id,
            title: b.service_name || 'Service request',
            subtitle: b.user_note?.match(/(?:Name|Applicant):\s*([^;]+)/i)?.[1]?.trim() || 'Citizen',
            timeLabel: b.appointment_at
              ? new Date(b.appointment_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
              : 'Walk-in',
            tag: b.status.replace('_', ' '),
            feeRupees: Math.round((b.final_paise ?? b.quoted_paise ?? 0) / 100),
            status: b.status,
          }));
          setQueueItems(mapped);
          if (mapped.length > 0) setSelectedId((prev) => prev ?? mapped[0].id);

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
  const isAvailable = partner?.is_available ?? true;
  const isVerified = partner?.verification_status === 'verified';
  const stateCode = partner?.state_code || '';
  const district = partner?.district || '';
  const city = partner?.city || '';
  const pincode = partner?.pincode || '';
  const phone = partner?.phone || user?.phone || 'Not added';
  const address = partner?.address || 'Address not added yet';
  const lat = partner?.latitude ?? null;
  const lng = partner?.longitude ?? null;

  const selectedItem = queueItems.find((item) => item.id === selectedId) ?? null;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Minimalist Page Title Row (mirrors "Today  5" in reference) */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900">
            Today
          </h1>
          <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-md border border-zinc-200 bg-[#F5F5F5] px-2 text-sm font-semibold text-zinc-800 tabular-nums">
            {todayCount}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/services"
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-800 hover:bg-zinc-50 transition"
          >
            <Layers className="h-3.5 w-3.5 text-zinc-500" />
            Rate Card
          </Link>
          <Link
            href="/schedule"
            className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-zinc-800 transition"
          >
            <Calendar className="h-3.5 w-3.5" />
            Set Hours
          </Link>
        </div>
      </div>

      {/* Flat Monochrome 4-Stat Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-zinc-200 rounded-xl border border-zinc-200 bg-white">
        <div className="p-4">
          <p className="text-[11px] font-medium text-zinc-500">Today&apos;s Bookings</p>
          <p className="mt-1.5 text-2xl font-bold text-zinc-900 tabular-nums">{todayCount}</p>
        </div>
        <div className="p-4">
          <p className="text-[11px] font-medium text-zinc-500">Earned This Month</p>
          <p className="mt-1.5 text-2xl font-bold text-zinc-900 tabular-nums">
            ₹{totalRevenue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
          </p>
        </div>
        <div className="p-4">
          <p className="text-[11px] font-medium text-zinc-500">Desk Status</p>
          <p className="mt-1.5 flex items-center gap-2 text-base font-semibold text-zinc-900">
            <span className={`h-2 w-2 rounded-full ${isAvailable ? 'bg-zinc-900' : 'bg-zinc-300'}`} />
            {isAvailable ? 'Online' : 'Offline'}
          </p>
        </div>
        <div className="p-4">
          <p className="text-[11px] font-medium text-zinc-500">Customer Rating</p>
          <p className="mt-1.5 text-base font-semibold text-zinc-900">
            {partner?.rating_avg && partner.rating_avg > 0
              ? `${partner.rating_avg.toFixed(1)} / 5.0`
              : 'No ratings yet'}
          </p>
        </div>
      </div>

      {/* Main 2-Pane Split: Clean Queue List + Right Inspector Panel */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.45fr_1fr] items-start">
        {/* Left List Pane */}
        <div className="space-y-3">
          <Link
            href="/counter"
            className="flex items-center gap-2.5 rounded-lg border border-zinc-200 bg-white px-4 py-2.5 text-xs font-semibold text-zinc-600 hover:bg-[#F7F7F7] hover:text-zinc-900 transition"
          >
            <Plus className="h-4 w-4 text-zinc-400" />
            <span>New Walk-In Counter Entry</span>
          </Link>

          <div className="divide-y divide-zinc-200 border-t border-b border-zinc-200">
            {queueItems.length > 0 ? (
              queueItems.map((item) => {
                const isSelected = item.id === selectedId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedId(item.id)}
                    className={`w-full flex items-center justify-between gap-3 px-3 py-3.5 text-left transition ${
                      isSelected ? 'bg-[#F5F5F5]' : 'bg-white hover:bg-[#FAFAFA]'
                    }`}
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`h-3.5 w-3.5 shrink-0 rounded border ${
                            item.status === 'completed'
                              ? 'border-zinc-900 bg-zinc-900'
                              : 'border-zinc-300 bg-white'
                          }`}
                        />
                        <span className="truncate text-sm font-medium text-zinc-900">
                          {item.title}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-3 pl-6 text-[11px] text-zinc-500">
                        <span>{item.subtitle}</span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3 text-zinc-400" />
                          {item.timeLabel}
                        </span>
                        <span className="rounded bg-[#EFEFEF] px-1.5 py-0.5 text-[10px] font-semibold uppercase text-zinc-700">
                          {item.tag}
                        </span>
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 shrink-0 text-zinc-400" />
                  </button>
                );
              })
            ) : (
              <div className="py-10 text-center space-y-2">
                <FileCheck2 className="mx-auto h-6 w-6 text-zinc-300" />
                <p className="text-sm font-medium text-zinc-700">No bookings queued yet</p>
                <p className="text-xs text-zinc-500">
                  Booked slots and walk-in jobs will appear here in a clean list.
                </p>
                <div className="pt-2">
                  <Link
                    href="/bookings"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
                  >
                    Open Bookings Desk <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Inspector Panel (mirrors "Task:" card in reference) */}
        <div className="rounded-2xl border border-zinc-200 bg-[#F7F7F7] p-5 space-y-5">
          {selectedItem ? (
            <>
              <div>
                <h2 className="text-base font-bold text-zinc-900">Booking:</h2>
                <div className="mt-3 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm font-medium text-zinc-900">
                  {selectedItem.title}
                </div>
                <div className="mt-2 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-600">
                  Applicant: <strong className="text-zinc-900">{selectedItem.subtitle}</strong>
                </div>
              </div>

              <div className="space-y-2.5 text-xs border-t border-zinc-200 pt-4">
                <div className="flex items-center justify-between">
                  <span className="text-zinc-500">Slot</span>
                  <span className="font-medium text-zinc-900">{selectedItem.timeLabel}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-zinc-500">Status</span>
                  <span className="rounded bg-white border border-zinc-200 px-2 py-0.5 text-[11px] font-semibold uppercase text-zinc-800">
                    {selectedItem.tag}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-zinc-500">Fee</span>
                  <span className="font-mono font-semibold text-zinc-900">₹{selectedItem.feeRupees}</span>
                </div>
              </div>
            </>
          ) : (
            <div>
              <h2 className="text-base font-bold text-zinc-900">Centre:</h2>
              <p className="mt-1 text-xs text-zinc-500">{businessName}</p>
            </div>
          )}

          {/* Centre Details & KYC Summary */}
          <div className="space-y-2.5 border-t border-zinc-200 pt-4 text-xs">
            <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
              Centre Details
            </p>
            <div className="flex items-start justify-between gap-3">
              <span className="text-zinc-500 shrink-0 flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" /> Address
              </span>
              <span className="text-right font-medium text-zinc-800">
                {address}
                {(city || district || stateCode || pincode) && (
                  <span className="block text-[11px] text-zinc-500">
                    {[city, district, stateCode].filter(Boolean).join(', ')}
                    {pincode ? ` - ${pincode}` : ''}
                  </span>
                )}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-zinc-500">GPS Pin</span>
              <span className="font-mono text-[11px] text-zinc-800">
                {lat != null && lng != null ? `${lat.toFixed(4)}, ${lng.toFixed(4)}` : 'Not set'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-zinc-500">Phone</span>
              <span className="font-mono text-[11px] text-zinc-800">{phone}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-zinc-500">KYC Status</span>
              <span className="rounded bg-white border border-zinc-200 px-2 py-0.5 text-[11px] font-semibold text-zinc-800">
                {isVerified ? 'Verified' : 'Under Review'}
              </span>
            </div>
          </div>

          {/* Bottom Inspector Actions (mirrors Delete / Save buttons in reference) */}
          <div className="flex items-center gap-2.5 pt-2 border-t border-zinc-200">
            <Link
              href="/settings"
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-zinc-200 bg-white py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 transition"
            >
              <Settings className="h-3.5 w-3.5" />
              Settings
            </Link>
            <Link
              href="/bookings"
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-zinc-900 py-2 text-xs font-semibold text-white hover:bg-zinc-800 transition"
            >
              Open Bookings
            </Link>
          </div>

          <a
            href="mailto:partners@applyfields.com?subject=Partner%20desk%20help"
            className="flex items-center justify-center gap-1.5 text-[11px] font-medium text-zinc-500 hover:text-zinc-900 transition"
          >
            <MessageSquare className="h-3 w-3" />
            Support: partners@applyfields.com
          </a>
        </div>
      </div>
    </div>
  );
}
