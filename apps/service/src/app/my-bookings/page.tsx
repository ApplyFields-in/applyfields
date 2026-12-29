'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import {
  FileCheck2,
  Clock,
  MapPin,
  Phone,
  MessageSquare,
  Printer,
  Share2,
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Calendar,
  User,
  ShieldCheck,
  ArrowRight,
  ExternalLink,
  Copy,
  Check,
  Upload,
  Search,
  ChevronRight,
  Navigation,
  ArrowLeft,
  X,
} from 'lucide-react';
import type { BookingDetail, BookingDisputeStatus } from '@applyfields/types';
import { counterFeePaise } from '@applyfields/types/src/fees';
import { useAuth } from '@/lib/auth-context';
import { cancelBooking, fileBookingDispute, getMyBookings, sendBookingMessage } from '@/lib/api';
import { useLanguage } from '@/lib/i18n';
import { BoyArt, Spinner, SuccessCheck, flashToast } from '@applyfields/ui';

export type BookingStage = 'booked' | 'verified_present' | 'in_filing' | 'defective' | 'completed' | 'cancelled';

export interface CitizenBookingItem {
  id: string;
  token: string;
  candidateName: string;
  candidatePhone: string;
  slotDate: string;
  slotTime: string;
  status: BookingStage;
  securityPin: string;
  queuePosition: number;
  estimatedWaitMinutes: number;
  counterName: string;
  partner: {
    id: string;
    name: string;
    address: string;
    city: string;
    district: string;
    phone: string;
    googleMapsUrl?: string;
  };
  items: Array<{
    title: string;
    price: number;
    quantity: number;
    category: string;
  }>;
  total: number;
  paymentMode: 'counter' | 'online';
  isPaid: boolean;
  defectReason?: string;
  correctionUploaded?: boolean;
  requiredDocuments: string[];
  portalRegNumber?: string;
  createdAt: string;
  partnerEmail?: string;
  dispute?: {
    id: string;
    reason: string;
    details: string;
    refundClaim: number;
    status: BookingDisputeStatus;
    adminNote?: string;
    openedAt: string;
  };
}

const DISPUTE_LABEL: Record<BookingDisputeStatus, [en: string, te: string]> = {
  open: ['Received, waiting for review', 'అందింది, పరిశీలించాల్సి ఉంది'],
  in_review: ['Being reviewed', 'పరిశీలిస్తున్నాం'],
  resolved: ['Resolved', 'పరిష్కరించాం'],
  rejected: ['Not upheld', 'అంగీకరించలేదు'],
  closed: ['Closed', 'ముగిసింది'],
};

/** Complaint reasons. The English one is what gets saved; the Telugu one is only shown. */
const DISPUTE_REASONS: [en: string, te: string][] = [
  ['Partner Overcharged Above Rate Card', 'చెప్పిన ధర కంటే ఎక్కువ తీసుకున్నారు'],
  ['Severe Service Delay / Slot Not Honored', 'చాలా ఆలస్యం / ఇచ్చిన సమయానికి చేయలేదు'],
  ['Incorrect Application Details Submitted to Government Portal', 'దరఖాస్తులో తప్పు వివరాలు నింపారు'],
  ['Center Closed / Staff Unresponsive', 'కేంద్రం మూసి ఉంది / సిబ్బంది స్పందించలేదు'],
  ['Other Discrepancy', 'ఇతర సమస్య'],
];
const reasonTe = (en: string) => DISPUTE_REASONS.find((r) => r[0] === en)?.[1] ?? en;

