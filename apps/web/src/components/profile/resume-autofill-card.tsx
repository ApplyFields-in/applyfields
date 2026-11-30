'use client';

import { useEffect, useRef, useState } from 'react';
import {
  Download,
  FileCheck2,
  FilePenLine,
  RefreshCw,
  Sparkles,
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
import { EDUCATION_LEVEL_LABELS } from '@/components/profile/education-section';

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
): AutofillRow[] {
  const rows: AutofillRow[] = [];
  const conds = profile?.special_conditions || [];
  const add = (key: string, label: string, value: string | null | undefined, current: string | null | undefined) => {
    if (value) rows.push({ key, label, value, current: current || '' });
  };
  if (found) {
    add('full_name', 'Full name', found.full_name, profile?.full_name);
    add('date_of_birth', 'Date of birth', found.date_of_birth, profile?.date_of_birth?.slice(0, 10));
    add('gender', 'Gender', found.gender, profile?.gender);
    const stateName = (code: string | null | undefined) => INDIAN_STATES.find((s) => s.code === code)?.name || code;
    add('state_code', 'State', found.state_code && stateName(found.state_code), profile?.state_code && stateName(profile.state_code));
    add('district', 'District', found.district, profile?.district);
    add('pin_code', 'PIN code', found.pin_code, prefixed(conds, 'pincode:')[0]);
    // Skills/languages are merged, never replaced — so only new ones are listed, ticked by default
    const have = (p: string) => new Set(prefixed(conds, p).map((s) => s.toLowerCase()));
    const skills = have('skill:');
    const langs = have('lang:');
    add('skills', 'New skills', found.skills.filter((s) => !skills.has(s.toLowerCase())).join(', '), '');
    add('languages', 'New languages', found.languages.filter((l) => !langs.has(l.toLowerCase())).join(', '), '');
  }
  quals.forEach((q, i) => {
    const existing = educations.find((e) => e.level === q.level);
    const describe = (d: { degree?: string | null; stream?: string | null; institution_name?: string | null; board_or_university?: string | null; year_of_passing?: number | null; score?: number | null }) =>
      [d.degree && d.stream ? `${d.degree} in ${d.stream}` : d.degree || d.stream, d.institution_name || d.board_or_university, d.year_of_passing, d.score != null ? `Score ${d.score}` : null]
        .filter(Boolean)
        .join(' · ');
    add(`edu:${i}`, EDUCATION_LEVEL_LABELS[q.level] || q.level, describe(q) || q.level, existing && (describe(existing) || 'Already added'));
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
  const [savedResume, setSavedResume] = useState<UserResumeDocument | null>(null);
  const [busy, setBusy] = useState(false);
  const [found, setFound] = useState<ResumeApiResponse | null>(null);

  useEffect(() => {
    apiGet<{ resume: UserResumeDocument | null }>('/me/resume').then((r) => setSavedResume(r?.resume ?? null));
  }, []);

  const rows = found ? buildRows(found.profile, found.qualifications || [], profile, educations) : [];

  const onUpload = async (file: File) => {
    if (file.size > 5 * 1024 * 1024) return showAppToast('File exceeds the 5 MB limit.');
    setBusy(true);
    try {
      const res = await apiPost<ResumeApiResponse>('/me/resume', {
        fileName: file.name,
        mimeType: file.type || MIME_BY_EXT[file.name.split('.').pop()?.toLowerCase() || ''] || 'application/pdf',
        fileBase64: await convertFileToBase64(file),
      });
      if (!res.data) return showAppToast(res.error || 'Could not read this resume.');
      setSavedResume(res.data.resume);
      setFound(res.data);
      if (buildRows(res.data.profile, res.data.qualifications || [], profile, educations).length === 0) {
        showAppToast('Resume saved, but no profile details could be read from it.');
      }
    } catch {
      showAppToast('Could not read this resume.');
    } finally {
      setBusy(false);
    }
  };

  const onFillFromBuilder = () => {
    const builder = savedResume?.details?.builder;
    if (!builder) return;
    const mapped = builderDataToResumeReview(builder);
    const nextRows = buildRows(mapped.profile, mapped.qualifications, profile, educations);
    if (nextRows.length === 0) {
      showAppToast('Your profile already matches this resume.');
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
          if (!res.data) return showAppToast(res.error || 'Could not save profile details.');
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
      showAppToast(failed ? `Saved, but ${failed} qualification(s) could not be added.` : 'Profile updated from your resume.');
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
        if (!confirm('Remove your saved resume?')) return;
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
    <div id="resume" className="bg-white rounded-3xl border border-blue-100 p-6 sm:p-7 shadow-sm">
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

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-slate-900">Fill your profile from your resume</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Upload a PDF, Word (.docx), photo or text resume — or build one in Resume Maker. We check your name,
            date of birth, address, education and skills, then save everything at once.
          </p>
        </div>
        {savedResume && (
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <a
              href={resumeMakerHref}
              onClick={(e) => void goToResumeMaker(e, resumeMakerEditPath)}
              className="px-3 py-1.5 rounded-lg bg-[#e0edfb] border border-[#38bdf8]/40 text-xs font-semibold text-[#082046] hover:bg-[#d2e5fa] flex items-center gap-1"
            >
              <FilePenLine className="size-3 text-[#0e7bf4]" /> Make / edit resume
            </a>
            <button
              type="button"
              onClick={onDownload}
              className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-1"
            >
              <Download className="size-3" /> Download
            </button>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={busy}
              className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-1"
            >
              <RefreshCw className={`size-3 ${busy ? 'animate-spin' : ''}`} /> Replace
            </button>
            <button
              type="button"
              onClick={onDelete}
              aria-label="Remove saved resume"
              className="p-1.5 text-slate-400 hover:text-rose-600"
            >
              <Trash2 className="size-3.5" />
            </button>
          </div>
        )}
      </div>

      {savedResume ? (
        <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 px-4 py-3">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
            <FileCheck2 className="size-4 text-[#0e7bf4] shrink-0" />
            <span className="font-semibold text-slate-800">{savedResume.file_name || 'Resume'}</span>
            {savedResume.size_bytes ? <span>· {Math.round(savedResume.size_bytes / 1024)} KB</span> : null}
            {hasBuilder && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#e0edfb] px-2.5 py-0.5 text-[11px] font-bold text-[#0e7bf4]">
                <Sparkles className="size-3" /> Made with Resume Maker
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
                <FilePenLine className="size-3.5" /> Edit in Resume Maker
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
                  <Sparkles className="size-3.5" /> Fill my profile from this resume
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
              {busy ? 'Reading your resume…' : 'Upload your resume'}
            </span>
            <span className="text-[11px] text-slate-400">PDF, DOCX, JPG/PNG or TXT · up to 5 MB</span>
          </button>

          <a
            href={RESUME_MAKER_URL}
            onClick={(e) => void goToResumeMaker(e)}
            className="w-full py-5 px-4 rounded-2xl border border-[#c4d7ec] bg-gradient-to-br from-[#f8fbff] to-[#e0edfb]/60 hover:border-[#0e7bf4] flex flex-col items-center justify-center gap-1 text-xs text-[#082046] transition text-center"
          >
            <FilePenLine className="size-5 text-[#0e7bf4]" />
            <span className="font-semibold text-[#082046]">Don&apos;t have one? Make a resume</span>
            <span className="text-[11px] text-slate-500">6 free A4 templates · prefilled from your profile</span>
          </a>
        </div>
      )}

      {rows.length > 0 && (
        <div className="mt-5 rounded-2xl border border-blue-100 bg-blue-50/40 p-4">
          <p className="text-xs font-bold text-slate-800">Found in your resume — tick what to save</p>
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
                      <span className="block text-[11px] text-amber-700">Now: {r.current}</span>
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
              Dismiss
            </button>
            <button
              type="button"
              disabled={busy || checked.size === 0}
              onClick={() => onApply(checked)}
              className="px-4 py-2 rounded-xl bg-[#0e7bf4] text-white text-xs font-semibold hover:bg-blue-600 disabled:opacity-50 shadow-xs"
            >
              {busy ? 'Saving…' : `Save ${checked.size} to my profile`}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
