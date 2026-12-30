'use client';

import { useState, useEffect } from 'react';
import {
  FileCheck2,
  Clock,
  Phone,
  MessageSquare,
  Search,
  Calendar,
  CheckCircle2,
  XCircle,
  Eye,
  Download,
  AlertCircle,
  User,
  Filter,
  ArrowRight,
  ChevronRight,
  ExternalLink,
  Copy,
  Check,
} from 'lucide-react';
import { listPartnerBookings, sharedDocumentUrl, updatePartnerBookingStatus } from '@/lib/api';
import { buildBookingCopyFields } from '@/lib/booking-copy-fields';
import { BoyArt, OtpInput, type OtpStatus, SuccessCheck } from '@applyfields/ui';

export type BookingStatus = 'scheduled' | 'arrived' | 'needs_fix' | 'completed' | 'cancelled';


/** A locker document the citizen shared for this booking. The file opens via a 10-minute signed link. */
export interface BookingDocument {
  shareId: string;
  name: string;
  kind: 'pdf' | 'image' | 'file';
  size: string;
}

export interface CitizenBooking {
  id: string;
  /** Why the job was sent back to the citizen (needs_fix only). */
  fixReason?: string;
  token: string;
  citizenName: string;
  citizenPhone: string;
  serviceTitle: string;
  serviceCategory: string;
  fee: number;
  paymentMode: 'online' | 'pay_at_counter';
  isPaid: boolean;
  slotDate: string; // YYYY-MM-DD
  slotTime: string; // e.g. "10:30 AM - 11:00 AM"
  status: BookingStatus;
  notes?: string;
  documents: BookingDocument[];
  createdAt: string;
}


