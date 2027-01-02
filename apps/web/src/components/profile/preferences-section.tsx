'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Sliders,
  AlertCircle,
  Share2,
  ExternalLink,
  Copy,
  Check,
} from 'lucide-react';
import type { UserProfile } from '@applyfields/types';
import { apiPut } from '@/lib/api';
import { showAppToast } from '@/components/toast-notification-provider';
import { Spinner } from '@applyfields/ui';
import { useProfileText } from '@/lib/i18n/profile-text';
import { EditToggle, ProfileSection } from './profile-section';

const PREFERRED_LANGUAGES = [
  'English',
  'Hindi',
  'Telugu',
  'Tamil',
  'Kannada',
  'Marathi',
  'Bengali',
  'Gujarati',
  'Odia',
  'Malayalam',
  'Punjabi',
];

/** Saved as `pref:<option>` in English; shown through the `job_` texts. */
const JOB_TYPE_OPTIONS = [
  'Government Exam',
  'Government Job',
  'Central Government PSUs',
  'State Engineering Services',
  'Banking & Insurance',
  'Defense & Police',
  'Higher Technical Education',
  'Scholarships & Fellowships',
] as const;

const isJobType = (v: string): v is (typeof JOB_TYPE_OPTIONS)[number] => JOB_TYPE_OPTIONS.some((o) => o === v);

interface PreferencesSectionProps {
  profile: UserProfile | null;
  onProfileUpdate: (updated: UserProfile) => void;
}

