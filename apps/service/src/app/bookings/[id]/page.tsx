'use client';

import React, { useEffect, useState } from 'react';
import { PayOnline } from '@/components/pay-online';
import QRCode from 'qrcode';
import { bookingQr } from '@applyfields/types/src/booking-qr';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  Calendar,
  Clock,
  MapPin,
  Phone,
  MessageSquare,
  Mail,
  Printer,
  Share2,
  AlertCircle,
  FileText,
  ShieldCheck,
  ArrowLeft,
  X,
  ExternalLink,
} from 'lucide-react';
import {
  downloadBookingSummary,
  getBookingById,
  getBookingSlipUrl,
  getBookingMessages,
  markBookingMessagesRead,
  sendBookingMessage,
} from '@/lib/api';
import { BoyArt, DownloadIcon, SuccessCheck } from '@applyfields/ui';
import { counterFeePaise } from '@applyfields/types/src/fees';
import { useLanguage } from '@/lib/i18n';

interface StoredBooking {
  id: string;
  token: string;
  candidateName: string;
  candidatePhone: string;
  slotDate: string;
  slotTime: string;
  /** From the API: shown in the reader's language. slotDate/slotTime are what checkout saved in this browser. */
  appointmentAt?: string | null;
  status?: string;
  partner: {
    id: string;
    name: string;
    address: string;
    city: string;
    district: string;
    phone?: string;
    email?: string;
  };
  items: Array<{
    title: string;
    price: number;
    quantity: number;
    category: string;
  }>;
  total: number;
  intakeSummary?: string[];
  createdAt: string;
  officialAppNumber?: string | null;
  hasSlip?: boolean;
  /** From the API only (never cached in the browser): shown until the centre starts the work. */
  start_code?: string | null;
  /** false = the centre hasn't set a price yet (no total or counter fee to show). */
  priced?: boolean;
  /** Real status changes from the API, oldest first — the order tracker. */
  events?: Array<{ status: string; at: string; note: string | null }>;
}

/** Order tracker wording for each status a booking moves through. */
const STEP_LABEL: Record<string, [en: string, te: string]> = {
  new: ['Order placed', 'బుక్ చేశారు'],
  accepted: ['Accepted by the centre', 'కేంద్రం అంగీకరించింది'],
  in_progress: ['Work started at the centre', 'కేంద్రంలో పని మొదలైంది'],
  needs_fix: ['Sent back: fix your documents', 'పత్రాలు సరిచేయమని అడిగారు'],
  completed: ['Completed', 'పూర్తయింది'],
  cancelled: ['Cancelled', 'రద్దయింది'],
  rejected: ['Declined by the centre', 'కేంద్రం అంగీకరించలేదు'],
};