export default function BookingsPage() {
  const [bookings, setBookings] = useState<CitizenBooking[]>([]);
  const [loadState, setLoadState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [activeTab, setActiveTab] = useState<'today' | 'upcoming' | 'completed' | 'cancelled'>('today');
  const [searchQuery, setSearchQuery] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  // ?booking=<id> (from the dashboard queue): open that booking's tab and scroll to it.
  const [focusId, setFocusId] = useState<string | null>(null);

  const [openingDoc, setOpeningDoc] = useState<string | null>(null);

  /** Open the shared file in a new tab (view there, or print with the browser's own Print). */
  async function openDocument(bookingId: string, doc: BookingDocument) {
    // Open the tab now (inside the click) so pop-up blockers allow it, then point it at the signed link.
    const tab = window.open('', '_blank');
    setOpeningDoc(doc.shareId);
    const res = await sharedDocumentUrl(bookingId, doc.shareId);
    setOpeningDoc(null);
    if (res.data?.url && tab) {
      tab.opener = null;
      tab.location.href = res.data.url;
    } else {
      tab?.close();
      showToast(res.error || 'Could not open the document. The citizen may have removed it.');
    }
  }

  // Complete Receipt Modal
  const [completingBooking, setCompletingBooking] = useState<CitizenBooking | null>(null);
  const [startingBooking, setStartingBooking] = useState<CitizenBooking | null>(null);
  const [startCodeInput, setStartCodeInput] = useState('');
  const [startCodeError, setStartCodeError] = useState<string | null>(null);
  const [startPhase, setStartPhase] = useState<OtpStatus>('idle');
  const [completionAckNumber, setCompletionAckNumber] = useState('');

  // Split-Screen Form-Filling Assistant Modal
  const [fillingBooking, setFillingBooking] = useState<CitizenBooking | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const fillingCopyFields = fillingBooking ? buildBookingCopyFields(fillingBooking) : [];

  function copyField(fieldKey: string, val: string) {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      void navigator.clipboard.writeText(val).catch(() => {});
      setCopiedField(fieldKey);
      setTimeout(() => setCopiedField(null), 1800);
    }
  }

  // Real bookings only (GET /bookings/partner/inbox). No sample or saved-in-browser fallback.
  useEffect(() => {
    listPartnerBookings()
      .then((res) => {
        if (!res.data) {
          setLoadState('error');
          return;
        }
        setBookings(
          res.data.items.map((b) => ({
            id: b.id,
            token: `AF-${b.id.slice(0, 8).toUpperCase()}`,
            citizenName:
              b.user_note?.match(/(?:Name|Applicant):\s*([^;]+)/i)?.[1]?.trim() || 'Citizen',
            // The citizen's own number from their booking note (partner_phone is the CENTRE's number).
            citizenPhone: b.user_note?.match(/Contact:\s*([^;]+)/i)?.[1]?.trim() || '',
            serviceTitle: b.service_name || 'Service request',
            serviceCategory: 'Assistance',
            fee: (b.final_paise ?? b.quoted_paise ?? 0) / 100,
            paymentMode: 'pay_at_counter',
            isPaid: b.status === 'completed',
            // Local date (YYYY-MM-DD) so "today" matches the counter's day, not UTC.
            // Walk-ins have no slot: they belong to the day they were entered.
            slotDate: new Date(b.appointment_at ?? b.created_at).toLocaleDateString('en-CA'),
            slotTime: b.appointment_at
              ? new Date(b.appointment_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
              : 'Walk-in',
            fixReason: b.status === 'needs_fix' ? b.partner_note || undefined : undefined,
            status: (b.status === 'in_progress'
              ? 'arrived'
              : b.status === 'accepted' || b.status === 'new'
                ? 'scheduled'
                : b.status === 'rejected'
                  ? 'cancelled'
                  : b.status) as BookingStatus,
            notes: b.user_note || undefined,
            documents: (b.shared_documents ?? []).map((d) => ({
              shareId: d.share_id,
              name: d.title || d.file_name || d.document_type_code.replace(/_/g, ' '),
              kind: d.mime_type === 'application/pdf' ? 'pdf' : d.mime_type?.startsWith('image/') ? 'image' : 'file',
              size: d.size_bytes ? `${Math.max(1, Math.round(d.size_bytes / 1024))} KB` : '',
            })),
            createdAt: b.created_at,
          })),
        );
        setLoadState('ready');

        const focus = new URLSearchParams(window.location.search).get('booking');
        const hit = focus ? res.data.items.find((b) => b.id === focus) : undefined;
        if (hit) {
          const day = new Date(hit.appointment_at ?? hit.created_at).toLocaleDateString('en-CA');
          setActiveTab(
            hit.status === 'completed'
              ? 'completed'
              : hit.status === 'cancelled' || hit.status === 'rejected'
                ? 'cancelled'
                : day > new Date().toLocaleDateString('en-CA')
                  ? 'upcoming'
                  : 'today',
          );
          setFocusId(hit.id);
        }
      })
      .catch(() => setLoadState('error'));
  }, []);

  useEffect(() => {
    if (focusId) document.getElementById(`booking-${focusId}`)?.scrollIntoView({ block: 'center' });
  }, [focusId, activeTab]);

  /** Save to the API first; only change the screen if it worked. */
  async function applyStatus(id: string, input: Parameters<typeof updatePartnerBookingStatus>[1], local: Partial<CitizenBooking>, ok: string) {
    const res = await updatePartnerBookingStatus(id, input);
    if (!res.data) {
      showToast(res.error || 'Could not update the booking. Please try again.');
      return false;
    }
    setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, ...local } : b)));
    showToast(ok);
    return true;
  }

  function showToast(msg: string) {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  }

  // Mark Arrived = start the booking with the citizen's 4-digit start code (shown in their app).
  async function handleStartWithCode() {
    if (!startingBooking) return;
    const code = startCodeInput.trim();
    if (!/^\d{4}$/.test(code)) {
      setStartCodeError('Enter the 4 digits from the citizen’s app.');
      return;
    }
    setStartCodeError(null);
    setStartPhase('checking');
    const res = await updatePartnerBookingStatus(startingBooking.id, {
      status: 'in_progress',
      start_code: code,
      partner_note: 'Citizen arrived at counter (start code checked)',
    });
    if (!res.data) {
      setStartPhase('idle');
      setStartCodeError(res.error || 'Could not start the booking. Please try again.');
      return;
    }
    const id = startingBooking.id;
    setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status: 'arrived' } : b)));
    setStartPhase('success');
    await new Promise((r) => setTimeout(r, 900)); // let the operator see it matched
    setStartPhase('idle');
    setStartingBooking(null);
    setStartCodeInput('');
    setStartCodeError(null);
    showToast('Code matched. Work started.');
  }

  // 1-Click Action: Mark Completed
  async function handleConfirmComplete() {
    if (!completingBooking) return;
    const ack = completionAckNumber.trim();
    const done = await applyStatus(
      completingBooking.id,
      { status: 'completed', partner_note: ack ? `Govt Ack #: ${ack}` : 'Completed at desk' },
      { status: 'completed', isPaid: true, notes: ack ? `${completingBooking.notes || ''} [Govt Ack #: ${ack}]` : completingBooking.notes },
      'Marked completed. The citizen is notified.',
    );
    if (done) {
      setCompletingBooking(null);
      setCompletionAckNumber('');
    }
  }

  // Sent back to fix → the citizen fixed the documents, so work continues (no start code needed again).
  function handleReopen(id: string) {
    void applyStatus(
      id,
      { status: 'in_progress', partner_note: 'Documents fixed, filing resumed' },
      { status: 'arrived', fixReason: undefined },
      'Reopened. You can finish the job now.',
    );
  }

  // 1-Click Action: Cancel
  function handleCancel(id: string) {
    if (!confirm('Are you sure you want to cancel this citizen appointment?')) return;
    void applyStatus(
      id,
      { status: 'cancelled', cancelled_reason: 'Cancelled by partner operator' },
      { status: 'cancelled' },
      'Booking cancelled.',
    );
  }

  // Filter Bookings
  const todayStr = new Date().toLocaleDateString('en-CA'); // local YYYY-MM-DD
  const filteredBookings = bookings.filter((b) => {
    // Tab filter
    if (activeTab === 'today') {
      if (b.slotDate !== todayStr || b.status === 'completed' || b.status === 'cancelled') return false;
    } else if (activeTab === 'upcoming') {
      if (b.slotDate <= todayStr || b.status === 'completed' || b.status === 'cancelled') return false;
    } else if (activeTab === 'completed') {
      if (b.status !== 'completed') return false;
    } else if (activeTab === 'cancelled') {
      if (b.status !== 'cancelled') return false;
    }

    // Search query
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      b.citizenName.toLowerCase().includes(q) ||
      b.citizenPhone.includes(q) ||
      b.token.toLowerCase().includes(q) ||
      b.serviceTitle.toLowerCase().includes(q);

    return matchesSearch;
  });

  const todayCount = bookings.filter(
    (b) => b.slotDate === todayStr && b.status !== 'completed' && b.status !== 'cancelled'
  ).length;

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-16">
      {/* Toast Notice */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-xl border border-zinc-200 bg-zinc-900 px-4 py-2.5 text-xs font-semibold text-white shadow-sm animate-in fade-in slide-in-from-bottom-2">
          <SuccessCheck key={toastMessage} size={18} className="text-white shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Header & Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-200 pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-zinc-900 tracking-tight">
            Bookings
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 mt-1">
            Scheduled appointments from <span className="font-mono text-zinc-700">service.applyfields.com</span> with pre-filled forms and shared documents.
          </p>
        </div>

        {/* Search */}
        <div className="relative w-full md:w-72">
          <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-zinc-400" />
          <input
            type="text"
            placeholder="Search by name, phone, or token..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-lg border border-zinc-200 bg-[#F7F7F7] pl-10 pr-4 py-2 text-xs text-zinc-900 placeholder:text-zinc-400 outline-none focus:border-zinc-400 transition"
          />
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-zinc-200 pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('today')}
          className={`flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
            activeTab === 'today'
              ? 'bg-zinc-900 text-white'
              : 'bg-[#F5F5F5] text-zinc-600 hover:bg-[#EAEAEA] hover:text-zinc-900'
          }`}
        >
          <span>Today</span>
          <span
            className={`rounded px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${
              activeTab === 'today' ? 'bg-white text-zinc-900' : 'bg-white text-zinc-600'
            }`}
          >
            {todayCount}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('upcoming')}
          className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
            activeTab === 'upcoming'
              ? 'bg-zinc-900 text-white'
              : 'bg-[#F5F5F5] text-zinc-600 hover:bg-[#EAEAEA] hover:text-zinc-900'
          }`}
        >
          Upcoming
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('completed')}
          className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
            activeTab === 'completed'
              ? 'bg-zinc-900 text-white'
              : 'bg-[#F5F5F5] text-zinc-600 hover:bg-[#EAEAEA] hover:text-zinc-900'
          }`}
        >
          Completed
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('cancelled')}
          className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
            activeTab === 'cancelled'
              ? 'bg-zinc-900 text-white'
              : 'bg-[#F5F5F5] text-zinc-600 hover:bg-[#EAEAEA] hover:text-zinc-900'
          }`}
        >
          Cancelled
        </button>
      </div>

      {/* Bookings Queue Cards */}
      {loadState === 'loading' ? (
        <p className="text-sm text-zinc-500">Loading your bookings…</p>
      ) : loadState === 'error' ? (
        <div className="rounded-xl border border-zinc-300 bg-[#F7F7F7] p-6 text-sm text-zinc-800">
          Couldn&apos;t load your bookings. Check your internet and refresh the page.
        </div>
      ) : filteredBookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-200 bg-[#FAFAFA] p-12 text-center space-y-3">
          <BoyArt pose="no-bookings" />
          <h3 className="text-sm font-semibold text-zinc-900">No Bookings Found</h3>
          <p className="text-xs text-zinc-500 max-w-sm mx-auto">
            {activeTab === 'today'
              ? 'No more pending bookings scheduled for today. New reservations from citizens will appear automatically.'
              : 'No appointments listed under this filter.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredBookings.map((booking) => (
            <div
              key={booking.id}
              id={`booking-${booking.id}`}
              className={`scroll-mt-20 rounded-2xl border p-5 transition-all ${
                booking.id === focusId ? 'ring-2 ring-zinc-900 ring-offset-2 ' : ''
              }${
                booking.status === 'arrived'
                  ? 'border-zinc-900 bg-[#FAFAFA]'
                  : booking.status === 'completed'
                  ? 'border-zinc-200 bg-[#F7F7F7] opacity-80'
                  : 'border-zinc-200 bg-white hover:border-zinc-300'
              }`}
            >
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
                {/* Left: Time & Citizen Info */}
                <div className="min-w-0 flex-1 space-y-3">
                  {/* Status & Slot Time Badge */}
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="flex items-center gap-1.5 rounded-md bg-[#F5F5F5] border border-zinc-200 px-2.5 py-1 font-mono text-xs font-semibold text-zinc-900">
                      <Clock className="h-3.5 w-3.5 text-zinc-500" />
                      {booking.slotTime}
                    </span>

                    {booking.status === 'arrived' && (
                      <span className="rounded-md bg-zinc-900 px-2 py-0.5 text-[11px] font-semibold text-white">
                        Arrived
                      </span>
                    )}

                    {booking.status === 'scheduled' && (
                      <span className="rounded-md border border-zinc-200 bg-white px-2 py-0.5 text-[11px] font-medium text-zinc-700">
                        Scheduled
                      </span>
                    )}

                    {booking.status === 'needs_fix' && (
                      <span className="rounded-md border border-zinc-300 bg-[#F5F5F5] px-2 py-0.5 text-[11px] font-semibold text-zinc-800">
                        Sent back to fix
                      </span>
                    )}

                    {booking.status === 'completed' && (
                      <span className="rounded-md border border-zinc-200 bg-white px-2 py-0.5 text-[11px] font-medium text-zinc-600">
                        Completed
                      </span>
                    )}

                    {booking.status === 'cancelled' && (
                      <span className="rounded-md border border-zinc-200 bg-white px-2 py-0.5 text-[11px] font-medium text-zinc-500">
                        Cancelled
                      </span>
                    )}

                    <span className="font-mono text-xs text-zinc-400">#{booking.token}</span>
                  </div>

                  {/* Citizen Name & Phone */}
                  <div>
                    <h3 className="text-base font-bold text-zinc-900 flex items-center gap-2">
                      <User className="h-4 w-4 text-zinc-500" />
                      {booking.citizenName}
                    </h3>
                    {booking.citizenPhone && (
                      <div className="flex flex-wrap items-center gap-3 mt-1 text-xs text-zinc-500 font-mono">
                        <span>{booking.citizenPhone}</span>
                        <a
                          href={`tel:${booking.citizenPhone}`}
                          className="text-zinc-700 hover:text-zinc-900 flex items-center gap-1 font-sans font-semibold"
                        >
                          <Phone className="h-3 w-3" /> Call
                        </a>
                        <a
                          href={`https://wa.me/${booking.citizenPhone.replace(/[^0-9]/g, '')}`}
                          target="_blank"
                          rel="noreferrer"
                          className="text-zinc-700 hover:text-zinc-900 flex items-center gap-1 font-sans font-semibold"
                        >
                          <MessageSquare className="h-3 w-3" /> WhatsApp
                        </a>
                      </div>
                    )}
                  </div>

                  {/* Booked Service & Payment Status */}
                  <div className="min-w-0 rounded-xl border border-zinc-200 bg-[#F7F7F7] p-3.5 space-y-1 text-xs">
                    <div className="flex items-center justify-between gap-2 text-zinc-700">
                      <span className="min-w-0 font-semibold text-zinc-900 break-words">{booking.serviceTitle}</span>
                      <span className="shrink-0 font-mono font-bold text-zinc-900 text-sm">₹{booking.fee}</span>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-500">
                      <span>Category: {booking.serviceCategory}</span>
                      <span className="font-medium text-zinc-700">
                        {booking.isPaid ? 'Paid Online' : 'Pay ₹' + booking.fee + ' at Center'}
                      </span>
                    </div>
                    {booking.notes && (
                      <p className="text-[11px] text-zinc-500 pt-1 border-t border-zinc-200 italic break-words [overflow-wrap:anywhere]">
                        &quot;{booking.notes}&quot;
                      </p>
                    )}
                  </div>
                </div>

                {/* Right: Uploaded Files & Operator Actions */}
                <div className="space-y-4 lg:w-96 shrink-0">
                  {/* Uploaded Documents Box */}
                  <div className="rounded-xl border border-zinc-200 bg-[#F7F7F7] p-4 space-y-2">
                    <div className="flex items-center justify-between text-xs font-semibold text-zinc-700">
                      <span>Documents shared by the citizen ({booking.documents.length})</span>
                    </div>

                    <div className="space-y-1.5 pt-1">
                      {booking.documents.length === 0 && (
                        <p className="text-[11px] text-zinc-500">None shared. Ask the citizen to bring originals or share from their Document Locker.</p>
                      )}
                      {booking.documents.map((doc, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs"
                        >
                          <div className="flex items-center gap-2 truncate pr-2">
                            <span className="text-zinc-500 font-bold text-[10px]">
                              {doc.kind}
                            </span>
                            <span className="truncate text-zinc-900 font-medium text-[11px]">
                              {doc.name}
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              disabled={openingDoc === doc.shareId}
                              onClick={() => void openDocument(booking.id, doc)}
                              className="inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-[#F7F7F7] px-2 py-1 text-[11px] font-semibold text-zinc-700 hover:text-zinc-900 hover:bg-[#EAEAEA] transition disabled:opacity-60"
                              title="Open in a new tab to view or print"
                            >
                              <Eye className="h-3.5 w-3.5" /> {openingDoc === doc.shareId ? 'Opening…' : 'View / Print'}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* 1-Click Action Buttons */}
                  {booking.status === 'needs_fix' && booking.fixReason && (
                    <p className="rounded-lg border border-zinc-300 bg-[#F7F7F7] px-3 py-2 text-xs text-zinc-800">
                      <span className="font-bold">Waiting for the citizen to fix:</span> {booking.fixReason}
                    </p>
                  )}

                  {booking.status !== 'completed' && booking.status !== 'cancelled' && (
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {booking.status === 'needs_fix' && (
                        <button
                          type="button"
                          onClick={() => handleReopen(booking.id)}
                          className="flex-1 rounded-lg bg-zinc-900 py-2 text-xs font-semibold text-white hover:bg-zinc-800 transition text-center"
                        >
                          Documents fixed, reopen
                        </button>
                      )}

                      {booking.status === 'scheduled' && (
                        <button
                          type="button"
                          onClick={() => setStartingBooking(booking)}
                          className="flex-1 rounded-lg bg-zinc-900 py-2 text-xs font-semibold text-white hover:bg-zinc-800 transition text-center"
                        >
                          Mark Arrived
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => setFillingBooking(booking)}
                        className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-semibold text-zinc-800 hover:bg-[#F5F5F5] transition text-center"
                        title="Open Split-Screen Form Assistant"
                      >
                        Form Assistant
                      </button>

                      {booking.status === 'arrived' && (
                      <button
                        type="button"
                        onClick={() => setCompletingBooking(booking)}
                        className="flex-1 rounded-lg bg-zinc-900 py-2 text-xs font-semibold text-white hover:bg-zinc-800 transition text-center"
                      >
                        Complete &amp; Receipt
                      </button>
                      )}

                      <button
                        type="button"
                        onClick={() => handleCancel(booking.id)}
                        className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-600 hover:bg-[#F5F5F5] hover:text-zinc-900 transition"
                        title="Cancel appointment"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}


      {/* Completion & Acknowledgment Slip Modal */}
      {startingBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4 backdrop-blur-xs animate-in fade-in">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleStartWithCode();
            }}
            className="w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs space-y-4"
          >
            <div>
              <h3 className="text-lg font-bold text-zinc-900">Citizen arrived?</h3>
              <p className="mt-1 text-xs text-zinc-500">
                Ask <strong className="text-zinc-900">{startingBooking.citizenName}</strong> for the 4-digit start code shown in
                their ApplyFields booking (they can also send it in the chat). The work starts only with the right code.
              </p>
            </div>
            <OtpInput
              length={4}
              label="Start code"
              className="w-full"
              paste={false}
              autoFocus={true}
              value={startCodeInput}
              onChange={(v) => {
                setStartCodeInput(v);
                if (v) setStartCodeError(null);
              }}
              status={startPhase !== 'idle' ? startPhase : startCodeError ? 'error' : 'idle'}
            />
            {startCodeError && (
              <p role="alert" className="text-xs font-semibold text-rose-600">
                {startCodeError}
              </p>
            )}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setStartingBooking(null);
                  setStartCodeInput('');
                  setStartCodeError(null);
                }}
                className="flex-1 rounded-lg border border-zinc-200 bg-white py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
              >
                Cancel
              </button>
              <button type="submit" disabled={startPhase !== 'idle'} className="flex-1 rounded-lg bg-zinc-900 py-2 text-xs font-semibold text-white hover:bg-zinc-800 disabled:opacity-60">
                Start work
              </button>
            </div>
          </form>
        </div>
      )}

      {completingBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs space-y-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-200 bg-[#F7F7F7] text-zinc-900">
              <CheckCircle2 className="h-5 w-5" />
            </div>

            <div className="space-y-1">
              <h3 className="text-lg font-bold text-zinc-900">Complete Booking &amp; Issue Receipt</h3>
              <p className="text-xs text-zinc-500">
                Candidate: <strong className="text-zinc-900">{completingBooking.citizenName}</strong> · {completingBooking.serviceTitle}
              </p>
            </div>

            <div className="space-y-3 text-xs pt-1">
              <div>
                <label className="block text-zinc-600 font-semibold mb-1">
                  Official Portal Application / Acknowledgment Number (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. SSC-2026-991204 or MeeSeva App ID..."
                  value={completionAckNumber}
                  onChange={(e) => setCompletionAckNumber(e.target.value)}
                  className="w-full rounded-lg border border-zinc-200 bg-[#F7F7F7] px-3 py-2 text-zinc-900 outline-none focus:border-zinc-400 font-mono text-xs"
                />
                <p className="text-[11px] text-zinc-400 mt-1">
                  This will be sent to the citizen’s mobile / WhatsApp as proof of submission.
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-zinc-200">
              <button
                type="button"
                onClick={() => setCompletingBooking(null)}
                className="rounded-lg border border-zinc-200 bg-white px-4 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmComplete}
                className="rounded-lg bg-zinc-900 px-5 py-2 text-xs font-semibold text-white hover:bg-zinc-800"
              >
                Mark Completed
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Split-Screen Form-Filling Assistant Modal */}
      {fillingBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#F7F7F7] p-3 sm:p-6 backdrop-blur-md animate-in fade-in">
          <div className="w-full max-w-5xl rounded-3xl border border-zinc-200 bg-white shadow-xs flex flex-col h-[90vh] overflow-hidden">
            {/* Modal Header */}
            <div className="p-4 sm:p-5 border-b border-zinc-200 bg-[#F7F7F7] flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-0.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-[#F5F5F5] px-2.5 py-0.5 text-xs font-bold text-zinc-900 font-mono">
                    #{fillingBooking.token}
                  </span>
                  <h3 className="text-base font-bold text-zinc-900">
                    Split-Screen Form-Filling Assistant
                  </h3>
                  <span className="rounded-full bg-[#F5F5F5] px-2 py-0.5 text-[10px] font-semibold text-zinc-700">
                    Customer-Submitted Details
                  </span>
                </div>
                <p className="text-xs text-zinc-500">
                  Citizen: <strong className="text-zinc-900">{fillingBooking.citizenName}</strong> · Service: {fillingBooking.serviceTitle}
                </p>
              </div>

              <div className="flex items-center gap-2">
                {fillingBooking.status === 'arrived' && (
                <button
                  type="button"
                  onClick={() => {
                    const b = fillingBooking;
                    setFillingBooking(null);
                    setCompletingBooking(b);
                  }}
                  className="rounded-xl bg-zinc-900 px-4 py-2 text-xs font-bold text-white hover:bg-zinc-800 transition shadow-sm"
                >
                  Proceed to Complete &amp; Receipt
                </button>
                )}
                <button
                  type="button"
                  onClick={() => setFillingBooking(null)}
                  className="text-zinc-500 hover:text-zinc-900 text-xs font-bold p-1 rounded-lg hover:bg-[#F5F5F5]"
                >
                  Close
                </button>
              </div>
            </div>

            {/* Split Screen Body */}
            <div className="flex-1 min-h-0 overflow-y-auto md:overflow-hidden grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[#e4e4e7]">
              {/* Left Column: Customer-Submitted Details (1-Click Copy) */}
              <div className="p-4 sm:p-5 md:overflow-y-auto space-y-4 bg-[#F5F5F5] min-w-0">
                <div className="space-y-1 border-b border-zinc-200 pb-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-zinc-900">
                      <User className="h-4 w-4 text-zinc-900 shrink-0" />
                      Details Submitted by Customer
                    </div>
                    <span className="text-[10px] text-zinc-500 font-mono shrink-0">Click card to copy</span>
                  </div>
                  <p className="text-[11px] text-zinc-500">
                    Unverified fields entered at booking. Check the customer&apos;s shared documents or originals before filling any form.
                  </p>
                </div>

                {/* 1-Click Copy Cards */}
                {fillingCopyFields.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-4 text-xs text-zinc-600">
                    No extra form details were submitted with this booking. Check any shared documents below or confirm the customer&apos;s details at the counter.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {fillingCopyFields.map((field) => {
                      const isCopied = copiedField === field.key;
                      return (
                        <button
                          key={field.key}
                          type="button"
                          onClick={() => copyField(field.key, field.value)}
                          className={`w-full text-left flex items-start justify-between gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                            isCopied
                              ? 'border-zinc-300 bg-[#F5F5F5] text-zinc-900'
                              : 'border-zinc-200 bg-white hover:border-zinc-300 hover:bg-white'
                          }`}
                        >
                          <div className="min-w-0 flex-1 space-y-0.5">
                            <span className="text-[10px] font-semibold text-zinc-500 block">
                              {field.label}
                            </span>
                            <span className="text-xs font-bold text-zinc-900 font-mono block break-words">
                              {field.value}
                            </span>
                          </div>

                          <span
                            className={`inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold px-2 py-1 rounded-lg ${
                              isCopied
                                ? 'bg-[#EAEAEA] text-zinc-900'
                                : 'bg-[#F5F5F5] text-zinc-500'
                            }`}
                          >
                            {isCopied ? (
                              <>
                                <Check className="h-3 w-3" /> Copied!
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3" /> Copy
                              </>
                            )}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Uploaded Documents List */}
                <div className="space-y-2 pt-2 border-t border-zinc-200">
                  <span className="text-[11px] font-bold text-zinc-900 flex items-center gap-1.5">
                    <FileCheck2 className="h-3.5 w-3.5 text-zinc-900" /> Documents shared by the citizen ({fillingBooking.documents.length})
                  </span>
                  <div className="space-y-1.5">
                    {fillingBooking.documents.length === 0 && (
                      <p className="text-[11px] text-zinc-500">
                        None shared. Ask the citizen to bring originals or share from their Document Locker.
                      </p>
                    )}
                    {fillingBooking.documents.map((doc) => (
                      <div
                        key={doc.shareId}
                        className="flex items-center justify-between gap-2 rounded-xl border border-zinc-200 bg-white p-2.5 text-xs"
                      >
                        <span className="text-zinc-900 truncate min-w-0">{doc.name}</span>
                        <button
                          type="button"
                          disabled={openingDoc === doc.shareId}
                          onClick={() => void openDocument(fillingBooking.id, doc)}
                          className="shrink-0 rounded-lg bg-[#F5F5F5] px-2 py-1 text-[11px] text-zinc-900 hover:bg-[#EAEAEA] disabled:opacity-60"
                        >
                          {openingDoc === doc.shareId ? 'Opening…' : 'View / Print'}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Column: Official Government Portal Quick Launch */}
              <div className="p-4 sm:p-5 md:overflow-y-auto space-y-4 bg-white min-w-0">
                <div className="flex items-center justify-between border-b border-zinc-200 pb-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-zinc-900">
                    <ExternalLink className="h-4 w-4 text-zinc-900" />
                    Official Government Application Gateways
                  </div>
                  <span className="text-[10px] text-zinc-900 font-semibold">Authorized Channels</span>
                </div>

                <div className="rounded-xl border border-zinc-200 bg-[#F5F5F5] p-3 text-[11px] text-zinc-700 leading-relaxed">
                  <strong>Operator Directive:</strong> Use the 1-click copy cards on the left after checking the customer&apos;s documents on the official government portal. Complete application, pay government fee if needed, and paste the generated acknowledgment number to conclude the booking.
                </div>

                {/* Gateway Cards */}
                <div className="space-y-2.5">
                  {[
                    {
                      title: 'Staff Selection Commission (SSC)',
                      portalUrl: 'https://ssc.gov.in',
                      desc: 'Official candidate login & online application portal',
                      badge: 'Exam Applications',
                    },
                    {
                      title: 'MeeSeva Citizen Portal (Telangana / AP)',
                      portalUrl: 'https://meeseva.telangana.gov.in',
                      desc: 'Integrated Caste, Income, Residence & Revenue certificates',
                      badge: 'State Certificates',
                    },
                    {
                      title: 'UTIITSL PAN Card Services',
                      portalUrl: 'https://www.pan.utiitsl.com',
                      desc: 'Form 49A, e-PAN generation, and reprint lost card',
                      badge: 'Income Tax Dept',
                    },
                    {
                      title: 'UIDAI myAadhaar Portal',
                      portalUrl: 'https://myaadhaar.uidai.gov.in',
                      desc: 'Address update facilitation & PVC card order',
                      badge: 'UIDAI Official',
                    },
                    {
                      title: 'National Scholarship Portal (NSP)',
                      portalUrl: 'https://scholarships.gov.in',
                      desc: 'Pre-Matric, Post-Matric & Central Sector schemes',
                      badge: 'Scholarships',
                    },
                  ].map((gw, idx) => (
                    <div
                      key={idx}
                      className="rounded-2xl border border-zinc-200 bg-[#F7F7F7] p-3.5 space-y-2 hover:border-zinc-200 transition"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-zinc-900">{gw.title}</span>
                        <span className="rounded-md bg-[#F5F5F5] px-2 py-0.5 text-[10px] font-semibold text-zinc-500">
                          {gw.badge}
                        </span>
                      </div>
                      <p className="text-[11px] text-zinc-500">{gw.desc}</p>
                      <div className="pt-1">
                        <a
                          href={gw.portalUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[#F5F5F5] px-3 py-1.5 text-xs font-bold text-zinc-900 hover:bg-[#EAEAEA] hover:text-zinc-900 transition"
                        >
                          Launch Official Portal <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