export function PreferencesSection({
  profile,
  onProfileUpdate,
}: PreferencesSectionProps) {
  const tx = useProfileText();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedJustNow, setSavedJustNow] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // Extract initial target job types from special_conditions
  const initialPrefs = (profile?.special_conditions || [])
    .filter((c) => c.startsWith('pref:'))
    .map((c) => c.replace('pref:', ''));

  // 'en' is the database default for people who never chose
  const savedLanguage = !profile?.preferred_language || profile.preferred_language === 'en' ? 'English' : profile.preferred_language;
  const [language, setLanguage] = useState(savedLanguage);
  const [targetJobs, setTargetJobs] = useState<string[]>(initialPrefs);
  const [isPublic, setIsPublic] = useState<boolean>(profile?.is_public ?? false);
  const [handle, setHandle] = useState<string>(profile?.handle || '');

  const currentHandle = profile?.handle || handle || 'candidate';
  const publicUrl = typeof window !== 'undefined'
    ? `${window.location.origin}/u/${currentHandle}`
    : `https://applyfields.com/u/${currentHandle}`;

  const handleStartEdit = () => {
    setLanguage(savedLanguage);
    setTargetJobs(initialPrefs);
    setIsPublic(profile?.is_public ?? false);
    setHandle(profile?.handle || '');
    setError(null);
    setEditing(true);
  };

  const handleCancelEdit = () => {
    setEditing(false);
    setError(null);
  };

  const toggleJobType = (t: string) => {
    if (targetJobs.includes(t)) {
      setTargetJobs(targetJobs.filter((item) => item !== t));
    } else {
      setTargetJobs([...targetJobs, t]);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanHandle = handle.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '');
    if (isPublic && !cleanHandle) {
      setError(tx('err_handle'));
      return;
    }
    setSaving(true);
    setError(null);

    // Keep non-pref special_conditions intact
    const existing = profile?.special_conditions || [];
    const nonPrefs = existing.filter((c) => !c.startsWith('pref:'));
    const updatedConditions = [...nonPrefs, ...targetJobs.map((t) => `pref:${t}`)];

    const payload = {
      preferred_language: language,
      special_conditions: updatedConditions,
      is_public: isPublic,
      handle: cleanHandle || null,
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

  const handleCopyPublicLink = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(publicUrl);
      setCopiedLink(true);
      showAppToast(tx('pref_link_copied'));
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  return (
    <ProfileSection
      id="preferences-section"
      icon={Sliders}
      title={tx('pref_title')}
      hint={tx('pref_hint')}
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
        <div className="mt-5 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-3.5 rounded-2xl bg-[#F8FBFF] border border-[#c4d2e3]/60">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-0.5">
                {tx('pref_language')}
              </span>
              <span className="text-sm font-bold text-slate-900 block">
                {savedLanguage}
              </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#F8FBFF] border border-[#c4d2e3]/60">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-0.5">
                {tx('pref_visibility')}
              </span>
              <div className="flex items-center gap-2">
                <span
                  className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold ${
                    profile?.is_public
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-slate-100 text-slate-600 border border-slate-200'
                  }`}
                >
                  {tx(profile?.is_public ? 'pref_on' : 'pref_off')}
                </span>
                {profile?.is_public && profile.handle && (
                  <span className="text-xs font-mono text-slate-500">@{profile.handle}</span>
                )}
              </div>
            </div>
          </div>

          {/* Target Sectors */}
          <div className="p-4 rounded-2xl bg-[#ffffff] border border-slate-200">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-2">
              {tx('pref_jobs')}
            </span>
            <div className="flex flex-wrap gap-2">
              {initialPrefs.length > 0 ? (
                initialPrefs.map((t) => (
                  <span
                    key={t}
                    className="px-3 py-1 rounded-xl bg-[#EDF2F8] text-[#082046] text-xs font-bold border border-slate-200"
                  >
                    {isJobType(t) ? tx(`job_${t}`) : t}
                  </span>
                ))
              ) : (
                <span className="text-xs text-slate-400 italic">{tx('pref_none')}</span>
              )}
            </div>
          </div>

          {/* Public Profile Share Bar if Public */}
          {profile?.is_public && profile.handle && (
            <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
                  <Share2 className="size-4 text-emerald-700" />
                  {tx('pref_link')}
                </span>
                <span className="text-xs font-mono text-emerald-800 break-all">{publicUrl}</span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleCopyPublicLink}
                  className="px-3 py-1.5 rounded-xl bg-white border border-emerald-300 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 transition-colors inline-flex items-center gap-1"
                >
                  {copiedLink ? <Check className="size-3.5 text-emerald-700" /> : <Copy className="size-3.5" />}
                  <span>{tx(copiedLink ? 'copied' : 'pref_copy_link')}</span>
                </button>
                <Link
                  href={`/u/${profile.handle}`}
                  target="_blank"
                  className="px-3.5 py-1.5 rounded-xl bg-emerald-700 text-white text-xs font-bold hover:bg-emerald-800 transition-colors inline-flex items-center gap-1"
                >
                  <span>{tx('view_live')}</span>
                  <ExternalLink className="size-3.5" />
                </Link>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* EDIT FORM MODE */
        <form onSubmit={handleSave} className="mt-5 space-y-5">
          <div className="max-w-sm">
            <div>
              <label htmlFor="pref-language" className="block text-xs font-semibold text-slate-700 mb-1">
                {tx('pref_language')}
              </label>
              <select
                id="pref-language"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-[#0E7BF4]"
              >
                {PREFERRED_LANGUAGES.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <span className="block text-xs font-semibold text-slate-700 mb-2">
              {tx('pref_jobs')}
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {JOB_TYPE_OPTIONS.map((opt) => {
                const selected = targetJobs.includes(opt);
                return (
                  <button
                    key={opt}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleJobType(opt)}
                    className={`min-h-[44px] p-3 rounded-xl text-xs font-semibold text-left transition-all border flex items-center justify-between ${
                      selected
                        ? 'bg-[#0E7BF4] text-white border-[#0E7BF4]'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <span className="line-clamp-2">{tx(`job_${opt}`)}</span>
                    {selected && <Check className="size-3.5 shrink-0 ml-1" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Public Profile Configuration */}
          <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="flex items-center justify-between gap-4 min-h-[44px]">
              <div>
                <span className="text-xs font-bold text-slate-900 block">
                  {tx('pref_make_public')}
                </span>
                <span className="text-[11px] text-slate-500 block">
                  {tx('pref_public_hint')}
                </span>
              </div>
              <input
                type="checkbox"
                id="profile-is-public"
                checked={isPublic}
                onChange={(e) => setIsPublic(e.target.checked)}
                className="size-5 rounded text-[#0E7BF4] focus-visible:ring-2 focus-visible:ring-[#0E7BF4] cursor-pointer shrink-0"
                aria-label={tx('pref_make_public')}
              />
            </div>

            {isPublic && (
              <div className="pt-2 border-t border-slate-200">
                <label htmlFor="profile-handle" className="block text-xs font-semibold text-slate-700 mb-1">
                  {tx('pref_handle')}
                </label>
                <div className="flex items-center">
                  <span className="px-3.5 py-2.5 rounded-l-xl bg-slate-200/70 border border-r-0 border-slate-300 text-xs text-slate-600 font-mono">
                    applyfields.com/u/
                  </span>
                  <input
                    id="profile-handle"
                    type="text"
                    value={handle}
                    onChange={(e) => setHandle(e.target.value)}
                    placeholder="karthik-reddy"
                    className="min-w-0 flex-1 min-h-[44px] rounded-r-xl border border-slate-300 px-3.5 py-2.5 text-sm font-mono text-slate-900 focus:outline-none focus:border-[#0E7BF4] focus-visible:ring-2 focus-visible:ring-[#0E7BF4]/25"
                  />
                </div>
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