export default function BookingDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const bookingId = params?.id as string;
  const { tr, trError } = useLanguage();

  const [booking, setBooking] = useState<StoredBooking | null>(null);
  const [startQr, setStartQr] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [copied, setCopied] = useState(false);
  const [slipError, setSlipError] = useState<string | null>(null);
  const [pdfBusy, setPdfBusy] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);
  // ?chat=1 (a "new message" notification) opens the chat straight away. The page waits for the booking
  // before rendering anything, so reading the URL here can't cause a hydration mismatch.
  const [isChatOpen, setIsChatOpen] = useState(
    () => typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('chat') === '1',
  );
  // Checkout adds ?files=failed when the booking was saved but its files didn't reach the centre.
  const [filesFailed] = useState(
    () => typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('files') === 'failed',
  );
  const [newMsgText, setNewMsgText] = useState('');
  const [messages, setMessages] = useState<Array<{ id: string; sender: 'citizen' | 'partner'; text: string; time: string }>>([
    {
      id: 'm1',
      sender: 'partner',
      text: 'Hello! Your appointment slot is confirmed. Please let us know if you have any questions before arriving.',
      time: '11:00 AM',
    },
  ]);

  const hasStartCode = Boolean(booking?.start_code);

  useEffect(() => {
    if (!booking?.id || !booking.start_code) return; // the QR shows only inside the start-code box
    let live = true;
    void QRCode.toDataURL(bookingQr(booking.id, booking.start_code), { margin: 1, width: 352 })
      .then((url) => live && setStartQr(url))
      .catch(() => live && setStartQr(null));
    return () => {
      live = false;
    };
  }, [booking?.id, booking?.start_code]);
  const [codeSent, setCodeSent] = useState(false);

  // Live polling for booking messages when chat drawer is opened
  useEffect(() => {
    if (!isChatOpen || !booking?.id) return;
    let isMounted = true;

    async function fetchMessages() {
      try {
        const res = await getBookingMessages(booking!.id);
        if (res.data && res.data.length > 0 && isMounted) {
          const mapped = res.data.map((m) => ({
            id: m.id,
            sender: (m.sender_type === 'citizen' ? 'citizen' : 'partner') as 'citizen' | 'partner',
            text: m.message,
            time: new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          }));
          setMessages(mapped);
          markBookingMessagesRead(booking!.id, 'citizen').catch(() => {});
        }
        if (hasStartCode) {
          const fresh = await getBookingById(booking!.id);
          if (isMounted && fresh.data && !fresh.data.start_code) {
            setBooking((prev) => (prev ? { ...prev, start_code: null, status: fresh.data!.status } : prev));
          }
        }
      } catch (err) {
        console.warn('Could not load live messages:', err);
      }
    }

    fetchMessages();
    const interval = setInterval(fetchMessages, 5000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [isChatOpen, booking?.id, hasStartCode]);

  async function handleSendCitizenMsg(override?: string) {
    const text = (override ?? newMsgText).trim();
    if (!text || !booking) return;

    const userMsg = {
      id: `c-${Date.now()}`,
      sender: 'citizen' as const,
      text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (override === undefined) setNewMsgText('');

    // Send to live Core API
    try {
      await sendBookingMessage(booking.id, {
        message: text,
        sender_type: 'citizen',
        sender_name: booking.candidateName || 'Citizen Applicant',
      });
    } catch (err) {
      console.warn('Could not send message to live API:', err);
    }
  }

  useEffect(() => {
    let mounted = true;

    async function loadBooking() {
      if (typeof window === 'undefined' || !bookingId) return;

      // 1. First check localStorage for immediate cache
      let cached: StoredBooking | null = null;
      try {
        const raw = localStorage.getItem('applyfields_bookings_v1');
        if (raw) {
          const list: StoredBooking[] = JSON.parse(raw);
          const found = list.find((b) => b.id === bookingId || b.token === bookingId);
          if (found) {
            cached = found;
            if (mounted) setBooking(found);
          }
        }
      } catch {}

      // 2. If bookingId looks like a database UUID, fetch fresh details from API
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(bookingId);
      if (isUuid) {
        try {
          const res = await getBookingById(bookingId);
          if (mounted && res.data) {
            const apiBooking: StoredBooking = {
              id: res.data.id,
              token: `AF-${res.data.id.slice(0, 8).toUpperCase()}`,
              candidateName: cached?.candidateName || res.data.user_note?.match(/Applicant:\s*([^;]+)/)?.[1] || 'Citizen Applicant',
              candidatePhone: cached?.candidatePhone || '',
              appointmentAt: res.data.appointment_at,
              slotDate: cached?.slotDate || '',
              slotTime: cached?.slotTime || '',
              status: res.data.status,
              start_code: res.data.start_code ?? null,
              partner: {
                id: res.data.partner_id,
                name: res.data.partner_business_name,
                address: res.data.partner_address ?? '',
                city: '',
                district: '',
                phone: res.data.partner_phone || undefined,
                email: res.data.partner_email || undefined,
              },
              items: cached?.items || [
                {
                  title: res.data.service_name || '',
                  price: (res.data.final_paise ?? res.data.quoted_paise ?? 0) / 100,
                  quantity: 1,
                  category: 'MeeSeva',
                },
              ],
              total: cached?.total ?? (res.data.final_paise ?? res.data.quoted_paise ?? 0) / 100,
              intakeSummary: cached?.intakeSummary,
              createdAt: res.data.created_at,
              officialAppNumber: res.data.official_app_number,
              hasSlip: res.data.has_acknowledgment_slip,
              priced: Boolean(cached?.items) || (res.data.final_paise ?? res.data.quoted_paise) != null,
              // Wrong start-code tries are logged with an unchanged status — not progress, so skipped
              events: (res.data.events ?? [])
                .filter((e) => e.from_status !== e.to_status)
                .sort((a, b) => a.created_at.localeCompare(b.created_at))
                .map((e) => ({ status: e.to_status, at: e.created_at, note: e.note })),
            };

            setBooking(apiBooking);
            return;
          }
        } catch (err) {
          console.warn('Could not fetch booking from API:', err);
        }
      }

      // 3. Neither cached nor found on the API: say so, never show a sample slip.
      if (!cached && mounted) setNotFound(true);
    }

    loadBooking();
    return () => {
      mounted = false;
    };
  }, [bookingId]);

  if (!booking && notFound) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center text-zinc-600 space-y-3">
        <BoyArt pose="not-found" />
        <p className="text-base font-bold text-zinc-900">{tr("We couldn't find this booking", 'ఈ బుకింగ్ దొరకలేదు')}</p>
        <p className="text-sm">{tr('Check the link, or sign in to see your bookings.', 'లింక్ సరిచూడండి, లేదా మీ బుకింగ్‌ల కోసం సైన్ ఇన్ చేయండి.')}</p>
        <a href="/my-bookings" className="inline-block rounded-xl bg-crimson px-4 py-2 text-xs font-bold text-white">
          {tr('My bookings', 'నా బుకింగ్‌లు')}
        </a>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center text-zinc-600">
        <p className="text-sm">{tr('Loading appointment slip...', 'మీ బుకింగ్ వస్తోంది...')}</p>
      </div>
    );
  }

  const when = (dateLocale: string) => {
    if (!booking.appointmentAt) return { date: booking.slotDate, time: booking.slotTime };
    const at = new Date(booking.appointmentAt);
    return {
      date: at.toLocaleDateString(dateLocale, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }),
      time: at.toLocaleTimeString(dateLocale, { hour: '2-digit', minute: '2-digit' }),
    };
  };
  const dateLocale = tr('en-IN', 'te-IN');
  const slot = when(dateLocale);
  const itemTitle = (it: { title: string }) => it.title || tr('Government / MeeSeva Facilitation Service', 'ప్రభుత్వ / మీసేవ సేవ');

  function handleShare() {
    if (navigator.share) {
      navigator.share({
        title: `${tr('ApplyFields Appointment Slip', 'ApplyFields బుకింగ్ స్లిప్')} #${booking?.token}`,
        text: tr(
          `My reserved appointment at ${booking?.partner.name} on ${slot.date} at ${slot.time}. Token #${booking?.token}`,
          `${booking?.partner.name} లో నా బుకింగ్: ${slot.date}, ${slot.time}. టోకెన్ #${booking?.token}`,
        ),
        url: window.location.href,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  function createCalendarUrl() {
    const title = encodeURIComponent(`${tr('ApplyFields Center Appointment', 'ApplyFields కేంద్రం బుకింగ్')} - ${booking?.partner.name}`);
    const details = encodeURIComponent(
      `${tr('Appointment Token', 'టోకెన్')}: #${booking?.token}\n${tr('Center', 'కేంద్రం')}: ${booking?.partner.name}\n${tr('Address', 'చిరునామా')}: ${booking?.partner.address}\n${tr('Services', 'సేవలు')}: ${booking?.items.map(itemTitle).join(', ')}`,
    );
    const location = encodeURIComponent(`${booking?.partner.address}, ${booking?.partner.city}`);
    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&details=${details}&location=${location}`;
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-6 pb-28">
      {/* Back button */}
      <div>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-600 hover:text-zinc-900 transition"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> {tr('Back to Citizen Services', 'సేవలకు తిరిగి వెళ్ళండి')}
        </Link>
      </div>

      {filesFailed && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
          {tr('Your booking is saved, but your files did not reach the centre. Please bring them on your phone or a pen drive.', 'మీ బుకింగ్ అయింది, కానీ ఫైళ్ళు కేంద్రానికి అందలేదు. వాటిని ఫోన్‌లో లేదా పెన్ డ్రైవ్‌లో తీసుకురండి.')}
        </p>
      )}

      {/* Main Digital Appointment Token Slip */}
      <div className="cut-corner-card rounded-2xl border border-white bg-white p-6 sm:p-8 space-y-6 shadow-clay-card">
        {booking.start_code && (
          <div className="rounded-2xl border-2 border-dashed border-crimson/40 bg-zinc-50 p-4 text-center">
            <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-600">{tr('Your start code', 'మీ ప్రారంభ కోడ్')}</p>
            <p
              className="mt-1 font-mono text-4xl font-semibold tracking-[0.4em] text-zinc-900"
              aria-label={`${tr('Start code', 'ప్రారంభ కోడ్')} ${booking.start_code.split('').join(' ')}`}
            >
              {booking.start_code}
            </p>
            <p className="mt-1 text-xs text-zinc-600">
              {tr('When you reach the centre, show this QR or tell them the code (or send it in the chat). They can only start your work with it.', 'కేంద్రానికి వెళ్ళాక ఈ QR చూపించండి లేదా కోడ్ చెప్పండి (చాట్‌లో కూడా పంపవచ్చు). ఈ కోడ్ ఉంటేనే వారు పని మొదలుపెట్టగలరు.')}
            </p>
            {startQr && (
              // eslint-disable-next-line @next/next/no-img-element -- a data: URL drawn on this device, not a remote image
              <img src={startQr} alt={tr('Booking QR for the centre to scan', 'కేంద్రం స్కాన్ చేయాల్సిన QR')} width={176} height={176} className="mx-auto mt-3 rounded-lg bg-white p-2" />
            )}
          </div>
        )}

        {/* Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-zinc-200 pb-6">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200">
              <SuccessCheck size={24} />
            </div>
            <div>
              <span className={`cut-corner-badge rounded-md px-2.5 py-0.5 text-[10px] font-semibold uppercase ${
                booking.status === 'completed'
                  ? 'bg-emerald-100 text-emerald-800 ring-1 ring-emerald-300'
                  : booking.status === 'in_progress'
                  ? 'bg-zinc-100 text-zinc-900 ring-1 ring-zinc-300'
                  : booking.status === 'cancelled' || booking.status === 'rejected' || booking.status === 'needs_fix'
                  ? 'bg-rose-100 text-rose-800 ring-1 ring-rose-300'
                  : 'bg-emerald-100 text-emerald-800'
              }`}>
                {booking.status === 'completed'
                  ? tr('Service Completed & Delivered', 'పని పూర్తయింది')
                  : booking.status === 'in_progress'
                  ? tr('In Progress at Counter', 'పని జరుగుతోంది')
                  : booking.status === 'needs_fix'
                  ? tr('Action needed: fix your documents', 'మీ పత్రాలు సరిచేయండి')
                  : booking.status === 'cancelled'
                  ? tr('Booking Cancelled', 'బుకింగ్ రద్దయింది')
                  : booking.status === 'rejected'
                  ? tr('Booking Declined', 'కేంద్రం అంగీకరించలేదు')
                  : tr('Confirmed & Slot Locked', 'బుకింగ్ ఖరారైంది')}
              </span>
              <h1 className="text-xl sm:text-2xl font-semibold text-zinc-900 mt-0.5">
                {tr('Digital Appointment Token', 'మీ బుకింగ్ టోకెన్')}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleShare}
              className="cut-corner-btn inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs font-bold text-zinc-900 hover:border-crimson shadow-sm"
            >
              <Share2 className="h-3.5 w-3.5" /> {copied ? tr('Link Copied!', 'లింక్ కాపీ అయింది!') : tr('Share', 'పంపండి')}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="cut-corner-btn inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs font-bold text-zinc-900 hover:border-crimson shadow-sm"
            >
              <Printer className="h-3.5 w-3.5" /> {tr('Print', 'ప్రింట్')}
            </button>
            <button
              type="button"
              disabled={pdfBusy}
              onClick={async () => {
                setPdfBusy(true);
                const failed = await downloadBookingSummary(booking.id);
                setPdfError(failed && trError(failed, failed, 'PDF ఇప్పుడు తయారు కాలేదు. మళ్ళీ ప్రయత్నించండి.'));
                setPdfBusy(false);
              }}
              className="cut-corner-btn inline-flex items-center gap-1.5 rounded-xl bg-crimson px-4 py-2 text-xs font-bold text-white hover:bg-burgundy disabled:opacity-60"
            >
              <DownloadIcon busy={pdfBusy} failed={pdfError !== null} /> {pdfBusy ? tr('Preparing…', 'సిద్ధమవుతోంది…') : tr('Download PDF', 'PDF డౌన్‌లోడ్')}
            </button>
          </div>
        </div>
        {pdfError && (
          <p className="-mt-3 flex items-center gap-1.5 rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" /> {pdfError}
          </p>
        )}

        {/* Order tracker — every real status change, with time. Notifications point back here. */}
        {booking.events && booking.events.length > 0 && (
          <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-600">{tr('Order progress', 'బుకింగ్ ఎక్కడి వరకు వచ్చింది')}</p>
            <ol className="mt-3 space-y-3">
              {booking.events.map((e, i) => {
                const latest = i === booking.events!.length - 1;
                const bad = e.status === 'cancelled' || e.status === 'rejected' || e.status === 'needs_fix';
                return (
                  <li key={`${e.status}-${e.at}`} className="flex gap-3">
                    <span
                      className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${
                        bad ? 'bg-rose-500' : latest ? 'bg-crimson ring-4 ring-crimson/20' : 'bg-emerald-500'
                      }`}
                    />
                    <div className="min-w-0">
                      <p className={`text-xs font-bold ${latest ? 'text-zinc-900' : 'text-zinc-600'}`}>
                        {STEP_LABEL[e.status] ? tr(...STEP_LABEL[e.status]) : e.status}
                      </p>
                      <p className="text-[11px] text-zinc-500">
                        {new Date(e.at).toLocaleString(dateLocale, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}
                      </p>
                      {/* The centre's note when sending back / declining — what the citizen must do */}
                      {e.note && (e.status === 'needs_fix' || e.status === 'rejected' || e.status === 'cancelled') && (
                        <p className="mt-0.5 text-[11px] text-rose-700">{e.note}</p>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
            {booking.status !== 'completed' && booking.status !== 'cancelled' && booking.status !== 'rejected' && (
              <p className="mt-3 border-t border-zinc-200 pt-2 text-[11px] text-zinc-600">
                {tr("We'll send you a notification at every step.", 'ప్రతి దశలో మీకు నోటిఫికేషన్ పంపుతాం.')}
              </p>
            )}
          </div>
        )}

        {/* Token: what the citizen reads out at the counter */}
        <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-5 space-y-1">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-600">{tr('Token', 'టోకెన్')}</span>
          <div className="font-mono text-3xl sm:text-4xl font-semibold text-zinc-900 tracking-tight">#{booking.token}</div>
          <p className="text-xs text-zinc-600">{tr('Show this token at the centre counter.', 'ఈ టోకెన్ కేంద్రం కౌంటర్ వద్ద చూపించండి.')}</p>
        </div>

        {/* Filed on the official portal: application number + acknowledgment slip */}
        {booking.officialAppNumber && (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="space-y-0.5">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-800">
                {tr('Filed on the official portal', 'ప్రభుత్వ వెబ్‌సైట్‌లో దరఖాస్తు చేశారు')}
              </span>
              <div className="font-mono text-lg font-semibold text-zinc-900 break-all">
                {booking.officialAppNumber}
              </div>
              <p className="text-[11px] text-emerald-900 font-medium">
                {tr('Official Application No. Keep it to track your application on the government portal.', 'ఇది మీ దరఖాస్తు నంబర్. ప్రభుత్వ వెబ్‌సైట్‌లో చూడటానికి దాచుకోండి.')}
              </p>
            </div>
            {booking.hasSlip && (
              <button
                type="button"
                onClick={async () => {
                  setSlipError(null);
                  const res = await getBookingSlipUrl(booking.id);
                  // Signed URL is sent as an attachment, so this downloads without leaving the page
                  // (window.open after an await gets popup-blocked).
                  if (res.data?.url) window.location.assign(res.data.url);
                  else setSlipError(trError(res.error, 'Could not open the slip.', 'స్లిప్ తెరుచుకోలేదు.'));
                }}
                className="cut-corner-btn inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 shadow-sm"
              >
                <FileText className="h-3.5 w-3.5" /> {tr('Download Acknowledgment Slip', 'రసీదు డౌన్‌లోడ్ చేయండి')}
              </button>
            )}
            {slipError && <p className="text-[11px] font-bold text-rose-700">{slipError}</p>}
          </div>
        )}

        {/* Appointment Grid Info */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="rounded-2xl bg-zinc-100 p-4 space-y-2">
            <span className="text-zinc-600 font-bold uppercase text-[10px]">
              {tr('Appointment Schedule', 'మీ సమయం')}
            </span>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-crimson" />
                <span className="font-semibold text-zinc-900 text-sm">{slot.date || tr('Time not set yet', 'సమయం ఇంకా లేదు')}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-emerald-600" />
                <span className="font-mono font-semibold text-emerald-700">{slot.time}</span>
              </div>
            </div>
            <div className="pt-2">
              <a
                href={createCalendarUrl()}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-[11px] font-bold text-zinc-900 hover:underline"
              >
                {tr('+ Add to Google Calendar', '+ గూగుల్ క్యాలెండర్‌లో చేర్చండి')} <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>

          <div className="rounded-2xl bg-zinc-100 p-4 space-y-2">
            <span className="text-zinc-600 font-bold uppercase text-[10px]">
              {tr('Verified Partner Center', 'ధృవీకరించిన కేంద్రం')}
            </span>
            <div className="space-y-1">
              <div className="font-semibold text-zinc-900 text-sm">{booking.partner.name}</div>
              <div className="flex items-start gap-1.5 text-zinc-600 font-medium">
                <MapPin className="h-4 w-4 text-crimson shrink-0 mt-0.5" />
                <span>{[booking.partner.address, booking.partner.city].filter(Boolean).join(', ')}</span>
              </div>
            </div>
            <div className="pt-2 flex items-center gap-3">
              {booking.partner.phone && (
                <a
                  href={`tel:${booking.partner.phone}`}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-azure-dark hover:underline"
                >
                  <Phone className="h-3 w-3" /> {tr('Call Center', 'కేంద్రానికి కాల్')}
                </a>
              )}
              {booking.partner.email && (
                <a
                  href={`mailto:${booking.partner.email}?subject=${encodeURIComponent(`Appointment ${booking.token}`)}&body=${encodeURIComponent(`Hello, I have an appointment (token ${booking.token}) at your centre.`)}`}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-zinc-900 hover:text-zinc-900"
                >
                  <Mail className="h-3 w-3 text-crimson" /> {tr('Email centre', 'కేంద్రానికి ఈమెయిల్')}
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Booked Services Summary — services + counter fee (same rule as checkout) */}
        {(() => {
          const services = booking.items.reduce((s, it) => s + it.price * it.quantity, 0);
          const fee = booking.priced === false ? 0 : counterFeePaise(Math.round(services * 100)) / 100;
          return (
            <div className="rounded-2xl bg-white border border-zinc-200 p-4 space-y-3 shadow-sm">
              <div className="flex items-center justify-between border-b border-zinc-200 pb-2">
                <span className="text-xs font-semibold text-zinc-900">{tr('Booked Services & Estimated Total', 'బుక్ చేసిన సేవలు, మొత్తం')}</span>
                <span className="font-mono text-sm font-semibold text-zinc-900">
                  {booking.priced === false ? tr('Price to be confirmed', 'ధర ఇంకా చెప్పలేదు') : `₹${services + fee}`}
                </span>
              </div>
              <div className="space-y-1.5">
                {booking.items.map((it, idx) => (
                  <div key={idx} className="flex items-center justify-between text-xs text-zinc-600 font-medium">
                    <span>{it.quantity}x {itemTitle(it)}</span>
                    <span className="font-mono text-zinc-900 font-bold">₹{it.price * it.quantity}</span>
                  </div>
                ))}
                {fee > 0 && (
                  <div className="flex items-center justify-between text-xs text-zinc-600 font-medium">
                    <span>{tr('Counter fee', 'కౌంటర్ రుసుము')}</span>
                    <span className="font-mono text-zinc-900 font-bold">₹{fee}</span>
                  </div>
                )}
              </div>
            </div>
          );
        })()}

        <PayOnline bookingId={booking.id} />

        {/* Dynamic Intake Checklist of Original Physical Documents to Bring */}
        <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 space-y-2">
          <h3 className="text-xs font-semibold text-amber-900 flex items-center gap-2">
            <FileText className="h-4 w-4 text-amber-700" />
            {tr('Checklist of Physical Documents to Bring:', 'తీసుకురావాల్సిన పత్రాలు:')}
          </h3>
          <ul className="list-disc pl-5 space-y-1 text-xs text-amber-900 font-medium">
            <li>{tr('Original physical Aadhaar Card (mandatory for identity verification or biometric token)', 'అసలు ఆధార్ కార్డ్ (తప్పనిసరి)')}</li>
            <li>{tr('2 passport-sized photographs (if your booking includes new PAN application)', '2 పాస్‌పోర్ట్ సైజు ఫోటోలు (కొత్త పాన్ కార్డ్ అయితే)')}</li>
            <li>{tr('Original educational or transfer certificates (if applying for community/income certificates)', 'అసలు చదువు సర్టిఫికెట్లు లేదా TC (కుల / ఆదాయ సర్టిఫికెట్ అయితే)')}</li>
            <li>{tr('Mobile phone carrying the SIM registered for OTP authentication', 'OTP వచ్చే నంబర్ ఉన్న ఫోన్')}</li>
          </ul>
        </div>

        {/* Operator Chat Desk 1-Click Action */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-2xl border border-zinc-400/40 bg-zinc-100 p-4">
          <div className="space-y-0.5">
            <span className="text-xs font-semibold text-zinc-900 flex items-center gap-1.5">
              <MessageSquare className="h-3.5 w-3.5 text-crimson" /> {tr('Direct Communication Desk', 'కేంద్రంతో మాట్లాడండి')}
            </span>
            <p className="text-[11px] text-zinc-600 font-medium">
              {tr('Need to ask about parking, exact shop landmarks, custom paper, or update your arrival time?', 'దారి, పత్రాలు, మీరు వచ్చే సమయం గురించి అడగాలా?')}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsChatOpen(true)}
              className="cut-corner-btn inline-flex items-center justify-center gap-1.5 rounded-xl bg-azure px-4 py-2 text-xs font-bold text-white hover:bg-azure-dark transition shrink-0"
            >
              <MessageSquare className="h-4 w-4" /> {tr('Open Live Chat Desk', 'చాట్ తెరవండి')}
            </button>
            {booking.partner.email && (
              <a
                href={`mailto:${booking.partner.email}?subject=${encodeURIComponent(`Appointment ${booking.token}`)}&body=${encodeURIComponent(`Hello, I hold appointment token ${booking.token} for ${when('en-IN').date} ${when('en-IN').time}.`)}`}
                className="cut-corner-btn inline-flex items-center justify-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs font-bold text-zinc-900 hover:bg-zinc-50 transition shrink-0 shadow-sm"
                title={tr('Email the centre', 'కేంద్రానికి ఈమెయిల్')}
              >
                <Mail className="h-4 w-4" /> {tr('Email', 'ఈమెయిల్')}
              </a>
            )}

          </div>
        </div>
      </div>

      {/* Citizen <-> Partner Live Chat Modal */}
      {isChatOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/50 p-4 backdrop-blur-md animate-in fade-in">
          <div className="w-full max-w-lg rounded-2xl border border-white bg-white shadow-2xl flex flex-col h-[520px] overflow-hidden">
            {/* Modal Header */}
            <div className="p-4 border-b border-zinc-200 bg-zinc-50 flex items-center justify-between">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-sm text-zinc-900">{booking.partner.name}</h3>
                  <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                    {tr('Operator Online', 'ఆన్‌లైన్')}
                  </span>
                </div>
                <p className="text-[11px] text-zinc-600">
                  {tr('Appointment Token:', 'టోకెన్:')} <strong className="text-zinc-900 font-mono">#{booking.token}</strong>
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsChatOpen(false)}
                className="flex items-center text-zinc-600 hover:text-zinc-900 text-xs font-bold p-1 rounded-lg hover:bg-zinc-100"
              >
                <X className="size-3.5 inline mr-1" />
                <span>{tr('Close', 'మూసివేయండి')}</span>
              </button>
            </div>

            {booking.start_code && (
              <div className="flex items-center gap-3 border-b border-zinc-200 bg-zinc-50 px-4 py-3">
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-600">{tr('Your start code', 'మీ ప్రారంభ కోడ్')}</p>
                  <p
                    className="font-mono text-2xl font-semibold tracking-[0.35em] text-zinc-900"
                    aria-label={`${tr('Start code', 'ప్రారంభ కోడ్')} ${booking.start_code.split('').join(' ')}`}
                  >
                    {booking.start_code}
                  </p>
                  <p className="text-[11px] text-zinc-600">{tr('The centre needs it to start your work. Send it when you are there.', 'పని మొదలుపెట్టడానికి కేంద్రానికి ఇది కావాలి. అక్కడికి వెళ్ళాక పంపండి.')}</p>
                </div>
                <button
                  type="button"
                  disabled={codeSent}
                  onClick={() => {
                    setCodeSent(true);
                    void handleSendCitizenMsg(`My start code is ${booking.start_code}`);
                  }}
                  className="shrink-0 rounded-xl bg-crimson px-3 py-2 text-xs font-bold text-white hover:bg-burgundy disabled:bg-emerald-600"
                >
                  {codeSent ? tr('Sent ✓', 'పంపారు ✓') : tr('Send in chat', 'చాట్‌లో పంపండి')}
                </button>
              </div>
            )}

            {/* Chat Messages Stream */}
            <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-page">
              {messages.map((msg) => {
                const isCitizen = msg.sender === 'citizen';
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isCitizen ? 'items-end' : 'items-start'}`}
                  >
                    <div className="text-[10px] text-zinc-500 mb-0.5 px-1 font-semibold">
                      {isCitizen ? tr('You', 'మీరు') : booking.partner.name} · {msg.time}
                    </div>
                    <div
                      className={`rounded-2xl px-4 py-2.5 text-xs max-w-xs leading-relaxed shadow-sm ${
                        isCitizen
                          ? 'bg-crimson text-white font-medium rounded-tr-sm'
                          : 'bg-white text-zinc-900 border border-zinc-200 rounded-tl-sm'
                      }`}
                    >
                      {msg.id === 'm1'
                        ? tr(msg.text, 'నమస్కారం! మీ సమయం ఖరారైంది. వచ్చే ముందు ఏమైనా సందేహాలు ఉంటే అడగండి.')
                        : msg.text}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Input Bar */}
            <div className="p-3 border-t border-zinc-200 bg-white flex items-center gap-2">
              <input
                type="text"
                placeholder={tr('Ask operator (e.g. Please print on glossy 100 GSM paper)...', 'మీ సందేశం రాయండి...')}
                value={newMsgText}
                onChange={(e) => setNewMsgText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleSendCitizenMsg();
                  }
                }}
                className="flex-1 rounded-xl bg-white border border-zinc-200 px-3.5 py-2 text-xs text-zinc-900 placeholder-zinc-500 focus:border-azure outline-none font-medium"
              />
              <button
                type="button"
                onClick={() => void handleSendCitizenMsg()}
                className="cut-corner-btn rounded-xl bg-crimson px-4 py-2 text-xs font-bold text-white hover:bg-burgundy transition"
              >
                {tr('Send', 'పంపండి')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
