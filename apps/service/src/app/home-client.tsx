'use client';

import React, { useState, useEffect } from 'react';
import { BoyArt, Lottie, ServiceIcon } from '@applyfields/ui';
import { kindLabel, SERVICE_KINDS, serviceKind, type ServiceKind } from '@applyfields/types/src/service-kind';
import Link from 'next/link';
import { listDirectoryPartners, listMyAddresses, MAIN_WEB_URL, PARTNER_PORTAL_URL } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { addressLabel, useLanguage } from '@/lib/i18n';
import type { SavedAddress } from '@applyfields/types';
import { LocationPicker, readPicked } from '@/components/location-picker';
import { MapPin, Star, Phone, Clock, ArrowRight, Search, LocateFixed, Plus, X } from 'lucide-react';
import { useCart, CartPartner } from '@/lib/cart-context';
import { NextVisit } from '@/components/next-visit';
import { OpenStreetMap, MapCenterPin } from '@/components/open-street-map';
import { isVisakhapatnam, VIZAG_SAMPLE_CENTRES } from '@/lib/sample-centres';

export interface VerifiedCenter {
  id: string;
  name: string;
  slug: string;
  type: 'meeseva' | 'csc' | 'xerox_printing' | 'browsing_centre';
  typeLabel: string;
  rating: number;
  reviewCount: number;
  distanceKm: number | null;
  address: string;
  city: string;
  district: string;
  pincode: string;
  /** Other PIN codes the centre says it serves. */
  serves?: string[];
  phone: string;
  isOpenToday: boolean;
  openHours: string;
  slotDurationMinutes: number;
  lat: number | null;
  lng: number | null;
  landmark?: string;
  /** Next free slot (ISO). null = none in the next 7 days; missing = not known, so nothing is shown. */
  nextSlotAt?: string | null;
  /** Demo listing (lib/sample-centres.ts): labelled, not bookable. */
  sample?: boolean;
  rateCard: {
    /** partner_services id; missing on samples, which can't be booked. */
    id?: string;
    title: string;
    price: number;
    turnaround: string;
  }[];
}

const POPULAR_GUIDES: [slug: string, en: string, te: string][] = [
  ['pan-card', 'PAN Card', 'పాన్ కార్డ్'],
  ['passport', 'Passport', 'పాస్‌పోర్ట్'],
  ['integrated-certificate', 'Integrated (Caste) Certificate', 'కుల ధృవీకరణ పత్రం'],
  ['income-certificate', 'Income Certificate', 'ఆదాయ ధృవీకరణ పత్రం'],
  ['residence-certificate', 'Residence Certificate', 'నివాస ధృవీకరణ పత్రం'],
  ['obc-ncl-certificate', 'OBC NCL Certificate', 'OBC NCL సర్టిఫికెట్'],
  ['ews-certificate', 'EWS Certificate', 'EWS సర్టిఫికెట్'],
  ['driving-licence', 'Driving Licence / LL', 'డ్రైవింగ్ లైసెన్స్ / LL'],
  ['voter-id', 'Voter ID', 'ఓటరు కార్డు'],
  ['aadhaar-address-update', 'Aadhaar Address Update', 'ఆధార్ చిరునామా మార్పు'],
];

/* Monochrome, in the partner portal's style. */
const focusRing = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azure';
const textLink = `inline-flex items-center gap-1.5 rounded text-zinc-900 underline-offset-4 hover:underline [&_svg]:text-crimson ${focusRing}`;

const VISIT_STEPS: Record<'title' | 'body', [en: string, te: string]>[] = [
  {
    title: ['Compare prices', 'ధరలు పోల్చండి'],
    body: ["See each centre's charges and turnaround before you go.", 'వెళ్ళే ముందే ప్రతి కేంద్రం ధర, పట్టే సమయం చూడండి.'],
  },
  {
    title: ['Book a slot', 'సమయం బుక్ చేయండి'],
    body: ['Choose a free time and send your details ahead.', 'ఖాళీ సమయం ఎంచుకుని, మీ వివరాలు ముందే పంపండి.'],
  },
  {
    title: ['Give your start code', 'ప్రారంభ కోడ్ చెప్పండి'],
    body: [
      'The centre starts your job only with the 4-digit code in your booking.',
      'మీ బుకింగ్‌లోని 4 అంకెల కోడ్ చెప్పాకే కేంద్రం పని మొదలుపెడుతుంది.',
    ],
  },
];

const TYPE_TE: Record<VerifiedCenter['type'], string> = {
  meeseva: 'మీసేవ కేంద్రం',
  csc: 'CSC కేంద్రం',
  xerox_printing: 'జిరాక్స్, ప్రింట్ షాప్',
  browsing_centre: 'ఇంటర్నెట్ కేంద్రం',
};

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

function withDistance(list: VerifiedCenter[], at: { lat: number; lng: number }): VerifiedCenter[] {
  return list
    .map((c) => ({
      ...c,
      distanceKm: c.lat != null && c.lng != null ? calculateHaversineDistance(at.lat, at.lng, c.lat, c.lng) : null,
    }))
    .sort((a, b) => (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity));
}

