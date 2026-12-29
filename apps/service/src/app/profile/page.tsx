'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowUpRight,
  BadgeCheck,
  CalendarCheck2,
  Check,
  ExternalLink,
  FileCheck2,
  FolderLock,
  Home,
  LogIn,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Plus,
  ShieldCheck,
  Trash2,
  User,
  X,
} from 'lucide-react';
import type { MeResponse, SavedAddress, SaveAddressInput, UserProfile } from '@applyfields/types';
import { BoyArt, Spinner, flashToast } from '@applyfields/ui';
import { useAuth } from '@/lib/auth-context';
import { addressLabel, useLanguage } from '@/lib/i18n';
import {
  apiGet,
  apiPut,
  deleteMyAddress,
  listMyAddresses,
  MAIN_WEB_URL,
  saveMyAddress,
  searchPlaces,
} from '@/lib/api';

const INDIAN_STATES = [
  { code: 'AP', name: 'Andhra Pradesh', te: 'ఆంధ్రప్రదేశ్' },
  { code: 'AR', name: 'Arunachal Pradesh', te: 'అరుణాచల్ ప్రదేశ్' },
  { code: 'AS', name: 'Assam', te: 'అస్సాం' },
  { code: 'BR', name: 'Bihar', te: 'బీహార్' },
  { code: 'CG', name: 'Chhattisgarh', te: 'ఛత్తీస్‌గఢ్' },
  { code: 'GA', name: 'Goa', te: 'గోవా' },
  { code: 'GJ', name: 'Gujarat', te: 'గుజరాత్' },
  { code: 'HR', name: 'Haryana', te: 'హర్యానా' },
  { code: 'HP', name: 'Himachal Pradesh', te: 'హిమాచల్ ప్రదేశ్' },
  { code: 'JH', name: 'Jharkhand', te: 'జార్ఖండ్' },
  { code: 'KA', name: 'Karnataka', te: 'కర్ణాటక' },
  { code: 'KL', name: 'Kerala', te: 'కేరళ' },
  { code: 'MP', name: 'Madhya Pradesh', te: 'మధ్యప్రదేశ్' },
  { code: 'MH', name: 'Maharashtra', te: 'మహారాష్ట్ర' },
  { code: 'MN', name: 'Manipur', te: 'మణిపూర్' },
  { code: 'ML', name: 'Meghalaya', te: 'మేఘాలయ' },
  { code: 'MZ', name: 'Mizoram', te: 'మిజోరం' },
  { code: 'NL', name: 'Nagaland', te: 'నాగాలాండ్' },
  { code: 'OD', name: 'Odisha', te: 'ఒడిశా' },
  { code: 'PB', name: 'Punjab', te: 'పంజాబ్' },
  { code: 'RJ', name: 'Rajasthan', te: 'రాజస్థాన్' },
  { code: 'SK', name: 'Sikkim', te: 'సిక్కిం' },
  { code: 'TN', name: 'Tamil Nadu', te: 'తమిళనాడు' },
  { code: 'TS', name: 'Telangana', te: 'తెలంగాణ' },
  { code: 'TR', name: 'Tripura', te: 'త్రిపుర' },
  { code: 'UP', name: 'Uttar Pradesh', te: 'ఉత్తరప్రదేశ్' },
  { code: 'UK', name: 'Uttarakhand', te: 'ఉత్తరాఖండ్' },
  { code: 'WB', name: 'West Bengal', te: 'పశ్చిమ బెంగాల్' },
  { code: 'AN', name: 'Andaman & Nicobar', te: 'అండమాన్ నికోబార్' },
  { code: 'CH', name: 'Chandigarh', te: 'చండీగఢ్' },
  { code: 'DH', name: 'Dadra & Nagar Haveli and Daman & Diu', te: 'దాద్రా నగర్ హవేలీ, డామన్ డయ్యూ' },
  { code: 'DL', name: 'Delhi', te: 'ఢిల్లీ' },
  { code: 'JK', name: 'Jammu & Kashmir', te: 'జమ్మూ కాశ్మీర్' },
  { code: 'LA', name: 'Ladakh', te: 'లడఖ్' },
  { code: 'LD', name: 'Lakshadweep', te: 'లక్షద్వీప్' },
  { code: 'PY', name: 'Puducherry', te: 'పుదుచ్చేరి' },
];

