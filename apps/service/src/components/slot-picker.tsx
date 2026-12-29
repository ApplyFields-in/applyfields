'use client';

import React, { useEffect, useState } from 'react';
import type { AvailableSlotsResponse } from '@applyfields/types';
import Link from 'next/link';
import { apiGet } from '@/lib/api';
import { useCart } from '@/lib/cart-context';
import { useLanguage } from '@/lib/i18n';
import { Calendar, Clock, ChevronRight, ChevronLeft, Check, AlertCircle } from 'lucide-react';

export interface TimeSlot {
  id: string;
  time: string;
  startTime: string;
  endTime: string;
  period: 'morning' | 'afternoon' | 'evening';
  remainingCapacity: number;
  totalCapacity: number;
  isAvailable: boolean;
}

interface SlotPickerProps {
  selectedDate: string;
  selectedSlotId: string | null;
  onSelectDate: (date: string) => void;
  onSelectSlot: (slot: TimeSlot) => void;
  partnerName?: string;
  /** The centre's id: slots come from its real schedule (GET /partners/:id/available-slots). */
  partnerId?: string;
}

// Generate next 7 dates
function generateUpcomingDays(te: boolean) {
  const dateLocale = te ? 'te-IN' : 'en-US';
  const days: { dateStr: string; dayName: string; dayNumber: number; monthName: string }[] = [];
  const base = new Date();
  for (let i = 0; i < 7; i++) {
    const d = new Date(base);
    d.setDate(base.getDate() + i);
    days.push({
      dateStr: d.toISOString().split('T')[0],
      dayName: i === 0 ? (te ? 'ఈ రోజు' : 'Today') : i === 1 ? (te ? 'రేపు' : 'Tomorrow') : d.toLocaleDateString(dateLocale, { weekday: 'short' }),
      dayNumber: d.getDate(),
      monthName: d.toLocaleDateString(dateLocale, { month: 'short' }),
    });
  }
  return days;
}


