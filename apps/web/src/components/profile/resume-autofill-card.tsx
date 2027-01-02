'use client';

import { useEffect, useRef, useState } from 'react';
import {
  Download,
  FileCheck2,
  FilePenLine,
  RefreshCw,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import type {
  ExtractedEducationItem,
  ExtractedResumeProfile,
  ResumeApiResponse,
  ResumeBuilderData,
  UserEducation,
  UserProfile,
  UserResumeDocument,
} from '@applyfields/types';
import { API_URL, apiDelete, apiGet, apiPost, apiPut } from '@/lib/api';
import { convertFileToBase64 } from '@/lib/resume-parser';
import { RESUME_MAKER_URL, goToResumeMaker } from '@/lib/urls';
import { showAppToast } from '@/components/toast-notification-provider';
import { INDIAN_STATES } from '@/app/(main)/profile/page';
import { useProfileText, type ProfileText } from '@/lib/i18n/profile-text';
import { ProfileSection } from './profile-section';

const MIME_BY_EXT: Record<string, string> = {
  pdf: 'application/pdf',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  txt: 'text/plain',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
};

const prefixed = (conds: string[], p: string) =>
  conds.filter((c) => c.startsWith(p)).map((c) => c.slice(p.length));

function normalizeStateCode(raw: string | null | undefined): string | null {
  const val = raw?.trim();
  if (!val) return null;
  const byCode = INDIAN_STATES.find((s) => s.code.toLowerCase() === val.toLowerCase());
  if (byCode) return byCode.code;
  const byName = INDIAN_STATES.find((s) => s.name.toLowerCase() === val.toLowerCase());
  return byName?.code || null;
}

/** Maps Resume Maker structured JSON into the existing profile/qualifications review shape (no PDF parsing). */
export function builderDataToResumeReview(builder: ResumeBuilderData): {
  profile: ExtractedResumeProfile;
  qualifications: ExtractedEducationItem[];
} {
  return {
    profile: {
      full_name: builder.personal.full_name?.trim() || null,
      date_of_birth: builder.personal.date_of_birth?.trim() || null,
      gender: builder.personal.gender || null,
      state_code: normalizeStateCode(builder.personal.state_code),
      district: builder.personal.city?.trim() || null,
      pin_code: builder.personal.pin_code?.trim() || null,
      skills: (builder.skills || []).map((s) => s.trim()).filter(Boolean),
      languages: (builder.languages || []).map((l) => l.trim()).filter(Boolean),
    },
    qualifications: (builder.education || []).map((e) => ({
      level: e.level,
      degree: e.degree || '',
      stream: e.stream || '',
      board_or_university: e.board_or_university || '',
      institution_name: e.institution_name || '',
      year_of_passing: e.year_of_passing ?? null,
      score: e.score ?? null,
      score_type: e.score_type || 'percentage',
      status: e.status || 'completed',
      confidence: 1,
    })),
  };
}

/** Turns what the API read from the resume into review rows, compared with the current profile. */
function buildRows(
  found: ExtractedResumeProfile | undefined,
  quals: ExtractedEducationItem[],
  profile: UserProfile | null,
  educations: UserEducation[],
  tx: ProfileText,
): AutofillRow[] {
  const rows: AutofillRow[] = [];
  const conds = profile?.special_conditions || [];
  const add = (key: string, label: string, value: string | null | undefined, current: string | null | undefined) => {
    if (value) rows.push({ key, label, value, current: current || '' });
  };
  if (found) {
    add('full_name', tx('full_name'), found.full_name, profile?.full_name);
    add('date_of_birth', tx('dob'), found.date_of_birth, profile?.date_of_birth?.slice(0, 10));
    add('gender', tx('gender'), found.gender, profile?.gender);
    const stateName = (code: string | null | undefined) => INDIAN_STATES.find((s) => s.code === code)?.name || code;
    add('state_code', tx('state_now'), found.state_code && stateName(found.state_code), profile?.state_code && stateName(profile.state_code));
    add('district', tx('district'), found.district, profile?.district);
    add('pin_code', tx('pincode'), found.pin_code, prefixed(conds, 'pincode:')[0]);
    // Skills/languages are merged, never replaced — so only new ones are listed, ticked by default
    const have = (p: string) => new Set(prefixed(conds, p).map((s) => s.toLowerCase()));
    const skills = have('skill:');
    const langs = have('lang:');
    add('skills', tx('new_skills'), found.skills.filter((s) => !skills.has(s.toLowerCase())).join(', '), '');
    add('languages', tx('new_languages'), found.languages.filter((l) => !langs.has(l.toLowerCase())).join(', '), '');
  }
  quals.forEach((q, i) => {
    const existing = educations.find((e) => e.level === q.level);
    const describe = (d: { degree?: string | null; stream?: string | null; institution_name?: string | null; board_or_university?: string | null; year_of_passing?: number | null; score?: number | null }) =>
      [d.degree && d.stream ? `${d.degree} · ${d.stream}` : d.degree || d.stream, d.institution_name || d.board_or_university, d.year_of_passing, d.score != null ? tx('score_x', { x: d.score }) : null]
        .filter(Boolean)
        .join(' · ');
    add(`edu:${i}`, tx(`lvl_${q.level}`), describe(q) || q.level, existing && (describe(existing) || tx('already_added')));
  });
  return rows;
}

/** Profile-page wiring for the card: upload → POST /me/resume → review rows → PUT /me/profile + POST /me/education. */
export function ResumeAutofill({
  profile,
  educations,
  onProfileUpdate,
  onEducationsChange,
}: {
  profile: UserProfile | null;
  educations: UserEducation[];
  onProfileUpdate: (p: UserProfile) => void;
  onEducationsChange: (e: UserEducation[]) => void;
}) {
  const tx = useProfileText();
  const [savedResume, setSavedResume] = useState<UserResumeDocument | null>(null);
  const [busy, setBusy] = useState(false);
  const [found, setFound] = useState<ResumeApiResponse | null>(null);

  useEffect(() => {
    apiGet<{ resume: UserResumeDocument | null }>('/me/resume').then((r) => setSavedResume(r?.resume ?? null));
  }, []);

  const rows = found ? buildRows(found.profile, found.qualifications || [], profile, educations, tx) : [];

  const onUpload = async (file: File) => {
    if (file.size > 5 * 1024 * 1024) return showAppToast(tx('resume_too_big'));
    setBusy(true);
    try {
      const res = await apiPost<ResumeApiResponse>('/me/resume', {
        fileName: file.name,
        mimeType: file.type || MIME_BY_EXT[file.name.split('.').pop()?.toLowerCase() || ''] || 'application/pdf',
        fileBase64: await convertFileToBase64(file),
      });
      if (!res.data) return showAppToast(res.error || tx('resume_unreadable'));
      setSavedResume(res.data.resume);
      setFound(res.data);
      if (buildRows(res.data.profile, res.data.qualifications || [], profile, educations, tx).length === 0) {
        showAppToast(tx('resume_nothing'));
      }
    } catch {
      showAppToast(tx('resume_unreadable'));
    } finally {
      setBusy(false);
    }
  };

  const onFillFromBuilder = () => {
    const builder = savedResume?.details?.builder;
    if (!builder) return;
    const mapped = builderDataToResumeReview(builder);
    const nextRows = buildRows(mapped.profile, mapped.qualifications, profile, educations, tx);
    if (nextRows.length === 0) {
      showAppToast(tx('resume_same'));
      return;
    }
    setFound({
      success: true,
      resume: savedResume,
      profile: mapped.profile,
      qualifications: mapped.qualifications,
    });
  };

  const onApply = async (keys: Set<string>) => {
    if (!found) return;
    const p = found.profile;
    setBusy(true);
    try {
      if (p) {
        const payload: Record<string, unknown> = {};
        if (keys.has('full_name')) payload.full_name = p.full_name;
        if (keys.has('date_of_birth')) payload.date_of_birth = p.date_of_birth;
        if (keys.has('gender')) payload.gender = p.gender;
        if (keys.has('state_code')) payload.state_code = p.state_code;
        if (keys.has('district')) payload.district = p.district;
        let conds = profile?.special_conditions || [];
        const before = conds;
        if (keys.has('pin_code')) conds = [...conds.filter((c) => !c.startsWith('pincode:')), `pincode:${p.pin_code}`];
        const merge = (pre: string, items: string[]) => {
          const have = new Set(prefixed(conds, pre).map((s) => s.toLowerCase()));
          conds = [...conds, ...items.filter((s) => !have.has(s.toLowerCase())).map((s) => pre + s)];
        };
        if (keys.has('skills')) merge('skill:', p.skills);
        if (keys.has('languages')) merge('lang:', p.languages);
        if (conds !== before) payload.special_conditions = conds;
        if (Object.keys(payload).length > 0) {
          const res = await apiPut<UserProfile>('/me/profile', payload);
          if (!res.data) return showAppToast(res.error || tx('save_failed'));
          onProfileUpdate(res.data);
        }
      }
      const next = [...educations];
      let failed = 0;
      for (const [i, q] of (found.qualifications || []).entries()) {
        if (!keys.has(`edu:${i}`)) continue;
        const { confidence: _c, ...edu } = q;
        const res = await apiPost<UserEducation>('/me/education', {
          ...edu,
          degree: edu.degree || undefined,
          stream: edu.stream || undefined,
          board_or_university: edu.board_or_university || undefined,
          institution_name: edu.institution_name || undefined,
          year_of_passing: edu.year_of_passing ?? undefined,
          score: edu.score ?? undefined,
        });
        if (res.data) next.unshift(res.data);
        else failed++;
      }
      onEducationsChange(next);
      setFound(null);
      showAppToast(failed ? tx('resume_partly', { n: failed }) : tx('saved_toast'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <ResumeAutofillCard
      savedResume={savedResume}
      busy={busy}
      rows={rows}
      onUpload={onUpload}
      onFillFromBuilder={onFillFromBuilder}
      onDownload={() => window.open(`${API_URL}/me/resume/download`, '_blank')}
      onDelete={async () => {
        if (!confirm(tx('confirm_remove', { x: tx('resume_word') }))) return;
        const res = await apiDelete('/me/resume');
        if (res.error) return showAppToast(res.error);
        setSavedResume(null);
        setFound(null);
      }}
      onApply={onApply}
      onDismiss={() => setFound(null)}
    />
  );
}

/** One value found in the resume. `current` is what the profile has now ('' = empty). */
export interface AutofillRow {
  key: string;
  label: string;
  value: string;
  current: string;
}

interface Props {
  savedResume: UserResumeDocument | null;
  busy: boolean;
  rows: AutofillRow[];
  onUpload: (file: File) => void;
  onFillFromBuilder?: () => void;
  onDownload: () => void;
  onDelete: () => void;
  onApply: (keys: Set<string>) => void;
  onDismiss: () => void;
}

/**
 * Upload a resume → review everything it found → fill the whole profile in one click.
 * Empty profile fields are ticked by default; fields that already have a value are not,
 * so nothing the citizen typed is overwritten unless they choose it.
 */
export function ResumeAutofillCard({
  savedResume,
  busy,
  rows,
  onUpload,
  onFillFromBuilder,
  onDownload,
  onDelete,
  onApply,
  onDismiss,
}: Props) {
  const tx = useProfileText();
  const fileRef = useRef<HTMLInputElement>(null);
  // Keys the citizen flipped away from the default (default = ticked when the profile field is empty)
  const [flipped, setFlipped] = useState<Set<string>>(new Set());
  const checked = new Set(rows.filter((r) => !r.current !== flipped.has(r.key)).map((r) => r.key));
  const hasBuilder = Boolean(savedResume?.details?.builder);
  const resumeMakerEditPath = hasBuilder ? '/edit?source=profile' : undefined;
  const resumeMakerHref = resumeMakerEditPath ? `${RESUME_MAKER_URL}${resumeMakerEditPath}` : RESUME_MAKER_URL;

  const toggle = (key: string) =>
    setFlipped((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  return (
    <ProfileSection
      id="resume"
      icon={FileCheck2}
      title={tx('resume_title')}
      hint={tx('resume_hint')}
      action={
        savedResume && (
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <a
              href={resumeMakerHref}
              onClick={(e) => void goToResumeMaker(e, resumeMakerEditPath)}
              className="px-3 py-1.5 rounded-lg bg-[#e0edfb] border border-[#38bdf8]/40 text-xs font-semibold text-[#082046] hover:bg-[#d2e5fa] flex items-center gap-1"
            >
              <FilePenLine className="size-3 text-[#0e7bf4]" /> {tx('resume_edit')}
            </a>
            <button
              type="button"
              onClick={onDownload}
              className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-1"
            >
              <Download className="size-3" /> {tx('resume_download')}
            </button>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={busy}
              className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-1"
            >
              <RefreshCw className={`size-3 ${busy ? 'animate-spin' : ''}`} /> {tx('resume_replace')}
            </button>
            <button
              type="button"
              onClick={onDelete}
              aria-label={tx('resume_remove')}
              className="p-1.5 text-slate-400 hover:text-rose-600"
            >
              <Trash2 className="size-3.5" />
            </button>
          </div>
        )
      }
    >
      <input
        ref={fileRef}
        type="file"
        accept=".pdf,.docx,.txt,image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) {
            setFlipped(new Set());
            onUpload(file);
          }
          e.target.value = '';
        }}
      />

      {savedResume ? (
        <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 px-4 py-3">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
            <FileCheck2 className="size-4 text-[#0e7bf4] shrink-0" />
            <span className="font-semibold text-slate-800">{savedResume.file_name || tx('resume_word')}</span>
            {savedResume.size_bytes ? <span>· {Math.round(savedResume.size_bytes / 1024)} KB</span> : null}
            {hasBuilder && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#e0edfb] px-2.5 py-0.5 text-[11px] font-bold text-[#0e7bf4]">
                {tx('resume_made')}
              </span>
            )}
          </div>
          {hasBuilder && (
            <div className="flex flex-wrap items-center gap-2">
              <a
                href={`${RESUME_MAKER_URL}/edit?source=profile`}
                onClick={(e) => void goToResumeMaker(e, '/edit?source=profile')}
                className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-[#082046] hover:border-[#0e7bf4] hover:text-[#0e7bf4] inline-flex items-center gap-1.5"
              >
                <FilePenLine className="size-3.5" /> {tx('resume_edit_maker')}
              </a>
              {onFillFromBuilder && (
                <button
                  type="button"
                  onClick={() => {
                    setFlipped(new Set());
                    onFillFromBuilder();
                  }}
                  disabled={busy}
                  className="px-3 py-1.5 rounded-lg bg-[#0e7bf4] text-white text-xs font-semibold hover:bg-blue-600 disabled:opacity-50 inline-flex items-center gap-1.5"
                >
                  {tx('resume_fill')}
                </button>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={busy}
            className="w-full py-5 px-4 rounded-2xl border border-dashed border-blue-200 hover:border-blue-400 bg-blue-50/30 flex flex-col items-center justify-center gap-1 text-xs text-slate-600 transition"
          >
            <UploadCloud className="size-5 text-[#0e7bf4]" />
            <span className="font-semibold text-slate-800">
              {tx(busy ? 'resume_reading' : 'resume_upload')}
            </span>
            <span className="text-[11px] text-slate-400">{tx('resume_types')}</span>
          </button>

          <a
            href={RESUME_MAKER_URL}
            onClick={(e) => void goToResumeMaker(e)}
            className="w-full py-5 px-4 rounded-2xl border border-[#c4d7ec] bg-[#f8fbff] hover:border-[#0e7bf4] flex flex-col items-center justify-center gap-1 text-xs text-[#082046] transition text-center"
          >
            <FilePenLine className="size-5 text-[#0e7bf4]" />
            <span className="font-semibold text-[#082046]">{tx('resume_make')}</span>
            <span className="text-[11px] text-slate-500">{tx('resume_make_hint')}</span>
          </a>
        </div>
      )}

      {rows.length > 0 && (
        <div className="mt-5 rounded-2xl border border-blue-100 bg-blue-50/40 p-4">
          <p className="text-xs font-bold text-slate-800">{tx('resume_found')}</p>
          <ul className="mt-3 divide-y divide-blue-100">
            {rows.map((r) => (
              <li key={r.key}>
                <label className="flex items-start gap-3 py-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={checked.has(r.key)}
                    onChange={() => toggle(r.key)}
                    className="mt-0.5 size-4 accent-[#0e7bf4]"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[11px] font-medium text-slate-500">{r.label}</span>
                    <span className="block text-sm font-semibold text-slate-900 break-words">{r.value}</span>
                    {r.current && (
                      <span className="block text-[11px] text-amber-700">{tx('resume_now', { x: r.current })}</span>
                    )}
                  </span>
                </label>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex flex-col-reverse sm:flex-row sm:items-center justify-end gap-2">
            <button
              type="button"
              onClick={onDismiss}
              className="px-3 py-2 text-xs font-semibold text-slate-500 hover:text-slate-700"
            >
              {tx('cancel')}
            </button>
            <button
              type="button"
              disabled={busy || checked.size === 0}
              onClick={() => onApply(checked)}
              className="px-4 py-2 rounded-xl bg-[#0e7bf4] text-white text-xs font-semibold hover:bg-blue-600 disabled:opacity-50 shadow-xs"
            >
              {busy ? tx('saving') : tx('resume_save_n', { n: checked.size })}
            </button>
          </div>
        </div>
      )}
    </ProfileSection>
  );
}