function toDisputeView(d: NonNullable<BookingDetail['disputes']>[number]): CitizenBookingItem['dispute'] {
  return {
    id: d.id.slice(0, 8).toUpperCase(),
    reason: d.reason,
    details: d.details,
    refundClaim: (d.claim_paise ?? 0) / 100,
    status: d.status,
    adminNote: d.resolution_note ?? undefined,
    openedAt: new Date(d.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
  };
}

/** A real booking from GET /bookings/my in this page's shape. The PIN is the start code (until work starts); queue isn't tracked. */
function fromApi(b: BookingDetail, te: boolean): CitizenBookingItem {
  const dateLocale = te ? 'te-IN' : 'en-IN';
  const at = b.appointment_at ? new Date(b.appointment_at) : null;
  const pricePaise = b.final_paise ?? b.quoted_paise;
  const services = (pricePaise ?? 0) / 100;
  // Services + counter fee (same rule as checkout); no fee until the centre has set a price
  const total = pricePaise == null ? 0 : services + counterFeePaise(pricePaise) / 100;
  const stage: BookingStage =
    b.status === 'completed'
      ? 'completed'
      : b.status === 'cancelled' || b.status === 'rejected'
        ? 'cancelled'
        : b.status === 'needs_fix'
          ? 'defective'
          : b.status === 'in_progress'
            ? 'in_filing'
            : 'booked';
  return {
    id: b.id,
    token: `AF-${b.id.slice(0, 8).toUpperCase()}`,
    candidateName: '',
    candidatePhone: '',
    slotDate: at ? at.toLocaleDateString(dateLocale, { day: 'numeric', month: 'short', year: 'numeric' }) : te ? 'సమయం ఇంకా లేదు' : 'Not scheduled',
    slotTime: at ? at.toLocaleTimeString(dateLocale, { hour: 'numeric', minute: '2-digit' }) : '',
    status: stage,
    securityPin: b.start_code ?? '',
    queuePosition: -1,
    estimatedWaitMinutes: 0,
    counterName: '',
    partner: {
      id: b.partner_id,
      name: b.partner_business_name,
      address: b.partner_address ?? '',
      city: '',
      district: '',
      phone: b.partner_phone ?? '',
    },
    items: [{ title: b.service_name ?? (te ? 'సేవ' : 'Service request'), price: services, quantity: 1, category: 'Service' }],
    total,
    paymentMode: 'counter',
    isPaid: false,
    requiredDocuments: [],
    portalRegNumber: b.official_app_number ?? undefined,
    defectReason: b.status === 'needs_fix' ? (b.partner_note ?? (te ? 'కేంద్రం ఒక పత్రం సరిచేయమని అడిగింది.' : 'The centre needs you to fix a document.')) : undefined,
    createdAt: b.created_at,
    partnerEmail: b.partner_email ?? undefined,
    dispute: b.disputes?.[0] ? toDisputeView(b.disputes[0]) : undefined,
  };
}

export default function MyBookingsPage() {
  const { user } = useAuth();
  const { locale, t, tr, trError } = useLanguage();
  const te = locale === 'te';
  const inr = tr('INR ', '₹');

  const [bookings, setBookings] = useState<CitizenBookingItem[]>([]);
  const [activeTab, setActiveTab] = useState<'all' | 'active' | 'completed' | 'defective'>('all');
  const [copiedToken, setCopiedToken] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Modals
  const [selectedSlipBooking, setSelectedSlipBooking] = useState<CitizenBookingItem | null>(null);
  const [slipPrintFormat, setSlipPrintFormat] = useState<'a4' | 'thermal'>('a4');
  const [correctingBooking, setCorrectingBooking] = useState<CitizenBookingItem | null>(null);
  const [correctionText, setCorrectionText] = useState('');
  const [uploadSuccessMessage, setUploadSuccessMessage] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  // Dispute & Refund Arbitration
  const [disputingBooking, setDisputingBooking] = useState<CitizenBookingItem | null>(null);
  const [disputeReason, setDisputeReason] = useState('Partner Overcharged Above Rate Card');
  const [disputeDetails, setDisputeDetails] = useState('');
  const [disputeClaimAmount, setDisputeClaimAmount] = useState<number>(0);
  const [disputeSuccessToast, setDisputeSuccessToast] = useState<string | null>(null);

  // The signed-in user's real bookings only; none = the empty state.
  useEffect(() => {
    if (!user) {
      queueMicrotask(() => setBookings([]));
      return;
    }
    let live = true; // a language switch reloads; ignore the answer to the older request
    getMyBookings()
      .then((res) => live && setBookings((res.data?.items ?? []).map((b) => fromApi(b, te))))
      .catch(() => live && setBookings([]));
    return () => {
      live = false;
    };
  }, [user, te]);

  // Copy token helper
  function handleCopyToken(token: string) {
    navigator.clipboard.writeText(token);
    setCopiedToken(token);
    setTimeout(() => setCopiedToken(null), 2000);
  }

  // Email the booking details (to yourself or anyone): opens the user's own mail app.
  function handleEmailShare(b: CitizenBookingItem) {
    const lines = [
      tr('ApplyFields appointment', 'ApplyFields బుకింగ్'),
      `${tr('Token', 'టోకెన్')}: ${b.token}`,
      `${tr('Time', 'సమయం')}: ${b.slotDate}${b.slotTime ? ` (${b.slotTime})` : ''}`,
      `${tr('Centre', 'కేంద్రం')}: ${b.partner.name}`,
      b.partner.address ? `${tr('Address', 'చిరునామా')}: ${b.partner.address}` : '',
      `${tr('Services', 'సేవలు')}: ${b.items.map((i) => i.title).join(', ')}`,
      `${tr('Fee', 'ధర')}: ${inr}${b.total} (${b.isPaid ? tr('Paid', 'చెల్లించారు') : tr('Pay at the counter', 'కౌంటర్ వద్ద చెల్లించాలి')})`,
      `${tr('Slip', 'స్లిప్')}: https://service.applyfields.com/bookings/${b.id}`,
    ].filter(Boolean);
    window.location.href = `mailto:?subject=${encodeURIComponent(`${tr('ApplyFields appointment', 'ApplyFields బుకింగ్')} ${b.token}`)}&body=${encodeURIComponent(lines.join('\n'))}`;
  }

  // Cancel a booking that hasn't started yet (POST /bookings/:id/cancel).
  async function handleCancel(b: CitizenBookingItem) {
    if (!window.confirm(tr(`Cancel booking ${b.token} at ${b.partner.name}?`, `${b.partner.name} లో ${b.token} బుకింగ్ రద్దు చేయాలా?`))) return;
    setActionError(null);
    setBusyId(b.id);
    const res = await cancelBooking(b.id, 'Cancelled by citizen');
    setBusyId(null);
    if (!res.data) {
      flashToast(trError(res.error, 'Could not cancel. Please contact the centre.', 'రద్దు కాలేదు. దయచేసి కేంద్రానికి ఫోన్ చేయండి.'), 'error');
      return;
    }
    setBookings((prev) => prev.map((x) => (x.id === b.id ? { ...x, status: 'cancelled' } : x)));
  }

  // Corrections go to the centre's operator as a chat message on this booking.
  async function handleResolveCorrection(e: React.FormEvent) {
    e.preventDefault();
    if (!correctingBooking || correctionText.trim().length < 3) return;
    setActionError(null);
    const res = await sendBookingMessage(correctingBooking.id, {
      message: `Correction from the applicant: ${correctionText.trim()}`,
      sender_type: 'citizen',
      sender_name: user?.full_name || 'Applicant',
    });
    if (!res.data) {
      setActionError(trError(res.error, 'Could not send your correction. Please try again.', 'మీ సవరణ వెళ్ళలేదు. మళ్ళీ ప్రయత్నించండి.'));
      return;
    }
    setBookings((prev) => prev.map((b) => (b.id === correctingBooking.id ? { ...b, correctionUploaded: true } : b)));
    setUploadSuccessMessage(true);
    setTimeout(() => {
      setUploadSuccessMessage(false);
      setCorrectingBooking(null);
      setCorrectionText('');
    }, 1500);
  }

  // Complaint → ApplyFields disputes desk (POST /bookings/:id/dispute).
  async function handleFileDispute(e: React.FormEvent) {
    e.preventDefault();
    if (!disputingBooking || disputeDetails.trim().length < 10) return;
    setActionError(null);
    const claim = disputeClaimAmount || disputingBooking.total;
    const res = await fileBookingDispute(disputingBooking.id, {
      reason: disputeReason,
      details: disputeDetails.trim(),
      claim_paise: claim > 0 ? Math.round(claim * 100) : undefined,
    });
    if (!res.data) {
      setActionError(trError(res.error, 'Could not send your complaint. Please try again.', 'మీ ఫిర్యాదు వెళ్ళలేదు. మళ్ళీ ప్రయత్నించండి.'));
      return;
    }
    const view = toDisputeView(res.data);
    setBookings((prev) => prev.map((b) => (b.id === disputingBooking.id ? { ...b, dispute: view } : b)));
    setDisputeSuccessToast(
      tr(
        `Complaint received (ref ${view?.id}). Our team will review it and notify you.`,
        `మీ ఫిర్యాదు అందింది (నంబర్ ${view?.id}). మా బృందం చూసి మీకు తెలియజేస్తుంది.`,
      ),
    );
    setDisputingBooking(null);
    setDisputeDetails('');
    setTimeout(() => setDisputeSuccessToast(null), 6000);
  }

  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      if (activeTab === 'active' && (b.status === 'completed' || b.status === 'cancelled')) return false;
      if (activeTab === 'completed' && b.status !== 'completed') return false;
      if (activeTab === 'defective' && b.status !== 'defective') return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          b.token.toLowerCase().includes(q) ||
          b.partner.name.toLowerCase().includes(q) ||
          b.items.some((it) => it.title.toLowerCase().includes(q)) ||
          b.partner.city.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [bookings, activeTab, searchQuery]);

  const activeCount = useMemo(() => bookings.filter((b) => b.status !== 'completed' && b.status !== 'cancelled').length, [bookings]);
  const defectCount = useMemo(() => bookings.filter((b) => b.status === 'defective').length, [bookings]);
  const completedCount = useMemo(() => bookings.filter((b) => b.status === 'completed').length, [bookings]);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 pb-28 text-zinc-900">
      {/* Top Header & Breadcrumb */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-zinc-200 pb-5">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-zinc-500 uppercase tracking-wider">
            <Link href="/" className="hover:text-zinc-900 transition">
              {tr('Citizen Services', 'పౌర సేవలు')}
            </Link>
            <span>/</span>
            <span className="text-zinc-900">{tr('My Bookings & Digital Slips', 'నా బుకింగ్‌లు')}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-900 mt-1">
            {t('myBookings')}{tr(' & Token Desk', '')}
          </h1>
          <p className="text-xs sm:text-sm font-medium text-zinc-500 mt-0.5">
            {tr('Track live queue positions, view your 4-digit security PIN, download slips, and resolve document corrections.', 'మీ బుకింగ్‌లు, 4 అంకెల కోడ్, స్లిప్‌లు ఇక్కడ చూడండి. పత్రాల సవరణలు ఇక్కడే పంపండి.')}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-2xl border border-zinc-200 bg-white px-4 py-2 text-xs font-bold text-zinc-900 shadow-sm hover:border-crimson hover:text-zinc-900 transition"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{tr('Book New Service', 'కొత్త సేవ బుక్ చేయండి')}</span>
          </Link>
        </div>
      </div>

      {/* DEFECT ALERT BANNER (If Any Action Required) */}
      {defectCount > 0 && (
        <div className="rounded-2xl border border-rose-300 bg-rose-50/90 p-5 shadow-sm space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-rose-600 text-white shadow-md">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <span className="rounded bg-rose-200/80 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-rose-900 border border-rose-300">
                  {tr('Action Required: Document Correction', 'మీరు చేయాల్సింది: పత్రం సవరణ')}
                </span>
                <h3 className="text-sm font-bold text-rose-950 mt-1">
                  {tr(
                    `Operator requested a replacement scan for ${defectCount} application${defectCount > 1 ? 's' : ''}.`,
                    `${defectCount} బుకింగ్‌కు కేంద్రం సరైన పత్రం మళ్ళీ అడిగింది.`,
                  )}
                </h3>
                <p className="text-xs text-rose-800 mt-0.5">
                  {tr('Upload the corrected file online to avoid visiting the center again.', 'ఇక్కడి నుండే పంపితే మళ్ళీ కేంద్రానికి వెళ్ళక్కర్లేదు.')}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setActiveTab('defective')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-rose-700 px-4 py-2 text-xs font-bold text-white hover:bg-rose-800 transition shadow-sm"
            >
              <span>{tr('View Needs Correction', 'సవరణలు చూడండి')}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Filter Tabs & Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1 rounded-2xl border border-zinc-200 bg-white p-1 shadow-sm">
          <button
            type="button"
            onClick={() => setActiveTab('all')}
            className={`rounded-xl px-2.5 py-1.5 text-xs font-bold transition sm:px-3.5 ${
              activeTab === 'all' ? 'bg-crimson text-white shadow-sm' : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            {tr('All Bookings', 'అన్నీ')} ({bookings.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('active')}
            className={`rounded-xl px-2.5 py-1.5 text-xs font-bold transition sm:px-3.5 ${
              activeTab === 'active' ? 'bg-crimson text-white shadow-sm' : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            {tr('Active Appointments', 'ప్రస్తుతం ఉన్నవి')} ({activeCount})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('completed')}
            className={`rounded-xl px-2.5 py-1.5 text-xs font-bold transition sm:px-3.5 ${
              activeTab === 'completed' ? 'bg-crimson text-white shadow-sm' : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            {tr('Completed', 'పూర్తయినవి')} ({completedCount})
          </button>
          {defectCount > 0 && (
            <button
              type="button"
              onClick={() => setActiveTab('defective')}
              className={`rounded-xl px-2.5 py-1.5 text-xs font-bold transition sm:px-3.5 flex items-center gap-1.5 ${
                activeTab === 'defective' ? 'bg-rose-600 text-white shadow-sm' : 'text-rose-700 hover:bg-rose-50'
              }`}
            >
              <AlertCircle className="h-3.5 w-3.5" />
              <span>{tr('Needs Correction', 'సవరణ అవసరం')} ({defectCount})</span>
            </button>
          )}
        </div>

        <div className="relative min-w-[240px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={tr('Search token, center, service...', 'టోకెన్, కేంద్రం, సేవ వెతకండి...')}
            className="h-10 w-full rounded-2xl border border-zinc-200 bg-white pl-9 pr-3 text-xs font-semibold text-zinc-900 placeholder-zinc-400 focus:border-azure focus:outline-none"
          />
        </div>
      </div>

      {/* Bookings List */}
      {filteredBookings.length === 0 ? (
        <div className="rounded-2xl border border-white bg-white p-12 text-center shadow-clay-card space-y-3">
          <BoyArt pose="no-bookings" />
          <h3 className="text-base font-bold text-zinc-900">{tr('No Bookings Found', 'బుకింగ్‌లు లేవు')}</h3>
          <p className="text-xs text-zinc-500 max-w-sm mx-auto">
            {tr('You do not have any bookings in this section. Browse verified centers to reserve a zero-wait appointment.', 'ఇక్కడ మీ బుకింగ్‌లు ఏమీ లేవు. ఒక కేంద్రం ఎంచుకుని సమయం బుక్ చేయండి.')}
          </p>
          <div className="pt-2">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl bg-crimson px-4 py-2 text-xs font-bold text-white hover:bg-burgundy transition"
            >
              <span>{tr('Explore Centers', 'కేంద్రాలు చూడండి')}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredBookings.map((b) => {
            const isCompleted = b.status === 'completed';
            const isDefective = b.status === 'defective';
            const isInProgress = b.status === 'in_filing' || b.status === 'verified_present';

            return (
              <div
                key={b.id}
                className={`rounded-2xl border bg-white p-6 shadow-sm transition hover:shadow-md ${
                  isDefective
                    ? 'border-rose-300 ring-1 ring-rose-200'
                    : isCompleted
                    ? 'border-emerald-200'
                    : 'border-zinc-200'
                }`}
              >
                {/* Header row */}
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 border-b border-zinc-100 pb-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-sm font-semibold text-zinc-900">{b.token}</span>
                      <button
                        type="button"
                        onClick={() => handleCopyToken(b.token)}
                        className="inline-flex items-center gap-1 rounded-md bg-zinc-100 px-2 py-0.5 text-[10px] font-bold text-zinc-600 hover:bg-zinc-200 transition"
                        title={tr('Copy Token', 'టోకెన్ కాపీ చేయండి')}
                      >
                        {copiedToken === b.token ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
                        <span>{copiedToken === b.token ? tr('Copied', 'కాపీ అయింది') : tr('Copy', 'కాపీ')}</span>
                      </button>

                      {/* Status Badge */}
                      {isCompleted ? (
                        <span className="inline-flex items-center gap-1 rounded-md bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800 uppercase">
                          <CheckCircle2 className="h-3 w-3" />
                          <span>{tr('Sealed & Completed', 'పూర్తయింది')}</span>
                        </span>
                      ) : isDefective ? (
                        <span className="inline-flex items-center gap-1 rounded-md bg-rose-100 px-2 py-0.5 text-[10px] font-semibold text-rose-800 uppercase animate-pulse">
                          <AlertTriangle className="h-3 w-3" />
                          <span>{tr('Correction Required', 'సవరణ అవసరం')}</span>
                        </span>
                      ) : b.correctionUploaded ? (
                        <span className="inline-flex items-center gap-1 rounded-md bg-zinc-100 px-2 py-0.5 text-[10px] font-semibold text-zinc-800 uppercase">
                          <Spinner size={12} />
                          <span>{tr('Correction Uploaded', 'సవరణ పంపారు')}</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-md bg-zinc-100 px-2 py-0.5 text-[10px] font-semibold text-zinc-800 uppercase">
                          <Clock className="h-3 w-3" />
                          <span>{tr('Active:', 'బుక్ అయింది:')} {b.slotDate}</span>
                        </span>
                      )}
                    </div>

                    <h2 className="text-base font-bold text-zinc-900">
                      {b.items.map((i) => i.title).join(', ')}
                    </h2>
                  </div>

                  {/* Security PIN Display Card */}
                  {b.securityPin && (
                  <div className="flex items-center gap-3 bg-zinc-100 border border-zinc-200 rounded-2xl px-3.5 py-2">
                    <div>
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                        {t('counterPin')}
                      </span>
                      <span className="font-mono text-base font-semibold tracking-widest text-zinc-900">
                        {b.securityPin}
                      </span>
                    </div>
                    <div className="h-8 w-px bg-zinc-300" />
                    <div className="text-[10px] text-zinc-500 font-medium max-w-[110px] leading-tight">
                      {tr('Tell the centre this code to start your work', 'పని మొదలుపెట్టడానికి ఈ కోడ్ కేంద్రానికి చెప్పండి')}
                    </div>
                  </div>
                  )}
                </div>

                {/* Queue Position & Timing Estimator */}
                {!isCompleted && b.queuePosition >= 0 && (
                  <div className="my-4 rounded-2xl border border-zinc-200 bg-zinc-50/70 p-3 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-crimson text-white font-mono font-bold text-xs">
                        {b.queuePosition}
                      </div>
                      <div>
                        <p className="font-bold text-zinc-900">
                          {b.queuePosition === 0 ? tr('Now Serving at Counter', 'ఇప్పుడు మీ వంతు') : tr(`${b.queuePosition} people ahead in queue`, `మీ ముందు ${b.queuePosition} మంది ఉన్నారు`)} - {b.counterName}
                        </p>
                        <p className="text-[11px] text-zinc-600">
                          {tr('Scheduled Slot:', 'మీ సమయం:')} {b.slotDate} ({b.slotTime})
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-crimson" />
                      <span className="text-xs font-bold text-zinc-900">
                        {tr('Estimated Wait:', 'వేచి ఉండాల్సింది:')} {b.estimatedWaitMinutes > 0 ? tr(`~${b.estimatedWaitMinutes} minutes`, `~${b.estimatedWaitMinutes} నిమిషాలు`) : tr('Immediate', 'వెంటనే')}
                      </span>
                    </div>
                  </div>
                )}

                {/* 4-Stage Stepper Progress */}
                <div className="my-4 py-2 border-y border-zinc-100">
                  <div className="grid grid-cols-4 gap-2 text-center text-[11px]">
                    <div className="space-y-1">
                      <div className="mx-auto h-2 w-full rounded-full bg-emerald-500" />
                      <span className="font-bold text-emerald-800">{tr('1. Booked', '1. బుక్ అయింది')}</span>
                    </div>
                    <div className="space-y-1">
                      <div className={`mx-auto h-2 w-full rounded-full ${isInProgress || isCompleted ? 'bg-emerald-500' : 'bg-zinc-200'}`} />
                      <span className={`font-bold ${isInProgress || isCompleted ? 'text-emerald-800' : 'text-zinc-400'}`}>
                        {tr('2. PIN Verified', '2. కోడ్ చెప్పారు')}
                      </span>
                    </div>
                    <div className="space-y-1">
                      <div className={`mx-auto h-2 w-full rounded-full ${isInProgress || isCompleted ? 'bg-emerald-500' : 'bg-zinc-200'}`} />
                      <span className={`font-bold ${isInProgress || isCompleted ? 'text-emerald-800' : 'text-zinc-400'}`}>
                        {tr('3. In Filing', '3. పని జరుగుతోంది')}
                      </span>
                    </div>
                    <div className="space-y-1">
                      <div className={`mx-auto h-2 w-full rounded-full ${isCompleted ? 'bg-emerald-500' : 'bg-zinc-200'}`} />
                      <span className={`font-bold ${isCompleted ? 'text-emerald-800' : 'text-zinc-400'}`}>
                        {tr('4. Slip Sealed', '4. పూర్తయింది')}
                      </span>
                    </div>
                  </div>
                </div>

                {/* 2-WAY DEFECT LOOP BOX (If Operator Flagged Defect) */}
                {isDefective && (
                  <div className="my-4 rounded-2xl border-2 border-rose-300 bg-rose-50/90 p-4 space-y-3">
                    <div className="flex items-start gap-3">
                      <AlertTriangle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
                      <div className="space-y-1 flex-1">
                        <h4 className="text-xs font-bold text-rose-950 uppercase tracking-wide">
                          {tr('Correction Note From Center Operator', 'కేంద్రం చెప్పిన సవరణ')}
                        </h4>
                        <p className="text-xs text-rose-800 leading-relaxed font-medium">
                          {b.defectReason}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-end">
                      <button
                        type="button"
                        onClick={() => {
                          setCorrectingBooking(b);
                          setCorrectionText('');
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-rose-700 px-4 py-2 text-xs font-bold text-white hover:bg-rose-800 transition shadow-sm"
                      >
                        <Upload className="h-4 w-4" />
                        <span>{tr('Upload Replacement Document', 'సరిచేసినది పంపండి')}</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* Completed Details */}
                {isCompleted && b.portalRegNumber && (
                  <div className="my-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs flex items-center justify-between">
                    <div>
                      <span className="block text-[10px] font-bold text-emerald-800 uppercase">{tr('Official Portal Registration Number', 'ప్రభుత్వ వెబ్‌సైట్ దరఖాస్తు నంబర్')}</span>
                      <strong className="font-mono text-sm font-semibold text-emerald-950">{b.portalRegNumber}</strong>
                    </div>
                    <span className="rounded-md bg-emerald-200/60 px-2 py-0.5 text-[10px] font-bold text-emerald-900">
                      {tr('Digitally Verified', 'సరిచూశాం')}
                    </span>
                  </div>
                )}

                {/* Dispute / Grievance Status Banner */}
                {b.dispute && (
                  <div className={`my-3 rounded-2xl border p-3.5 text-xs space-y-1.5 ${
                    b.dispute.status === 'open' || b.dispute.status === 'in_review'
                      ? 'border-amber-200 bg-amber-50 text-amber-900'
                      : b.dispute.status === 'resolved'
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                        : 'border-zinc-200 bg-zinc-50 text-zinc-800'
                  }`}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold uppercase tracking-wider text-[10px]">
                        {tr('Complaint', 'ఫిర్యాదు')} {b.dispute.id} · {tr(...DISPUTE_LABEL[b.dispute.status])}
                      </span>
                      {b.dispute.refundClaim > 0 && (
                        <span className="font-mono font-bold">{tr('Asked back:', 'తిరిగి అడిగినది:')} {inr}{b.dispute.refundClaim}</span>
                      )}
                    </div>
                    <p className="font-medium text-zinc-700">{tr(b.dispute.reason, reasonTe(b.dispute.reason))}: {b.dispute.details}</p>
                    {b.dispute.adminNote && (
                      <p className="pt-1 text-[11px] border-t border-zinc-200 text-zinc-700">
                        <strong>{tr('ApplyFields reply:', 'ApplyFields సమాధానం:')}</strong> {b.dispute.adminNote}
                      </p>
                    )}
                  </div>
                )}

                {/* Center & Required Documents Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-zinc-600 mt-3 pt-3 border-t border-zinc-100">
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 font-bold text-zinc-900">
                      <MapPin className="h-3.5 w-3.5 text-crimson" />
                      <span>{b.partner.name}</span>
                    </div>
                    <p className="text-[11px] text-zinc-500 pl-5">
                      {b.partner.address}, {b.partner.city}
                    </p>
                    <div className="pl-5 pt-1 flex items-center gap-3">
                      <a
                        href={b.partner.googleMapsUrl || `https://maps.google.com/?q=${encodeURIComponent(b.partner.name)}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-azure-dark hover:underline"
                      >
                        <Navigation className="h-3 w-3" />
                        <span>{tr('Open Directions in Maps', 'మ్యాప్‌లో దారి చూడండి')}</span>
                      </a>
                      <span className="text-zinc-300">-</span>
                      <a
                        href={`tel:${b.partner.phone}`}
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-azure-dark hover:underline"
                      >
                        <Phone className="h-3 w-3" />
                        <span>{b.partner.phone}</span>
                      </a>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                      {tr('Documents To Bring', 'తీసుకురావాల్సిన పత్రాలు')}
                    </span>
                    <ul className="space-y-0.5 text-[11px] text-zinc-600">
                      {b.requiredDocuments.map((doc, idx) => (
                        <li key={idx} className="flex items-center gap-1.5">
                          <CheckCircle2 className="h-3 w-3 text-emerald-600 shrink-0" />
                          <span>{doc}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Action Bar */}
                <div className="mt-4 pt-3 border-t border-zinc-100 flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs text-zinc-500">
                    {tr('Total Fee:', 'మొత్తం ధర:')} <strong className="font-mono text-zinc-900">{inr}{b.total}.00</strong> ({b.paymentMode === 'online' ? tr('Paid Online', 'ఆన్‌లైన్‌లో చెల్లించారు') : tr('Pay at Counter', 'కౌంటర్ వద్ద చెల్లించాలి')})
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {/* Email the details (opens the user's mail app) */}
                    <button
                      type="button"
                      onClick={() => handleEmailShare(b)}
                      className="inline-flex items-center gap-1 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-bold text-zinc-700 hover:bg-zinc-100 hover:border-zinc-300 transition"
                      title={tr('Email these booking details', 'బుకింగ్ వివరాలు ఈమెయిల్ చేయండి')}
                    >
                      <Share2 className="h-3.5 w-3.5 text-crimson" />
                      <span>{tr('Email details', 'వివరాలు ఈమెయిల్')}</span>
                    </button>

                    {b.partnerEmail && (
                      <a
                        href={`mailto:${b.partnerEmail}?subject=${encodeURIComponent(`Appointment ${b.token}`)}`}
                        className="inline-flex items-center gap-1 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-bold text-zinc-700 hover:bg-zinc-100 hover:border-zinc-300 transition"
                      >
                        <MessageSquare className="h-3.5 w-3.5 text-crimson" />
                        <span>{tr('Email centre', 'కేంద్రానికి ఈమెయిల్')}</span>
                      </a>
                    )}

                    {/* Correction → message to the centre (active bookings only) */}
                    {b.status !== 'completed' && b.status !== 'cancelled' && (
                      <button
                        type="button"
                        onClick={() => {
                          setCorrectingBooking(b);
                          setCorrectionText('');
                        }}
                        className="inline-flex items-center gap-1 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-bold text-zinc-700 hover:bg-zinc-100 hover:border-zinc-300 transition"
                      >
                        <Upload className="h-3.5 w-3.5 text-crimson" />
                        <span>{tr('Send a correction', 'సవరణ పంపండి')}</span>
                      </button>
                    )}

                    {/* Cancel (only before the centre starts work) */}
                    {b.status === 'booked' && (
                      <button
                        type="button"
                        disabled={busyId === b.id}
                        onClick={() => void handleCancel(b)}
                        className="inline-flex items-center gap-1 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-bold text-zinc-600 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 transition disabled:opacity-50"
                      >
                        <X className="h-3.5 w-3.5" />
                        <span>{busyId === b.id ? tr('Cancelling…', 'రద్దవుతోంది…') : tr('Cancel booking', 'బుకింగ్ రద్దు చేయండి')}</span>
                      </button>
                    )}

                    {/* Chat with Center */}
                    <Link
                      href={`/bookings/${b.id}`}
                      className="inline-flex items-center gap-1 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-bold text-zinc-700 hover:bg-zinc-100 hover:border-zinc-300 transition"
                    >
                      <MessageSquare className="h-3.5 w-3.5 text-crimson" />
                      <span>{tr('Chat with Desk', 'కేంద్రంతో చాట్')}</span>
                    </Link>

                    {/* Raise Grievance / Dispute Button */}
                    {(!b.dispute || ['resolved', 'rejected', 'closed'].includes(b.dispute.status)) && b.status !== 'booked' && (
                      <button
                        type="button"
                        onClick={() => {
                          setDisputingBooking(b);
                          setDisputeReason('Partner Overcharged Above Rate Card');
                          setDisputeDetails('');
                          setDisputeClaimAmount(b.total);
                        }}
                        className="inline-flex items-center gap-1 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-bold text-zinc-600 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 transition"
                      >
                        <AlertCircle className="h-3.5 w-3.5 text-rose-500" />
                        <span>{tr('Report a problem', 'సమస్య చెప్పండి')}</span>
                      </button>
                    )}

                    {/* View Digital Token Slip */}
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedSlipBooking(b);
                        setSlipPrintFormat('a4');
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-crimson px-3.5 py-1.5 text-xs font-bold text-white hover:bg-burgundy transition shadow-sm"
                    >
                      <Printer className="h-3.5 w-3.5" />
                      <span>{t('downloadSlip')}</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* MODAL 1: OFFICIAL TOKEN SLIP MODAL (Supports A4 & Thermal 80mm ESC/POS) */}
      {selectedSlipBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-2xl rounded-2xl border border-white bg-white p-6 sm:p-8 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-crimson" />
                <h3 className="text-base font-bold text-zinc-900">{tr('Official Appointment & Token Slip', 'మీ బుకింగ్ స్లిప్')}</h3>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex rounded-xl border border-zinc-200 bg-zinc-100 p-0.5 text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => setSlipPrintFormat('a4')}
                    className={`rounded-lg px-2.5 py-1 transition ${slipPrintFormat === 'a4' ? 'bg-white text-zinc-900 shadow-sm' : 'text-zinc-500'}`}
                  >
                    {tr('A4 Standard', 'A4 కాగితం')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSlipPrintFormat('thermal')}
                    className={`rounded-lg px-2.5 py-1 transition ${slipPrintFormat === 'thermal' ? 'bg-white text-zinc-900 shadow-sm' : 'text-zinc-500'}`}
                  >
                    {tr('80mm Thermal', 'చిన్న స్లిప్')}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedSlipBooking(null)}
                  className="rounded-xl p-1 text-zinc-400 hover:text-zinc-900"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Slip Paper Body */}
            {slipPrintFormat === 'a4' ? (
              <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-6 text-zinc-900 space-y-4 font-sans text-xs">
                {/* Header */}
                <div className="flex items-center justify-between border-b-2 border-zinc-900 pb-3">
                  <div>
                    <h2 className="text-base font-semibold uppercase text-zinc-900">{tr('ApplyFields Citizen Services', 'ApplyFields పౌర సేవలు')}</h2>
                    <p className="text-[10px] text-zinc-500">{tr('Government Applications & MeeSeva Booking Portal', 'ప్రభుత్వ దరఖాస్తులు, మీసేవ బుకింగ్')}</p>
                  </div>
                  <div className="text-right">
                    <span className="font-mono text-sm font-semibold text-zinc-900">{selectedSlipBooking.token}</span>
                    <p className="text-[10px] text-zinc-500">{new Date(selectedSlipBooking.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>

                {/* Grid Info */}
                <div className="grid grid-cols-2 gap-3 font-mono text-xs">
                  <div>
                    <span className="text-[10px] text-zinc-500 block uppercase">{tr('Candidate Name', 'పేరు')}</span>
                    <strong className="text-sm font-bold text-zinc-900">{selectedSlipBooking.candidateName}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-zinc-500 block uppercase">{tr('Security Presence PIN', 'ప్రారంభ కోడ్')}</span>
                    <strong className="font-mono text-base font-semibold text-zinc-900">{selectedSlipBooking.securityPin}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-zinc-500 block uppercase">{tr('Slot Time', 'సమయం')}</span>
                    <strong className="text-xs font-bold text-zinc-900">{selectedSlipBooking.slotDate} ({selectedSlipBooking.slotTime})</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-zinc-500 block uppercase">{tr('Center Name', 'కేంద్రం')}</span>
                    <strong className="text-xs font-bold text-zinc-900">{selectedSlipBooking.partner.name}</strong>
                  </div>
                </div>

                {/* Services Table */}
                <div className="rounded-xl border border-zinc-200 bg-white p-3 space-y-1.5">
                  <div className="font-bold text-zinc-900 border-b border-zinc-100 pb-1">{tr('Services Booked', 'బుక్ చేసిన సేవలు')}</div>
                  {selectedSlipBooking.items.map((it, idx) => (
                    <div key={idx} className="flex justify-between text-zinc-700">
                      <span>{it.quantity}x {it.title}</span>
                      <span className="font-mono font-bold">{inr}{it.price}.00</span>
                    </div>
                  ))}
                  <div className="border-t border-zinc-100 pt-1 flex justify-between font-bold text-zinc-900">
                    <span>{tr('Total Amount:', 'మొత్తం:')}</span>
                    <span className="font-mono">{inr}{selectedSlipBooking.total}.00</span>
                  </div>
                </div>

                {/* Footer */}
                <div className="border-t border-zinc-200 pt-3">
                  <div className="space-y-0.5 text-[10px] text-zinc-500">
                    <p className="font-bold text-zinc-900">{selectedSlipBooking.partner.address}</p>
                    <p>{tr('Customer Support:', 'సహాయం:')} support@applyfields.com - {tr('Phone:', 'ఫోన్:')} {selectedSlipBooking.partner.phone}</p>
                  </div>
                </div>
              </div>
            ) : (
              /* 80mm Thermal Slip Layout */
              <div className="mx-auto max-w-[340px] rounded-2xl border border-zinc-300 bg-white p-4 font-mono text-[11px] text-zinc-950 space-y-2 shadow-sm">
                <div className="text-center border-b border-dashed border-zinc-400 pb-2">
                  <p className="text-sm font-semibold uppercase tracking-tight">{tr('APPLYFIELDS KIOSK', 'APPLYFIELDS కేంద్రం')}</p>
                  <p className="text-[10px] text-zinc-600">{selectedSlipBooking.partner.name}</p>
                  <p className="text-[9px] text-zinc-500">{selectedSlipBooking.partner.address}</p>
                </div>

                <div className="flex justify-between border-b border-dashed border-zinc-300 py-1">
                  <span>{tr('TOKEN:', 'టోకెన్:')}</span>
                  <strong className="text-xs font-semibold">{selectedSlipBooking.token}</strong>
                </div>

                <div className="flex justify-between border-b border-dashed border-zinc-300 py-1">
                  <span>{tr('PRESENCE PIN:', 'ప్రారంభ కోడ్:')}</span>
                  <strong className="text-sm font-semibold">{selectedSlipBooking.securityPin}</strong>
                </div>

                <div className="space-y-0.5 border-b border-dashed border-zinc-300 py-1">
                  <div className="flex justify-between">
                    <span>{tr('NAME:', 'పేరు:')}</span>
                    <span className="font-bold">{selectedSlipBooking.candidateName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>{tr('SLOT:', 'సమయం:')}</span>
                    <span>{selectedSlipBooking.slotDate} {selectedSlipBooking.slotTime}</span>
                  </div>
                </div>

                <div className="space-y-0.5 border-b border-dashed border-zinc-300 py-1">
                  {selectedSlipBooking.items.map((it, idx) => (
                    <div key={idx} className="flex justify-between text-[10px]">
                      <span className="truncate max-w-[200px]">{it.title}</span>
                      <span>{it.price}.00</span>
                    </div>
                  ))}
                  <div className="flex justify-between font-semibold pt-1">
                    <span>{tr('TOTAL:', 'మొత్తం:')}</span>
                    <span>{inr}{selectedSlipBooking.total}.00</span>
                  </div>
                </div>

                <div className="text-center pt-1 space-y-1">
                  <p className="text-[8px] text-zinc-500 uppercase">{tr('Show this slip at the counter', 'ఈ స్లిప్ కౌంటర్ వద్ద చూపించండి')}</p>
                  <p className="text-[8px] text-zinc-400">service.applyfields.com</p>
                </div>
              </div>
            )}

            {/* Modal Actions */}
            <div className="flex items-center justify-end gap-2 border-t border-zinc-100 pt-3">
              <button
                type="button"
                onClick={() => setSelectedSlipBooking(null)}
                className="rounded-xl border border-zinc-200 px-4 py-2 text-xs font-bold text-zinc-600 hover:bg-zinc-50"
              >
                {tr('Close', 'మూసివేయండి')}
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-crimson px-4 py-2 text-xs font-bold text-white hover:bg-burgundy transition shadow-sm"
              >
                <Printer className="h-4 w-4" />
                <span>{slipPrintFormat === 'a4' ? tr('Print A4 Slip', 'A4 స్లిప్ ప్రింట్') : tr('Print 80mm Thermal Slip', 'చిన్న స్లిప్ ప్రింట్')}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: 2-WAY DEFECT LOOP REPLACEMENT UPLOAD */}
      {correctingBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-lg rounded-2xl border border-white bg-white p-6 sm:p-8 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-rose-600" />
                <h3 className="text-base font-bold text-zinc-900">{tr('Send a correction to the centre', 'కేంద్రానికి సవరణ పంపండి')}</h3>
              </div>
              <button
                type="button"
                onClick={() => setCorrectingBooking(null)}
                className="rounded-xl p-1 text-zinc-400 hover:text-zinc-900"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {correctingBooking.defectReason && (
              <div className="rounded-2xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-900 space-y-1">
                <span className="font-bold block uppercase text-[10px] text-rose-800">{tr('What the centre asked for', 'కేంద్రం అడిగినది')}</span>
                <p className="leading-relaxed">{correctingBooking.defectReason}</p>
              </div>
            )}

            {uploadSuccessMessage ? (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center text-xs font-bold text-emerald-800 space-y-2">
                <SuccessCheck size={32} className="text-emerald-600 mx-auto" />
                <p className="text-sm">{tr(`Sent to ${correctingBooking.partner.name}`, `${correctingBooking.partner.name} కు పంపాం`)}</p>
                <p className="text-emerald-700 font-normal">
                  {tr('The operator sees it in your booking chat. Open the booking to follow up or attach a document.', 'కేంద్రం మీ బుకింగ్ చాట్‌లో చూస్తుంది. ఇంకా ఏమైనా చెప్పాలంటే బుకింగ్ తెరవండి.')}
                </p>
              </div>
            ) : (
              <form onSubmit={handleResolveCorrection} className="space-y-4 text-xs">
                <div>
                  <label htmlFor="correction-text" className="block text-xs font-bold text-zinc-900 mb-1.5">
                    {tr('What should the centre correct?', 'ఏం సరిచేయాలి?')}
                  </label>
                  <textarea
                    id="correction-text"
                    rows={4}
                    value={correctionText}
                    onChange={(e) => setCorrectionText(e.target.value)}
                    placeholder={tr("e.g. My father's name is spelled wrong: it should be 'Venkata Rao', not 'Venkat Rao'.", "ఉదా: మా నాన్న పేరు తప్పుగా ఉంది. 'Venkat Rao' కాదు, 'Venkata Rao'.")}
                    className="w-full rounded-xl border border-zinc-200 bg-white p-3 text-xs text-zinc-800 placeholder:text-zinc-400 focus:border-azure focus:outline-none"
                  />
                  {actionError && (
                    <p role="alert" className="mt-1 text-[11px] font-semibold text-red-700">
                      {actionError}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-end gap-2 border-t border-zinc-100 pt-3">
                  <button
                    type="button"
                    onClick={() => setCorrectingBooking(null)}
                    className="rounded-xl border border-zinc-200 px-4 py-2 text-xs font-bold text-zinc-600 hover:bg-zinc-50"
                  >
                    {tr('Cancel', 'వద్దు')}
                  </button>
                  <button
                    type="submit"
                    disabled={correctionText.trim().length < 3}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-crimson px-4 py-2 text-xs font-bold text-white hover:bg-burgundy disabled:opacity-50 transition"
                  >
                    <Upload className="h-4 w-4" />
                    <span>{tr('Send to centre', 'కేంద్రానికి పంపండి')}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
      {/* MODAL 3: GRIEVANCE & REFUND DISPUTE MODAL */}
      {disputingBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-lg rounded-2xl border border-white bg-white p-6 sm:p-8 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-rose-600" />
                <h3 className="text-base font-bold text-zinc-900">{tr('Report a problem with this booking', 'ఈ బుకింగ్ సమస్య చెప్పండి')}</h3>
              </div>
              <button
                type="button"
                onClick={() => setDisputingBooking(null)}
                className="rounded-full p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="rounded-2xl border border-zinc-100 bg-zinc-50 p-3.5 text-xs text-zinc-600 space-y-1">
              <div className="flex justify-between font-bold text-zinc-900">
                <span>{tr('Token:', 'టోకెన్:')} {disputingBooking.token}</span>
                <span>{tr('Center:', 'కేంద్రం:')} {disputingBooking.partner.name}</span>
              </div>
              <p>{tr('Booking Fee Paid:', 'బుకింగ్ ధర:')} {inr}{disputingBooking.total}.00 ({tr(disputingBooking.paymentMode, disputingBooking.paymentMode === 'online' ? 'ఆన్‌లైన్' : 'కౌంటర్')})</p>
            </div>

            <form onSubmit={handleFileDispute} className="space-y-4 text-xs">
              <div>
                <label className="block text-xs font-bold text-zinc-900 mb-1">
                  {tr('Reason for Grievance', 'ఏం సమస్య?')}
                </label>
                <select
                  value={disputeReason}
                  onChange={(e) => setDisputeReason(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-xs font-medium text-zinc-800 focus:border-azure focus:outline-none"
                >
                  {DISPUTE_REASONS.map(([en, telugu]) => (
                    <option key={en} value={en}>
                      {tr(en, telugu)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-900 mb-1">
                  {tr('Details & Evidence', 'ఏం జరిగింది?')}
                </label>
                <textarea
                  rows={3}
                  value={disputeDetails}
                  onChange={(e) => setDisputeDetails(e.target.value)}
                  placeholder={tr('Describe exactly what happened at the counter, unauthorized extra charges, or filing errors...', 'కౌంటర్ వద్ద ఏం జరిగిందో, ఎంత ఎక్కువ తీసుకున్నారో రాయండి...')}
                  required
                  className="w-full rounded-xl border border-zinc-200 bg-white p-3 text-xs text-zinc-800 placeholder:text-zinc-400 focus:border-azure focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-900 mb-1">
                  {tr('Amount you want back (INR, optional)', 'మీకు తిరిగి కావాల్సిన డబ్బు (₹, మీ ఇష్టం)')}
                </label>
                <input
                  type="number"
                  min={0}
                  max={disputingBooking.total || undefined}
                  value={disputeClaimAmount || disputingBooking.total}
                  onChange={(e) => setDisputeClaimAmount(Number(e.target.value))}
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs font-mono font-bold text-zinc-900 focus:border-azure focus:outline-none"
                />
                <span className="text-[11px] text-zinc-400 mt-0.5 block">
                  {tr("Leave 0 if you aren't asking for money back.", 'డబ్బు తిరిగి వద్దంటే 0 రాయండి.')}
                </span>
              </div>

              <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-[11px] text-amber-900 space-y-0.5">
                <p className="font-bold">{tr('What happens next', 'తర్వాత ఏం జరుగుతుంది')}</p>
                <p>
                  {tr('The ApplyFields team checks with the centre and replies to you with a notification. Any refund is arranged by our team.', 'ApplyFields బృందం కేంద్రంతో మాట్లాడి మీకు నోటిఫికేషన్‌లో తెలియజేస్తుంది. డబ్బు తిరిగి రావాలంటే మా బృందమే చూస్తుంది.')}
                </p>
              </div>
              {actionError && (
                <p role="alert" className="text-[11px] font-semibold text-red-700">
                  {actionError}
                </p>
              )}

              <div className="flex items-center justify-end gap-2 border-t border-zinc-100 pt-3">
                <button
                  type="button"
                  onClick={() => setDisputingBooking(null)}
                  className="rounded-xl border border-zinc-200 px-4 py-2 text-xs font-bold text-zinc-600 hover:bg-zinc-50"
                >
                  {tr('Cancel', 'వద్దు')}
                </button>
                <button
                  type="submit"
                  disabled={disputeDetails.trim().length < 10}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-5 py-2 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-50 transition shadow-sm"
                >
                  <span>{tr('Send complaint', 'ఫిర్యాదు పంపండి')}</span>

                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Grievance Filed Success Toast */}
      {disputeSuccessToast && (
        <div className="fixed bottom-6 right-6 z-50 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 shadow-xl text-xs font-bold text-emerald-900 flex items-center gap-2 animate-in fade-in slide-in-from-bottom-2">
          <SuccessCheck key={disputeSuccessToast} className="text-emerald-600" />
          <span>{disputeSuccessToast}</span>
        </div>
      )}
    </div>
  );
}
