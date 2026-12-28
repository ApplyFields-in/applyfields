'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Calendar,
  Clock,
  MapPin,
  CheckCircle2,
  ShieldCheck,
  CreditCard,
  ShoppingBag,
  ArrowRight,
  User,
  Phone,
  FileCheck2,
  AlertCircle,
  Layers,
} from 'lucide-react';
import { useCart } from '@/lib/cart-context';
import { useAuth } from '@/lib/auth-context';
import { DynamicIntakeForm, type CombinedIntakePayload } from '@/components/intake/DynamicIntakeForm';
import { SlotPicker, type TimeSlot } from '@/components/slot-picker';
import { createBooking, listMyAddresses, shareBookingDocuments } from '@/lib/api';
import type { SavedAddress } from '@applyfields/types';
import { counterFeePaise } from '@applyfields/types/src/fees';
import { ShareLockerDocuments } from '@/components/share-locker-documents';
import { trackServiceEvent } from '@/lib/analytics/tracker';

export default function CheckoutPage() {
  const { items, partner, subtotal, totalQuantity, clearCart } = useCart();
  const counterFee = counterFeePaise(Math.round(subtotal * 100)) / 100;
  const orderTotal = subtotal + counterFee;
  const { user } = useAuth();
  const router = useRouter();

  // Selected date & slot
  const [selectedDate, setSelectedDate] = useState(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  });
  // No pre-picked time: the centre's real open times load in the picker.
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const [candidateName, setCandidateName] = useState(user?.full_name || '');
  const [candidatePhone, setCandidatePhone] = useState(user?.phone || '');
  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string>('');
  const [intakePayload, setIntakePayload] = useState<CombinedIntakePayload>({});
  const [sharedDocIds, setSharedDocIds] = useState<string[]>([]);
  const [paymentMode, setPaymentMode] = useState<'counter' | 'online'>('counter');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!user) return;
    void listMyAddresses().then((r) => {
      if (r.data && r.data.length > 0) {
        setSavedAddresses(r.data);
        setSelectedAddressId((prev) => prev || r.data![0].id);
      }
    });
  }, [user]);

  useEffect(() => {
    if (partner?.id) {
      trackServiceEvent('booking_slot_start', {
        entity_type: 'partner',
        entity_id: partner.id,
        metadata: { partner_name: partner.name, total_items: items.length, subtotal },
      });
    }
  }, [partner?.id, partner?.name, items.length, subtotal]);

  if (items.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white shadow-clay-card text-zinc-500">
          <ShoppingBag className="h-8 w-8 text-zinc-900" />
        </div>
        <h2 className="text-xl font-semibold text-zinc-900">Your visit cart is empty</h2>
        <p className="text-xs text-zinc-600 font-medium">
          Please select services from a verified partner center before booking a slot.
        </p>
        <div className="pt-2">
          <Link
            href="/"
            className="cut-corner-btn inline-flex items-center gap-2 rounded-xl bg-zinc-900 px-5 py-2.5 text-xs font-bold text-white hover:bg-zinc-700"
          >
            ← Explore Centers &amp; Services
          </Link>
        </div>
      </div>
    );
  }

  async function handleConfirmBooking() {
    setSubmitError(null);
    if (!candidateName.trim() || !candidatePhone.trim()) {
      setSubmitError('Please enter your name and mobile number.');
      return;
    }
    if (!selectedSlot) {
      setSubmitError('Please pick a time slot.');
      return;
    }

    // Check if partner has a valid database UUID
    const isUuid = !!partner?.id && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(partner.id);
    if (!isUuid || !partner) {
      setSubmitError('Please choose a centre from the list before booking.');
      return;
    }

    setIsSubmitting(true);
    let token = '';
    let bookingRecordId = '';
    const cleanPhone = candidatePhone.replace(/\s+/g, '');

    // Formulate ISO appointment timestamp
    let appointmentAt: string | undefined = undefined;
    try {
      if (selectedDate && selectedSlot.startTime) {
        // Slots are in the centre's time (IST), whatever time zone this browser is set to
        appointmentAt = new Date(`${selectedDate}T${selectedSlot.startTime}:00+05:30`).toISOString();
      }
    } catch {}

    if (isUuid && partner) {
      try {
        const firstService = items[0];
        const serviceUuid = firstService?.serviceId && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(firstService.serviceId)
          ? firstService.serviceId
          : undefined;

        const chosenAddr = savedAddresses.find((a) => a.id === selectedAddressId);
        const addrText = chosenAddr
          ? `; Address (${chosenAddr.label}): ${[chosenAddr.area, chosenAddr.district, chosenAddr.state, chosenAddr.pincode].filter(Boolean).join(', ')}`
          : '';

        const bookingRes = await createBooking({
          partner_id: partner.id,
          partner_service_id: serviceUuid,
          appointment_at: appointmentAt,
          contact_phone: cleanPhone,
          user_note: `Applicant: ${candidateName.trim()}; Contact: ${cleanPhone}${addrText}; Services: ${items.map((it) => `${it.quantity}x ${it.title}`).join(', ')}; Intake: ${JSON.stringify(intakePayload)}`,
        });

        if (bookingRes.data?.id) {
          bookingRecordId = bookingRes.data.id;
          token = `AF-${bookingRes.data.id.slice(0, 8).toUpperCase()}`;
        } else {
          setSubmitError(bookingRes.error || 'The centre could not take this booking. Please try another time.');
        }
      } catch {
        setSubmitError('We could not reach the server. Please check your internet and try again.');
      }
    }

    // Never show a "confirmed" booking that the centre didn't receive.
    if (!bookingRecordId) {
      setIsSubmitting(false);
      return;
    }

    const newBooking = {
      id: bookingRecordId,
      token,
      candidateName: candidateName.trim(),
      candidatePhone: cleanPhone,
      slotDate: selectedDate,
      slotTime: selectedSlot.time,
      partner,
      items: items.map((it) => ({
        title: it.title,
        price: it.price,
        quantity: it.quantity,
        category: it.category,
      })),
      total: orderTotal,
      intakeData: intakePayload,
      createdAt: new Date().toISOString(),
    };

    if (typeof window !== 'undefined') {
      try {
        const existingRaw = localStorage.getItem('applyfields_bookings_v1');
        const list = existingRaw ? JSON.parse(existingRaw) : [];
        list.unshift(newBooking);
        localStorage.setItem('applyfields_bookings_v1', JSON.stringify(list));
      } catch {}
    }

    trackServiceEvent('booking_slot_completed', {
      entity_type: 'service',
      entity_id: bookingRecordId,
      metadata: { token, partner_id: partner?.id, total: orderTotal, counter_fee: counterFee },
    });

    clearCart();
    // The booking exists either way; a failed share shows on the booking page as "no documents shared".
    if (sharedDocIds.length) await shareBookingDocuments(bookingRecordId, sharedDocIds).catch(() => null);

    setIsSubmitting(false);
    router.push(`/bookings/${bookingRecordId}`);
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 pb-28">
      {/* Header */}
      <div>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-600 hover:text-zinc-900 transition"
        >
          ← Return to Services
        </Link>
        <h1 className="text-2xl sm:text-3xl font-semibold text-zinc-900 tracking-tight mt-2">
          Reserve Appointment Window
        </h1>
        <p className="text-xs text-zinc-600 mt-1 font-medium">
          Lock in your reserved time slot at <strong className="text-zinc-900">{partner?.name}</strong>.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Left Column: Intake & Slot Reservation */}
        <div className="lg:col-span-2 space-y-6">
          {/* Step 1: Candidate Contact Info */}
          <div className="cut-corner-card rounded-2xl border border-white bg-white p-6 space-y-4 shadow-clay-card">
            <h2 className="text-sm font-semibold text-zinc-900 flex items-center gap-2">
              <User className="h-4 w-4 text-zinc-900" />
              1. Candidate &amp; Contact Details
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-zinc-600 font-bold mb-1">Full Name *</label>
                <input
                  type="text"
                  value={candidateName}
                  onChange={(e) => setCandidateName(e.target.value)}
                  className="w-full rounded-xl bg-zinc-100 border border-zinc-200 px-3.5 py-2.5 text-zinc-900 outline-none focus:border-zinc-900 font-semibold"
                />
              </div>

              <div>
                <label className="block text-zinc-600 font-bold mb-1">Mobile Number (+91) *</label>
                <input
                  type="text"
                  value={candidatePhone}
                  onChange={(e) => setCandidatePhone(e.target.value)}
                  className="w-full rounded-xl bg-zinc-100 border border-zinc-200 px-3.5 py-2.5 text-zinc-900 outline-none focus:border-zinc-900 font-mono font-bold"
                />
              </div>
            </div>

            {user && (
              <div className="pt-2 border-t border-zinc-200 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-zinc-600 flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-zinc-900" />
                    Saved Address (optional reference for desk)
                  </span>
                  <Link href="/profile" className="text-[11px] font-bold text-zinc-900 hover:underline">
                    Manage Addresses →
                  </Link>
                </div>
                {savedAddresses.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {savedAddresses.map((addr) => {
                      const active = selectedAddressId === addr.id;
                      return (
                        <button
                          key={addr.id}
                          type="button"
                          onClick={() => setSelectedAddressId(active ? '' : addr.id)}
                          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-left transition ${
                            active
                              ? 'border-zinc-900 bg-zinc-100 text-zinc-900'
                              : 'border-zinc-200 bg-zinc-50 text-zinc-600 hover:border-zinc-900 hover:text-zinc-900'
                          }`}
                        >
                          <span className="font-bold">{addr.label}</span>
                          <span className="truncate max-w-[180px]">
                            · {[addr.area, addr.pincode].filter(Boolean).join(', ')}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-[11px] text-zinc-600">
                    No saved addresses yet. Add one in your Profile to attach it in one click.
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Step 2: Dynamic Service Requirement Intake */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-zinc-900 flex items-center gap-2">
                <FileCheck2 className="h-4 w-4 text-zinc-900" />
                2. Dynamic Service Requirements Intake
              </h2>
              <span className="cut-corner-badge rounded-md bg-zinc-100 px-2.5 py-0.5 text-[10px] font-semibold uppercase text-zinc-900 border border-zinc-400/30 flex items-center gap-1">
                <CheckCircle2 className="h-3 w-3" /> Auto-Configured for Cart
              </span>
            </div>

            <DynamicIntakeForm
              items={items}
              onChange={(payload) => setIntakePayload(payload)}
            />
            <ShareLockerDocuments signedIn={Boolean(user)} selected={sharedDocIds} onChange={setSharedDocIds} />
          </div>

          {/* Step 3: Slot Reservation Engine */}
          <div className="space-y-3">
            <h2 className="text-sm font-semibold text-zinc-900 flex items-center gap-2">
              <Calendar className="h-4 w-4 text-zinc-900" />
              3. Partner Reserved Time Slot
            </h2>

            <SlotPicker
              selectedDate={selectedDate}
              selectedSlotId={selectedSlot?.id || null}
              onSelectDate={(date) => {
                setSelectedDate(date);
                setSelectedSlot(null); // a time from another day isn't valid
              }}
              onSelectSlot={(slot) => setSelectedSlot(slot)}
              partnerName={partner?.name}
              partnerId={partner?.id}
            />
          </div>
        </div>

        {/* Right Column: Order Summary & Confirmation Box */}
        <div className="space-y-6">
          <div className="cut-corner-card rounded-2xl border border-white bg-white p-6 space-y-5 sticky top-24 shadow-clay-card">
            <h2 className="text-sm font-semibold text-zinc-900 flex items-center gap-2 border-b border-zinc-200 pb-3">
              <ShoppingBag className="h-4 w-4 text-zinc-900" />
              Order &amp; Slot Summary
            </h2>

            {/* Partner Details */}
            {partner && (
              <div className="rounded-2xl bg-zinc-100 p-3.5 space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-600">
                  Selected Center
                </span>
                <div className="text-xs font-semibold text-zinc-900">{partner.name}</div>
                <div className="flex items-start gap-1.5 text-[11px] text-zinc-600 pt-0.5 font-medium">
                  <MapPin className="h-3.5 w-3.5 text-zinc-900 shrink-0 mt-0.5" />
                  <span>{partner.address}, {partner.city}</span>
                </div>
              </div>
            )}

            {/* Reserved Slot Pill */}
            <div className="rounded-2xl border border-zinc-400/40 bg-zinc-100 p-3.5 space-y-1">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-900">
                Reserved Appointment Window
              </span>
              <div className="text-xs font-bold text-zinc-900 flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-zinc-900" /> {selectedDate}
              </div>
              <div className="text-xs font-mono font-semibold text-emerald-700 flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-emerald-600" /> {selectedSlot?.time}
              </div>
            </div>

            {/* Services List */}
            <div className="space-y-2 border-t border-zinc-200 pt-3">
              <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-600">
                Selected Services ({totalQuantity})
              </span>
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {items.map((it) => (
                  <div key={it.id} className="flex items-center justify-between text-xs">
                    <span className="text-zinc-900 truncate max-w-[170px] font-semibold">{it.quantity}x {it.title}</span>
                    <span className="font-mono text-zinc-900 font-semibold">₹{it.price * it.quantity}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Pricing Breakdown */}
            <div className="space-y-2 border-t border-zinc-200 pt-3 text-xs">
              <div className="flex justify-between text-zinc-600 font-medium">
                <span>Services Subtotal:</span>
                <span className="font-mono font-semibold text-zinc-900">₹{subtotal}</span>
              </div>
              <div className="flex justify-between text-zinc-600 font-medium">
                <span>Counter Fee:</span>
                <span className="font-mono font-semibold text-zinc-900">₹{counterFee}</span>
              </div>
              <p className="-mt-1 text-[10px] text-zinc-500">₹5 for services under ₹50, ₹10 from ₹50 up.</p>
              <div className="flex justify-between border-t border-zinc-200 pt-2 text-sm font-semibold text-zinc-900">
                <span>Estimated Total:</span>
                <span className="font-mono text-zinc-900 text-base">₹{orderTotal}</span>
              </div>
            </div>

            {/* Payment Choice */}
            <div className="space-y-2 border-t border-zinc-200 pt-3">
              <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-600">
                Payment Option
              </span>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setPaymentMode('counter')}
                  className={`p-2.5 rounded-xl border text-center transition font-bold ${
                    paymentMode === 'counter'
                      ? 'border-zinc-900 bg-zinc-100 text-zinc-900 shadow-sm'
                      : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-900'
                  }`}
                >
                  Pay at Counter
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMode('online')}
                  className={`p-2.5 rounded-xl border text-center transition font-bold ${
                    paymentMode === 'online'
                      ? 'border-zinc-900 bg-zinc-100 text-zinc-900 shadow-sm'
                      : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-900'
                  }`}
                >
                  Pay Online (UPI)
                </button>
              </div>
            </div>

            {submitError && (
              <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
                {submitError}
              </p>
            )}

            {/* Confirm Button */}
            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleConfirmBooking}
              className="cut-corner-btn w-full rounded-2xl bg-zinc-900 py-3.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-zinc-700 active:scale-[0.99] transition disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                'Reserving Slot...'
              ) : (
                <>
                  Confirm &amp; Lock Slot <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>

            <div className="flex items-center gap-2 text-[10px] text-zinc-600 justify-center font-medium">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
              <span>Prices are set by the centre · Pay at the counter</span>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
