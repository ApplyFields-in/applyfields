'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ShoppingBag,
  X,
  Trash2,
  ArrowRight,
  Clock,
  Building2,
  MapPin,
  ShieldCheck,
  Plus,
  Minus,
} from 'lucide-react';
import { kindLabel, SERVICE_KINDS } from '@applyfields/types/src/service-kind';
import { useCart } from '@/lib/cart-context';
import { useLanguage } from '@/lib/i18n';

export function CartDrawer() {
  const {
    items,
    partner,
    totalQuantity,
    subtotal,
    isCartOpen,
    setIsCartOpen,
    removeItem,
    updateQuantity,
    clearCart,
  } = useCart();

  const router = useRouter();
  const { locale, tr } = useLanguage();

  if (!isCartOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-zinc-900/40 backdrop-blur-sm transition-opacity"
        onClick={() => setIsCartOpen(false)}
      />

      <div className="fixed inset-y-0 right-0 flex max-w-full pl-10">
        <div className="w-screen max-w-md bg-white border-l border-zinc-200 text-zinc-900 shadow-2xl flex flex-col justify-between">
          {/* Header */}
          <div className="border-b border-zinc-200 p-5 bg-zinc-50">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-zinc-900 text-white shadow-sm">
                  <ShoppingBag className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-zinc-900">{tr('Your Service Cart', 'మీ కార్ట్')}</h2>
                  <p className="text-[11px] text-zinc-600 font-semibold">
                    {tr(`${totalQuantity} ${totalQuantity === 1 ? 'service item' : 'service items'} selected`, `${totalQuantity} సేవలు ఎంచుకున్నారు`)}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsCartOpen(false)}
                className="rounded-xl p-1.5 text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 transition"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Linked Partner Center Info */}
            {partner && (
              <div className="mt-4 rounded-2xl border border-white bg-white p-3.5 space-y-1 shadow-sm">
                <div className="flex items-center justify-between text-zinc-600 font-bold text-[10px] uppercase tracking-wider">
                  <span>{tr('Selected Center', 'ఎంచుకున్న కేంద్రం')}</span>
                  <span className="text-emerald-700 flex items-center gap-1 font-bold">
                    <ShieldCheck className="h-3 w-3 text-emerald-600" /> {tr('Verified Partner', 'ధృవీకరించిన కేంద్రం')}
                  </span>
                </div>
                <p className="font-semibold text-zinc-900 text-sm truncate">{partner.name}</p>
                <p className="text-zinc-600 text-[11px] flex items-center gap-1 truncate font-medium">
                  <MapPin className="h-3 w-3 text-zinc-900 shrink-0" />
                  {partner.address}, {partner.city}
                </p>
              </div>
            )}
          </div>

          {/* Items List */}
          <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-zinc-100">
            {items.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-3">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white shadow-sm text-zinc-500">
                  <ShoppingBag className="h-8 w-8" />
                </div>
                <h3 className="text-sm font-semibold text-zinc-900">{tr('Your cart is empty', 'మీ కార్ట్ ఖాళీగా ఉంది')}</h3>
                <p className="text-xs text-zinc-600 max-w-xs leading-relaxed font-medium">
                  {tr('Browse nearby MeeSeva, CSC, and Xerox centers to add certificate filing, PVC prints, or application assistance into your visit.', 'దగ్గరలోని మీసేవ, CSC, జిరాక్స్ కేంద్రాలను చూసి మీకు కావాల్సిన సేవలను ఇక్కడ చేర్చండి.')}
                </p>
              </div>
            ) : (
              items.map((item) => (
                <div
                  key={item.id}
                  className="cut-corner-card rounded-2xl border border-white bg-white p-4 space-y-2.5 shadow-sm transition hover:shadow-md"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="cut-corner-badge rounded-md bg-zinc-100 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-zinc-900">
                        {kindLabel(SERVICE_KINDS.find((k) => k.label === item.category) ?? { label: item.category, te: 'ఇతర సేవ' }, locale)}
                      </span>
                      <h4 className="font-semibold text-zinc-900 text-xs mt-1.5">{item.title}</h4>
                      <p className="text-[10px] text-zinc-600 flex items-center gap-1 mt-0.5 font-semibold">
                        <Clock className="h-2.5 w-2.5 text-zinc-900" /> {item.turnaround}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      className="text-zinc-400 hover:text-rose-600 transition p-1"
                      title={tr('Remove item', 'తీసివేయండి')}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Quantity and Price */}
                  <div className="flex items-center justify-between pt-2 border-t border-zinc-200 text-xs">
                    <div className="flex items-center rounded-xl bg-zinc-100 px-2 py-1">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="h-5 w-5 flex items-center justify-center text-zinc-600 hover:text-zinc-900 font-bold"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="font-mono font-semibold text-zinc-900 px-2.5">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="h-5 w-5 flex items-center justify-center text-zinc-600 hover:text-zinc-900 font-bold"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>

                    <div className="font-mono text-sm font-semibold text-zinc-900">
                      ₹{item.price * item.quantity}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer & Checkout CTA */}
          {items.length > 0 && (
            <div className="border-t border-zinc-200 p-5 space-y-4 bg-white">
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between text-zinc-600 font-medium">
                  <span>{tr(`Subtotal (${totalQuantity} items):`, `సేవల ధర (${totalQuantity}):`)}</span>
                  <span className="font-mono font-semibold text-zinc-900">₹{subtotal}</span>
                </div>
                <div className="flex justify-between text-zinc-600 font-medium">
                  <span>{tr('Center Booking Convenience:', 'బుకింగ్ రుసుము:')}</span>
                  <span className="font-mono font-bold text-emerald-700">{tr('FREE', 'ఉచితం')}</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-zinc-200 text-sm font-semibold text-zinc-900">
                  <span>{tr('Total Payable:', 'మొత్తం:')}</span>
                  <span className="font-mono text-zinc-900 text-base">₹{subtotal}</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={clearCart}
                  className="rounded-xl border border-zinc-200 bg-white px-3.5 py-3 text-xs font-semibold text-zinc-600 hover:text-rose-600 hover:bg-rose-50 transition shadow-sm"
                  title={tr('Clear all items', 'అన్నీ తీసివేయండి')}
                >
                  <Trash2 className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsCartOpen(false);
                    router.push('/checkout');
                  }}
                  className="cut-corner-btn flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-zinc-900 px-5 py-3 text-xs font-bold text-white hover:bg-zinc-700 transition active:scale-95"
                >
                  <span>{tr('Proceed to Slot Booking', 'సమయం ఎంచుకోండి')}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
