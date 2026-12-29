'use client';

import { openRazorpayCheckout } from '@applyfields/ui';
import { CreditCard } from 'lucide-react';
import { useEffect, useState } from 'react';
import { apiGet, apiPost } from '@/lib/api';
import { SuccessCheck } from '@applyfields/ui';
import { useLanguage } from '@/lib/i18n';

interface BookingPayment {
  enabled: boolean;
  payable: boolean;
  charge_paise: number;
  fee_paise: number;
  total_paise: number;
  status: 'unpaid' | 'created' | 'paid' | 'refunded' | 'failed';
  refunded_paise: number;
  paid_at: string | null;
}

const rs = (p: number) => `₹${(p / 100).toLocaleString('en-IN')}`;

/**
 * Pay a booking online (Razorpay). The amount comes from the API (centre's charge + ApplyFields' convenience fee),
 * shown in full before paying. Renders nothing for someone else's booking or when payments are off.
 */
export function PayOnline({ bookingId }: { bookingId: string }) {
  const [info, setInfo] = useState<BookingPayment | null>(null);
  const [busy, setBusy] = useState(false);
  const { tr, trError } = useLanguage();
  const [error, setError] = useState<string | null>(null);

  const load = () => apiGet<BookingPayment>(`/payments/bookings/${bookingId}`).then((r) => setInfo(r.data));
  useEffect(() => {
    if (!/^[0-9a-f-]{36}$/i.test(bookingId)) return;
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reload only when the booking changes
  }, [bookingId]);

  async function pay() {
    setBusy(true);
    setError(null);
    try {
      const order = await apiPost<{ key_id: string; order_id: string; amount_paise: number }>(`/payments/bookings/${bookingId}/order`);
      if (!order.data) return setError(trError(order.error, 'Could not start the payment.', 'చెల్లింపు మొదలుపెట్టలేకపోయాం.'));
      const result = await openRazorpayCheckout({
        key_id: order.data.key_id,
        order_id: order.data.order_id,
        amount_paise: order.data.amount_paise,
        description: `Booking AF-${bookingId.slice(0, 8).toUpperCase()}`,
      });
      if (!result) return;
      const ok = await apiPost('/payments/verify', { kind: 'order', ...result });
      if (ok.error) setError(tr('Payment received, but not confirmed yet. Refresh in a minute.', 'డబ్బు అందింది, కానీ ఇంకా ఖరారు కాలేదు. ఒక నిమిషం తర్వాత మళ్ళీ చూడండి.'));
      await load();
    } catch (err) {
      setError(trError((err as Error).message, 'Could not start the payment.', 'చెల్లింపు మొదలుపెట్టలేకపోయాం.'));
    } finally {
      setBusy(false);
    }
  }

  if (!info) return null;
  if (info.status === 'paid' || info.status === 'refunded') {
    return (
      <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-bold text-emerald-800">
        <SuccessCheck />
        {info.status === 'refunded'
          ? tr(
              `Refunded ${rs(info.refunded_paise)} to your original payment method.`,
              `${rs(info.refunded_paise)} మీరు చెల్లించిన ఖాతాకే తిరిగి పంపాం.`,
            )
          : tr(
              `Paid online ${rs(info.total_paise)}${info.refunded_paise ? ` · ${rs(info.refunded_paise)} refunded` : ''}. Nothing more to pay at the centre for this booking.`,
              `ఆన్‌లైన్‌లో ${rs(info.total_paise)} చెల్లించారు${info.refunded_paise ? ` · ${rs(info.refunded_paise)} తిరిగి ఇచ్చాం` : ''}. ఈ బుకింగ్‌కు కేంద్రంలో ఇంకేమీ చెల్లించనక్కర్లేదు.`,
            )}
      </div>
    );
  }
  if (!info.enabled || !info.payable) return null;

  return (
    <div className="rounded-2xl border border-zinc-200 bg-white p-4 space-y-3 shadow-sm">
      <span className="text-xs font-semibold text-zinc-900">{tr('Pay online (optional)', 'ఆన్‌లైన్‌లో చెల్లించండి (మీ ఇష్టం)')}</span>
      <dl className="space-y-1 text-xs text-zinc-600">
        <div className="flex justify-between"><dt>{tr("Centre's charge", 'కేంద్రం ధర')}</dt><dd className="font-mono font-bold text-zinc-900">{rs(info.charge_paise)}</dd></div>
        {info.fee_paise > 0 && (
          <div className="flex justify-between"><dt>{tr('Counter fee', 'కౌంటర్ రుసుము')}</dt><dd className="font-mono font-bold text-zinc-900">{rs(info.fee_paise)}</dd></div>
        )}
        <div className="flex justify-between border-t border-zinc-200 pt-1 font-semibold text-zinc-900"><dt>{tr('Total', 'మొత్తం')}</dt><dd className="font-mono">{rs(info.total_paise)}</dd></div>
      </dl>
      <p className="text-[11px] text-zinc-600">{tr('Or pay at the centre. If the booking is cancelled, an online payment is refunded in full.', 'లేదా కేంద్రంలో చెల్లించండి. బుకింగ్ రద్దయితే ఆన్‌లైన్‌లో చెల్లించిన డబ్బు మొత్తం తిరిగి వస్తుంది.')}</p>
      {error && <p role="alert" className="text-xs font-semibold text-rose-700">{error}</p>}
      <button
        type="button"
        disabled={busy}
        onClick={() => void pay()}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-zinc-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-zinc-700 disabled:opacity-60"
      >
        <CreditCard className="h-4 w-4" /> {busy ? tr('Please wait…', 'ఆగండి…') : tr(`Pay ${rs(info.total_paise)} online`, `${rs(info.total_paise)} ఆన్‌లైన్‌లో చెల్లించండి`)}
      </button>
    </div>
  );
}
