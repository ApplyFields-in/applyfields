'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Calendar,
  Clock,
  Coffee,
  AlertTriangle,
  Plus,
  RotateCcw,
  Save,
  Power,
  Users,
  Info,
  CalendarX2,
  ArrowRight,
  ShieldCheck,
  ChevronRight,
  X,
} from 'lucide-react';
import type { HolidayOverride, PartnerScheduleMatrix } from '@applyfields/types';
import { apiDelete, apiGet, apiPost, apiPut } from '@/lib/api';
import { usePartnerAuth } from '@/lib/auth-context';
import { DeleteButton, ProgressButton, SuccessCheck } from '@applyfields/ui';

interface DaySchedule {
  dayOfWeek: number; // 0 = Sun, 1 = Mon ... 6 = Sat
  dayName: string;
  isOpen: boolean;
  openTime: string;
  closeTime: string;
  hasBreak: boolean;
  breakStart: string;
  breakEnd: string;
}

const DEFAULT_SCHEDULE: DaySchedule[] = [
  { dayOfWeek: 1, dayName: 'Monday', isOpen: true, openTime: '09:00', closeTime: '20:00', hasBreak: true, breakStart: '13:00', breakEnd: '14:00' },
  { dayOfWeek: 2, dayName: 'Tuesday', isOpen: true, openTime: '09:00', closeTime: '20:00', hasBreak: true, breakStart: '13:00', breakEnd: '14:00' },
  { dayOfWeek: 3, dayName: 'Wednesday', isOpen: true, openTime: '09:00', closeTime: '20:00', hasBreak: true, breakStart: '13:00', breakEnd: '14:00' },
  { dayOfWeek: 4, dayName: 'Thursday', isOpen: true, openTime: '09:00', closeTime: '20:00', hasBreak: true, breakStart: '13:00', breakEnd: '14:00' },
  { dayOfWeek: 5, dayName: 'Friday', isOpen: true, openTime: '09:00', closeTime: '20:00', hasBreak: true, breakStart: '13:00', breakEnd: '14:00' },
  { dayOfWeek: 6, dayName: 'Saturday', isOpen: true, openTime: '09:30', closeTime: '18:00', hasBreak: true, breakStart: '13:00', breakEnd: '14:00' },
  { dayOfWeek: 0, dayName: 'Sunday', isOpen: false, openTime: '10:00', closeTime: '14:00', hasBreak: false, breakStart: '12:00', breakEnd: '13:00' },
];

/** Today in India (YYYY-MM-DD), the calendar the API books against, whatever the laptop's time zone. */
const todayIst = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });

export default function SchedulePage() {
  const { partner } = usePartnerAuth();
  const isOffline = partner?.is_available === false;
  const [schedule, setSchedule] = useState<DaySchedule[]>(DEFAULT_SCHEDULE);
  const [slotDuration, setSlotDuration] = useState<number>(30); // 15, 30, 45, 60 mins
  const [maxConcurrent, setMaxConcurrent] = useState<number>(2); // 1-10
  const [holidayOverrides, setHolidayOverrides] = useState<HolidayOverride[]>([]);
  // "Paused today" is a closure saved for today's date, so it ends by itself at midnight.
  // The Online / Offline switch at the top is the open-ended one; this page never changes it.
  const todayClosure = holidayOverrides.find((h) => h.isClosed && h.date === todayIst());
  const isPausedToday = !!todayClosure;
  const [loaded, setLoaded] = useState(false); // Save stays off until the real hours are in, so defaults can't overwrite them
  const [loadError, setLoadError] = useState<string | null>(null);
  const [holidayBusy, setHolidayBusy] = useState(false);

  // Modals & Feedback
  const [showConfirmEmergency, setShowConfirmEmergency] = useState<boolean>(false);
  const [showAddOverrideModal, setShowAddOverrideModal] = useState<boolean>(false);
  const [newOverrideDate, setNewOverrideDate] = useState<string>('');
  const [newOverrideReason, setNewOverrideReason] = useState<string>('');
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastIsError, setToastIsError] = useState(false);

  // The server is the only copy: citizens' slots and the phone app read the same one.
  useEffect(() => {
    void apiGet<PartnerScheduleMatrix>('/partners/me/schedule').then((res) => {
      if (!res.data) return setLoadError(res.error || 'Please check your connection.');
      const d = res.data;
      setSchedule(
        DEFAULT_SCHEDULE.map((day) => {
          const saved = d.schedule.find((x) => x.dayOfWeek === day.dayOfWeek);
          return saved
            ? { ...day, ...saved, dayName: day.dayName, breakStart: saved.breakStart ?? day.breakStart, breakEnd: saved.breakEnd ?? day.breakEnd }
            : day;
        }),
      );
      setSlotDuration(d.slotDuration);
      setMaxConcurrent(d.maxConcurrent);
      setHolidayOverrides(d.holidayOverrides.filter((h) => h.date >= todayIst()));
      setLoaded(true);
    });
  }, []);

  function showToast(msg: string, isError = false) {
    setToastMessage(msg);
    setToastIsError(isError);
    setTimeout(() => setToastMessage(null), isError ? 6000 : 3500);
  }

  // Handle Day Toggle
  function handleDayToggle(index: number) {
    setSchedule((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, isOpen: !item.isOpen } : item))
    );
  }

  // Handle Field Update
  function handleDayFieldChange<K extends keyof DaySchedule>(index: number, field: K, val: DaySchedule[K]) {
    setSchedule((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, [field]: val } : item))
    );
  }

  // Copy Monday to Weekdays
  function handleCopyMondayToWeekdays() {
    const monday = schedule.find((s) => s.dayOfWeek === 1);
    if (!monday) return;
    setSchedule((prev) =>
      prev.map((item) => {
        if (item.dayOfWeek >= 1 && item.dayOfWeek <= 5) {
          return {
            ...item,
            isOpen: monday.isOpen,
            openTime: monday.openTime,
            closeTime: monday.closeTime,
            hasBreak: monday.hasBreak,
            breakStart: monday.breakStart,
            breakEnd: monday.breakEnd,
          };
        }
        return item;
      })
    );
    showToast('Applied Monday schedule to Tuesday – Friday!');
  }

  /** Saves a closed day at once; it doesn't wait for Save Schedule. Returns the error, or null when saved. */
  async function saveClosure(date: string, reason: string): Promise<string | null> {
    setHolidayBusy(true);
    const res = await apiPost<HolidayOverride>('/partners/me/overrides', { date, reason, isClosed: true });
    setHolidayBusy(false);
    if (!res.data) return res.error || 'please try again.';
    const added = res.data;
    // One entry per date: adding the same date again updates it.
    setHolidayOverrides((prev) => [...prev.filter((h) => h.date !== added.date), added].sort((a, b) => a.date.localeCompare(b.date)));
    return null;
  }

  async function deleteClosure(id: string): Promise<string | null> {
    setHolidayBusy(true);
    const res = await apiDelete<{ success: boolean }>(`/partners/me/overrides/${id}`);
    setHolidayBusy(false);
    if (!res.data) return res.error || 'please try again.';
    setHolidayOverrides((prev) => prev.filter((h) => h.id !== id));
    return null;
  }

  async function handleAddOverride() {
    if (!newOverrideDate) {
      showToast('Pick a date for the holiday first.', true);
      return;
    }
    const error = await saveClosure(newOverrideDate, newOverrideReason.trim() || 'Holiday Closure');
    if (error) return showToast(`Could not add the holiday: ${error}`, true);
    setNewOverrideDate('');
    setNewOverrideReason('');
    setShowAddOverrideModal(false);
    showToast('Holiday added. Citizens cannot book that day.');
  }

  async function handleRemoveOverride(id: string) {
    const error = await deleteClosure(id);
    if (error) return showToast(`Could not remove the holiday: ${error}`, true);
    showToast('Holiday removed.');
  }

  // Pause or resume today. The message appears only after the server has saved it.
  async function togglePauseToday() {
    const error = todayClosure?.id
      ? await deleteClosure(todayClosure.id)
      : await saveClosure(todayIst(), 'Bookings paused for today');
    setShowConfirmEmergency(false);
    if (error) return showToast(`Could not ${isPausedToday ? 'resume' : 'pause'} bookings: ${error}`, true);
    if (!isPausedToday) return showToast('Bookings are paused for today.');
    showToast(isOffline ? 'Pause removed, but your centre is still Offline.' : 'Bookings are open again for today.');
  }

  // Save weekly hours, slot length and capacity
  async function handleSaveSchedule() {
    setIsSaving(true);
    const res = await apiPut<PartnerScheduleMatrix>('/partners/me/schedule', { schedule, slotDuration, maxConcurrent });
    setSaveFailed(!res.data);
    setIsSaving(false);
    if (!res.data) return showToast(`Schedule not saved: ${res.error || 'please try again.'}`, true);
    showToast('Weekly schedule & slot configuration saved successfully!');
  }

  // Calculate Daily Estimated Slots
  const totalOpenDays = schedule.filter((s) => s.isOpen).length;
  const sampleOpenDay = schedule.find((s) => s.isOpen && s.dayOfWeek === 1) || schedule[0];
  const openHours = 11; // 09:00 to 20:00 minus 1 hr break approx
  const estimatedSlotsPerDay = Math.floor((openHours * 60) / slotDuration);
  const estimatedCapacityPerDay = estimatedSlotsPerDay * maxConcurrent;

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-16">
      {/* Toast Banner */}
      {toastMessage && (
        <div role="status" className="fixed bottom-6 right-6 z-[60] flex items-center gap-2 rounded-2xl border border-zinc-300 bg-white px-5 py-3 text-sm font-semibold text-zinc-900 shadow-xs shadow-none backdrop-blur-md animate-in fade-in slide-in-from-bottom-2">
          {toastIsError ? (
            <AlertTriangle className="size-5 shrink-0 text-red-600" />
          ) : (
            <SuccessCheck key={toastMessage} size={20} className="text-zinc-900 shrink-0" />
          )}
          <span>{toastMessage}</span>
        </div>
      )}

      {loadError && (
        <div role="alert" className="flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <AlertTriangle className="size-5 shrink-0" />
          <p>
            Could not load your saved hours, so the times below are not yours. {loadError}{' '}
            <button type="button" onClick={() => window.location.reload()} className="font-bold underline">
              Try again
            </button>
          </p>
        </div>
      )}

      {/* Header & Emergency Pause Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-200 pb-6">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-zinc-300 bg-[#F5F5F5] px-3 py-1 text-xs font-semibold text-zinc-900 mb-2">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Partner Capacity &amp; Operating Engine</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-zinc-900 tracking-tight">
            Operating Hours & Slot Scheduling
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 mt-1">
            Configure weekly working shifts, citizen arrival windows, and appointment limits on <span className="text-zinc-900 font-mono">service.applyfields.com</span>.
          </p>
        </div>

        {/* Emergency Toggle Pill */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setShowConfirmEmergency(true)}
            disabled={!loaded || holidayBusy}
            className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-bold transition shadow-sm disabled:opacity-50 ${
              isPausedToday
                ? 'border border-rose-500/40 bg-rose-100/80 text-rose-700 hover:bg-rose-500/30'
                : 'border border-amber-500/30 bg-amber-50 text-amber-800 hover:bg-amber-100/80'
            }`}
          >
            <Power className="h-4 w-4" />
            <span>
              {isPausedToday ? 'Bookings Paused for Today' : 'Pause Bookings Today'}
            </span>
          </button>

          <ProgressButton
            type="button"
            onClick={handleSaveSchedule}
            busy={isSaving}
            failed={saveFailed}
            busyLabel="Saving…"
            doneLabel="Saved"
            disabled={!loaded}
            className={`inline-flex min-w-36 items-center justify-center rounded-2xl bg-zinc-900 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-zinc-800 active:scale-95 ${loaded ? '' : 'opacity-50'}`}
          >
            <Save className="h-4 w-4" /> Save Schedule
          </ProgressButton>
        </div>
      </div>

      {/* Emergency Pause Notice if Active */}
      {isPausedToday && (
        <div className="rounded-2xl border border-rose-500/40 bg-rose-50 p-4 text-xs text-rose-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <AlertTriangle className="h-5 w-5 text-rose-600 shrink-0" />
            <div>
              <p className="font-bold text-rose-900">Center Is Temporarily Paused For Today</p>
              <p className="text-rose-700 text-[11px] mt-0.5">
                Citizens cannot book a slot for today. Bookings open again by themselves tomorrow.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void togglePauseToday()}
            disabled={holidayBusy}
            className="rounded-xl bg-rose-500 px-3.5 py-1.5 font-bold text-white hover:bg-rose-400 text-xs shrink-0 disabled:opacity-50"
          >
            Resume Today
          </button>
        </div>
      )}

      {/* Top 3 Quick Setting Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {/* Slot Interval */}
        <div className="rounded-2xl border border-zinc-200 bg-white p-5 backdrop-blur-sm">
          <div className="flex items-center justify-between text-xs text-zinc-500 font-semibold">
            <span className="flex items-center gap-1.5 text-zinc-700">
              <Clock className="h-4 w-4 text-zinc-900" /> Slot Duration
            </span>
            <span className="font-mono text-zinc-900 font-bold">{slotDuration} Mins</span>
          </div>
          <p className="text-[11px] text-zinc-500 mt-1">Arrival window per citizen booking</p>
          <div className="grid grid-cols-4 gap-1.5 mt-3">
            {[15, 30, 45, 60].map((mins) => (
              <button
                key={mins}
                type="button"
                onClick={() => setSlotDuration(mins)}
                className={`rounded-xl py-1.5 text-xs font-bold transition ${
                  slotDuration === mins
                    ? 'bg-zinc-900 text-white shadow-sm'
                    : 'bg-[#F5F5F5] text-zinc-700 hover:bg-[#EAEAEA]'
                }`}
              >
                {mins}m
              </button>
            ))}
          </div>
        </div>

        {/* Max Concurrent Visitors */}
        <div className="rounded-2xl border border-zinc-200 bg-white p-5 backdrop-blur-sm">
          <div className="flex items-center justify-between text-xs text-zinc-500 font-semibold">
            <span className="flex items-center gap-1.5 text-zinc-700">
              <Users className="h-4 w-4 text-zinc-900" /> Max Concurrency
            </span>
            <span className="font-mono text-zinc-900 font-bold">{maxConcurrent} Citizens</span>
          </div>
          <p className="text-[11px] text-zinc-500 mt-1">Simultaneous candidates per slot</p>
          <div className="flex items-center justify-between mt-3 bg-[#F7F7F7] rounded-xl px-3 py-1.5 border border-zinc-200">
            <button
              type="button"
              onClick={() => setMaxConcurrent(Math.max(1, maxConcurrent - 1))}
              className="h-7 w-7 rounded-lg bg-[#F5F5F5] text-zinc-900 hover:bg-[#EAEAEA] font-bold"
            >
              -
            </button>
            <span className="text-sm font-bold text-zinc-900">{maxConcurrent} per window</span>
            <button
              type="button"
              onClick={() => setMaxConcurrent(Math.min(10, maxConcurrent + 1))}
              className="h-7 w-7 rounded-lg bg-[#F5F5F5] text-zinc-900 hover:bg-[#EAEAEA] font-bold"
            >
              +
            </button>
          </div>
        </div>

        {/* Capacity Summary */}
        <div className="rounded-2xl border border-zinc-200 bg-white p-5 backdrop-blur-sm">
          <div className="flex items-center justify-between text-xs text-zinc-500 font-semibold">
            <span className="flex items-center gap-1.5 text-zinc-700">
              <ShieldCheck className="h-4 w-4 text-zinc-900" /> Center Capacity
            </span>
            <span className="font-mono text-zinc-900 font-bold">{totalOpenDays} Days/Wk</span>
          </div>
          <p className="text-[11px] text-zinc-500 mt-1">Automatic slot generation</p>
          <div className="mt-2.5 space-y-1 text-xs">
            <div className="flex justify-between text-zinc-700 font-medium">
              <span>Slots per shift:</span>
              <span className="font-mono text-zinc-900 font-bold">~{estimatedSlotsPerDay} slots</span>
            </div>
            <div className="flex justify-between text-zinc-900 font-bold">
              <span>Daily Max Capacity:</span>
              <span className="font-mono">~{estimatedCapacityPerDay} Citizens</span>
            </div>
          </div>
        </div>
      </div>

      {/* Weekly Shift Matrix Editor */}
      <div className="rounded-3xl border border-zinc-200 bg-white p-6 sm:p-8 backdrop-blur-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-200 pb-4">
          <div>
            <h2 className="text-lg font-bold text-zinc-900 flex items-center gap-2">
              <Calendar className="h-5 w-5 text-zinc-900" />
              Weekly Operating Schedule (Mon – Sun)
            </h2>
            <p className="text-xs text-zinc-500 mt-0.5">
              Specify your opening hours, closing hours, and optional lunch break for each day.
            </p>
          </div>
          <button
            type="button"
            onClick={handleCopyMondayToWeekdays}
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-[#F5F5F5] px-3.5 py-2 text-xs font-semibold text-zinc-900 hover:bg-[#EAEAEA] transition"
          >
            <RotateCcw className="h-3.5 w-3.5 text-zinc-900" />
            <span>Copy Mon hours to Tue–Fri</span>
          </button>
        </div>

        {/* Days List */}
        <div className="space-y-3">
          {schedule.map((day, idx) => (
            <div
              key={day.dayOfWeek}
              className={`rounded-2xl border p-4 transition-all ${
                day.isOpen
                  ? 'border-zinc-200 bg-[#F5F5F5]'
                  : 'border-zinc-200 bg-[#F5F5F5] opacity-70'
              }`}
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                {/* Day Name & Toggle */}
                <div className="flex items-center gap-3 w-40">
                  <button
                    type="button"
                    onClick={() => handleDayToggle(idx)}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                      day.isOpen ? 'bg-zinc-900' : 'bg-[#EAEAEA]'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                        day.isOpen ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                  <span className={`text-sm font-bold ${day.isOpen ? 'text-zinc-900' : 'text-zinc-400'}`}>
                    {day.dayName}
                  </span>
                </div>

                {/* Hours Controls if Open */}
                {day.isOpen ? (
                  <div className="flex flex-wrap items-center gap-4 text-xs">
                    {/* Shift Times */}
                    <div className="flex items-center gap-2">
                      <span className="text-zinc-500 font-medium">Shift:</span>
                      <input
                        type="time"
                        value={day.openTime}
                        onChange={(e) => handleDayFieldChange(idx, 'openTime', e.target.value)}
                        className="rounded-xl border border-zinc-200 bg-white px-2.5 py-1.5 font-mono text-zinc-900 text-xs outline-none focus:border-zinc-300"
                      />
                      <span className="text-zinc-400">to</span>
                      <input
                        type="time"
                        value={day.closeTime}
                        onChange={(e) => handleDayFieldChange(idx, 'closeTime', e.target.value)}
                        className="rounded-xl border border-zinc-200 bg-white px-2.5 py-1.5 font-mono text-zinc-900 text-xs outline-none focus:border-zinc-300"
                      />
                    </div>

                    {/* Break Toggle & Times */}
                    <div className="flex items-center gap-2 border-l border-zinc-200 pl-4">
                      <button
                        type="button"
                        onClick={() => handleDayFieldChange(idx, 'hasBreak', !day.hasBreak)}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-2 py-1 font-semibold text-[11px] transition ${
                          day.hasBreak
                            ? 'bg-zinc-100 text-zinc-900'
                            : 'bg-[#F5F5F5] text-zinc-500 hover:text-zinc-900'
                        }`}
                      >
                        <Coffee className="h-3 w-3" />
                        <span>{day.hasBreak ? 'Break: Active' : 'No Break'}</span>
                      </button>

                      {day.hasBreak && (
                        <div className="flex items-center gap-1.5">
                          <input
                            type="time"
                            value={day.breakStart}
                            onChange={(e) => handleDayFieldChange(idx, 'breakStart', e.target.value)}
                            className="rounded-xl border border-zinc-200 bg-white px-2 py-1 font-mono text-zinc-900 text-xs outline-none focus:border-zinc-300"
                          />
                          <span className="text-zinc-400">–</span>
                          <input
                            type="time"
                            value={day.breakEnd}
                            onChange={(e) => handleDayFieldChange(idx, 'breakEnd', e.target.value)}
                            className="rounded-xl border border-zinc-200 bg-white px-2 py-1 font-mono text-zinc-900 text-xs outline-none focus:border-zinc-300"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="text-xs text-zinc-400 font-semibold italic">
                    Closed all day — no booking slots will be generated.
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Holiday Overrides & Blackouts Section */}
      <div className="rounded-3xl border border-zinc-200 bg-white p-6 sm:p-8 backdrop-blur-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-200 pb-4">
          <div>
            <h2 className="text-lg font-bold text-zinc-900 flex items-center gap-2">
              <CalendarX2 className="h-5 w-5 text-amber-700" />
              Holiday Blackouts & Special Closures
            </h2>
            <p className="text-xs text-zinc-500 mt-0.5">
              Block booking slots on national holidays, festivals, or scheduled store renovations.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAddOverrideModal(true)}
            disabled={!loaded}
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-white hover:bg-amber-400 transition"
          >
            <Plus className="h-4 w-4" />
            <span>Add Holiday Blackout</span>
          </button>
        </div>

        {holidayOverrides.length === 0 ? (
          <div className="p-8 text-center text-xs text-zinc-500 border border-dashed border-zinc-200 rounded-2xl">
            {loaded ? 'No upcoming holidays. Regular weekly shifts apply every week.' : loadError ? 'Your holidays could not be loaded.' : 'Loading your holidays…'}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {holidayOverrides.map((hol) => (
              <div
                key={hol.id}
                className="flex items-center justify-between rounded-2xl border border-zinc-200 bg-[#F7F7F7] p-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-amber-700">{hol.date}</span>
                    <span className="rounded-full bg-rose-100/80 px-2 py-0.5 text-[10px] font-bold text-rose-600">
                      Closed
                    </span>
                  </div>
                  <p className="text-xs font-medium text-zinc-900 mt-1">{hol.reason}</p>
                </div>
                <DeleteButton label="Remove" aria-label={`Remove holiday on ${hol.date}`} disabled={holidayBusy} onClick={() => hol.id && void handleRemoveOverride(hol.id)} />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Confirmation Modal for Emergency Toggle */}
      {showConfirmEmergency && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#F7F7F7] p-4 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md rounded-3xl border border-zinc-200 bg-white p-6 shadow-xs space-y-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100/80 text-amber-700">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-zinc-900">
              {isPausedToday ? 'Resume Bookings Today?' : 'Pause All Bookings Today?'}
            </h3>
            <p className="text-xs text-zinc-700 leading-relaxed">
              {isPausedToday
                ? "Citizens will be able to book today's remaining slots again."
                : 'Citizens will not be able to book any more slots for today. Bookings you already have stay in your queue, and tomorrow opens as usual.'}
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowConfirmEmergency(false)}
                className="rounded-xl border border-zinc-200 bg-[#F5F5F5] px-4 py-2 text-xs font-semibold text-zinc-700 hover:bg-[#EAEAEA]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void togglePauseToday()}
                disabled={holidayBusy}
                className="rounded-xl bg-amber-500 px-5 py-2 text-xs font-bold text-white hover:bg-amber-400 disabled:opacity-50"
              >
                {holidayBusy ? 'Saving...' : 'Confirm'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Add Holiday Override */}
      {showAddOverrideModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#F7F7F7] p-4 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md rounded-3xl border border-zinc-200 bg-white p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-200 pb-3">
              <h3 className="text-base font-bold text-zinc-900 flex items-center gap-2">
                <CalendarX2 className="h-4 w-4 text-amber-700" />
                Add Holiday Blackout
              </h3>
              <button
                type="button"
                onClick={() => setShowAddOverrideModal(false)}
                className="text-zinc-500 hover:text-zinc-900 text-xs"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-zinc-500 font-semibold mb-1">Blackout Date</label>
                <input
                  type="date"
                  value={newOverrideDate}
                  onChange={(e) => setNewOverrideDate(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 bg-[#F7F7F7] px-3 py-2 text-zinc-900 outline-none focus:border-amber-400 font-mono text-xs"
                />
              </div>

              <div>
                <label className="block text-zinc-500 font-semibold mb-1">Reason / Festival Name</label>
                <input
                  type="text"
                  placeholder="e.g. Diwali, Sankranti, Shop Renovation..."
                  value={newOverrideReason}
                  onChange={(e) => setNewOverrideReason(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 bg-[#F7F7F7] px-3 py-2 text-zinc-900 outline-none focus:border-amber-400 text-xs"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-zinc-200">
              <button
                type="button"
                onClick={() => setShowAddOverrideModal(false)}
                className="rounded-xl border border-zinc-200 bg-[#F5F5F5] px-4 py-2 text-xs font-semibold text-zinc-700 hover:bg-[#EAEAEA]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void handleAddOverride()}
                disabled={holidayBusy}
                className="rounded-xl bg-amber-500 px-5 py-2 text-xs font-bold text-white hover:bg-amber-400"
              >
                Add Blackout
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