export function SlotPicker({
  selectedDate,
  selectedSlotId,
  onSelectDate,
  onSelectSlot,
  partnerName: givenName,
  partnerId,
}: SlotPickerProps) {
  const { locale, tr } = useLanguage();
  const partnerName = givenName ?? tr('Partner Center', 'కేంద్రం');
  const days = generateUpcomingDays(locale === 'te');
  const key = partnerId && selectedDate ? `${partnerId}|${selectedDate}` : null;
  const { clearCart } = useCart();
  const [loaded, setLoaded] = useState<{ key: string; data: AvailableSlotsResponse | null; status: number } | null>(null);

  useEffect(() => {
    if (!partnerId || !selectedDate) return;
    let active = true;
    const k = `${partnerId}|${selectedDate}`;
    apiGet<AvailableSlotsResponse>(`/partners/${encodeURIComponent(partnerId)}/available-slots?date=${selectedDate}`).then((res) => {
      if (active) setLoaded({ key: k, data: res.data ?? null, status: res.status });
    });
    return () => {
      active = false;
    };
  }, [partnerId, selectedDate]);

  const loading = Boolean(key) && loaded?.key !== key;
  const data = loaded?.key === key ? loaded.data : null;
  // 404 = the centre in the cart no longer exists (removed, or saved from old demo data) — retrying won't help
  const centreGone = loaded?.key === key && loaded?.status === 404;
  const slots = data?.slots ?? [];
  const PERIODS = [
    { id: 'morning', label: tr('Morning', 'ఉదయం') },
    { id: 'afternoon', label: tr('Afternoon', 'మధ్యాహ్నం') },
    { id: 'evening', label: tr('Evening', 'సాయంత్రం') },
  ] as const;

  return (
    <div className="space-y-6 cut-corner-card rounded-2xl border border-white bg-white p-6 shadow-clay-card">
      {/* Date Header */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-zinc-900" />
            <h3 className="text-sm font-semibold text-zinc-900">{tr('Select Appointment Date', 'తేదీ ఎంచుకోండి')}</h3>
          </div>
          <span className="text-[11px] text-zinc-600 font-semibold">{tr('Operating: Mon – Sat (09:00 – 19:30)', 'పని వేళలు: సోమ – శని (09:00 – 19:30)')}</span>
        </div>

        {/* 7-Day Horizontal Scroller */}
        <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
          {days.map((day) => {
            const isSelected = selectedDate === day.dateStr;
            return (
              <button
                key={day.dateStr}
                type="button"
                onClick={() => onSelectDate(day.dateStr)}
                className={`cut-corner-tab flex flex-col items-center justify-center p-2.5 rounded-xl transition-all ${
                  isSelected
                    ? 'bg-zinc-900 text-white font-bold'
                    : 'bg-zinc-100 text-zinc-600 hover:text-zinc-900'
                }`}
              >
                <span className={`text-[10px] font-bold uppercase ${isSelected ? 'text-white' : 'text-zinc-600'}`}>
                  {day.dayName}
                </span>
                <span className={`text-base font-semibold my-0.5 ${isSelected ? 'text-white' : 'text-zinc-900'}`}>
                  {day.dayNumber}
                </span>
                <span className={`text-[10px] font-semibold ${isSelected ? 'text-white/80' : 'text-zinc-500'}`}>
                  {day.monthName}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Slots Section */}
      <div className="space-y-5 border-t border-zinc-200 pt-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-zinc-900" />
            <h3 className="text-sm font-semibold text-zinc-900">{tr('Open time slots', 'ఖాళీ సమయాలు')}</h3>
          </div>

          {/* Legend */}
          <div className="flex items-center gap-3 text-[10px] text-zinc-600 font-semibold">
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-emerald-500" /> {tr('Available', 'ఖాళీ')}
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-amber-500" /> {tr('Fast Filling', 'కొన్నే')}
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-zinc-300" /> {tr('Booked Out', 'నిండింది')}
            </span>
          </div>
        </div>

        {!partnerId ? (
          <p className="rounded-xl bg-zinc-100 p-3 text-xs font-medium text-zinc-600">
            {tr('Choose a centre first to see its open times.', 'ఖాళీ సమయాలు చూడటానికి ముందు కేంద్రం ఎంచుకోండి.')}
          </p>
        ) : loading ? (
          <p className="text-xs font-medium text-zinc-600">{tr(`Loading ${partnerName}'s open times…`, `${partnerName}: ఖాళీ సమయాలు వస్తున్నాయి…`)}</p>
        ) : centreGone ? (
          <div className="flex flex-col gap-3 rounded-xl bg-amber-50 p-3 text-xs font-medium text-amber-800 sm:flex-row sm:items-center sm:justify-between">
            <span className="flex items-start gap-2">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              {tr(`${partnerName} is no longer available on ApplyFields. Please choose another centre.`, `${partnerName} ఇప్పుడు ApplyFields లో లేదు. వేరే కేంద్రం ఎంచుకోండి.`)}
            </span>
            <Link
              href="/"
              onClick={clearCart}
              className="shrink-0 rounded-lg bg-zinc-900 px-3 py-2 text-center text-xs font-bold text-white hover:bg-zinc-900"
            >
              {tr('Empty cart & choose a centre', 'కార్ట్ ఖాళీ చేసి కేంద్రం ఎంచుకోండి')}
            </Link>
          </div>
        ) : !data ? (
          <p className="rounded-xl bg-amber-50 p-3 text-xs font-medium text-amber-800">
            {tr("Couldn't load open times right now. Please try again in a minute.", 'ఖాళీ సమయాలు ఇప్పుడు రాలేదు. ఒక నిమిషం తర్వాత మళ్ళీ ప్రయత్నించండి.')}
          </p>
        ) : data.isClosed || slots.length === 0 ? (
          <p className="rounded-xl bg-zinc-100 p-3 text-xs font-medium text-zinc-600">
            {/* closedReason comes from the API in English only */}
            {tr(
              `${data.closedReason || `${partnerName} has no open times on this day.`} Please pick another day.`,
              `${data.isClosed ? 'ఆ రోజు కేంద్రం మూసి ఉంటుంది.' : 'ఆ రోజు ఖాళీ సమయాలు లేవు.'} వేరే రోజు ఎంచుకోండి.`,
            )}
          </p>
        ) : (
          PERIODS.filter((p) => slots.some((sl) => sl.period === p.id)).map((p) => (
            <div key={p.id} className="space-y-2">
              <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-600">{p.label}</div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {slots
                  .filter((slot) => slot.period === p.id)
                  .map((slot) => (
                    <SlotCard
                      key={slot.id}
                      slot={slot}
                      isSelected={selectedSlotId === slot.id}
                      onSelect={() => onSelectSlot(slot)}
                    />
                  ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function SlotCard({
  slot,
  isSelected,
  onSelect,
}: {
  slot: TimeSlot;
  isSelected: boolean;
  onSelect: () => void;
}) {
  const { tr } = useLanguage();
  if (!slot.isAvailable) {
    return (
      <div className="flex items-center justify-between p-2.5 rounded-xl border border-zinc-100 bg-zinc-100 opacity-50 cursor-not-allowed text-xs">
        <span className="font-mono text-zinc-400 font-semibold">{slot.time.split('–')[0].trim()}</span>
        <span className="text-[10px] text-zinc-400 font-bold uppercase">{tr('Booked', 'నిండింది')}</span>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={onSelect}
      className={`cut-corner-btn flex items-center justify-between p-2.5 rounded-xl border text-xs transition-all active:scale-95 ${
        isSelected
          ? 'border-zinc-900 bg-zinc-100 text-zinc-900 shadow-sm font-semibold ring-2 ring-zinc-900/20'
          : 'border-zinc-200 bg-white text-zinc-900 hover:border-zinc-900 shadow-sm font-semibold'
      }`}
    >
      <div className="flex items-center gap-1.5 font-mono">
        <Clock className="h-3 w-3 text-zinc-900" />
        <span>{slot.time.split('–')[0].trim()}</span>
      </div>

      <div className="flex items-center gap-1 text-[10px]">
        {slot.remainingCapacity === 1 ? (
          <span className="font-bold text-amber-600 bg-amber-50 px-1.5 py-0.2 rounded-md">
            {tr('1 slot left', '1 మాత్రమే')}
          </span>
        ) : (
          <span className="font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded-md">
            {slot.remainingCapacity} {tr('slots', 'ఖాళీ')}
          </span>
        )}
        {isSelected && <Check className="h-3.5 w-3.5 text-zinc-900" />}
      </div>
    </button>
  );
}
