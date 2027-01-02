'use client';

import React, { useState, useMemo } from 'react';
import {
  User,
  CheckCircle2,
  AlertCircle,
  X,
  Mail,
  Phone,
} from 'lucide-react';
import type {
  UserProfile,
  UserSummary,
  UserGender,
  SocialCategory,
} from '@applyfields/types';
import { apiPut, apiPost } from '@/lib/api';
import { showAppToast } from '@/components/toast-notification-provider';
import { useProfileText } from '@/lib/i18n/profile-text';
import { EditToggle, ProfileSection } from './profile-section';
import { Spinner } from '@applyfields/ui';
import { ModalPortal } from '@/components/ui/modal-portal';
import { extractNameParts } from '@/lib/name-utils';

function calculateAge(dobString: string | null): { years: number; months: number } | null {
  if (!dobString) return null;
  const dob = new Date(dobString);
  if (isNaN(dob.getTime())) return null;

  const today = new Date();
  let years = today.getFullYear() - dob.getFullYear();
  let months = today.getMonth() - dob.getMonth();

  if (today.getDate() < dob.getDate()) {
    months--;
  }
  if (months < 0) {
    years--;
    months += 12;
  }
  if (years < 0) return null;
  return { years, months };
}

interface PersonalSectionProps {
  profile: UserProfile | null;
  user: UserSummary | null;
  onProfileUpdate: (updated: UserProfile) => void;
  onUserUpdate?: (updated: UserSummary) => void;
}

