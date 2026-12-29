'use client';

import React, { useState, useEffect } from 'react';
import { BoyArt, ServiceIcon } from '@applyfields/ui';
import { kindLabel, SERVICE_KINDS, serviceKind } from '@applyfields/types/src/service-kind';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { getPartnerBySlug } from '@/lib/api';
import { trackServiceEvent } from '@/lib/analytics/tracker';
import {
  MapPin,
  ShieldCheck,
  Star,
  Clock,
  Phone,
  MessageSquare,
  ArrowRight,
  Plus,
  Check,
  ShoppingBag,
  Building2,
  Navigation,
  Compass,
  ExternalLink,
  LocateFixed,
  Train,
  CheckCircle2,
} from 'lucide-react';
import { useCart, CartPartner } from '@/lib/cart-context';
import { useLanguage } from '@/lib/i18n';
import { VIZAG_SAMPLE_CENTRES } from '@/lib/sample-centres';
import { OpenStreetMap, MapCenterPin } from '@/components/open-street-map';

interface ServiceDetail {
  id: string;
  title: string;
  category: string;
  categoryLabel: string;
  description: string;
  price: number;
  turnaround: string;
  requiredDocs: string[];
}

interface CenterProfile extends CartPartner {
  lat: number;
  lng: number;
  rating: number;
  reviewCount: number;
  openHours: string;
  landmark: string;
  metroStation: string;
  pincode: string;
}

function calculateHaversineDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((R * c).toFixed(1));
}

