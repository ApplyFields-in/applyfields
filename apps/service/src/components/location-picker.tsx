'use client';

import { useEffect, useId, useRef, useState } from 'react';
import Link from 'next/link';
import { LocateFixed, Loader2, MapPin, Search, Trash2, X } from 'lucide-react';
import type { LocationPlace, SavedAddress } from '@applyfields/types';
import { useAuth } from '@/lib/auth-context';
import { deleteMyAddress, listMyAddresses, nearestPlace, saveMyAddress, searchPlaces } from '@/lib/api';

/** What the portal remembers about "where you are" (same keys the home page already reads). */
const LABEL_KEY = 'applyfields_service_location';
const COORDS_KEY = 'applyfields_service_coords';
const PLACE_KEY = 'applyfields_service_place';
export const LOCATION_DISMISSED_KEY = 'applyfields_location_prompt_dismissed';

type Picked = { area: string; pincode: string | null; district: string | null; state: string | null; lat: number; lng: number };

/** Save the choice and tell the page; the home page re-sorts centres by distance from these coordinates. */
function applyLocation(p: Picked) {
  localStorage.setItem(LABEL_KEY, p.area);
  localStorage.setItem(COORDS_KEY, JSON.stringify({ lat: p.lat, lng: p.lng }));
  localStorage.setItem(PLACE_KEY, JSON.stringify(p));
  window.dispatchEvent(
    new CustomEvent('applyfields:location-change', { detail: { location: p.area, coords: { lat: p.lat, lng: p.lng } } }),
  );
}

export function readPicked(): Picked | null {
  try {
    return JSON.parse(localStorage.getItem(PLACE_KEY) || 'null');
  } catch {
    return null;
  }
}

const fromPlace = (p: LocationPlace): Picked => ({
  area: p.place,
  pincode: p.pincode,
  district: p.district,
  state: p.state,
  lat: p.lat,
  lng: p.lng,
});

const placeLine = (p: { pincode: string | null; district: string | null; state: string | null }) =>
  [p.district, p.state, p.pincode].filter(Boolean).join(', ');

/** Render it only while open (`{open && <LocationPicker … />}`), so every opening starts fresh. */
/** Browsers on computers guess location from the internet connection, often a city away. Past this, ask first. */
const ROUGH_FIX_METRES = 3000;