export default function ServiceProfilePage() {
  const { user, isLoggedIn, loading: authLoading } = useAuth();
  const { locale, tr, trError } = useLanguage();
  const [me, setMe] = useState<MeResponse | null>(null);
  const [addresses, setAddresses] = useState<SavedAddress[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  // Edit Profile state
  const [editingProfile, setEditingProfile] = useState(false);
  const [fullName, setFullName] = useState('');
  const [stateCode, setStateCode] = useState('');
  const [district, setDistrict] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  // Add Address modal/inline form state
  const [addingAddress, setAddingAddress] = useState(false);
  const [addrLabel, setAddrLabel] = useState('Home');
  const [addrLine, setAddrLine] = useState('');
  const [addrCity, setAddrCity] = useState('');
  const [addrState, setAddrState] = useState('Telangana');
  const [addrPincode, setAddrPincode] = useState('');
  const [savingAddr, setSavingAddr] = useState(false);

  const loadAll = useCallback(async () => {
    setLoadingData(true);
    const [meRes, addrRes] = await Promise.all([
      apiGet<MeResponse>('/me'),
      listMyAddresses(),
    ]);
    if (meRes.data) {
      setMe(meRes.data);
      setFullName(meRes.data.profile?.full_name || '');
      setStateCode(meRes.data.profile?.state_code || '');
      setDistrict(meRes.data.profile?.district || '');
    }
    if (addrRes.data) {
      setAddresses(addrRes.data);
    }
    setLoadingData(false);
  }, []);

  useEffect(() => {
    if (!authLoading && isLoggedIn) {
      queueMicrotask(() => {
        void loadAll();
      });
    } else if (!authLoading && !isLoggedIn) {
      queueMicrotask(() => setLoadingData(false));
    }
  }, [authLoading, isLoggedIn, loadAll]);

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    if (fullName.trim().length < 2) {
      flashToast(tr('Please enter your full name.', 'దయచేసి మీ పూర్తి పేరు రాయండి.'));
      return;
    }
    setSavingProfile(true);
    const res = await apiPut<UserProfile>('/me/profile', {
      full_name: fullName.trim(),
      state_code: stateCode || undefined,
      district: district.trim() || undefined,
    });
    setSavingProfile(false);
    if (res.error || !res.data) {
      flashToast(trError(res.error, 'Could not update profile.', 'ప్రొఫైల్ మారలేదు.'), 'error');
      return;
    }
    setMe((prev) => (prev ? { ...prev, profile: res.data! } : prev));
    setEditingProfile(false);
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('currentUser');
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          localStorage.setItem('currentUser', JSON.stringify({ ...parsed, full_name: res.data.full_name }));
          window.dispatchEvent(new Event('auth-changed'));
        } catch {}
      }
    }
    flashToast(tr('Profile updated successfully!', 'ప్రొఫైల్ మారింది!'));
  }

  async function handleAddAddress(e: React.FormEvent) {
    e.preventDefault();
    if (!addrLine.trim() || !addrCity.trim() || !/^\d{6}$/.test(addrPincode.trim())) {
      flashToast(tr('Enter address line, city, and a 6-digit PIN code.', 'చిరునామా, ఊరు, 6 అంకెల పిన్ కోడ్ రాయండి.'));
      return;
    }
    setSavingAddr(true);
    let lat = 0;
    let lng = 0;
    try {
      const geoRes = await searchPlaces(`${addrCity.trim()} ${addrPincode.trim()}`.trim());
      const first = geoRes.data?.[0];
      if (first && Number.isFinite(first.lat) && Number.isFinite(first.lng)) {
        lat = first.lat;
        lng = first.lng;
      } else if (typeof window !== 'undefined') {
        const stored = localStorage.getItem('applyfields_service_coords');
        if (stored) {
          const parsed = JSON.parse(stored) as { lat?: number; lng?: number };
          if (Number.isFinite(parsed.lat) && Number.isFinite(parsed.lng)) {
            lat = Number(parsed.lat);
            lng = Number(parsed.lng);
          }
        }
      }
    } catch {
      // Ignore lookup failures and fall back to default coordinates
    }

    const payload: SaveAddressInput = {
      label: addrLabel.trim() || 'Home',
      area: addrLine.trim(),
      district: addrCity.trim(),
      state: addrState.trim() || 'Telangana',
      pincode: addrPincode.trim(),
      lat,
      lng,
    };
    const res = await saveMyAddress(payload);
    setSavingAddr(false);
    if (res.error || !res.data) {
      flashToast(trError(res.error, 'Could not save address.', 'చిరునామా సేవ్ కాలేదు.'), 'error');
      return;
    }
    setAddresses(res.data);
    setAddingAddress(false);
    setAddrLine('');
    setAddrCity('');
    setAddrPincode('');
    flashToast(tr('Saved address added.', 'చిరునామా సేవ్ అయింది.'));
  }

  async function handleDeleteAddress(id: string) {
    const res = await deleteMyAddress(id);
    if (res.data) {
      setAddresses(res.data);
      flashToast(tr('Address removed.', 'చిరునామా తీసివేశాం.'));
    }
  }

  if (authLoading || loadingData) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 flex flex-col items-center justify-center gap-3">
        <Spinner size={32} className="text-zinc-900" />
        <p className="text-xs font-semibold text-zinc-600">{tr('Loading your Services Hub profile…', 'మీ ప్రొఫైల్ వస్తోంది…')}</p>
      </div>
    );
  }

  if (!isLoggedIn) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center space-y-5">
        <BoyArt pose="sign-in" className="max-w-xs" />
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold text-zinc-900">{tr('Sign in to view your profile', 'మీ ప్రొఫైల్ చూడటానికి సైన్ ఇన్ చేయండి')}</h1>
          <p className="text-xs text-zinc-600 leading-relaxed">
            {tr('Access your saved addresses, pre-filled booking identity, and slot history across verified MeeSeva & CSC centers.', 'మీ చిరునామాలు, వివరాలు, బుకింగ్‌లు అన్నీ ఇక్కడ ఉంటాయి.')}
          </p>
        </div>
        <Link
          href="/login?next=/profile"
          className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-zinc-900 py-3 text-xs font-bold text-white hover:bg-zinc-700 transition"
        >
          <LogIn className="size-4" />
          {tr('Sign In to Services Hub', 'సైన్ ఇన్ చేయండి')}
        </Link>
      </div>
    );
  }

  const profile = me?.profile;
  const apiUser = me?.user;
  const displayName = profile?.full_name?.trim() || user?.full_name?.trim() || apiUser?.email?.split('@')[0] || tr('Citizen', 'పౌరుడు');
  const initials = displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('') || 'AF';
  const state = INDIAN_STATES.find((s) => s.code === profile?.state_code);
  const stateName = state && tr(state.name, state.te);

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8 pb-20 space-y-6">
      {/* Breadcrumb */}
      <div className="flex items-center justify-between gap-2">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-600 hover:text-zinc-900 transition"
        >
          <ArrowLeft className="size-3.5" />
          {tr('Back to Services Hub', 'సేవలకు తిరిగి వెళ్ళండి')}
        </Link>
        <a
          href={`${MAIN_WEB_URL}/profile`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 text-xs font-bold text-zinc-900 hover:underline"
        >
          {tr('Full Candidate Profile', 'పూర్తి ప్రొఫైల్')} <ExternalLink className="size-3" />
        </a>
      </div>

      {/* Top Profile Identity Card */}
      <section className="rounded-2xl border border-white bg-white p-6 sm:p-8 shadow-clay-card">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="flex size-20 shrink-0 items-center justify-center rounded-2xl bg-zinc-900 text-2xl font-bold text-white">
              {initials}
            </div>
            <div className="min-w-0 space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl sm:text-2xl font-semibold text-zinc-900 tracking-tight">
                  {displayName}
                </h1>
                {(apiUser?.email_verified || apiUser?.phone_verified) && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                    <BadgeCheck className="size-3.5" /> {tr('Verified Citizen', 'ధృవీకరించినది')}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-600">
                {(apiUser?.email || user?.email) && (
                  <span className="inline-flex items-center gap-1.5">
                    <Mail className="size-3.5 text-zinc-900" />
                    {apiUser?.email || user?.email}
                  </span>
                )}
                {(apiUser?.phone || user?.phone) && (
                  <span className="inline-flex items-center gap-1.5 font-mono">
                    <Phone className="size-3.5 text-zinc-900" />
                    {apiUser?.phone || user?.phone}
                  </span>
                )}
                {(profile?.district || stateName) && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="size-3.5 text-zinc-900" />
                    {[profile?.district, stateName].filter(Boolean).join(', ')}
                  </span>
                )}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setEditingProfile(!editingProfile)}
            className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-zinc-200 bg-zinc-50 px-4 py-2.5 text-xs font-bold text-zinc-900 hover:border-zinc-900 hover:text-zinc-900 transition shrink-0"
          >
            {editingProfile ? <X className="size-3.5" /> : <Pencil className="size-3.5 text-zinc-900" />}
            <span>{editingProfile ? tr('Cancel', 'వద్దు') : tr('Edit Profile', 'ప్రొఫైల్ మార్చండి')}</span>
          </button>
        </div>

        {editingProfile && (
          <form onSubmit={handleSaveProfile} className="mt-6 pt-5 border-t border-zinc-100 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-zinc-900 mb-1">{tr('Full Name *', 'పూర్తి పేరు *')}</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-xs font-semibold text-zinc-900 focus:border-zinc-900 focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-zinc-900 mb-1">{tr('State', 'రాష్ట్రం')}</label>
              <select
                value={stateCode}
                onChange={(e) => setStateCode(e.target.value)}
                className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-xs font-semibold text-zinc-900 focus:border-zinc-900 focus:bg-white focus:outline-none"
              >
                <option value="">{tr('Select state', 'రాష్ట్రం ఎంచుకోండి')}</option>
                {INDIAN_STATES.map((s) => (
                  <option key={s.code} value={s.code}>
                    {tr(s.name, s.te)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-zinc-900 mb-1">{tr('District / City', 'జిల్లా / ఊరు')}</label>
              <input
                type="text"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                placeholder={tr('e.g. Hyderabad', 'ఉదా: హైదరాబాద్')}
                className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-xs font-semibold text-zinc-900 focus:border-zinc-900 focus:bg-white focus:outline-none"
              />
            </div>
            <div className="sm:col-span-3 flex justify-end gap-2">
              <button
                type="submit"
                disabled={savingProfile}
                className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-zinc-700 disabled:opacity-50"
              >
                {savingProfile ? <Spinner size={14} className="text-white" /> : <Check className="size-3.5" />}
                <span>{tr('Save Changes', 'సేవ్ చేయండి')}</span>
              </button>
            </div>
          </form>
        )}
      </section>

      {/* Quick Actions Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link
          href="/my-bookings"
          className="group rounded-2xl border border-white bg-white p-5 shadow-clay-card hover:shadow-clay-card-hover transition flex items-start gap-3.5"
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-zinc-100 text-zinc-900">
            <CalendarCheck2 className="size-5" />
          </span>
          <div>
            <h2 className="text-sm font-semibold text-zinc-900 group-hover:text-zinc-900 transition">
              {tr('My Bookings & Slips', 'నా బుకింగ్‌లు, స్లిప్‌లు')}
            </h2>
            <p className="text-xs text-zinc-600 mt-0.5">{tr('Track active slots, start codes & receipts.', 'బుకింగ్‌లు, ప్రారంభ కోడ్‌లు, రసీదులు చూడండి.')}</p>
          </div>
        </Link>

        <a
          href={`${MAIN_WEB_URL}/documents`}
          target="_blank"
          rel="noreferrer"
          className="group rounded-2xl border border-white bg-white p-5 shadow-clay-card hover:shadow-clay-card-hover transition flex items-start gap-3.5"
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <FolderLock className="size-5" />
          </span>
          <div>
            <h2 className="text-sm font-semibold text-zinc-900 group-hover:text-zinc-900 transition flex items-center gap-1">
              {tr('Document Locker', 'పత్రాల లాకర్')} <ArrowUpRight className="size-3.5" />
            </h2>
            <p className="text-xs text-zinc-600 mt-0.5">{tr('Share verified IDs & certificates with desks.', 'మీ పత్రాలు కేంద్రాలకు చూపించండి.')}</p>
          </div>
        </a>

        <a
          href={`${MAIN_WEB_URL}/profile`}
          target="_blank"
          rel="noreferrer"
          className="group rounded-2xl border border-white bg-white p-5 shadow-clay-card hover:shadow-clay-card-hover transition flex items-start gap-3.5"
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <User className="size-5" />
          </span>
          <div>
            <h2 className="text-sm font-semibold text-zinc-900 group-hover:text-zinc-900 transition flex items-center gap-1">
              {tr('Education & Eligibility', 'చదువు, అర్హత')} <ArrowUpRight className="size-3.5" />
            </h2>
            <p className="text-xs text-zinc-600 mt-0.5">{tr('Update marksheets, category & domicile.', 'మార్కుల మెమోలు, కేటగిరీ, నివాసం మార్చండి.')}</p>
          </div>
        </a>
      </section>

      {/* Saved Addresses Section */}
      <section className="rounded-2xl border border-white bg-white p-6 sm:p-8 shadow-clay-card space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-100 pb-4">
          <div>
            <h2 className="text-lg font-semibold text-zinc-900 flex items-center gap-2">
              <Home className="size-5 text-zinc-900" />
              {tr('Saved Service Addresses', 'సేవ్ చేసిన చిరునామాలు')}
            </h2>
            <p className="text-xs text-zinc-600 mt-0.5">
              {tr('Used to find nearby MeeSeva/CSC centers and auto-fill intake forms.', 'దగ్గరలోని కేంద్రాలు చూపించడానికి, ఫారాలు నింపడానికి వాడతాం.')}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setAddingAddress(!addingAddress)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-zinc-700 transition self-start sm:self-auto"
          >
            {addingAddress ? <X className="size-3.5" /> : <Plus className="size-3.5" />}
            <span>{addingAddress ? tr('Cancel', 'వద్దు') : tr('Add Address', 'చిరునామా చేర్చండి')}</span>
          </button>
        </div>

        {addingAddress && (
          <form onSubmit={handleAddAddress} className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-zinc-900 mb-1">{tr('Label', 'పేరు (ఇల్లు, ఆఫీసు...)')}</label>
              <input
                type="text"
                value={addrLabel}
                onChange={(e) => setAddrLabel(e.target.value)}
                placeholder={tr('Home / Hostel / Office', 'ఇల్లు / హాస్టల్ / ఆఫీసు')}
                className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900 outline-none focus:border-zinc-900"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-zinc-900 mb-1">{tr('6-Digit PIN Code *', '6 అంకెల పిన్ కోడ్ *')}</label>
              <input
                type="text"
                maxLength={6}
                value={addrPincode}
                onChange={(e) => setAddrPincode(e.target.value.replace(/\D/g, ''))}
                placeholder="500016"
                required
                className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs font-mono text-zinc-900 outline-none focus:border-zinc-900"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold text-zinc-900 mb-1">{tr('Street / Area / Landmark *', 'వీధి / ప్రాంతం / గుర్తు *')}</label>
              <input
                type="text"
                value={addrLine}
                onChange={(e) => setAddrLine(e.target.value)}
                placeholder={tr('H.No. 4-2-11, Ameerpet Main Road', 'ఇంటి నం. 4-2-11, అమీర్‌పేట మెయిన్ రోడ్')}
                required
                className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900 outline-none focus:border-zinc-900"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-zinc-900 mb-1">{tr('City *', 'ఊరు *')}</label>
              <input
                type="text"
                value={addrCity}
                onChange={(e) => setAddrCity(e.target.value)}
                placeholder={tr('Hyderabad', 'హైదరాబాద్')}
                required
                className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900 outline-none focus:border-zinc-900"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-zinc-900 mb-1">{tr('State *', 'రాష్ట్రం *')}</label>
              <input
                type="text"
                value={addrState}
                onChange={(e) => setAddrState(e.target.value)}
                required
                className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900 outline-none focus:border-zinc-900"
              />
            </div>
            <div className="sm:col-span-2 flex justify-end">
              <button
                type="submit"
                disabled={savingAddr}
                className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 px-4 py-2 text-xs font-bold text-white hover:bg-zinc-900 disabled:opacity-50"
              >
                {savingAddr ? <Spinner size={14} className="text-white" /> : <Check className="size-3.5" />}
                <span>{tr('Save Address', 'చిరునామా సేవ్ చేయండి')}</span>
              </button>
            </div>
          </form>
        )}

        {addresses.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-zinc-200 bg-zinc-50 p-6 text-center text-xs text-zinc-600">
            {tr('No saved addresses yet. Add your home or campus address for faster center discovery.', 'ఇంకా చిరునామా సేవ్ చేయలేదు. మీ ఇంటి చిరునామా చేర్చండి.')}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {addresses.map((addr) => (
              <div
                key={addr.id}
                className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4 flex items-start justify-between gap-3"
              >
                <div className="space-y-1 min-w-0">
                  <span className="inline-flex items-center gap-1 rounded-md bg-zinc-100 px-2 py-0.5 text-[10px] font-semibold uppercase text-zinc-900">
                    {addressLabel(addr.label, locale)}
                  </span>
                  <p className="text-xs font-bold text-zinc-900 leading-snug">{addr.area}</p>
                  <p className="text-[11px] text-zinc-600">
                    {[addr.district, addr.state].filter(Boolean).join(', ')}
                    {addr.pincode ? (
                      <>
                        {' '}
                        — <span className="font-mono font-semibold">{addr.pincode}</span>
                      </>
                    ) : null}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void handleDeleteAddress(addr.id)}
                  title={tr('Delete address', 'చిరునామా తీసివేయండి')}
                  className="rounded-lg p-1.5 text-zinc-400 hover:bg-rose-50 hover:text-rose-600 transition shrink-0"
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Trust Notice */}
      <div className="flex items-center gap-2.5 rounded-2xl border border-zinc-200 bg-white/80 px-4 py-3 text-xs text-zinc-600">
        <ShieldCheck className="size-4 text-zinc-900 shrink-0" />
        <span>
          {tr('Your Services Hub profile syncs automatically with your main ApplyFields citizen account.', 'ఇక్కడ చేసిన మార్పులు మీ ApplyFields ఖాతా అంతటా కనిపిస్తాయి.')}
        </span>
      </div>
    </div>
  );
}
