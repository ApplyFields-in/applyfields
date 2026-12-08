'use client';

import { useEffect, useState } from 'react';
import { INDIA_DISTRICTS, INDIAN_STATES } from '@/lib/india-districts';
import { DistrictInput } from '@/components/district-input';
import { usePartnerAuth } from '@/lib/auth-context';
import { updatePartner, uploadPartnerDoc } from '@/lib/api';
import type { PartnerUpdateInput } from '@applyfields/types';
import {
  AlertCircle,
  Building2,
  FileCheck2,
  FileText,
  LocateFixed,
  Lock,
  Mail,
  MapPin,
  Phone,
  Save,
  ShieldCheck,
  UploadCloud,
  User,
  Compass,
  ExternalLink,
  ZoomIn,
  ZoomOut,
  Navigation,
  Users,
  UserPlus,
  Trash2,
  Shield,
  X,
} from 'lucide-react';
import { SuccessCheck } from '@applyfields/ui';

interface SubOperatorItem {
  id: string;
  name: string;
  phone: string;
  counterName: string;
  role: 'staff';
  status: 'active' | 'suspended';
  addedOn: string;
}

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
  const [latitude, setLatitude] = useState<number | null>(partner?.latitude || null);
  const [longitude, setLongitude] = useState<number | null>(partner?.longitude || null);
  const [mapZoom, setMapZoom] = useState(15);

  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [staffList, setStaffList] = useState<SubOperatorItem[]>([
    {
      id: 'staff-1',
      name: 'Ramesh Varma',
      phone: '+91 98480 11223',
      counterName: 'Counter 1 (Recruitment & Job Desk)',
      role: 'staff',
      status: 'active',
      addedOn: '15 Oct 2026',
    },
    {
      id: 'staff-2',
      name: 'Priya Mudhiraj',
      phone: '+91 98480 33445',
      counterName: 'Counter 2 (Scanning & MeeSeva Desk)',
      role: 'staff',
      status: 'active',
      addedOn: '22 Oct 2026',
    },
  ]);
  const [showAddStaffModal, setShowAddStaffModal] = useState(false);
  const [newStaffName, setNewStaffName] = useState('');
  const [newStaffPhone, setNewStaffPhone] = useState('');
  const [newStaffCounter, setNewStaffCounter] = useState('Counter 1 (Intake Desk)');

  const handleAddStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStaffName.trim() || !newStaffPhone.trim()) return;

    const newOperator: SubOperatorItem = {
      id: `staff-${Date.now()}`,
      name: newStaffName.trim(),
      phone: newStaffPhone.trim(),
      counterName: newStaffCounter,
      role: 'staff',
      status: 'active',
      addedOn: 'Today',
    };

    setStaffList((prev) => [...prev, newOperator]);
    setNewStaffName('');
    setNewStaffPhone('');
    setShowAddStaffModal(false);
    setSuccess('New counter operator account created.');
    setTimeout(() => setSuccess(null), 3000);
  };

  const handleRemoveStaff = (id: string) => {
    setStaffList((prev) => prev.filter((s) => s.id !== id));
    setSuccess('Operator account removed.');
    setTimeout(() => setSuccess(null), 3000);
  };

  // Sync state if partner changes
  useEffect(() => {
    if (partner) {
      setBusinessName(partner.business_name);
      setOwnerName(partner.owner_name || '');
      setPhone(partner.phone || '');
      setWhatsapp(partner.whatsapp || '');
      setAddress(partner.address || '');
      setCity(partner.city || '');
      setDistrict(partner.district || '');
      setStateCode(partner.state_code || 'TS');
      setPincode(partner.pincode || '');
      setLatitude(partner.latitude);
      setLongitude(partner.longitude);
    }
  }, [partner]);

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
    setSaving(true);
    setError(null);
    setSuccess(null);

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
    };

    const res = await updatePartner(input);
    setSaving(false);

    if (res.error || !res.data) {
      setError(res.error || 'Failed to update center settings');
      return;
    }

    setPartnerOptimistic(() => res.data);
    setSuccess('Center profile updated successfully!');
    setTimeout(() => setSuccess(null), 3000);
    await refreshSession();
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-[#082046] tracking-tight">
          Center Profile & KYC Settings
        </h1>
        <p className="text-xs text-[#536780] mt-1">
          Manage your establishment information, physical address, GPS pinpoint, and compliance documents.
        </p>
      </div>

      {success && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-50 p-4 text-xs font-semibold text-[#00876a]">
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
        <div className="rounded-2xl border border-[#d5deea] bg-white p-6 space-y-4">
          <h2 className="text-sm font-bold text-[#082046] flex items-center gap-2">
            <Building2 className="h-4 w-4 text-[#00876a]" />
            General Center Details
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#243b5b]">
                Center / Shop Full Name
              </label>
              <input
                type="text"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                required
                className="mt-1 block w-full rounded-xl border border-[#c9d6e6] bg-[#F7F9FC] px-4 py-2.5 text-sm text-[#082046] focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#243b5b]">
                Owner / Manager Full Name
              </label>
              <input
                type="text"
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                required
                className="mt-1 block w-full rounded-xl border border-[#c9d6e6] bg-[#F7F9FC] px-4 py-2.5 text-sm text-[#082046] focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#243b5b]">
                Center Classification
              </label>
              <input
                type="text"
                disabled
                value={(partner?.type || 'meeseva').toUpperCase()}
                className="mt-1 block w-full rounded-xl border border-[#d5deea] bg-[#F0F4F8] px-4 py-2.5 text-sm font-bold text-[#00876a] uppercase opacity-75"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#243b5b]">
                Contact Phone
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                className="mt-1 block w-full rounded-xl border border-[#c9d6e6] bg-[#F7F9FC] px-4 py-2.5 text-sm text-[#082046] focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#243b5b]">
                WhatsApp Business Number
              </label>
              <input
                type="tel"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                className="mt-1 block w-full rounded-xl border border-[#c9d6e6] bg-[#F7F9FC] px-4 py-2.5 text-sm text-[#082046] focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Address & GPS */}
        <div className="rounded-2xl border border-[#d5deea] bg-white p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#082046] flex items-center gap-2">
              <MapPin className="h-4 w-4 text-[#00876a]" />
              Physical Address & Geolocation
            </h2>
            <button
              type="button"
              onClick={handleDetectGps}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#c9d6e6] bg-[#F7F9FC] px-3 py-1 text-xs font-semibold text-[#00876a] hover:text-[#00876a]"
            >
              <LocateFixed className="h-3.5 w-3.5" /> Detect my location
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#243b5b]">
                Shop Street Address
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                required
                className="mt-1 block w-full rounded-xl border border-[#c9d6e6] bg-[#F7F9FC] px-4 py-2.5 text-sm text-[#082046] focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#243b5b]">
                City / Mandal / Town
              </label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                required
                className="mt-1 block w-full rounded-xl border border-[#c9d6e6] bg-[#F7F9FC] px-4 py-2.5 text-sm text-[#082046] focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#243b5b]">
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
                className="mt-1 block w-full rounded-xl border border-[#c9d6e6] bg-[#F7F9FC] px-4 py-2.5 text-sm text-[#082046] focus:border-emerald-500 focus:outline-none"
              >
                {INDIAN_STATES.map((st) => (
                  <option key={st.code} value={st.code}>
                    {st.name} ({st.code})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#243b5b]">
                District
              </label>
              <DistrictInput
                stateCode={stateCode}
                value={district}
                onChange={setDistrict}
                required
                className="mt-1 block w-full rounded-xl border border-[#c9d6e6] bg-[#F7F9FC] px-4 py-2.5 text-sm text-[#082046] focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#243b5b]">
                Postal PIN Code
              </label>
              <input
                type="text"
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                required
                className="mt-1 block w-full rounded-xl border border-[#c9d6e6] bg-[#F7F9FC] px-4 py-2.5 text-sm font-mono text-[#082046] focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#243b5b]">
                GPS Latitude
              </label>
              <input
                type="number"
                step="any"
                value={latitude ?? ''}
                onChange={(e) => setLatitude(e.target.value ? Number(e.target.value) : null)}
                className="mt-1 block w-full rounded-xl border border-[#c9d6e6] bg-[#F7F9FC] px-4 py-2.5 text-sm font-mono text-[#082046] focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#243b5b]">
                GPS Longitude
              </label>
              <input
                type="number"
                step="any"
                value={longitude ?? ''}
                onChange={(e) => setLongitude(e.target.value ? Number(e.target.value) : null)}
                className="mt-1 block w-full rounded-xl border border-[#c9d6e6] bg-[#F7F9FC] px-4 py-2.5 text-sm font-mono text-[#082046] focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          {/* OpenStreetMap Live Pinpoint Preview */}
          <div className="pt-4 border-t border-[#d5deea] space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <p className="text-xs font-bold text-[#082046] flex items-center gap-1.5">
                  <Compass className="h-4 w-4 text-[#00876a]" />
                  OpenStreetMap Live Pinpoint Preview
                </p>
                <p className="text-[11px] text-[#536780]">
                  Citizens on ApplyFields discover your center and get turn-by-turn routing using this OpenStreetMap pin.
                </p>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setMapZoom((z) => Math.min(18, z + 1))}
                  className="rounded-lg border border-[#c9d6e6] bg-[#F7F9FC] p-1.5 text-[#243b5b] hover:text-[#082046] transition"
                  title="Zoom In"
                >
                  <ZoomIn className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setMapZoom((z) => Math.max(12, z - 1))}
                  className="rounded-lg border border-[#c9d6e6] bg-[#F7F9FC] p-1.5 text-[#243b5b] hover:text-[#082046] transition"
                  title="Zoom Out"
                >
                  <ZoomOut className="h-3.5 w-3.5" />
                </button>
                <a
                  href={latitude != null && longitude != null ? `https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=${mapZoom}/${latitude}/${longitude}` : 'https://www.openstreetmap.org/'}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg border border-[#c9d6e6] bg-[#F7F9FC] px-2.5 py-1 text-xs font-semibold text-[#00876a] hover:text-[#00876a] transition"
                >
                  <span>Open in OSM</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>

            {/* Map Frame: only once a real pin exists (no made-up default spot) */}
            {latitude != null && longitude != null ? (
            <div className="relative rounded-2xl border border-[#d5deea] bg-[#F0F4F8] overflow-hidden h-[240px]">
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
                <div className="pointer-events-auto flex items-center gap-1.5 rounded-lg border border-[#d5deea] bg-white px-2.5 py-1 text-[11px] font-mono text-[#00876a] shadow backdrop-blur-md">
                  <div className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span>
                    {(latitude).toFixed(5)} N, {(longitude).toFixed(5)} E
                  </span>
                </div>
                <div className="pointer-events-auto rounded-lg border border-[#d5deea] bg-white px-2.5 py-1 text-[10px] text-[#243b5b] shadow backdrop-blur-md">
                  Live OpenStreetMap Tiles
                </div>
              </div>
            </div>
            ) : (
              <p className="rounded-2xl border border-dashed border-[#c9d6e6] bg-[#F0F4F8] p-6 text-center text-xs text-[#536780]">
                No location pinned yet. Use &quot;Detect my location&quot; above while you are at the centre.
              </p>
            )}
          </div>
        </div>

        {/* KYC Documents Section */}
        <div className="rounded-2xl border border-[#d5deea] bg-white p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#082046] flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[#00876a]" />
              Verified KYC & License Records
            </h2>
            <span className="rounded-full bg-emerald-100/80 px-2.5 py-0.5 text-xs font-semibold text-[#00876a]">
              {partner?.verification_status === 'verified' ? 'Verified' : 'Under Review'}
            </span>
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between rounded-xl border border-[#d5deea] bg-[#F0F4F8] p-3">
              <div className="flex items-center gap-2.5">
                <FileText className="h-4 w-4 text-[#536780]" />
                <span className="text-[#082046] font-medium">Shop & Establishment / CSC Certificate</span>
              </div>
              <span className="font-semibold text-[#00876a]">Active</span>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-[#d5deea] bg-[#F0F4F8] p-3">
              <div className="flex items-center gap-2.5">
                <FileCheck2 className="h-4 w-4 text-[#536780]" />
                <span className="text-[#082046] font-medium">Storefront Exterior Name Board Photo</span>
              </div>
              <span className="font-semibold text-[#00876a]">Inspected</span>
            </div>
          </div>
        </div>

        {/* Staff & Counter Operator Permissions Section */}
        <div className="rounded-2xl border border-[#d5deea] bg-white p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-[#d5deea] pb-4">
            <div>
              <h2 className="text-sm font-bold text-[#082046] flex items-center gap-2">
                <Users className="h-4 w-4 text-[#00876a]" />
                Staff Sub-Accounts & Counter Access
              </h2>
              <p className="text-xs text-[#536780] mt-0.5">
                Grant counter staff logins for walk-in POS, document scanning, and order filing without sharing wallet or settlement access.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAddStaffModal(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#F7F9FC] border border-[#c9d6e6] px-3.5 py-2 text-xs font-bold text-[#082046] hover:bg-[#e6edf6] transition shrink-0"
            >
              <UserPlus className="h-3.5 w-3.5 text-[#00876a]" />
              <span>Add Counter Staff</span>
            </button>
          </div>

          {/* Active Staff List */}
          <div className="space-y-3">
            {staffList.map((staff) => (
              <div
                key={staff.id}
                className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-xl border border-[#d5deea] bg-[#F0F4F8] p-4 text-xs"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-[#082046] text-sm">{staff.name}</span>
                    <span className="rounded bg-amber-100/80 px-2 py-0.5 text-[10px] font-bold text-amber-700 uppercase">
                      Counter Operator
                    </span>
                    <span className="rounded bg-emerald-100/80 px-2 py-0.5 text-[10px] font-bold text-[#00876a] uppercase">
                      {staff.status}
                    </span>
                  </div>
                  <p className="text-[#536780] font-mono">
                    {staff.phone} - Assigned to: <strong className="text-[#082046]">{staff.counterName}</strong>
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-[11px] text-[#64748b] font-mono">Added: {staff.addedOn}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveStaff(staff.id)}
                    className="p-1.5 rounded-lg text-[#64748b] hover:text-rose-600 hover:bg-rose-50 transition"
                    title="Remove Operator"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Permissions Matrix */}
          <div className="rounded-xl border border-[#d5deea] bg-[#F7F9FC] p-4 space-y-3 text-xs">
            <div className="flex items-center gap-2 font-bold text-[#243b5b]">
              <Shield className="size-4 text-[#00876a]" />
              <span>Role Permissions Breakdown</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px]">
              <div className="space-y-1 text-[#243b5b]">
                <p className="font-semibold text-[#00876a]">Center Owner (Current Account):</p>
                <p className="text-[#536780]">Full control over Cash Drawer, Bank IFSC/Account settings, Escrow payout withdrawals, and rate cards.</p>
              </div>
              <div className="space-y-1 text-[#243b5b]">
                <p className="font-semibold text-amber-700">Counter Staff / Sub-Operators:</p>
                <p className="text-[#536780]">Restricted to walk-in customer POS intake, camera/scanner tools, order filing, and customer WhatsApp dispatch.</p>
              </div>
            </div>
          </div>

          {/* Add Staff Modal */}
          {showAddStaffModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#F0F4F8]/90 p-4 backdrop-blur-sm">
              <div className="w-full max-w-md rounded-2xl border border-[#d5deea] bg-white p-6 shadow-2xl space-y-4">
                <div className="flex items-center justify-between border-b border-[#d5deea] pb-3">
                  <h3 className="text-sm font-bold text-[#082046] flex items-center gap-2">
                    <UserPlus className="size-4 text-[#00876a]" />
                    <span>Create Counter Operator Login</span>
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShowAddStaffModal(false)}
                    className="rounded-lg p-1 text-[#536780] hover:bg-[#F7F9FC] hover:text-[#082046]"
                  >
                    <X className="size-4" />
                  </button>
                </div>

                <div className="space-y-3 text-xs">
                  <div>
                    <label className="block font-semibold text-[#243b5b]">Staff Full Name</label>
                    <input
                      type="text"
                      value={newStaffName}
                      onChange={(e) => setNewStaffName(e.target.value)}
                      placeholder="e.g. Suresh Reddy"
                      className="mt-1 block w-full rounded-xl border border-[#c9d6e6] bg-[#F7F9FC] px-3.5 py-2 text-[#082046] placeholder:text-[#64748b] focus:border-emerald-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-[#243b5b]">Mobile Number (Login Identifier)</label>
                    <input
                      type="text"
                      value={newStaffPhone}
                      onChange={(e) => setNewStaffPhone(e.target.value)}
                      placeholder="+91 98480 99887"
                      className="mt-1 block w-full rounded-xl border border-[#c9d6e6] bg-[#F7F9FC] px-3.5 py-2 text-[#082046] font-mono placeholder:text-[#64748b] focus:border-emerald-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-[#243b5b]">Assigned Desk / Counter</label>
                    <select
                      value={newStaffCounter}
                      onChange={(e) => setNewStaffCounter(e.target.value)}
                      className="mt-1 block w-full rounded-xl border border-[#c9d6e6] bg-[#F7F9FC] px-3.5 py-2 text-[#082046] focus:border-emerald-500 focus:outline-none"
                    >
                      <option value="Counter 1 (Intake & POS)">Counter 1 (Intake & POS)</option>
                      <option value="Counter 2 (Govt Filing Desk)">Counter 2 (Govt Filing Desk)</option>
                      <option value="Counter 3 (Scanning & Photo Desk)">Counter 3 (Scanning & Photo Desk)</option>
                    </select>
                  </div>

                  <div className="rounded-xl border border-amber-500/30 bg-amber-50 p-3 text-[11px] text-amber-800 space-y-1">
                    <p className="font-bold">Security Constraint:</p>
                    <p>This operator will not have access to your bank settlement ledger or wallet withdrawals.</p>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-[#d5deea]">
                  <button
                    type="button"
                    onClick={() => setShowAddStaffModal(false)}
                    className="rounded-xl border border-[#c9d6e6] px-4 py-2 text-xs font-semibold text-[#243b5b] hover:bg-[#F7F9FC]"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleAddStaff}
                    disabled={!newStaffName.trim() || !newStaffPhone.trim()}
                    className="rounded-xl bg-emerald-500 px-5 py-2 text-xs font-bold text-white hover:bg-emerald-400 disabled:opacity-50"
                  >
                    Create Account
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Save Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-7 py-3 text-sm font-bold text-white hover:bg-emerald-400 transition shadow-lg shadow-emerald-500/20 disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            {saving ? 'Saving Changes...' : 'Save Profile Changes'}
          </button>
        </div>
      </form>
    </div>
  );
}