/** "Today, 4:30 pm", "Tomorrow, 9:00 am" or "Wed 30 Dec, 9:00 am", in the centre's time (IST). */
function slotLabel(iso: string, te: boolean): string {
  const at = new Date(iso);
  const tz = { timeZone: 'Asia/Kolkata' } as const;
  const day = (d: Date) => d.toLocaleDateString('en-CA', tz);
  const time = at.toLocaleTimeString('en-IN', { ...tz, hour: 'numeric', minute: '2-digit' });
  if (day(at) === day(new Date())) return `${te ? 'ఈరోజు' : 'Today'}, ${time}`;
  if (day(at) === day(new Date(Date.now() + 86_400_000))) return `${te ? 'రేపు' : 'Tomorrow'}, ${time}`;
  return `${at.toLocaleDateString(te ? 'te-IN' : 'en-IN', { ...tz, weekday: 'short', day: 'numeric', month: 'short' })}, ${time}`;
}

export default function ServicesHomePage() {
  const [centers, setCenters] = useState<VerifiedCenter[]>([]);
  const [need, setNeed] = useState<ServiceKind | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [viewMode, setViewMode] = useState<'grid' | 'map'>('grid');

  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [focusedCenter, setFocusedCenter] = useState<VerifiedCenter | null>(null);
  const [activeLocation, setActiveLocation] = useState<string>('Enable Location');
  const [showAllAnyway, setShowAllAnyway] = useState<boolean>(false);
  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>([]);
  // 'locate' opens the picker and starts finding them straight away; 'pick' opens it to search.
  const [pickerMode, setPickerMode] = useState<null | 'pick' | 'locate'>(null);
  const [loaded, setLoaded] = useState(false);

  const { isLoggedIn, loading: authLoading } = useAuth();
  const { addItem } = useCart();
  const { locale, t, tr } = useLanguage();

  useEffect(() => {
    if (!isLoggedIn) {
      queueMicrotask(() => setSavedAddresses([]));
      return;
    }
    void listMyAddresses().then((r) => {
      if (r.data) setSavedAddresses(r.data);
    });
    const onAddressesChange = (e: Event) => {
      const next = (e as CustomEvent<SavedAddress[]>).detail;
      if (Array.isArray(next)) setSavedAddresses(next);
    };
    window.addEventListener('applyfields:addresses-change', onAddressesChange);
    return () => window.removeEventListener('applyfields:addresses-change', onAddressesChange);
  }, [isLoggedIn]);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    function syncLocationFromStorage() {
      const stored = localStorage.getItem('applyfields_service_location');
      if (stored) {
        setActiveLocation(stored);
      }
      const coordsRaw = localStorage.getItem('applyfields_service_coords');
      if (coordsRaw) {
        try {
          const { lat, lng } = JSON.parse(coordsRaw);
          setUserLocation({ lat, lng });
        } catch {
          // ignore
        }
      }
    }

    syncLocationFromStorage();

    function handleLocationEvent(e: Event) {
      const detail = (e as CustomEvent).detail;
      if (detail?.location) {
        setActiveLocation(detail.location);
      }
      if (detail?.coords) {
        const { lat, lng } = detail.coords;
        setUserLocation({ lat, lng });
        setShowAllAnyway(false);
      } else {
        setUserLocation(null);
      }
    }

    window.addEventListener('applyfields:location-change', handleLocationEvent);
    return () => {
      window.removeEventListener('applyfields:location-change', handleLocationEvent);
    };
  }, []);

  useEffect(() => {
    let mounted = true;
    async function loadDirectory() {
      try {
        const res = await listDirectoryPartners({ limit: '100' });
        if (mounted && res.data?.items) {
          const liveCenters: VerifiedCenter[] = res.data.items.map((p) => {
            const typeMapping: Record<string, VerifiedCenter['type']> = {
              meeseva: 'meeseva',
              csc: 'csc',
              xerox_printing: 'xerox_printing',
              browsing_centre: 'browsing_centre',
            };
            const partnerType = typeMapping[p.type] || 'meeseva';
            return {
              id: p.id,
              name: p.business_name,
              slug: p.slug,
              type: partnerType,
              typeLabel:
                p.type === 'meeseva'
                  ? 'MeeSeva Hub'
                  : p.type === 'csc'
                  ? 'CSC Digital Seva'
                  : p.type === 'xerox_printing'
                  ? 'Xerox & Print Desk'
                  : 'Cyber & Application Hub',
              rating: p.rating_avg ?? 0,
              reviewCount: p.rating_count ?? 0,
              distanceKm: null,
              address: p.address ?? '',
              city: p.city ?? '',
              district: p.district ?? '',
              pincode: p.pincode ?? '',
              serves: p.service_areas,
              phone: p.phone ?? '',
              isOpenToday: p.is_available,
              openHours: '',
              slotDurationMinutes: 30,
              lat: p.latitude ?? null,
              lng: p.longitude ?? null,
              landmark: p.district || undefined,
              nextSlotAt: p.next_slot_at,
              rateCard: (p.services ?? [])
                .filter((s) => s.charge_paise != null)
                .map((s) => ({
                  id: s.id,
                  title: s.name,
                  price: (s.charge_paise as number) / 100,
                  turnaround: s.estimated_time_text ?? '',
                })),
            };
          });

          setCenters(liveCenters);
        }
      } catch (err) {
        console.warn('Could not load the centre directory:', err);
      } finally {
        if (mounted) setLoaded(true);
      }
    }

    loadDirectory();
    return () => {
      mounted = false;
    };
  }, []);

  const loc = activeLocation.toLowerCase().trim();
  const isSpecificLocation =
    loc !== 'enable location' &&
    loc !== 'all centers' &&
    loc !== 'all centers (hyderabad metro)' &&
    loc !== 'current location' &&
    !loc.startsWith('gps:');

  const picked = loaded && isSpecificLocation ? readPicked() : null;
  const pickedHere = picked && picked.area === activeLocation ? picked : null;

  // Visakhapatnam shows sample centres until a real one there is verified.
  const showVizagSamples =
    isSpecificLocation &&
    isVisakhapatnam(`${activeLocation} ${pickedHere?.district ?? ''} ${pickedHere?.pincode ?? ''}`) &&
    !centers.some((c) => isVisakhapatnam(`${c.city} ${c.district} ${c.pincode}`));
  const listed = showVizagSamples ? [...centers, ...VIZAG_SAMPLE_CENTRES] : centers;

  const sortedCenters = userLocation ? withDistance(listed, userLocation) : listed;
  const nearestKm = sortedCenters[0]?.distanceKm;
  const gpsFarAway = !showAllAnyway && nearestKm != null && nearestKm > 30;

  // Near the chosen place: by distance when we have coordinates, else by matching the place name.
  const isNearby = (c: VerifiedCenter) => {
    // It serves the chosen place's PIN code, however far its shop is.
    if (pickedHere?.pincode && c.serves?.includes(pickedHere.pincode)) return true;
    if (gpsFarAway) return false;
    if (!isSpecificLocation || userLocation) return true;
    const tokens = loc.split(/[\s,/-]+/).filter((t) => t.length > 2);
    return tokens.some(
      (token) =>
        c.city.toLowerCase().includes(token) ||
        c.district.toLowerCase().includes(token) ||
        c.address.toLowerCase().includes(token) ||
        (c.landmark && c.landmark.toLowerCase().includes(token)) ||
        c.pincode.includes(token) ||
        c.serves?.includes(token),
    );
  };

  const q = searchQuery.toLowerCase().trim();
  const matchesFilters = (c: VerifiedCenter) => {
    const matchesNeed = !need || c.rateCard.some((s) => serviceKind(s.title)?.id === need);
    const matchesSearch =
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.city.toLowerCase().includes(q) ||
      c.address.toLowerCase().includes(q) ||
      c.pincode.includes(q) ||
      c.serves?.some((pin) => pin.includes(q)) ||
      c.rateCard.some((s) => s.title.toLowerCase().includes(q));
    return matchesNeed && matchesSearch;
  };

  const nearbyCenters = sortedCenters.filter(isNearby);
  const filteredCenters = nearbyCenters.filter(matchesFilters);

  // For "No centres in …": the district reads better than a locality ("Vizianagaram", not "Vizianagaram Market").
  const placeName = !isSpecificLocation ? null : pickedHere ? pickedHere.district || pickedHere.area : activeLocation;

  const mapPins: MapCenterPin[] = filteredCenters.flatMap((c) =>
    c.lat == null || c.lng == null
      ? []
      : [
          {
            id: c.id,
            name: c.name,
            slug: c.slug,
            type: c.typeLabel,
            address: c.address,
            city: c.city,
            lat: c.lat,
            lng: c.lng,
            distanceKm: c.distanceKm ?? undefined,
            phone: c.phone,
            rating: c.rating,
            isOpen: c.isOpenToday,
          },
        ],
  );

  function setSavedAddress(addr: SavedAddress) {
    const coords = { lat: addr.lat, lng: addr.lng };
    setUserLocation(coords);
    setShowAllAnyway(false);
    setActiveLocation(addr.area);
    localStorage.setItem('applyfields_service_location', addr.area);
    localStorage.setItem('applyfields_service_coords', JSON.stringify(coords));
    window.dispatchEvent(new CustomEvent('applyfields:location-change', { detail: { location: addr.area, coords } }));
  }

  function showAllCentres() {
    setActiveLocation('All Centers');
    setShowAllAnyway(true);
    setSearchQuery('');
    setNeed(null);
    localStorage.setItem('applyfields_service_location', 'All Centers');
    window.dispatchEvent(new CustomEvent('applyfields:location-change', { detail: { location: 'All Centers' } }));
  }

  const count = filteredCenters.length;
  const needed = SERVICE_KINDS.find((k) => k.id === need);
  const DirectoryTitle = isLoggedIn ? 'h1' : 'h2';

  const searchForm = (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        document.getElementById('centres')?.scrollIntoView({ behavior: 'smooth' });
      }}
      className="flex items-center gap-2 rounded-lg border border-zinc-300 bg-white p-1.5 focus-within:border-azure"
    >
      <Search className="ml-2 size-4 shrink-0 text-zinc-500" aria-hidden="true" />
      <label htmlFor="centre-search" className="sr-only">
        {tr('Search centres', 'కేంద్రాలు వెతకండి')}
      </label>
      <input
        id="centre-search"
        type="search"
        placeholder={tr('PIN code, centre name or service, like PAN card', 'పిన్ కోడ్ లేదా కేంద్రం పేరు')}
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        className="w-full bg-transparent px-1 py-2 text-[15px] outline-none placeholder:text-zinc-400"
      />
      <button
        type="submit"
        className={`shrink-0 rounded-md bg-crimson px-4 py-2 text-sm font-medium text-white hover:bg-burgundy ${focusRing}`}
      >
        {tr('Search', 'వెతకండి')}
      </button>
    </form>
  );

  // Find by service: a picture and a word, for people who don't read much.
  const needTiles = (
    <div role="group" aria-labelledby="need-heading">
      <h2 id="need-heading" className="text-lg font-semibold">
        {tr('What do you need?', 'మీకు ఏం కావాలి?')}
      </h2>
      <div className="mt-3 grid grid-cols-3 gap-2.5 sm:gap-3 lg:grid-cols-6">
        {SERVICE_KINDS.map((k) => (
          <button
            key={k.id}
            type="button"
            aria-pressed={need === k.id}
            onClick={() => {
              setNeed(need === k.id ? null : k.id);
              if (need !== k.id) document.getElementById('centres')?.scrollIntoView({ behavior: 'smooth' });
            }}
            className={`grow-card flex flex-col items-center gap-2 rounded-xl border px-1.5 py-4 text-center ${focusRing} ${
              need === k.id ? 'border-crimson bg-crimson text-white' : 'border-zinc-300 bg-white hover:border-crimson'
            }`}
          >
            <ServiceIcon kind={k.id} className={`size-8 stroke-[1.5] ${need === k.id ? '' : 'text-crimson'}`} />
            <span className="text-sm font-medium leading-tight">{kindLabel(k, locale)}</span>
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="text-zinc-900">
      {/* Signed out only. Hero: the promise and the search on the left, how a visit works on the right.
          Until we know who it is, layout.tsx's has-session flag keeps it from flashing for signed-in people. */}
      {!isLoggedIn && (
      <section className={`${authLoading ? '[.has-session_&]:hidden ' : ''}mx-auto grid max-w-6xl gap-12 px-5 pb-16 pt-14 sm:px-8 lg:grid-cols-[1fr_21rem] lg:items-end lg:pb-20 lg:pt-20`}>
        <div>
          <h1
            className={`font-semibold ${
              // Telugu letters stack above and below the line: they need more height and no tightening.
              locale === 'te' ? 'max-w-[18ch] text-[2rem] leading-[1.35] sm:text-[2.75rem]' : 'max-w-[15ch] text-[2.5rem] leading-[1.05] tracking-[-0.035em] sm:text-[3.5rem]'
            }`}
          >
            {locale === 'te' ? (
              <><span className="text-crimson">దగ్గరలోని కేంద్రంలో</span> సమయం బుక్ చేసుకోండి.</>
            ) : (
              <>Book a time at a centre <span className="text-crimson">near you.</span></>
            )}
          </h1>
          <p className="mt-6 max-w-[34rem] text-[17px] leading-[1.7] text-zinc-600">
            {tr(
              'Pick a free slot at a verified MeeSeva, CSC or xerox centre. See the price before you go, fill in your details once, and skip the queue at the counter.',
              'ధృవీకరించిన మీసేవ, CSC లేదా జిరాక్స్ కేంద్రంలో ఖాళీ సమయం ఎంచుకోండి. వెళ్ళే ముందే ధర చూడండి, వివరాలు ఒక్కసారి నింపండి, క్యూలో నిలబడే పని లేదు.',
            )}
          </p>

          <div className="mt-8">{needTiles}</div>

          <div className="mt-6 max-w-xl">{searchForm}</div>

          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
            <button type="button" onClick={() => setPickerMode('locate')} className={textLink}>
              <LocateFixed className="size-4" />
              {userLocation ? tr('Update my location', 'నా లొకేషన్ మార్చండి') : tr('Use my location', 'నా లొకేషన్ వాడండి')}
            </button>
            <button type="button" onClick={() => setPickerMode('pick')} className={textLink}>
              <MapPin className="size-4" />
              {savedAddresses.length > 0
                ? tr(`Saved addresses (${savedAddresses.length})`, `సేవ్ చేసిన చిరునామాలు (${savedAddresses.length})`)
                : tr('Pick an area', 'ప్రాంతం ఎంచుకోండి')}
            </button>
          </div>
        </div>

        <ol className="space-y-6 border-t border-zinc-200 pt-8 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
          {VISIT_STEPS.map((s, i) => (
            <li key={s.title[0]}>
              <span className="text-sm font-medium tabular-nums text-crimson">{tr(`Step ${i + 1}`, `దశ ${i + 1}`)}</span>
              <h2 className="mt-1 font-semibold">{tr(...s.title)}</h2>
              <p className="mt-1 text-[15px] leading-[1.6] text-zinc-600">{tr(...s.body)}</p>
            </li>
          ))}
        </ol>
      </section>
      )}

      {isLoggedIn && (
        <section className="mx-auto max-w-6xl px-5 pt-8 sm:px-8 lg:pt-10">
          <NextVisit />
          {needTiles}
        </section>
      )}

      {/* The directory: what people came for */}
      <section id="centres" className={`scroll-mt-16 ${isLoggedIn ? '' : 'border-t border-zinc-200'}`} aria-labelledby="centres-heading">
        <div className={`mx-auto max-w-6xl px-5 sm:px-8 ${isLoggedIn ? 'pb-14 pt-8 lg:pb-16 lg:pt-10' : 'py-14 lg:py-16'}`}>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <DirectoryTitle id="centres-heading" className="text-2xl font-semibold tracking-[-0.025em] sm:text-3xl">
                {needed
                  ? tr(`Centres for ${needed.label}`, `${needed.te}: కేంద్రాలు`)
                  : tr('Verified centres', 'ధృవీకరించిన కేంద్రాలు')}
                {isLoggedIn && placeName && count > 0 && tr(` near ${placeName}`, ` (${placeName})`)}
              </DirectoryTitle>
              <p className="mt-1.5 text-[15px] text-zinc-600">
                {tr(`${count} ${count === 1 ? 'centre' : 'centres'}`, `${count} ${count === 1 ? 'కేంద్రం' : 'కేంద్రాలు'}`)}
                {userLocation && count > 0 ? tr(', nearest first', ', దగ్గరివి ముందు') : ''}
                {needed && (
                  <button type="button" onClick={() => setNeed(null)} className={`${textLink} ml-3`}>
                    <X className="size-4" aria-hidden="true" />
                    {t('allServices')}
                  </button>
                )}
                {isLoggedIn && (
                  <button type="button" onClick={() => setPickerMode('pick')} className={`${textLink} ml-3`}>
                    <MapPin className="size-4" aria-hidden="true" />
                    {placeName || userLocation ? tr('Change location', 'ప్రాంతం మార్చండి') : tr('Set location', 'ప్రాంతం ఎంచుకోండి')}
                  </button>
                )}
              </p>
              {filteredCenters.some((c) => c.sample) && (
                <p className="mt-1 text-sm text-zinc-500">
                  {tr(
                    "Services haven't opened in Visakhapatnam yet. The centres marked Sample show how it will look.",
                    'విశాఖపట్నంలో సేవలు ఇంకా ప్రారంభం కాలేదు. ‘నమూనా’ అని ఉన్నవి ఎలా ఉంటుందో చూపడానికి మాత్రమే.',
                  )}
                </p>
              )}
            </div>
            <div role="group" aria-label={tr('Show centres as', 'కేంద్రాలను ఇలా చూపండి')} className="inline-flex self-start rounded-lg border border-zinc-300 bg-white p-0.5 text-sm sm:self-auto">
              {(['grid', 'map'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  aria-pressed={viewMode === m}
                  onClick={() => setViewMode(m)}
                  className={`rounded-md px-3.5 py-1.5 ${focusRing} ${
                    viewMode === m ? 'bg-crimson text-white' : 'text-zinc-600 hover:text-crimson'
                  }`}
                >
                  {m === 'grid' ? tr('List', 'జాబితా') : tr('Map', 'మ్యాప్')}
                </button>
              ))}
            </div>
          </div>

          {isLoggedIn && (
            <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center">
              <div className="w-full max-w-xl">{searchForm}</div>
              {savedAddresses.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  {savedAddresses.map((addr) => {
                    const isSelected = activeLocation === addr.area;
                    return (
                      <button
                        key={addr.id}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => setSavedAddress(addr)}
                        className={`inline-flex max-w-[16rem] items-center gap-1.5 rounded-full border px-3 py-1 ${focusRing} ${
                          isSelected
                            ? 'border-crimson bg-crimson text-white'
                            : 'border-zinc-300 bg-white text-zinc-700 hover:border-crimson'
                        }`}
                      >
                        <span className="font-medium">{addressLabel(addr.label, locale)}</span>
                        <span className={`truncate ${isSelected ? 'text-white/80' : 'text-zinc-500'}`}>{addr.area}</span>
                      </button>
                    );
                  })}
                  <Link href="/profile" className={`${textLink} text-zinc-600`}>
                    {tr('Manage', 'మార్చండి')}
                  </Link>
                </div>
              )}
            </div>
          )}

          <div className="mt-8">
            {!loaded ? (
              <p className="rounded-xl border border-zinc-200 bg-white px-6 py-14 text-center text-[15px] text-zinc-500">
                {tr('Loading centres…', 'కేంద్రాలు వస్తున్నాయి…')}
              </p>
            ) : count === 0 && nearbyCenters.length > 0 ? (
              <div className="rounded-xl border border-zinc-200 bg-white px-6 py-14 text-center">
                <BoyArt pose="no-results" />
                <h3 className="mt-4 text-lg font-semibold">{tr('No centres match', 'కేంద్రాలు దొరకలేదు')}</h3>
                <p className="mx-auto mt-2 max-w-md text-[15px] leading-[1.7] text-zinc-600">
                  {q
                    ? tr(`Nothing near you matches “${searchQuery.trim()}”.`, `“${searchQuery.trim()}” మీ దగ్గరలో దొరకలేదు.`)
                    : tr(
                        `No centre near you offers ${needed ? needed.label : 'this'} yet.`,
                        `మీ దగ్గరలో ${needed ? `${needed.te} సేవ` : 'ఈ సేవ'} ఇచ్చే కేంద్రం ఇంకా లేదు.`,
                      )}{' '}
                  {tr('Try another search, or show every kind of centre.', 'మరోటి వెతకండి, లేదా అన్ని కేంద్రాలు చూడండి.')}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setNeed(null);
                  }}
                  className={`mt-6 rounded-lg bg-crimson px-5 py-2.5 text-sm font-medium text-white hover:bg-burgundy ${focusRing}`}
                >
                  {tr('Clear filters', 'అన్ని కేంద్రాలు చూపండి')}
                </button>
              </div>
            ) : count === 0 ? (
              <NoCentresHere
                place={placeName}
                nearestKm={gpsFarAway ? nearestKm : null}
                canShowAll={centers.length > 0}
                onShowAll={showAllCentres}
                onChangePlace={() => setPickerMode('pick')}
              />
            ) : viewMode === 'map' ? (
              <div className="overflow-hidden rounded-xl border border-zinc-200">
                <OpenStreetMap
                  pins={mapPins}
                  selectedPinId={focusedCenter?.id}
                  userLat={userLocation?.lat}
                  userLng={userLocation?.lng}
                  height="560px"
                />
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {filteredCenters.map((center) => {
                  const partnerInfo: CartPartner = {
                    id: center.id,
                    name: center.name,
                    slug: center.slug,
                    type: center.type,
                    address: center.address,
                    city: center.city,
                    district: center.district,
                    phone: center.phone,
                  };
                  return (
                    <article
                      key={center.id}
                      className="grow-card flex flex-col rounded-xl border border-zinc-200 bg-white p-5 hover:border-blush"
                    >
                      <div className="flex items-start justify-between gap-3 text-xs">
                        <span className="text-zinc-500">
                          {center.sample && (
                            <span className="mr-1.5 rounded border border-zinc-200 bg-zinc-100 px-1.5 py-0.5 font-medium text-crimson">{tr('Sample', 'నమూనా')}</span>
                          )}
                          {tr(center.typeLabel, TYPE_TE[center.type])}
                        </span>
                        <span className="flex shrink-0 items-center gap-2.5 text-zinc-700">
                          {center.rating > 0 && (
                            <span className="inline-flex items-center gap-1">
                              <Star className="size-3 fill-crimson text-crimson" aria-hidden="true" />
                              {center.rating.toFixed(1)}
                            </span>
                          )}
                          {center.distanceKm != null && <span className="tabular-nums">{center.distanceKm} {tr('km', 'కి.మీ.')}</span>}
                          <span className={`inline-flex items-center gap-1 ${center.isOpenToday ? 'text-emerald-700' : 'text-zinc-400'}`}>
                            <span className={`size-1.5 rounded-full ${center.isOpenToday ? 'bg-emerald-500' : 'bg-zinc-300'}`} />
                            {center.isOpenToday ? tr('Open', 'తెరిచి ఉంది') : tr('Closed', 'మూసి ఉంది')}
                          </span>
                        </span>
                      </div>

                      <h3 className="mt-2 text-lg font-semibold leading-snug tracking-[-0.01em]">
                        {center.sample ? (
                          center.name
                        ) : (
                          <Link href={`/partner/${center.slug}`} className={`rounded underline-offset-4 hover:underline ${focusRing}`}>
                            {center.name}
                          </Link>
                        )}
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-zinc-600">
                        {[center.address, center.city].filter(Boolean).join(', ') || tr('Address on the centre page', 'చిరునామా కేంద్రం పేజీలో ఉంది')}
                      </p>
                      {center.lat != null && (
                        <button
                          type="button"
                          onClick={() => {
                            setFocusedCenter(center);
                            setViewMode('map');
                          }}
                          className={`${textLink} mt-1.5 self-start text-sm`}
                        >
                          <MapPin className="size-4" aria-hidden="true" />
                          {t('viewOnMap')}
                        </button>
                      )}

                      {(center.sample || center.nextSlotAt !== undefined) && (
                        <p className="mt-3 inline-flex items-center gap-1.5 text-sm text-zinc-600">
                          <Clock className="size-3.5 shrink-0" aria-hidden="true" />
                          {center.sample ? (
                            tr('Example: next free tomorrow, 10:00 am', 'ఉదాహరణ: ఖాళీ సమయం రేపు, 10:00 am')
                          ) : center.nextSlotAt ? (
                            <span>
                              {tr('Next free', 'ఖాళీ సమయం')}{' '}
                              <span className="font-medium text-zinc-900">{slotLabel(center.nextSlotAt, locale === 'te')}</span>
                            </span>
                          ) : (
                            tr('No free times in the next 7 days', 'వచ్చే 7 రోజుల్లో ఖాళీ సమయం లేదు')
                          )}
                        </p>
                      )}

                      {center.rateCard.length > 0 && (
                        <div className="mt-4 border-t border-zinc-100 pt-3">
                          <p className="text-xs text-zinc-500">{center.sample ? tr('Example prices', 'ఉదాహరణ ధరలు') : tr('Add a service to your visit', 'కావలసిన సేవను ఎంచుకోండి')}</p>
                          <ul className="mt-1 divide-y divide-zinc-100">
                            {shownServices(center, need).map((svc) => (
                              <li key={svc.id ?? svc.title}>
                                {center.sample ? (
                                  <span className="flex items-center justify-between gap-3 py-2 text-sm">
                                    <ServiceName title={svc.title} />
                                    <span className="shrink-0 font-medium tabular-nums">₹{svc.price}</span>
                                  </span>
                                ) : (
                                <button
                                  type="button"
                                  aria-label={tr(`Add ${svc.title}, ₹${svc.price}, to your visit`, `${svc.title}, ₹${svc.price} చేర్చండి`)}
                                  onClick={() =>
                                    addItem(
                                      {
                                        id: svc.id ?? svc.title,
                                        title: svc.title,
                                        category: serviceKind(svc.title)?.label ?? center.typeLabel,
                                        price: svc.price,
                                        turnaround: svc.turnaround,
                                      },
                                      partnerInfo,
                                    )
                                  }
                                  className={`group flex w-full items-center justify-between gap-3 rounded py-2 text-left text-sm ${focusRing}`}
                                >
                                  <ServiceName title={svc.title} />
                                  <span className="flex shrink-0 items-center gap-2">
                                    <span className="font-medium tabular-nums">₹{svc.price}</span>
                                    <Plus className="size-4 text-crimson group-hover:text-burgundy" aria-hidden="true" />
                                  </span>
                                </button>
                                )}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      <div className="mt-auto flex gap-2 pt-5">
                        {center.phone && (
                          <a
                            href={`tel:${center.phone}`}
                            aria-label={`${t('call')}: ${center.name}`}
                            className={`inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-azure px-3 text-sm font-medium text-white hover:bg-azure-dark ${focusRing}`}
                          >
                            <Phone className="size-4" aria-hidden="true" /> {t('call')}
                          </a>
                        )}
                        <Link
                          href={`/partner/${center.slug}`}
                          className={`inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-crimson px-3 text-sm font-medium text-white hover:bg-burgundy ${focusRing}`}
                        >
                          {center.sample ? tr('View centre', 'కేంద్రం చూడండి') : t('seeSlots')} <ArrowRight className="size-4" aria-hidden="true" />
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Do-it-yourself guides on the main site */}
      <section className="border-t border-zinc-200" aria-labelledby="guides-heading">
        <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8 lg:py-16">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="guides-heading" className="text-2xl font-semibold tracking-[-0.025em]">
                {tr('Rather do it yourself?', 'మీరే చేసుకుంటారా?')}
              </h2>
              <p className="mt-1.5 text-[15px] text-zinc-600">{tr('Step-by-step guides with the official links.', 'అధికారిక లింకులతో దశలవారీ గైడ్‌లు.')}</p>
            </div>
            <a href={`${MAIN_WEB_URL}/services`} className={`${textLink} font-medium`}>
              {tr('All guides', 'అన్ని గైడ్‌లు')} <ArrowRight className="size-4" aria-hidden="true" />
            </a>
          </div>
          <ul className="mt-8 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
            {POPULAR_GUIDES.map(([slug, en, te]) => (
              <li key={slug} className="border-t border-zinc-300">
                <a
                  href={`${MAIN_WEB_URL}/services/${slug}`}
                  className={`group flex items-center justify-between py-3 text-[15px] hover:text-crimson ${focusRing}`}
                >
                  {tr(en, te)}
                  <ArrowRight className="size-4 text-crimson transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {pickerMode && (
        <LocationPicker
          autoLocate={pickerMode === 'locate'}
          onClose={() => setPickerMode(null)}
          onPicked={(label) => setActiveLocation(label)}
        />
      )}
    </div>
  );
}

/** Four services on a card, the ones being looked for first. */
function shownServices(c: VerifiedCenter, need: ServiceKind | null) {
  const wanted = need ? c.rateCard.filter((s) => serviceKind(s.title)?.id === need) : [];
  return (wanted.length > 0 ? wanted : c.rateCard).slice(0, 4);
}

function ServiceName({ title }: { title: string }) {
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      <ServiceIcon kind={serviceKind(title)?.id} className="size-5 shrink-0 stroke-[1.5] text-crimson" />
      <span className="truncate">{title}</span>
    </span>
  );
}

/** Nobody verified near them yet: say so plainly, and give them something useful to do instead. */
function NoCentresHere({
  place,
  nearestKm,
  canShowAll,
  onShowAll,
  onChangePlace,
}: {
  place: string | null;
  nearestKm: number | null | undefined;
  canShowAll: boolean;
  onShowAll: () => void;
  onChangePlace: () => void;
}) {
  const { tr } = useLanguage();
  return (
    <div className="rounded-xl border border-zinc-200 bg-white px-6 py-12 sm:px-10">
      {/* Frames have a white background (whitened from beige, see assets/animations/whiten.py). */}
      <Lottie src="/lottie/no-services-found.json" stillFrame={120} className="mx-auto aspect-video w-full max-w-md" />
      <h3 className="mx-auto mt-8 max-w-[24ch] text-center text-2xl font-semibold leading-tight tracking-[-0.025em] sm:text-3xl">
        {place
          ? tr(`Services haven't opened in ${place} yet`, `${place}లో సేవలు ఇంకా ప్రారంభం కాలేదు`)
          : tr("Services haven't opened near you yet", 'మీ దగ్గరలో సేవలు ఇంకా ప్రారంభం కాలేదు')}
      </h3>
      <p className="mx-auto mt-3 max-w-xl text-center text-[15px] leading-[1.7] text-zinc-600">
        {tr(
          `We list a centre only after our staff check its documents, and none ${place ? 'here' : 'near you'} has been verified yet.`,
          'మా సిబ్బంది పత్రాలు పరిశీలించాకే కేంద్రాన్ని చూపిస్తాం. ఇక్కడ ఇంకా ఏ కేంద్రం ధృవీకరణ పూర్తి కాలేదు.',
        )}
        {nearestKm != null &&
          tr(
            ` The nearest verified centre is ${Math.round(nearestKm)} km away.`,
            ` దగ్గరలోని ధృవీకరించిన కేంద్రం ${Math.round(nearestKm)} కి.మీ. దూరంలో ఉంది.`,
          )}
      </p>

      <div className="mt-8 grid gap-8 sm:grid-cols-2">
        <div className="border-t border-zinc-200 pt-4">
          <h4 className="font-semibold">{tr('Do it yourself', 'మీరే చేసుకోండి')}</h4>
          <p className="mt-1.5 text-[15px] leading-[1.6] text-zinc-600">
            {tr(
              'Step-by-step guides with the official links for PAN, Aadhaar, certificates and more.',
              'పాన్, ఆధార్, సర్టిఫికెట్లు మొదలైన వాటికి అధికారిక లింకులతో గైడ్‌లు.',
            )}
          </p>
          <a href={`${MAIN_WEB_URL}/services`} className={`${textLink} mt-3 text-sm font-medium`}>
            {tr('Open the guides', 'గైడ్‌లు తెరవండి')} <ArrowRight className="size-4" aria-hidden="true" />
          </a>
        </div>
        <div className="border-t border-zinc-200 pt-4">
          <h4 className="font-semibold">{tr(`Run a centre ${place ? `in ${place}` : 'nearby'}?`, 'మీకు ఇక్కడ కేంద్రం ఉందా?')}</h4>
          <p className="mt-1.5 text-[15px] leading-[1.6] text-zinc-600">
            {tr(
              'MeeSeva, CSC and xerox centres can register and start taking bookings once verified.',
              'మీసేవ, CSC, జిరాక్స్ కేంద్రాలు నమోదు చేసుకుని, ధృవీకరణ తర్వాత బుకింగ్‌లు తీసుకోవచ్చు.',
            )}
          </p>
          <a href={`${PARTNER_PORTAL_URL}/onboard`} className={`${textLink} mt-3 text-sm font-medium`}>
            {tr('Register your centre', 'మీ కేంద్రాన్ని నమోదు చేయండి')} <ArrowRight className="size-4" aria-hidden="true" />
          </a>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap gap-3 border-t border-zinc-200 pt-6">
        {canShowAll && (
          <button
            type="button"
            onClick={onShowAll}
            className={`rounded-lg bg-crimson px-4 py-2 text-sm font-medium text-white hover:bg-burgundy ${focusRing}`}
          >
            {tr('Show centres elsewhere', 'వేరే ప్రాంతాల కేంద్రాలు చూపండి')}
          </button>
        )}
        <button
          type="button"
          onClick={onChangePlace}
          className={`rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium hover:border-crimson ${focusRing}`}
        >
          {tr('Change location', 'ప్రాంతం మార్చండి')}
        </button>
      </div>
    </div>
  );
}
