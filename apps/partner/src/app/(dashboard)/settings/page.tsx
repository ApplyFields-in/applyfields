'use client';

import { AccountSettings } from '@/components/account-settings';
import { useEffect, useState } from 'react';
import { INDIA_DISTRICTS, INDIAN_STATES } from '@/lib/india-districts';
import { DistrictInput } from '@/components/district-input';
import { KycDocuments } from '@/components/kyc-documents';
import { TaxDetailsCard } from '@/components/tax-details';
import { usePartnerAuth } from '@/lib/auth-context';
import { updatePartner, uploadPartnerDoc } from '@/lib/api';
import type { PartnerDetail, PartnerUpdateInput } from '@applyfields/types';
import { MAX_SERVED_PINS, parsePinCodes } from '@applyfields/types/src/partner-tax';
import {
  AlertCircle,
  Building2,
  LocateFixed,
  Lock,
  Mail,
  MapPin,
  Phone,
  Save,
  UploadCloud,
  User,
  Compass,
  ExternalLink,
  ZoomIn,
  ZoomOut,
  Navigation,
  Users,
} from 'lucide-react';
import { ProgressButton, SuccessCheck } from '@applyfields/ui';

/** The other PIN codes a centre serves, as editable text. Older sign-ups also saved city names here: left out. */
const servedText = (p: PartnerDetail | null | undefined) =>
  (p?.service_areas ?? []).filter((a) => /^\d{6}$/.test(a) && a !== p?.pincode).join(', ');