export function PersonalSection({
  profile,
  user,
  onProfileUpdate,
  onUserUpdate,
}: PersonalSectionProps) {
  const tx = useProfileText();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedJustNow, setSavedJustNow] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const initialNameParts = extractNameParts(profile);

  // Form Fields
  const [surname, setSurname] = useState(initialNameParts.surname);
  const [lastName, setLastName] = useState(initialNameParts.lastName);
  const [dob, setDob] = useState(profile?.date_of_birth || '');
  const [gender, setGender] = useState<UserGender | ''>(profile?.gender || '');
  const [category, setCategory] = useState<SocialCategory | ''>(profile?.category || '');
  const [annualIncome, setAnnualIncome] = useState<string>(
    profile?.annual_family_income != null ? profile.annual_family_income.toString() : ''
  );
  const [isPwbd, setIsPwbd] = useState<boolean>(profile?.is_pwbd || false);
  const [pwbdType, setPwbdType] = useState<string>(profile?.pwbd_type || '');
  const [isExServiceman, setIsExServiceman] = useState<boolean>(profile?.is_ex_serviceman || false);
  const [isMinority, setIsMinority] = useState<boolean>(profile?.is_minority || false);

  // Contact Change Flow states
  const [contactModalType, setContactModalType] = useState<'email' | 'phone' | null>(null);
  const [contactStep, setContactStep] = useState<'input' | 'verify'>('input');
  const [newContactValue, setNewContactValue] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [contactLoading, setContactLoading] = useState(false);
  const [contactError, setContactError] = useState<string | null>(null);

  const liveAge = useMemo(() => calculateAge(dob || null), [dob]);

  const handleStartEdit = () => {
    const parts = extractNameParts(profile);
    setSurname(parts.surname);
    setLastName(parts.lastName);
    setDob(profile?.date_of_birth || '');
    setGender(profile?.gender || '');
    setCategory(profile?.category || '');
    setAnnualIncome(profile?.annual_family_income != null ? profile.annual_family_income.toString() : '');
    setIsPwbd(profile?.is_pwbd || false);
    setPwbdType(profile?.pwbd_type || '');
    setIsExServiceman(profile?.is_ex_serviceman || false);
    setIsMinority(profile?.is_minority || false);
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

    const cleanSurname = surname.trim();
    const cleanLastName = lastName.trim();
    const combinedName = [cleanSurname, cleanLastName].filter(Boolean).join(' ').trim();

    if (!cleanLastName) {
      errors.lastName = tx('err_last_name');
    } else if (combinedName.length < 2) {
      errors.lastName = tx('err_last_name');
    }

    if (!dob) {
      errors.dob = tx('err_dob');
    }

    if (!gender) {
      errors.gender = tx('err_gender');
    }

    if (!category) {
      errors.category = tx('err_category');
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setSaving(true);
    setError(null);
    setFieldErrors({});

    const existingConditions = (profile?.special_conditions || []).filter(
      (c) => !c.startsWith('surname:') && !c.startsWith('lastname:'),
    );
    const updatedConditions = [
      ...existingConditions,
      ...(cleanSurname ? [`surname:${cleanSurname}`] : []),
      ...(cleanLastName ? [`lastname:${cleanLastName}`] : []),
    ];

    // null (not undefined, which JSON drops) is what empties a saved field
    const payload = {
      full_name: combinedName || undefined,
      special_conditions: updatedConditions,
      date_of_birth: dob || undefined,
      gender: (gender as UserGender) || undefined,
      category: (category as SocialCategory) || undefined,
      annual_family_income: annualIncome ? parseInt(annualIncome, 10) : null,
      is_pwbd: isPwbd,
      pwbd_type: (isPwbd && pwbdType.trim()) || null,
      is_ex_serviceman: isExServiceman,
      is_minority: isMinority,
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
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('auth-changed'));
      }
    }
  };

  // Change Email / Phone Flow
  const handleOpenContactModal = (type: 'email' | 'phone') => {
    setContactModalType(type);
    setContactStep('input');
    setNewContactValue('');
    setOtpCode('');
    setContactError(null);
  };

  const handleCloseContactModal = () => {
    setContactModalType(null);
    setContactError(null);
  };

  const handleStartContactChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newContactValue.trim() || !contactModalType) return;

    setContactLoading(true);
    setContactError(null);

    try {
      const res = await apiPost<{ success: boolean; message: string }>('/me/change-contact/start', {
        type: contactModalType,
        value: newContactValue.trim(),
      });

      if (res.error) {
        setContactError(res.error);
      } else {
        setContactStep('verify');
        showAppToast(tx('code_sent'));
      }
    } catch {
      setContactError(tx('save_failed'));
    } finally {
      setContactLoading(false);
    }
  };

  const handleVerifyContactChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpCode.trim() || !contactModalType) return;

    setContactLoading(true);
    setContactError(null);

    try {
      const res = await apiPost<{ success: boolean; user: UserSummary }>('/me/change-contact/verify', {
        type: contactModalType,
        value: newContactValue.trim(),
        code: otpCode.trim(),
      });

      if (res.error || !res.data?.user) {
        setContactError(res.error || tx('code_wrong'));
      } else {
        if (onUserUpdate) onUserUpdate(res.data.user);
        handleCloseContactModal();
        showAppToast(tx('saved_toast'));
      }
    } catch {
      setContactError(tx('save_failed'));
    } finally {
      setContactLoading(false);
    }
  };

  return (
    <ProfileSection
      id="personal-section"
      icon={User}
      title={tx('personal_title')}
      hint={tx('personal_hint')}
      saved={savedJustNow}
      action={<EditToggle editing={editing} onEdit={handleStartEdit} onCancel={handleCancelEdit} />}
    >
      {error && (
        <div className="mt-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center gap-2">
          <AlertCircle className="size-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* VIEW MODE */}
      {!editing ? (
        <div className="mt-5 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {(() => {
              const nameParts = extractNameParts(profile);
              return (
                <>
                  <div className="p-3.5 rounded-2xl bg-[#F8FBFF] border border-[#c4d2e3]/60">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-0.5">
                      {tx('surname')}
                    </span>
                    <span className="text-sm font-bold text-slate-900 block">
                      {nameParts.surname || <span className="text-slate-400 italic">{tx('not_set')}</span>}
                    </span>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-[#F8FBFF] border border-[#c4d2e3]/60">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-0.5">
                      {tx('last_name')}
                    </span>
                    <span className="text-sm font-bold text-slate-900 block">
                      {nameParts.lastName || <span className="text-slate-400 italic">{tx('not_set')}</span>}
                    </span>
                  </div>
                </>
              );
            })()}

            <div className="p-3.5 rounded-2xl bg-[#F8FBFF] border border-[#c4d2e3]/60">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-0.5">
                {tx('dob')}
              </span>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-slate-900">
                  {profile?.date_of_birth || <span className="text-slate-400 italic">{tx('not_set')}</span>}
                </span>
                {liveAge && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-blue-100/80 text-[#0E7BF4]">
                    {tx('age', { y: liveAge.years, m: liveAge.months })}
                  </span>
                )}
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#F8FBFF] border border-[#c4d2e3]/60">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-0.5">
                {tx('gender')}
              </span>
              <span className="text-sm font-bold text-slate-900 capitalize block">
                {profile?.gender ? tx(`gender_${profile.gender}`) : <span className="text-slate-400 italic">{tx('not_set')}</span>}
              </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#F8FBFF] border border-[#c4d2e3]/60">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-0.5">
                {tx('category')}
              </span>
              <span className="text-sm font-bold text-slate-900 uppercase block">
                {profile?.category ? profile.category.replace(/_/g, ' ') : <span className="text-slate-400 italic">{tx('not_set')}</span>}
              </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#F8FBFF] border border-[#c4d2e3]/60">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-0.5">
                {tx('income')}
              </span>
              <span className="text-sm font-bold text-slate-900 block">
                {profile?.annual_family_income != null
                  ? `₹ ${profile.annual_family_income.toLocaleString('en-IN')}`
                  : <span className="text-slate-400 italic">{tx('not_set')}</span>}
              </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#F8FBFF] border border-[#c4d2e3]/60">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-0.5">
                {tx('special')}
              </span>
              <div className="flex flex-wrap gap-1 text-[11px] font-semibold text-slate-700">
                {profile?.is_pwbd && <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200">{profile.pwbd_type ? `PwBD (${profile.pwbd_type})` : 'PwBD'}</span>}
                {profile?.is_ex_serviceman && <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700">{tx('exserviceman')}</span>}
                {profile?.is_minority && <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700">{tx('minority')}</span>}
                {!profile?.is_pwbd && !profile?.is_ex_serviceman && !profile?.is_minority && (
                  <span className="text-slate-400 italic">{tx('special_none')}</span>
                )}
              </div>
            </div>
          </div>

          {/* Contact Verification Row */}
          <div className="pt-4 border-t border-slate-100">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
              {tx('contact')}
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3 rounded-xl border border-slate-200 bg-white flex flex-wrap items-center justify-between gap-x-3">
                <div className="flex items-center gap-2.5 overflow-hidden">
                  <Mail className="size-4 text-[#0E7BF4] shrink-0" />
                  <div className="truncate">
                    <span className="text-[10px] text-slate-400 block">{tx('email')}</span>
                    <span className="text-xs font-semibold text-slate-800 truncate block">
                      {user?.email || tx('no_email')}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {user?.email_verified ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">
                      <CheckCircle2 className="size-3" /> {tx('verified')}
                    </span>
                  ) : (
                    <span className="text-[10px] font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded">
                      {tx('unverified')}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => handleOpenContactModal('email')}
                    className="min-h-[44px] px-3 py-2 inline-flex items-center text-xs font-bold text-[#0E7BF4] hover:bg-blue-50/80 rounded-lg transition-colors focus-visible:ring-2 focus-visible:ring-[#0E7BF4]"
                  >
                    {tx('change')}
                  </button>
                </div>
              </div>

              <div className="p-3 rounded-xl border border-slate-200 bg-white flex flex-wrap items-center justify-between gap-x-3">
                <div className="flex items-center gap-2.5 overflow-hidden">
                  <Phone className="size-4 text-[#0E7BF4] shrink-0" />
                  <div className="truncate">
                    <span className="text-[10px] text-slate-400 block">{tx('phone')}</span>
                    <span className="text-xs font-semibold text-slate-800 truncate block">
                      {user?.phone || tx('no_phone')}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {user?.phone_verified ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">
                      <CheckCircle2 className="size-3" /> {tx('verified')}
                    </span>
                  ) : (
                    <span className="text-[10px] font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded">
                      {tx('unverified')}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => handleOpenContactModal('phone')}
                    className="min-h-[44px] px-3 py-2 inline-flex items-center text-xs font-bold text-[#0E7BF4] hover:bg-blue-50/80 rounded-lg transition-colors focus-visible:ring-2 focus-visible:ring-[#0E7BF4]"
                  >
                    {tx('change')}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* EDIT FORM MODE */
        <form onSubmit={handleSave} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label htmlFor="field-surname" className="block text-xs font-semibold text-slate-700 mb-1">
                {tx('surname')}
              </label>
              <input
                id="field-surname"
                type="text"
                value={surname}
                onChange={(e) => setSurname(e.target.value)}
                placeholder={tx('surname_ph')}
                className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:border-[#0E7BF4] focus-visible:ring-2 focus-visible:ring-[#0E7BF4]/25 transition-all"
              />
              <p className="mt-1 text-[11px] text-slate-400">{tx('surname_hint')}</p>
            </div>

            <div>
              <label htmlFor="field-lastname" className="block text-xs font-semibold text-slate-700 mb-1">
                {tx('last_name')} <span className="text-red-500">*</span>
              </label>
              <input
                id="field-lastname"
                type="text"
                value={lastName}
                onChange={(e) => {
                  setLastName(e.target.value);
                  if (fieldErrors.lastName) setFieldErrors((prev) => ({ ...prev, lastName: '' }));
                }}
                placeholder={tx('last_name_ph')}
                className={`w-full min-h-[44px] rounded-xl border px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:border-[#0E7BF4] focus-visible:ring-2 focus-visible:ring-[#0E7BF4]/25 transition-all ${
                  fieldErrors.lastName ? 'border-red-400 bg-red-50/30' : 'border-slate-200 bg-white'
                }`}
                required
              />
              {fieldErrors.lastName ? (
                <p className="mt-1 text-xs text-red-600 font-medium">{fieldErrors.lastName}</p>
              ) : (
                <p className="mt-1 text-[11px] text-slate-400">{tx('last_name_hint')}</p>
              )}
            </div>

            <div>
              <label htmlFor="field-dob" className="block text-xs font-semibold text-slate-700 mb-1">
                {tx('dob')} <span className="text-red-500">*</span>
                {liveAge && (
                  <span className="ml-2 font-normal text-[#0E7BF4]">
                    ({tx('age', { y: liveAge.years, m: liveAge.months })})
                  </span>
                )}
              </label>
              <input
                id="field-dob"
                type="date"
                value={dob}
                onChange={(e) => {
                  setDob(e.target.value);
                  if (fieldErrors.dob) setFieldErrors((prev) => ({ ...prev, dob: '' }));
                }}
                className={`w-full min-h-[44px] rounded-xl border px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:border-[#0E7BF4] focus-visible:ring-2 focus-visible:ring-[#0E7BF4]/25 transition-all ${
                  fieldErrors.dob ? 'border-red-400 bg-red-50/30' : 'border-slate-200 bg-white'
                }`}
                required
              />
              {fieldErrors.dob ? (
                <p className="mt-1 text-xs text-red-600 font-medium">{fieldErrors.dob}</p>
              ) : (
                <p className="mt-1 text-[11px] text-slate-400">{tx('dob_hint')}</p>
              )}
            </div>

            <div>
              <label htmlFor="field-gender" className="block text-xs font-semibold text-slate-700 mb-1">
                {tx('gender')} <span className="text-red-500">*</span>
              </label>
              <select
                id="field-gender"
                value={gender}
                onChange={(e) => {
                  setGender(e.target.value as UserGender);
                  if (fieldErrors.gender) setFieldErrors((prev) => ({ ...prev, gender: '' }));
                }}
                className={`w-full min-h-[44px] rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:border-[#0E7BF4] focus-visible:ring-2 focus-visible:ring-[#0E7BF4]/25 transition-all ${
                  fieldErrors.gender ? 'border-red-400 bg-red-50/30' : 'border-slate-200'
                }`}
                required
              >
                <option value="">{tx('gender_select')}</option>
                <option value="male">{tx('gender_male')}</option>
                <option value="female">{tx('gender_female')}</option>
                <option value="transgender">{tx('gender_transgender')}</option>
                <option value="prefer_not_to_say">{tx('gender_prefer_not_to_say')}</option>
              </select>
              {fieldErrors.gender ? (
                <p className="mt-1 text-xs text-red-600 font-medium">{fieldErrors.gender}</p>
              ) : (
                <p className="mt-1 text-[11px] text-slate-400">{tx('gender_hint')}</p>
              )}
            </div>

            <div>
              <label htmlFor="field-category" className="block text-xs font-semibold text-slate-700 mb-1">
                {tx('category')} <span className="text-red-500">*</span>
              </label>
              <select
                id="field-category"
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value as SocialCategory);
                  if (fieldErrors.category) setFieldErrors((prev) => ({ ...prev, category: '' }));
                }}
                className={`w-full min-h-[44px] rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:border-[#0E7BF4] focus-visible:ring-2 focus-visible:ring-[#0E7BF4]/25 transition-all ${
                  fieldErrors.category ? 'border-red-400 bg-red-50/30' : 'border-slate-200'
                }`}
                required
              >
                <option value="">{tx('category_select')}</option>
                <option value="GEN">{tx('cat_GEN')}</option>
                <option value="OBC">{tx('cat_OBC')}</option>
                <option value="SC">{tx('cat_SC')}</option>
                <option value="ST">{tx('cat_ST')}</option>
                <option value="EWS">{tx('cat_EWS')}</option>
              </select>
              {fieldErrors.category ? (
                <p className="mt-1 text-xs text-red-600 font-medium">{fieldErrors.category}</p>
              ) : (
                <p className="mt-1 text-[11px] text-slate-400">{tx('category_hint')}</p>
              )}
            </div>

            <div>
              <label htmlFor="field-income" className="block text-xs font-semibold text-slate-700 mb-1">
                {tx('income')}
              </label>
              <input
                id="field-income"
                type="number"
                min="0"
                value={annualIncome}
                onChange={(e) => setAnnualIncome(e.target.value)}
                placeholder="e.g. 450000"
                className="w-full min-h-[44px] rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:border-[#0E7BF4] focus-visible:ring-2 focus-visible:ring-[#0E7BF4]/25 transition-all"
              />
              <p className="mt-1 text-[11px] text-slate-400">{tx('income_hint')}</p>
            </div>

            <div>
              <span className="block text-xs font-semibold text-slate-700 mb-1">{tx('pwbd')}</span>
              <div className="flex items-center min-h-[44px] gap-2.5">
                <input
                  type="checkbox"
                  id="pwbd-check"
                  checked={isPwbd}
                  onChange={(e) => setIsPwbd(e.target.checked)}
                  className="size-4.5 rounded text-[#0E7BF4] focus-visible:ring-2 focus-visible:ring-[#0E7BF4]"
                />
                <label htmlFor="pwbd-check" className="text-xs text-slate-700 font-medium cursor-pointer">
                  {tx('pwbd_check')}
                </label>
              </div>
              {isPwbd && (
                <input
                  type="text"
                  value={pwbdType}
                  onChange={(e) => setPwbdType(e.target.value)}
                  aria-label={tx('pwbd')}
                  placeholder={tx('pwbd_ph')}
                  className="w-full mt-2 min-h-[44px] rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-800 focus:outline-none focus:border-[#0E7BF4] focus-visible:ring-2 focus-visible:ring-[#0E7BF4]/25"
                />
              )}
            </div>
          </div>

          <div className="pt-2 flex flex-wrap items-center gap-6 text-xs">
            <label className="flex items-center min-h-[44px] gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={isExServiceman}
                onChange={(e) => setIsExServiceman(e.target.checked)}
                className="size-4.5 rounded text-[#0E7BF4] focus-visible:ring-2 focus-visible:ring-[#0E7BF4]"
              />
              <span className="text-slate-700 font-medium">{tx('exserviceman')}</span>
            </label>

            <label className="flex items-center min-h-[44px] gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={isMinority}
                onChange={(e) => setIsMinority(e.target.checked)}
                className="size-4.5 rounded text-[#0E7BF4] focus-visible:ring-2 focus-visible:ring-[#0E7BF4]"
              />
              <span className="text-slate-700 font-medium">{tx('minority')}</span>
            </label>
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3 flex-wrap">
            <button
              type="button"
              onClick={handleCancelEdit}
              className="min-h-[44px] px-5 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors focus-visible:ring-2 focus-visible:ring-slate-400"
            >
              {tx('cancel')}
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center min-h-[44px] gap-2 px-6 py-2.5 rounded-xl bg-[#0E7BF4] text-white text-xs font-semibold hover:bg-blue-600 disabled:opacity-50 transition-colors shadow-xs focus-visible:ring-2 focus-visible:ring-[#0E7BF4] focus-visible:outline-none"
            >
              {saving && <Spinner size={16} />}
              <span>{tx(saving ? 'saving' : 'save')}</span>
            </button>
          </div>
        </form>
      )}

      {/* CHANGE EMAIL / PHONE MODAL */}
      <ModalPortal open={Boolean(contactModalType)} onClose={handleCloseContactModal}>
        <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-xl my-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                {contactModalType === 'email' ? (
                  <Mail className="size-5 text-[#0E7BF4]" />
                ) : (
                  <Phone className="size-5 text-[#0E7BF4]" />
                )}
                <h3 className="text-base font-bold text-slate-900">
                  {tx(contactModalType === 'phone' ? 'change_phone' : 'change_email')}
                </h3>
              </div>
              <button
                type="button"
                onClick={handleCloseContactModal}
                aria-label={tx('close')}
                className="p-1 rounded-xl text-slate-400 hover:text-slate-700"
              >
                <X className="size-5" />
              </button>
            </div>

            {contactError && (
              <div className="mt-3 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center gap-2">
                <AlertCircle className="size-4 shrink-0" />
                <span>{contactError}</span>
              </div>
            )}

            {contactStep === 'input' ? (
              <form onSubmit={handleStartContactChange} className="mt-4 space-y-4">
                <p className="text-xs text-slate-500">
                  {tx('contact_hint')}
                </p>
                <div>
                  <label htmlFor="new-contact" className="block text-xs font-semibold text-slate-700 mb-1">
                    {tx(contactModalType === 'phone' ? 'new_phone' : 'new_email')}
                  </label>
                  <input
                    id="new-contact"
                    type={contactModalType === 'email' ? 'email' : 'tel'}
                    value={newContactValue}
                    onChange={(e) => setNewContactValue(e.target.value)}
                    placeholder={contactModalType === 'email' ? 'name@example.com' : '+91 9876543210'}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-[#0E7BF4]"
                    required
                  />
                </div>
                <div className="pt-2 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={handleCloseContactModal}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
                  >
                    {tx('cancel')}
                  </button>
                  <button
                    type="submit"
                    disabled={contactLoading}
                    className="px-5 py-2 rounded-xl bg-[#0E7BF4] text-white text-xs font-semibold hover:bg-blue-600 disabled:opacity-50"
                  >
                    {tx(contactLoading ? 'sending' : 'send_code')}
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleVerifyContactChange} className="mt-4 space-y-4">
                <p className="text-xs text-slate-500">
                  {tx('code_for', { x: newContactValue })}
                </p>
                <div>
                  <label htmlFor="contact-code" className="block text-xs font-semibold text-slate-700 mb-1">{tx('code_label')}</label>
                  <input
                    id="contact-code"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    placeholder="123456"
                    className="w-full font-mono text-center tracking-widest text-lg rounded-xl border border-slate-200 px-3 py-2 text-slate-900 focus:outline-none focus:border-[#0E7BF4]"
                    required
                  />
                </div>
                <div className="pt-2 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setContactStep('input')}
                    className="text-xs text-slate-500 hover:underline"
                  >
                    {tx('back')}
                  </button>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCloseContactModal}
                      className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
                    >
                      {tx('cancel')}
                    </button>
                    <button
                      type="submit"
                      disabled={contactLoading}
                      className="px-5 py-2 rounded-xl bg-[#0E7BF4] text-white text-xs font-semibold hover:bg-blue-600 disabled:opacity-50"
                    >
                      {tx(contactLoading ? 'checking' : 'confirm')}
                    </button>
                  </div>
                </div>
              </form>
            )}
          </div>
      </ModalPortal>
    </ProfileSection>
  );
}