/** "9:00 am – 6:00 pm" for today in the centre's time (IST); empty when closed today or never set. */
function todayHours(hours: Record<string, string[]> | null | undefined): string {
  const day = new Date().toLocaleDateString('en-US', { weekday: 'long', timeZone: 'Asia/Kolkata' }).toLowerCase();
  const [open, close] = hours?.[day] ?? [];
  const label = (t: string) => {
    const [h, m] = t.split(':').map(Number);
    return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`;
  };
  return open && close ? `${label(open)} – ${label(close)}` : '';
}

export default function PartnerStorefrontPage() {
  const params = useParams();
  const rawSlug = (params?.slug as string) || '';
  // Demo centre (lib/sample-centres.ts): same page, labelled Sample, nothing can be booked.
  const sample = VIZAG_SAMPLE_CENTRES.find((c) => c.slug === rawSlug);

  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const { locale, tr } = useLanguage();
  const { addItem, items, setIsCartOpen, totalQuantity, subtotal } = useCart();

  // Location detection states
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [isLocating, setIsLocating] = useState<boolean>(false);
  const [distanceKm, setDistanceKm] = useState<number | null>(null);
  const [geoNotice, setGeoNotice] = useState<string | null>(null);

  // Filled from GET /partners/:slug; empty fields stay empty and the page hides them.
  const emptyPartner: CenterProfile = {
    id: '',
    name: '',
    slug: rawSlug,
    type: 'meeseva',
    address: '',
    city: '',
    district: '',
    phone: '',
    lat: 0,
    lng: 0,
    rating: 0,
    reviewCount: 0,
    openHours: '',
    landmark: '',
    metroStation: '',
    pincode: '',
  };

  const [partner, setPartner] = useState<CenterProfile>(emptyPartner);
  const [loadState, setLoadState] = useState<'loading' | 'ok' | 'missing'>('loading');
  const [partnerServices, setPartnerServices] = useState<ServiceDetail[]>([]);

  useEffect(() => {
    let mounted = true;
    async function loadPartnerProfile() {
      if (sample) {
        setPartner({
          ...emptyPartner,
          id: sample.id,
          name: sample.name,
          type: sample.type,
          address: sample.address,
          city: sample.city,
          district: sample.district,
          lat: sample.lat ?? 0,
          lng: sample.lng ?? 0,
          openHours: sample.openHours,
          pincode: sample.pincode,
        });
        setPartnerServices(
          sample.rateCard.map((s, i) => ({
            id: `${sample.id}-${i}`,
            title: s.title,
            category: serviceKind(s.title)?.id ?? 'other',
            categoryLabel: serviceKind(s.title)?.label ?? sample.typeLabel,
            description: '',
            price: s.price,
            turnaround: s.turnaround,
            requiredDocs: [],
          })),
        );
        setLoadState('ok');
        return;
      }
      try {
        const res = await getPartnerBySlug(rawSlug);
        if (mounted && res.data) {
          const p = res.data;
          setPartner({
            id: p.id,
            name: p.business_name,
            slug: p.slug,
            type: p.type,
            address: p.address ?? '',
            city: p.city ?? '',
            district: p.district ?? '',
            phone: p.phone ?? '',
            lat: p.latitude ?? 0,
            lng: p.longitude ?? 0,
            rating: p.rating_avg ?? 0,
            reviewCount: p.rating_count ?? 0,
            openHours: todayHours(p.working_hours),
            landmark: '',
            metroStation: '',
            pincode: p.pincode ?? '',
          });
          setLoadState('ok');

          // Only priced services can be added (the user must see the amount before paying).
          setPartnerServices(
            (p.services ?? [])
              .filter((s) => s.charge_paise != null)
              .map((s) => ({
                id: s.id,
                title: s.name,
                category: serviceKind(s.name)?.id ?? 'other',
                categoryLabel: serviceKind(s.name)?.label ?? 'Other service',
                description: s.description ?? '',
                price: (s.charge_paise as number) / 100,
                turnaround: s.estimated_time_text ?? '',
                requiredDocs: [],
              })),
          );
        } else if (mounted) {
          setLoadState('missing');
        }
        trackServiceEvent('service_browse', {
          entity_type: 'partner',
          entity_id: rawSlug,
          metadata: { partner_slug: rawSlug },
        });
      } catch (err) {
        console.warn('Could not fetch partner details:', err);
        if (mounted) setLoadState('missing');
      }
    }

    loadPartnerProfile();
    return () => {
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rawSlug]);

  function handleEnableLocation() {
    setIsLocating(true);
    setGeoNotice(null);

    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setIsLocating(false);
      setGeoNotice(tr('Location is not available in this browser.', 'ఈ బ్రౌజర్‌లో లొకేషన్ అందుబాటులో లేదు.'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const uLat = pos.coords.latitude;
        const uLng = pos.coords.longitude;
        setUserLocation({ lat: uLat, lng: uLng });
        const dist = calculateHaversineDistance(uLat, uLng, partner.lat, partner.lng);
        setDistanceKm(dist);
        setIsLocating(false);
        setGeoNotice(tr(`You are about ${dist} km from this centre.`, `ఈ కేంద్రం మీకు సుమారు ${dist} కి.మీ. దూరంలో ఉంది.`));
      },
      () => {
        setIsLocating(false);
        setGeoNotice(tr('Location permission denied.', 'లొకేషన్ అనుమతి ఇవ్వలేదు.'));
      },
      { timeout: 8000, enableHighAccuracy: true },
    );
  }

  const filteredServices = partnerServices.filter(
    (s) => selectedCategory === 'all' || s.category === selectedCategory,
  );

  const centerPin: MapCenterPin = {
    id: partner.id,
    name: partner.name,
    slug: partner.slug,
    type: partner.type,
    address: partner.address,
    city: partner.city,
    lat: partner.lat,
    lng: partner.lng,
    distanceKm: distanceKm ?? undefined,
    phone: partner.phone,
    rating: partner.rating,
    isOpen: true,
  };

  const osmDirectionsUrl = userLocation
    ? `https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=${userLocation.lat}%2C${userLocation.lng}%3B${partner.lat}%2C${partner.lng}`
    : `https://www.openstreetmap.org/?mlat=${partner.lat}&mlon=${partner.lng}#map=16/${partner.lat}/${partner.lng}`;

  const hasPin = partner.lat !== 0 || partner.lng !== 0;

  if (loadState !== 'ok') {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center text-zinc-600 space-y-3">
        {loadState === 'loading' ? (
          <p className="text-sm">{tr('Loading centre…', 'కేంద్రం వివరాలు వస్తున్నాయి…')}</p>
        ) : (
          <>
            <BoyArt pose="not-found" />
            <p className="text-base font-bold text-zinc-900">{tr("We couldn't find this centre", 'ఈ కేంద్రం దొరకలేదు')}</p>
            <Link href="/" className="inline-block rounded-xl bg-zinc-900 px-4 py-2 text-xs font-bold text-white">
              {tr('See all centres', 'అన్ని కేంద్రాలు చూడండి')}
            </Link>
          </>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 pb-28">
      {/* Back Link */}
      <div className="flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-600 hover:text-zinc-900 transition"
        >
          ← {tr('Back to All Centers', 'అన్ని కేంద్రాలు')}
        </Link>
        {!sample && (
          <span className="text-[11px] text-zinc-900 font-mono font-bold flex items-center gap-1">
            <Compass className="h-3.5 w-3.5" />
            <span>{tr('OpenStreetMap Verified GPS Pin', 'మ్యాప్‌లో లొకేషన్ ఉంది')}</span>
          </span>
        )}
      </div>

      {/* Partner Storefront Header Card — Claymorphic & Cut-Corner */}
      <div className="cut-corner-card rounded-2xl border border-zinc-200 bg-white p-6 sm:p-8 shadow-clay-card">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="cut-corner-badge rounded-md bg-zinc-100 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-zinc-900 border border-zinc-400/30">
                {tr('MeeSeva & CSC Digital Hub', 'సేవా కేంద్రం')}
              </span>
              {sample ? (
                <span className="rounded-full border border-zinc-300 px-3 py-1 text-xs font-bold text-zinc-700">
                  {tr('Sample centre · not bookable yet', 'నమూనా కేంద్రం · ఇంకా బుక్ చేయలేరు')}
                </span>
              ) : (
                <span className="flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-700">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" /> {tr('ApplyFields Verified Center', 'ApplyFields ధృవీకరించిన కేంద్రం')}
                </span>
              )}
              {distanceKm !== null ? (
                <span className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-mono font-bold text-zinc-900">
                  {tr(`${distanceKm} km from you`, `మీ నుంచి ${distanceKm} కి.మీ.`)}
                </span>
              ) : (
                <span className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-mono font-bold text-zinc-600">
                  {partner.city}, {partner.district}
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-4xl font-semibold text-zinc-900 tracking-tight">
              {partner.name}
            </h1>

            <p className="text-xs sm:text-sm text-zinc-600 flex items-center gap-1.5 leading-relaxed max-w-2xl font-medium">
              <MapPin className="h-4 w-4 text-zinc-900 shrink-0" />
              <span>
                {[partner.address, partner.city, partner.district].filter(Boolean).join(', ')}
                {partner.pincode && ` - ${partner.pincode}`}
              </span>
            </p>

            <div className="flex flex-wrap items-center gap-4 text-xs pt-1">
              {partner.reviewCount > 0 && (
              <span className="flex items-center gap-1 font-bold text-amber-600">
                <Star className="h-4 w-4 fill-amber-500 text-amber-500" />
                {partner.rating}{' '}
                <span className="text-zinc-600 font-normal">
                  {tr(`(${partner.reviewCount} verified citizen reviews)`, `(${partner.reviewCount} మంది రేటింగ్ ఇచ్చారు)`)}
                </span>
              </span>
              )}

              {partner.openHours && (
                <span className="flex items-center gap-1.5 text-emerald-700 font-bold border-l border-zinc-200 pl-4">
                  <Clock className="h-3.5 w-3.5" />
                  {tr('Open Today', 'ఈరోజు సమయం')}: {partner.openHours}
                </span>
              )}
            </div>
          </div>

          {/* Contact & Booking Actions */}
          <div className="flex flex-col sm:flex-row lg:flex-col gap-2 shrink-0">
            {partner.phone && (
            <>
            <a
              href={`tel:${partner.phone}`}
              className="cut-corner-btn inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-200 bg-white px-5 py-2.5 text-xs font-bold text-zinc-900 shadow-sm hover:border-zinc-900 hover:text-zinc-900 transition"
            >
              <Phone className="h-4 w-4 text-zinc-900" /> {tr('Call Operator Desk', 'కేంద్రానికి కాల్ చేయండి')}
            </a>
            <a
              href={`https://wa.me/${partner.phone.replace(/[^0-9]/g, '')}`}
              target="_blank"
              rel="noreferrer"
              className="cut-corner-btn inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-emerald-500 transition"
            >
              <MessageSquare className="h-4 w-4" /> {tr('WhatsApp Operator', 'వాట్సాప్ చేయండి')}
            </a>
            </>
            )}
          </div>
        </div>
      </div>

      {/* OpenStreetMap Location & Proximity Directions Card (only with a real pin) */}
      {hasPin && (
      <div className="cut-corner-card rounded-2xl border border-white bg-white p-6 sm:p-8 space-y-6 shadow-clay-card">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-200 pb-5">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="flex h-2.5 w-2.5 rounded-full bg-zinc-900 animate-ping" />
              <h2 className="text-lg sm:text-xl font-semibold text-zinc-900 flex items-center gap-2">
                <Compass className="h-5 w-5 text-zinc-900" />
                {tr('OpenStreetMap Storefront Location & Directions', 'కేంద్రం ఎక్కడ ఉంది')}
              </h2>
            </div>
            <p className="text-xs text-zinc-600">
              {tr(
                'See this centre on the map. Turn on your location to see how far it is.',
                'కేంద్రాన్ని మ్యాప్‌లో చూడండి. ఎంత దూరమో తెలుసుకోవడానికి మీ లొకేషన్ ఆన్ చేయండి.',
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleEnableLocation}
              disabled={isLocating}
              className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-900/40 bg-zinc-100 px-4 py-2 text-xs font-bold text-zinc-900 hover:bg-zinc-200 transition shadow-sm active:scale-95"
            >
              <LocateFixed className={`h-4 w-4 ${isLocating ? 'animate-spin' : ''}`} />
              <span>{isLocating ? tr('Locating...', 'వెతుకుతున్నాం…') : tr('Enable My Location', 'నా లొకేషన్ ఆన్ చేయండి')}</span>
            </button>

            <a
              href={osmDirectionsUrl}
              target="_blank"
              rel="noreferrer"
              className="cut-corner-btn inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 px-4 py-2 text-xs font-bold text-white hover:bg-zinc-700 transition active:scale-95"
            >
              <Navigation className="h-4 w-4" />
              <span>{tr('Get OpenStreetMap Route', 'దారి చూపండి')}</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>

        {geoNotice && (
          <div className="flex items-center gap-2 rounded-2xl border border-zinc-400/40 bg-zinc-100 p-3 text-xs font-bold text-zinc-900">
            <Navigation className="h-4 w-4 text-zinc-900 shrink-0" />
            <span>{geoNotice}</span>
          </div>
        )}

        {/* Embedded OpenStreetMap Preview */}
        <div className="space-y-4">
          <div className="rounded-2xl overflow-hidden border border-zinc-200 shadow-inner">
            <OpenStreetMap
              centerLat={partner.lat}
              centerLng={partner.lng}
              zoom={16}
              userLat={userLocation?.lat}
              userLng={userLocation?.lng}
              pins={[centerPin]}
              selectedPinId={partner.id}
              height="380px"
            />
          </div>

          {/* Location Badges & Landmark Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
            <div className="rounded-2xl bg-zinc-100 p-3.5 space-y-1">
              <span className="text-[10px] font-bold text-zinc-600 uppercase tracking-wider">
                {tr('GPS Coordinates', 'మ్యాప్ పాయింట్')}
              </span>
              <p className="text-xs font-mono font-semibold text-zinc-900">
                {partner.lat.toFixed(6)}° N, {partner.lng.toFixed(6)}° E
              </p>
            </div>

            {partner.metroStation && (
            <div className="rounded-2xl bg-zinc-100 p-3.5 space-y-1">
              <span className="text-[10px] font-bold text-zinc-600 uppercase tracking-wider">
                {tr('Nearest Metro / Transit', 'దగ్గరలోని మెట్రో / బస్సు')}
              </span>
              <p className="text-xs font-bold text-zinc-900 flex items-center gap-1">
                <Train className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                <span>{partner.metroStation}</span>
              </p>
            </div>
            )}

            {partner.landmark && (
            <div className="rounded-2xl bg-zinc-100 p-3.5 space-y-1">
              <span className="text-[10px] font-bold text-zinc-600 uppercase tracking-wider">
                {tr('Prominent Landmark', 'గుర్తు')}
              </span>
              <p className="text-xs font-bold text-zinc-900 truncate">
                {partner.landmark}
              </p>
            </div>
            )}

            <div className="rounded-2xl bg-zinc-100 p-3.5 space-y-1">
              <span className="text-[10px] font-bold text-zinc-600 uppercase tracking-wider">
                {tr('Your Distance', 'మీకు ఎంత దూరం')}
              </span>
              <p className="text-xs font-mono font-semibold text-emerald-700">
                {distanceKm !== null
                  ? tr(`~${distanceKm} km away`, `~${distanceKm} కి.మీ.`)
                  : tr('Click "Enable Location"', 'మీ లొకేషన్ ఆన్ చేయండి')}
              </p>
            </div>
          </div>
        </div>
      </div>
      )}

      {/* Service Catalog & Rate Card */}
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-200 pb-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-semibold text-zinc-900 flex items-center gap-2">
              <Building2 className="h-5 w-5 text-zinc-900" />
              {tr('Available Services & Official Rate Card', 'సేవలు, ధరలు')}
            </h2>
            <p className="text-xs text-zinc-600 mt-0.5">
              {tr(
                'Add services to your visit cart. Arrive at your reserved slot with documents ready.',
                'కావలసిన సేవలు ఎంచుకోండి. బుక్ చేసిన సమయానికి మీ పత్రాలతో రండి.',
              )}
            </p>
          </div>

          {/* Category Filter */}
          <div className="flex flex-wrap gap-1.5 text-xs">
            {[
              { id: 'all', label: 'All Services', te: 'అన్ని సేవలు' },
              // Only the kinds this centre does, so no tab comes up empty.
              ...SERVICE_KINDS.filter((k) => partnerServices.some((s) => s.category === k.id)),
              ...(partnerServices.some((s) => s.category === 'other') ? [{ id: 'other', label: 'Other', te: 'ఇతర' }] : []),
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSelectedCategory(tab.id)}
                className={`cut-corner-tab rounded-xl px-3.5 py-1.5 font-bold transition ${
                  selectedCategory === tab.id
                    ? 'bg-zinc-900 text-white'
                    : 'bg-white text-zinc-900 border border-zinc-200 shadow-sm hover:border-zinc-900'
                }`}
              >
                {kindLabel(tab, locale)}
              </button>
            ))}
          </div>
        </div>

        {/* Services Grid with Cut-Corner Styling */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredServices.map((service) => {
            const inCart = items.some((it) => it.serviceId === service.id);

            return (
              <div
                key={service.id}
                className="cut-corner-card flex flex-col justify-between rounded-2xl border border-white bg-white p-5 shadow-clay-card transition hover:shadow-clay-card-hover"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="cut-corner-badge rounded-md bg-zinc-100 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-zinc-900 border border-zinc-400/30">
                      {kindLabel(SERVICE_KINDS.find((k) => k.id === service.category) ?? { label: service.categoryLabel, te: 'ఇతర సేవ' }, locale)}
                    </span>
                    <span className="font-mono text-base font-semibold text-zinc-900">
                      ₹{service.price}
                    </span>
                  </div>

                  <h3 className="flex items-center gap-3 text-sm font-semibold text-zinc-900 leading-snug">
                    <ServiceIcon kind={service.category} className="size-7 shrink-0 stroke-[1.5]" />
                    {service.title}
                  </h3>
                  <p className="text-xs text-zinc-600 leading-relaxed">{service.description}</p>

                  <div className="flex items-center gap-1.5 text-[11px] text-zinc-600 font-semibold">
                    <Clock className="h-3 w-3 text-zinc-900" />
                    <span>
                      {tr('Turnaround', 'పట్టే సమయం')}: <strong className="text-zinc-900">{service.turnaround}</strong>
                    </span>
                  </div>

                  {service.requiredDocs.length > 0 && (
                    <div className="space-y-1 pt-1">
                      <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">
                        {tr('Documents Needed', 'కావలసిన పత్రాలు')}:
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {service.requiredDocs.map((doc, idx) => (
                          <span
                            key={idx}
                            className="rounded-md bg-zinc-100 px-2 py-0.5 text-[10px] font-semibold text-zinc-900"
                          >
                            {doc}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-5 pt-3 border-t border-zinc-200">
                  {sample ? (
                    <p className="py-2 text-center text-xs font-semibold text-zinc-500">
                      {tr('Example price · booking opens when a real centre joins', 'ఉదాహరణ ధర · నిజమైన కేంద్రం చేరాక బుకింగ్ మొదలవుతుంది')}
                    </p>
                  ) : inCart ? (
                    <button
                      type="button"
                      onClick={() => setIsCartOpen(true)}
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-50 border border-emerald-300 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-100 transition"
                    >
                      <Check className="h-4 w-4" /> {tr('Added (Open Cart)', 'చేర్చాం (కార్ట్ చూడండి)')}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        addItem(
                          {
                            id: service.id,
                            title: service.title,
                            category: service.categoryLabel,
                            price: service.price,
                            turnaround: service.turnaround,
                          },
                          partner,
                        )
                      }
                      className="cut-corner-btn inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-zinc-900 py-2 text-xs font-bold text-white hover:bg-zinc-700 transition active:scale-95"
                    >
                      <Plus className="h-4 w-4" /> {tr('Add to Visit Cart', 'ఎంచుకోండి')}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Floating Bottom Cart Bar if items exist */}
      {totalQuantity > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 w-full max-w-lg px-4">
          <div className="flex items-center justify-between rounded-2xl border border-white bg-white/95 p-3.5 shadow-2xl backdrop-blur-md">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-zinc-900 text-white font-bold shadow-sm">
                <ShoppingBag className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-bold text-zinc-900">
                  {tr(`${totalQuantity} ${totalQuantity === 1 ? 'service' : 'services'} added`, `${totalQuantity} సేవలు ఎంచుకున్నారు`)}
                </p>
                <p className="text-[11px] text-zinc-900 font-mono font-semibold">
                  {tr('Total', 'మొత్తం')}: ₹{subtotal}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="cut-corner-btn inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 px-4 py-2 text-xs font-bold text-white hover:bg-zinc-700 transition active:scale-95"
            >
              <span>{tr('View Cart & Book Slot', 'కార్ట్ చూసి బుక్ చేయండి')}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