export default function PartnerSettingsPage() {
  const { partner, user, refreshSession, setPartnerOptimistic } = usePartnerAuth();

  const [businessName, setBusinessName] = useState(partner?.business_name || '');
  const [ownerName, setOwnerName] = useState(partner?.owner_name || '');
  const [phone, setPhone] = useState(partner?.phone || '');
  const [whatsapp, setWhatsapp] = useState(partner?.whatsapp || '');
  const [address, setAddress] = useState(partner?.address || '');
  const [city, setCity] = useState(partner?.city || '');
  const [district, setDistrict] = useState(partner?.district || '');
  const [stateCode, setStateCode] = useState(partner?.state_code || 'TS');
  const [pincode, setPincode] = useState(partner?.pincode || '');
  const [servedPins, setServedPins] = useState(servedText(partner));
  const [latitude, setLatitude] = useState<number | null>(partner?.latitude || null);
  const [longitude, setLongitude] = useState<number | null>(partner?.longitude || null);
  const [mapZoom, setMapZoom] = useState(15);

  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function fillForm(p: PartnerDetail) {
    setBusinessName(p.business_name);
    setOwnerName(p.owner_name || '');
    setPhone(p.phone || '');
    setWhatsapp(p.whatsapp || '');
    setAddress(p.address || '');
    setCity(p.city || '');
    setDistrict(p.district || '');
    setStateCode(p.state_code || 'TS');
    setPincode(p.pincode || '');
    setServedPins(servedText(p));
    setLatitude(p.latitude);
    setLongitude(p.longitude);
  }

  // Once per centre, not on every refresh: uploading a licence file must not wipe unsaved edits.
  useEffect(() => {
    if (partner) fillForm(partner);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [partner?.id]);

  function handleDetectGps() {
    if (!navigator.geolocation) {
      setError('Geolocation not supported by your browser');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLatitude(Number(pos.coords.latitude.toFixed(6)));
        setLongitude(Number(pos.coords.longitude.toFixed(6)));
        setSuccess('GPS location updated to current position.');
        setTimeout(() => setSuccess(null), 3000);
      },
      () => {
        setError('Could not retrieve current GPS position.');
      },
    );
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    const served = parsePinCodes(servedPins);
    if (!served || served.length > MAX_SERVED_PINS) {
      setError(`Other PIN codes you serve: enter up to ${MAX_SERVED_PINS} six-digit PIN codes with commas between them.`);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setSaving(true);

    const input: PartnerUpdateInput = {
      business_name: businessName.trim(),
      owner_name: ownerName.trim(),
      phone: phone.trim(),
      whatsapp: whatsapp.trim() || undefined,
      address: address.trim(),
      city: city.trim(),
      district: district.trim(),
      state_code: stateCode.toUpperCase(),
      pincode: pincode.trim(),
      latitude: latitude ?? undefined,
      longitude: longitude ?? undefined,
      service_areas: served,
    };

    const res = await updatePartner(input);
    setSaving(false);

    if (res.error || !res.data) {
      setError(res.error || 'Failed to update center settings'); // same update as setSaving: the button skips its tick
      return;
    }

    setPartnerOptimistic(() => res.data);
    fillForm(res.data);
    setSuccess('Center profile updated successfully!');
    setTimeout(() => setSuccess(null), 3000);
    await refreshSession();
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-zinc-900 tracking-tight">
          Center Profile & KYC Settings
        </h1>
        <p className="text-xs text-zinc-500 mt-1">
          Manage your establishment information, physical address, GPS pinpoint, and compliance documents.
        </p>
      </div>

      {success && (
        <div className="flex items-center gap-2 rounded-xl border border-zinc-300 bg-[#F5F5F5] p-4 text-xs font-semibold text-zinc-900">
          <SuccessCheck key={success} />
          <span>{success}</span>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-50 p-4 text-xs font-semibold text-rose-700">
          <AlertCircle className="h-4 w-4" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* Business & Owner Info */}
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 space-y-4">
          <h2 className="text-sm font-bold text-zinc-900 flex items-center gap-2">
            <Building2 className="h-4 w-4 text-zinc-900" />
            General Center Details
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-zinc-700">
                Center / Shop Full Name
              </label>
              <input
                type="text"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                required
                className="mt-1 block w-full rounded-xl border border-zinc-200 bg-[#F5F5F5] px-4 py-2.5 text-sm text-zinc-900 focus:border-zinc-300 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700">
                Owner / Manager Full Name
              </label>
              <input
                type="text"
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                required
                className="mt-1 block w-full rounded-xl border border-zinc-200 bg-[#F5F5F5] px-4 py-2.5 text-sm text-zinc-900 focus:border-zinc-300 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700">
                Center Classification
              </label>
              <input
                type="text"
                disabled
                value={(partner?.type || 'meeseva').toUpperCase()}
                className="mt-1 block w-full rounded-xl border border-zinc-200 bg-[#F7F7F7] px-4 py-2.5 text-sm font-bold text-zinc-900 opacity-75"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700">
                Contact Phone
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                className="mt-1 block w-full rounded-xl border border-zinc-200 bg-[#F5F5F5] px-4 py-2.5 text-sm text-zinc-900 focus:border-zinc-300 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700">
                WhatsApp Business Number
              </label>
              <input
                type="tel"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                className="mt-1 block w-full rounded-xl border border-zinc-200 bg-[#F5F5F5] px-4 py-2.5 text-sm text-zinc-900 focus:border-zinc-300 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Address & GPS */}
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-zinc-900 flex items-center gap-2">
              <MapPin className="h-4 w-4 text-zinc-900" />
              Physical Address & Geolocation
            </h2>
            <button
              type="button"
              onClick={handleDetectGps}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-[#F5F5F5] px-3 py-1 text-xs font-semibold text-zinc-900 hover:text-zinc-900"
            >
              <LocateFixed className="h-3.5 w-3.5" /> Detect my location
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-zinc-700">
                Shop Street Address
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                required
                className="mt-1 block w-full rounded-xl border border-zinc-200 bg-[#F5F5F5] px-4 py-2.5 text-sm text-zinc-900 focus:border-zinc-300 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700">
                City / Mandal / Town
              </label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                required
                className="mt-1 block w-full rounded-xl border border-zinc-200 bg-[#F5F5F5] px-4 py-2.5 text-sm text-zinc-900 focus:border-zinc-300 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700">
                State
              </label>
              <select
                value={stateCode}
                onChange={(e) => {
                  const next = e.target.value;
                  setStateCode(next);
                  const valid = (INDIA_DISTRICTS[next] ?? []).some(
                    (d) => d.toLowerCase() === district.trim().toLowerCase(),
                  );
                  if (!valid) setDistrict('');
                }}
                required
                className="mt-1 block w-full rounded-xl border border-zinc-200 bg-[#F5F5F5] px-4 py-2.5 text-sm text-zinc-900 focus:border-zinc-300 focus:outline-none"
              >
                {INDIAN_STATES.map((st) => (
                  <option key={st.code} value={st.code}>
                    {st.name} ({st.code})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700">
                District
              </label>
              <DistrictInput
                stateCode={stateCode}
                value={district}
                onChange={setDistrict}
                required
                className="mt-1 block w-full rounded-xl border border-zinc-200 bg-[#F5F5F5] px-4 py-2.5 text-sm text-zinc-900 focus:border-zinc-300 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700">
                Postal PIN Code
              </label>
              <input
                type="text"
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                required
                className="mt-1 block w-full rounded-xl border border-zinc-200 bg-[#F5F5F5] px-4 py-2.5 text-sm font-mono text-zinc-900 focus:border-zinc-300 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="served-pins" className="block text-xs font-semibold text-zinc-700">
                Other PIN codes you serve
              </label>
              <input
                id="served-pins"
                type="text"
                value={servedPins}
                onChange={(e) => setServedPins(e.target.value)}
                placeholder="500038, 500072"
                className="mt-1 block w-full rounded-xl border border-zinc-200 bg-[#F5F5F5] px-4 py-2.5 text-sm font-mono text-zinc-900 focus:border-zinc-300 focus:outline-none"
              />
              <p className="mt-1 text-[11px] text-zinc-500">People searching these PIN codes will find your centre too.</p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700">
                GPS Latitude
              </label>
              <input
                type="number"
                step="any"
                value={latitude ?? ''}
                onChange={(e) => setLatitude(e.target.value ? Number(e.target.value) : null)}
                className="mt-1 block w-full rounded-xl border border-zinc-200 bg-[#F5F5F5] px-4 py-2.5 text-sm font-mono text-zinc-900 focus:border-zinc-300 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700">
                GPS Longitude
              </label>
              <input
                type="number"
                step="any"
                value={longitude ?? ''}
                onChange={(e) => setLongitude(e.target.value ? Number(e.target.value) : null)}
                className="mt-1 block w-full rounded-xl border border-zinc-200 bg-[#F5F5F5] px-4 py-2.5 text-sm font-mono text-zinc-900 focus:border-zinc-300 focus:outline-none"
              />
            </div>
          </div>

          {/* OpenStreetMap Live Pinpoint Preview */}
          <div className="pt-4 border-t border-zinc-200 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <p className="text-xs font-bold text-zinc-900 flex items-center gap-1.5">
                  <Compass className="h-4 w-4 text-zinc-900" />
                  OpenStreetMap Live Pinpoint Preview
                </p>
                <p className="text-[11px] text-zinc-500">
                  Citizens on ApplyFields discover your center and get turn-by-turn routing using this OpenStreetMap pin.
                </p>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setMapZoom((z) => Math.min(18, z + 1))}
                  className="rounded-lg border border-zinc-200 bg-[#F5F5F5] p-1.5 text-zinc-700 hover:text-zinc-900 transition"
                  title="Zoom In"
                >
                  <ZoomIn className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setMapZoom((z) => Math.max(12, z - 1))}
                  className="rounded-lg border border-zinc-200 bg-[#F5F5F5] p-1.5 text-zinc-700 hover:text-zinc-900 transition"
                  title="Zoom Out"
                >
                  <ZoomOut className="h-3.5 w-3.5" />
                </button>
                <a
                  href={latitude != null && longitude != null ? `https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=${mapZoom}/${latitude}/${longitude}` : 'https://www.openstreetmap.org/'}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-[#F5F5F5] px-2.5 py-1 text-xs font-semibold text-zinc-900 hover:text-zinc-900 transition"
                >
                  <span>Open in OSM</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>

            {/* Map Frame: only once a real pin exists (no made-up default spot) */}
            {latitude != null && longitude != null ? (
            <div className="relative rounded-2xl border border-zinc-200 bg-[#F7F7F7] overflow-hidden h-[240px]">
              <iframe
                title="Center Location on OpenStreetMap"
                src={`https://www.openstreetmap.org/export/embed.html?bbox=${(
                  (longitude) -
                  0.012 / Math.pow(1.5, mapZoom - 14)
                ).toFixed(6)}%2C${(
                  (latitude) -
                  (0.012 / Math.pow(1.5, mapZoom - 14)) * 0.7
                ).toFixed(6)}%2C${(
                  (longitude) +
                  0.012 / Math.pow(1.5, mapZoom - 14)
                ).toFixed(6)}%2C${(
                  (latitude) +
                  (0.012 / Math.pow(1.5, mapZoom - 14)) * 0.7
                ).toFixed(6)}&layer=mapnik&marker=${latitude}%2C${longitude}`}
                className="w-full h-full border-0 filter contrast-[0.95] brightness-[0.92]"
                loading="lazy"
              />

              <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between pointer-events-none">
                <div className="pointer-events-auto flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-[11px] font-mono text-zinc-900 shadow backdrop-blur-md">
                  <div className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span>
                    {(latitude).toFixed(5)} N, {(longitude).toFixed(5)} E
                  </span>
                </div>
                <div className="pointer-events-auto rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-[10px] text-zinc-700 shadow backdrop-blur-md">
                  Live OpenStreetMap Tiles
                </div>
              </div>
            </div>
            ) : (
              <p className="rounded-2xl border border-dashed border-zinc-200 bg-[#F7F7F7] p-6 text-center text-xs text-zinc-500">
                No location pinned yet. Use &quot;Detect my location&quot; above while you are at the centre.
              </p>
            )}
          </div>
        </div>

        {/* Licence and KYC files: the real review status of each upload */}
        {partner && <KycDocuments partner={partner} onUploaded={refreshSession} />}

        {/* Staff logins: nothing on the server supports them yet */}
        <div className="rounded-2xl border border-zinc-200 bg-white p-6">
          <h2 className="text-sm font-bold text-zinc-900 flex items-center gap-2">
            <Users className="h-4 w-4 text-zinc-900" />
            Counter staff logins
          </h2>
          <p className="text-xs text-zinc-500 mt-1">
            Separate logins for counter staff are not available yet.
          </p>
        </div>

        {/* Save Button */}
        <div className="flex justify-end">
          <ProgressButton
            type="submit"
            busy={saving}
            failed={Boolean(error)}
            busyLabel="Saving…"
            doneLabel="Saved"
            className="inline-flex min-w-56 items-center justify-center rounded-xl bg-zinc-900 px-7 py-3 text-sm font-bold text-white transition hover:bg-zinc-800"
          >
            <Save className="h-4 w-4" /> Save Profile Changes
          </ProgressButton>
        </div>
      </form>

      <TaxDetailsCard />

      <AccountSettings />
    </div>
  );
}
