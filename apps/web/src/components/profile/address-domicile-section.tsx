'use client';

import React, { useState } from 'react';
import {
  MapPin,
  AlertCircle,
} from 'lucide-react';
import type { UserProfile } from '@applyfields/types';
import { apiPut } from '@/lib/api';
import { showAppToast } from '@/components/toast-notification-provider';
import { INDIAN_STATES } from '@/app/(main)/profile/page';
import { DistrictInput } from '@/components/district-input';
import { INDIA_DISTRICTS } from '@/lib/india-districts';
import { Spinner } from '@applyfields/ui';
import { useProfileText } from '@/lib/i18n/profile-text';
import { EditToggle, ProfileSection } from './profile-section';

interface AddressDomicileSectionProps {
  profile: UserProfile | null;
  onProfileUpdate: (updated: UserProfile) => void;
}

export function AddressDomicileSection({
  profile,
  onProfileUpdate,
}: AddressDomicileSectionProps) {
  const tx = useProfileText();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedJustNow, setSavedJustNow] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const initialPincode =
    profile?.special_conditions?.find((c) => c.startsWith('pincode:'))?.replace('pincode:', '') || '';

  const [stateCode, setStateCode] = useState(profile?.state_code || '');
  const [district, setDistrict] = useState(profile?.district || '');
  const [pinCode, setPinCode] = useState(initialPincode);
  const [domicileStateCode, setDomicileStateCode] = useState(profile?.domicile_state_code || '');
  const [sameAsCurrentState, setSameAsCurrentState] = useState(
    !profile?.domicile_state_code || profile.domicile_state_code === profile?.state_code,
  );

  const stateName = INDIAN_STATES.find((s) => s.code === (profile?.state_code || ''))?.name;
  const domicileName = INDIAN_STATES.find((s) => s.code === (profile?.domicile_state_code || ''))?.name;
  // A missing domicile stays visible as missing: eligibility checks read domicile only, never the address
  const statesMatch = Boolean(profile?.state_code && profile.state_code === profile.domicile_state_code);

  const handleStartEdit = () => {
    const currentSt = profile?.state_code || '';
    const domSt = profile?.domicile_state_code || '';
    const matches = !domSt || domSt === currentSt;
    setStateCode(currentSt);
    setDistrict(profile?.district || '');
    setPinCode(initialPincode);
    setSameAsCurrentState(matches);
    setDomicileStateCode(domSt || currentSt);
    setError(null);
    setFieldErrors({});
    setEditing(true);
  };

  const handleCancelEdit = () => {
    setEditing(false);
    setError(null);
    setFieldErrors({});
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const errors: Record<string, string> = {};
    const effectiveDomicile = sameAsCurrentState ? stateCode : domicileStateCode;

    if (!stateCode) {
      errors.stateCode = tx('err_state');
    }
    if (!district.trim()) {
      errors.district = tx('err_district');
    }
    if (pinCode.trim() && !/^\d{6}$/.test(pinCode.trim())) {
      errors.pinCode = tx('err_pincode');
    }
    if (!effectiveDomicile) {
      errors.domicileStateCode = tx('err_domicile');
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setSaving(true);
    setError(null);
    setFieldErrors({});

    // Keep non-pincode special_conditions intact
    const existing = profile?.special_conditions || [];
    const filtered = existing.filter((c) => !c.startsWith('pincode:'));
    if (pinCode.trim()) {
      filtered.push(`pincode:${pinCode.trim()}`);
    }

    const payload = {
      state_code: stateCode || undefined,
      district: district.trim() || undefined,
      domicile_state_code: effectiveDomicile || undefined,
      special_conditions: filtered,
    };

    const res = await apiPut<UserProfile>('/me/profile', payload);
    setSaving(false);

    if (res.error || !res.data) {
      setError(res.error || tx('save_failed'));
    } else {
      onProfileUpdate(res.data);
      setEditing(false);
      setSavedJustNow(true);
      setTimeout(() => setSavedJustNow(false), 4500);
      showAppToast({ message: tx('saved_toast'), type: 'success' });
    }
  };

  return (
    <ProfileSection
      id="address-domicile-section"
      icon={MapPin}
      title={tx('address_title')}
      hint={tx('address_hint')}
      saved={savedJustNow}
      action={<EditToggle editing={editing} onEdit={handleStartEdit} onCancel={handleCancelEdit} />}
    >
      {error && (
        <div className="mt-4 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center gap-2.5">
          <AlertCircle className="size-4.5 shrink-0 text-rose-600" />
          <span>{error}</span>
        </div>
      )}

      {/* VIEW MODE */}
      {!editing ? (
        <div className="mt-5 space-y-4">
          <div className={`grid grid-cols-1 gap-4 ${statesMatch ? 'sm:grid-cols-3' : 'sm:grid-cols-2 lg:grid-cols-4'}`}>
            <div className="p-3.5 rounded-2xl bg-[#F8FBFF] border border-[#c4d2e3]/60">
              <div className="flex items-center justify-between gap-2 mb-0.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  {tx(statesMatch ? 'state_and_domicile' : 'state_now')}
                </span>
              </div>
              <span className="text-sm font-bold text-slate-900 block">
                {stateName || <span className="text-slate-400 italic">{tx('not_set')}</span>}
              </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#F8FBFF] border border-[#c4d2e3]/60">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-0.5">
                {tx('district')}
              </span>
              <span className="text-sm font-bold text-slate-900 block">
                {profile?.district || <span className="text-slate-400 italic">{tx('not_set')}</span>}
              </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#F8FBFF] border border-[#c4d2e3]/60">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-0.5">
                {tx('pincode')}
              </span>
              <span className="text-sm font-mono font-bold text-slate-900 block">
                {initialPincode || <span className="text-slate-400 italic">{tx('not_set')}</span>}
              </span>
            </div>

            {!statesMatch && (
              <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200/80">
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 block mb-0.5">
                  {tx('domicile')}
                </span>
                <span className="text-sm font-bold text-amber-950 block">
                  {domicileName || <span className="text-amber-600/70 italic">{tx('not_set')}</span>}
                </span>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* EDIT FORM MODE */
        <form onSubmit={handleSave} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="address-state" className="block text-xs font-semibold text-slate-700 mb-1">
                {tx('state_now')} <span className="text-rose-500">*</span>
              </label>
              <select
                id="address-state"
                value={stateCode}
                onChange={(e) => {
                  const nextState = e.target.value;
                  setStateCode(nextState);
                  if (sameAsCurrentState) {
                    setDomicileStateCode(nextState);
                  }
                  const validDistricts = INDIA_DISTRICTS[nextState] ?? [];
                  if (district && validDistricts.length > 0 && !validDistricts.includes(district)) {
                    setDistrict('');
                  }
                  if (fieldErrors.stateCode) setFieldErrors((prev) => ({ ...prev, stateCode: '' }));
                }}
                className={`w-full min-h-[44px] rounded-xl border px-3.5 py-2.5 text-sm text-slate-800 bg-white focus:outline-none focus:border-[#0E7BF4] focus-visible:ring-2 focus-visible:ring-[#0E7BF4]/25 transition-all ${
                  fieldErrors.stateCode ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200'
                }`}
                aria-invalid={!!fieldErrors.stateCode}
              >
                <option value="">{tx('state_select')}</option>
                {INDIAN_STATES.map((st) => (
                  <option key={st.code} value={st.code}>
                    {st.name}
                  </option>
                ))}
              </select>
              {fieldErrors.stateCode && (
                <p className="mt-1 text-xs text-rose-600 flex items-center gap-1 font-medium">
                  <AlertCircle className="size-3 shrink-0" />
                  {fieldErrors.stateCode}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="address-district" className="block text-xs font-semibold text-slate-700 mb-1">
                {tx('district')} <span className="text-rose-500">*</span>
              </label>
              <DistrictInput
                id="address-district"
                stateCode={stateCode}
                value={district}
                onChange={(v) => {
                  setDistrict(v);
                  if (fieldErrors.district) setFieldErrors((prev) => ({ ...prev, district: '' }));
                }}
                className={`w-full min-h-[44px] rounded-xl border px-3.5 py-2.5 text-sm text-slate-800 bg-white focus:outline-none focus:border-[#0E7BF4] focus-visible:ring-2 focus-visible:ring-[#0E7BF4]/25 transition-all ${
                  fieldErrors.district ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200'
                }`}
                aria-invalid={!!fieldErrors.district}
              />
              {fieldErrors.district && (
                <p className="mt-1 text-xs text-rose-600 flex items-center gap-1 font-medium">
                  <AlertCircle className="size-3 shrink-0" />
                  {fieldErrors.district}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="address-pincode" className="block text-xs font-semibold text-slate-700 mb-1">
                {tx('pincode')}
              </label>
              <input
                id="address-pincode"
                type="text"
                maxLength={6}
                value={pinCode}
                onChange={(e) => {
                  setPinCode(e.target.value);
                  if (fieldErrors.pinCode) setFieldErrors((prev) => ({ ...prev, pinCode: '' }));
                }}
                placeholder="e.g. 560001"
                className={`w-full min-h-[44px] rounded-xl border px-3.5 py-2.5 text-sm font-mono text-slate-800 focus:outline-none focus:border-[#0E7BF4] focus-visible:ring-2 focus-visible:ring-[#0E7BF4]/25 transition-all ${
                  fieldErrors.pinCode ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200'
                }`}
                aria-invalid={!!fieldErrors.pinCode}
              />
              {fieldErrors.pinCode && (
                <p className="mt-1 text-xs text-rose-600 flex items-center gap-1 font-medium">
                  <AlertCircle className="size-3 shrink-0" />
                  {fieldErrors.pinCode}
                </p>
              )}
            </div>
          </div>

          {/* Native Domicile Toggle — avoids repeating the state dropdown unless different */}
          <div className="rounded-2xl border border-slate-200/80 bg-[#F8FBFF] p-4 space-y-3">
            <label className="flex items-center gap-2.5 text-xs font-semibold text-slate-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={sameAsCurrentState}
                onChange={(e) => {
                  const checked = e.target.checked;
                  setSameAsCurrentState(checked);
                  if (checked) {
                    setDomicileStateCode(stateCode);
                    if (fieldErrors.domicileStateCode) {
                      setFieldErrors((prev) => ({ ...prev, domicileStateCode: '' }));
                    }
                  }
                }}
                className="size-4 rounded border-slate-300 text-[#0E7BF4] focus:ring-[#0E7BF4]"
              />
              <span>{tx('same_state')}</span>
            </label>

            {!sameAsCurrentState && (
              <div className="max-w-sm">
                <label htmlFor="address-domicile" className="block text-xs font-semibold text-amber-800 mb-1">
                  {tx('domicile')} <span className="text-rose-500">*</span>
                </label>
                <select
                  id="address-domicile"
                  value={domicileStateCode}
                  onChange={(e) => {
                    setDomicileStateCode(e.target.value);
                    if (fieldErrors.domicileStateCode) setFieldErrors((prev) => ({ ...prev, domicileStateCode: '' }));
                  }}
                  className={`w-full min-h-[44px] rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:border-[#0E7BF4] focus-visible:ring-2 focus-visible:ring-[#0E7BF4]/25 transition-all ${
                    fieldErrors.domicileStateCode ? 'border-rose-400' : 'border-amber-300'
                  }`}
                  aria-invalid={!!fieldErrors.domicileStateCode}
                >
                  <option value="">{tx('state_select')}</option>
                  {INDIAN_STATES.map((st) => (
                    <option key={st.code} value={st.code}>
                      {st.name}
                    </option>
                  ))}
                </select>
                {fieldErrors.domicileStateCode && (
                  <p className="mt-1 text-xs text-rose-600 flex items-center gap-1 font-medium">
                    <AlertCircle className="size-3 shrink-0" />
                    {fieldErrors.domicileStateCode}
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3 flex-wrap">
            <button
              type="button"
              onClick={handleCancelEdit}
              className="min-h-[44px] px-5 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:outline-none transition-colors"
            >
              {tx('cancel')}
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center min-h-[44px] gap-2 px-6 py-2.5 rounded-xl bg-[#0E7BF4] text-white text-xs font-semibold hover:bg-blue-600 focus-visible:ring-2 focus-visible:ring-[#0E7BF4] focus-visible:outline-none disabled:opacity-50 transition-colors shadow-xs"
            >
              {saving && <Spinner size={16} />}
              <span>{tx(saving ? 'saving' : 'save')}</span>
            </button>
          </div>
        </form>
      )}
    </ProfileSection>
  );
}