export function LocationPicker({
  onClose,
  onPicked,
  autoLocate = false,
}: {
  onClose: () => void;
  onPicked: (label: string) => void;
  /** Start finding the user's location as soon as it opens (the home page's "Use my location"). */
  autoLocate?: boolean;
}) {
  const { isLoggedIn } = useAuth();
  const titleId = useId();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<LocationPlace[] | null>(null);
  const [searching, setSearching] = useState(false);
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState('');
  const [guess, setGuess] = useState<{ place: Picked; km: number } | null>(null);
  const [addresses, setAddresses] = useState<SavedAddress[]>([]);
  const [current] = useState<Picked | null>(readPicked);
  const [saving, setSaving] = useState(false);
  const searchTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const latestQuery = useRef('');

  // Signed-in people get their saved addresses; Escape closes.
  useEffect(() => {
    if (isLoggedIn) void listMyAddresses().then((r) => r.data && setAddresses(r.data));
  }, [isLoggedIn]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      clearTimeout(searchTimer.current);
    };
  }, [onClose]);

  // Opened from "Use my location": start right away (once; this component mounts fresh each opening).
  const autoLocated = useRef(false);
  useEffect(() => {
    if (!autoLocate || autoLocated.current) return;
    autoLocated.current = true;
    queueMicrotask(locateMe);
  });

  // Search as they type (after a short pause), by PIN code or area name.
  function onType(value: string) {
    setQuery(value);
    setGuess(null);
    clearTimeout(searchTimer.current);
    const q = value.trim();
    latestQuery.current = q;
    if (q.length < 2) {
      setResults(null);
      setSearching(false);
      return;
    }
    setSearching(true);
    searchTimer.current = setTimeout(async () => {
      const r = await searchPlaces(q);
      if (latestQuery.current !== q) return; // they kept typing; a newer search will answer
      setSearching(false);
      if (r.error) setError('Area search is not available right now. Use your current location instead.');
      else {
        setError('');
        setResults(r.data ?? []);
      }
    }, 250);
  }

  function choose(p: Picked) {
    applyLocation(p);
    onPicked(p.area);
    onClose();
  }

  function locateMe() {
    setError('');
    setGuess(null);
    if (!('geolocation' in navigator)) {
      setError('This browser cannot share your location. Search for your area or PIN code instead.');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude: lat, longitude: lng, accuracy } = pos.coords;
        const near = (await nearestPlace(lat, lng)).data;
        setLocating(false);
        // Keep the exact GPS point for distances; borrow the nearest area's name and PIN for the label.
        const place: Picked = near
          ? { area: near.place, pincode: near.pincode, district: near.district, state: near.state, lat, lng }
          : { area: 'Current location', pincode: null, district: null, state: null, lat, lng };
        // A rough fix (no GPS, located by internet connection) can be a city off: let them confirm or search.
        if (accuracy > ROUGH_FIX_METRES) setGuess({ place, km: Math.round(accuracy / 1000) });
        else choose(place);
      },
      () => {
        setLocating(false);
        setError('Location access is blocked. Allow it in your browser, or search for your area or PIN code.');
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 },
    );
  }

  async function saveCurrent(label: string) {
    if (!current) return;
    setSaving(true);
    const r = await saveMyAddress({ label, ...current });
    setSaving(false);
    if (r.data) {
      setAddresses(r.data);
      window.dispatchEvent(new CustomEvent('applyfields:addresses-change', { detail: r.data }));
    }
    else setError(r.error || 'Could not save this address.');
  }

  async function remove(id: string) {
    const r = await deleteMyAddress(id);
    if (r.data) {
      setAddresses(r.data);
      window.dispatchEvent(new CustomEvent('applyfields:addresses-change', { detail: r.data }));
    }
  }

  const alreadySaved =
    !!current && addresses.some((a) => a.area === current.area && a.pincode === current.pincode);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-zinc-900/40 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-white p-6 shadow-2xl sm:max-w-xl sm:rounded-2xl sm:p-8"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id={titleId} className="text-2xl font-semibold leading-tight tracking-tight text-zinc-900 sm:text-[28px]">
              Where should we look for centres?
            </h2>
            <p className="mt-1.5 text-sm text-zinc-600">We&apos;ll show the nearest MeeSeva, CSC and xerox centres first.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid size-9 shrink-0 place-items-center rounded-full bg-zinc-100 text-zinc-600 hover:text-zinc-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-zinc-900"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <label className="relative flex-1">
            <span className="sr-only">Search for your area or PIN code</span>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-zinc-500" aria-hidden />
            <input
              autoFocus
              value={query}
              onChange={(e) => onType(e.target.value)}
              placeholder="Area, town or PIN code"
              autoComplete="off"
              className="h-12 w-full rounded-xl border border-zinc-200 bg-white pl-10 pr-9 text-sm text-zinc-900 outline-none placeholder:text-zinc-500 focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/20"
            />
            {searching && <Loader2 className="absolute right-3 top-1/2 size-4 -translate-y-1/2 animate-spin text-zinc-500" aria-hidden />}
          </label>
          <button
            type="button"
            onClick={locateMe}
            disabled={locating}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-zinc-900 px-5 text-sm font-bold text-white transition-colors hover:bg-zinc-700 disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900"
          >
            {locating ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <LocateFixed className="size-4" aria-hidden />}
            {locating ? 'Finding you…' : 'Use my location'}
          </button>
        </div>

        {error && (
          <p role="alert" className="mt-3 text-sm text-rose-600">
            {error}
          </p>
        )}

        {guess && (
          <div role="status" className="mt-3 rounded-xl border border-zinc-200 bg-zinc-50 p-4 text-sm">
            <p className="text-zinc-900">
              Your browser places you near{' '}
              <strong className="font-semibold">
                {[guess.place.area, guess.place.district].filter(Boolean).join(', ')}
              </strong>
              , but only to within about {guess.km} km.
            </p>
            <p className="mt-1 text-zinc-600">Not where you are? Search for your area or PIN code above.</p>
            <button
              type="button"
              onClick={() => choose(guess.place)}
              className="mt-3 rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900"
            >
              Use {guess.place.area}
            </button>
          </div>
        )}

        {results && (
          <ul className="mt-3 divide-y divide-zinc-100 overflow-hidden rounded-xl border border-zinc-200" aria-label="Matching areas">
            {results.length === 0 ? (
              <li className="px-4 py-3 text-sm text-zinc-600">No area or PIN code matches “{query.trim()}”. Check the spelling or try the PIN code.</li>
            ) : (
              results.map((p) => (
                <li key={`${p.pincode}-${p.place}`}>
                  <button
                    type="button"
                    onClick={() => choose(fromPlace(p))}
                    className="flex w-full items-start gap-3 px-4 py-3 text-left hover:bg-zinc-100 focus-visible:bg-zinc-100 focus-visible:outline-none"
                  >
                    <MapPin className="mt-0.5 size-4 shrink-0 text-zinc-900" aria-hidden />
                    <span>
                      <span className="block text-sm font-semibold text-zinc-900">{p.place}</span>
                      <span className="block text-xs text-zinc-600">{placeLine(p)}</span>
                    </span>
                  </button>
                </li>
              ))
            )}
          </ul>
        )}

        <div className="mt-6 border-t border-dashed border-zinc-200 pt-5">
          {isLoggedIn ? (
            <>
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-zinc-900">Your saved addresses</h3>
                <Link
                  href="/profile"
                  onClick={onClose}
                  className="text-xs font-bold text-zinc-900 hover:underline"
                >
                  Manage in Profile →
                </Link>
              </div>
              {addresses.length === 0 ? (
                <p className="mt-1 text-sm text-zinc-600">None yet. Pick a place, then save it here for next time.</p>
              ) : (
                <ul className="mt-2 space-y-2">
                  {addresses.map((a) => (
                    <li key={a.id} className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => choose({ area: a.area, pincode: a.pincode, district: a.district, state: a.state, lat: a.lat, lng: a.lng })}
                        className="flex flex-1 items-start gap-3 rounded-xl border border-zinc-200 px-4 py-3 text-left hover:border-zinc-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-zinc-900"
                      >
                        <MapPin className="mt-0.5 size-4 shrink-0 text-[#00a884]" aria-hidden />
                        <span>
                          <span className="block text-sm font-semibold text-zinc-900">{a.label}</span>
                          <span className="block text-xs text-zinc-600">{[a.area, placeLine(a)].filter(Boolean).join(', ')}</span>
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void remove(a.id)}
                        aria-label={`Remove ${a.label}`}
                        className="grid size-10 place-items-center rounded-xl text-zinc-500 hover:bg-rose-50 hover:text-rose-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-zinc-900"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              {current && !alreadySaved && (
                <div className="mt-4 flex flex-wrap items-center gap-2 text-sm text-zinc-600">
                  <span>
                    Save <strong className="text-zinc-900">{current.area}</strong> as
                  </span>
                  {['Home', 'Work', 'Other'].map((label) => (
                    <button
                      key={label}
                      type="button"
                      disabled={saving}
                      onClick={() => void saveCurrent(label)}
                      className="rounded-full border border-zinc-200 px-3 py-1 text-xs font-bold text-zinc-900 hover:border-zinc-900 hover:text-zinc-900 disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-zinc-900"
                    >
                      {label}
                    </button>
                  ))}
                </div>
              )}
            </>
          ) : (
            <p className="text-center text-sm text-zinc-600">
              <Link href="/login" className="font-bold text-zinc-900 underline underline-offset-4">
                Sign in
              </Link>{' '}
              to see your saved addresses
            </p>
          )}
        </div>

        <p className="mt-5 text-center text-[11px] text-zinc-500">
          Area data ©{' '}
          <a href="https://www.geonames.org/" target="_blank" rel="noreferrer" className="underline">
            GeoNames
          </a>{' '}
          (CC BY 4.0)
        </p>
      </div>
    </div>
  );
}
