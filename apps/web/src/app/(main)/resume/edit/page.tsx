'use client';

import React, { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  AlertTriangle,
  ArrowLeft,
  BookmarkCheck,
  Check,
  Eye,
  FilePenLine,
  Lock,
  RotateCcw,
  Save,
  X,
} from 'lucide-react';
import { DownloadIcon, Spinner } from '@applyfields/ui';
import type {
  MeResponse,
  ResumeApiResponse,
  ResumeBuilderData,
  ResumeTemplateId,
  UserResumeDocument,
} from '@applyfields/types';
import { RESUME_TEMPLATES } from '@applyfields/types/src/resume';
import { apiGet, apiGetWithStatus, apiPost } from '@/lib/api';
import { flashAppToast } from '@/components/toast-notification-provider';
import {
  clearLocalDraft,
  createEmptyResume,
  getPdfFileName,
  hasResumeContent,
  isValidTemplateId,
  loadLocalDraft,
  normalizeResumeDraft,
  prefillFromAccount,
  saveLocalDraft,
} from '@/lib/resume-draft';
import { ResumeSheet } from '@/components/resume/resume-sheet';

function EditorInner() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const urlTemplate = searchParams.get('template');
  const sourceParam = searchParams.get('source');
  const actionParam = searchParams.get('action') as 'save' | 'download' | null;

  const [authLoading, setAuthLoading] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);

  const [data, setData] = useState<ResumeBuilderData>(() => {
    const local = loadLocalDraft();
    if (local) {
      return isValidTemplateId(urlTemplate) ? { ...local, template: urlTemplate } : local;
    }
    return createEmptyResume(isValidTemplateId(urlTemplate) ? urlTemplate : 'classic');
  });
  const [previewMode, setPreviewMode] = useState(false);
  const [existingResume, setExistingResume] = useState<UserResumeDocument | null>(null);
  const [checkedUserId, setCheckedUserId] = useState<string | null>(null);
  const [busyAction, setBusyAction] = useState<'download' | 'save' | null>(null);
  const [downloadFailed, setDownloadFailed] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState<'save' | 'download' | null>(null);
  const [showReplaceModal, setShowReplaceModal] = useState(false);
  const [savedTime, setSavedTime] = useState<string>('');

  const effectiveExistingResume = isLoggedIn ? existingResume : null;
  const resumeChecked = !authLoading && (!isLoggedIn || checkedUserId === (userId ?? ''));

  const handledActionRef = useRef(false);
  const prefilledAccountRef = useRef(false);

  const updateData = useCallback((next: ResumeBuilderData) => {
    setData(next);
    saveLocalDraft(next);
    setSavedTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setAuthLoading(true);
      const { data: meRes } = await apiGetWithStatus<MeResponse>('/me', undefined, { cache: 'no-store' });
      if (cancelled) return;

      if (!meRes?.user) {
        setIsLoggedIn(false);
        setUserId(null);
        setAuthLoading(false);
        return;
      }

      setIsLoggedIn(true);
      setUserId(meRes.user.id);
      setAuthLoading(false);

      const resumeRes = await apiGet<{ resume: UserResumeDocument | null; builder?: ResumeBuilderData | null }>(
        '/me/resume',
        undefined,
        { cache: 'no-store' },
      );
      if (cancelled) return;

      const remoteResume = resumeRes?.resume ?? null;
      const remoteBuilder = resumeRes?.builder ?? remoteResume?.details?.builder ?? null;
      setExistingResume(remoteResume);

      setData((prev) => {
        let next = prev;
        const localIsEmpty = !hasResumeContent(prev);
        if (remoteBuilder && (sourceParam === 'profile' || localIsEmpty)) {
          next = normalizeResumeDraft(
            remoteBuilder,
            isValidTemplateId(urlTemplate) ? urlTemplate : remoteBuilder.template,
          );
          if (isValidTemplateId(urlTemplate)) {
            next = { ...next, template: urlTemplate };
          }
        }
        if (meRes && !prefilledAccountRef.current) {
          prefilledAccountRef.current = true;
          next = prefillFromAccount(next, meRes);
        }
        saveLocalDraft(next);
        return next;
      });
      setCheckedUserId(meRes.user.id);
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [sourceParam, urlTemplate]);

  const performDownload = useCallback(async (draft: ResumeBuilderData) => {
    setBusyAction('download');
    setDownloadFailed(false);
    try {
      const { generateResumePdfBlob, triggerPdfDownload } = await import('@/lib/resume-pdf');
      const blob = await generateResumePdfBlob(draft);
      triggerPdfDownload(blob, getPdfFileName(draft));
      flashAppToast(`Downloaded ${getPdfFileName(draft)}`);
    } catch (err) {
      setDownloadFailed(true);
      flashAppToast(err instanceof Error ? err.message : 'Could not generate PDF.');
    } finally {
      setBusyAction(null);
    }
  }, []);

  const performSave = useCallback(async (draft: ResumeBuilderData) => {
    setBusyAction('save');
    try {
      const { blobToBase64, generateResumePdfBlob } = await import('@/lib/resume-pdf');
      const blob = await generateResumePdfBlob(draft);
      const fileBase64 = await blobToBase64(blob);
      const fileName = getPdfFileName(draft);

      const res = await apiPost<ResumeApiResponse>('/me/resume', {
        fileName,
        mimeType: 'application/pdf',
        fileBase64: `data:application/pdf;base64,${fileBase64}`,
        builder: { ...draft, updated_at: new Date().toISOString() },
      });
      if (!res.data?.resume) {
        flashAppToast(res.error || 'Could not save your resume to your profile.');
        return;
      }
      setExistingResume(res.data.resume);
      flashAppToast('Saved PDF and resume data to your ApplyFields profile!');
    } catch (err) {
      flashAppToast(err instanceof Error ? err.message : 'Could not save your resume.');
    } finally {
      setBusyAction(null);
    }
  }, []);

  useEffect(() => {
    if (!actionParam || (actionParam !== 'save' && actionParam !== 'download')) return;
    if (authLoading || !isLoggedIn || !resumeChecked || handledActionRef.current) return;

    handledActionRef.current = true;
    router.replace('/resume/edit');

    queueMicrotask(() => {
      if (actionParam === 'download') {
        void performDownload(data);
      } else if (actionParam === 'save') {
        if (effectiveExistingResume) {
          setShowReplaceModal(true);
        } else {
          void performSave(data);
        }
      }
    });
  }, [actionParam, authLoading, isLoggedIn, resumeChecked, effectiveExistingResume, data, performDownload, performSave, router]);

  function onDownloadClick() {
    saveLocalDraft(data);
    void performDownload(data);
  }

  function onSaveClick() {
    saveLocalDraft(data);
    if (!isLoggedIn) {
      setShowAuthModal('save');
      return;
    }
    if (effectiveExistingResume) {
      setShowReplaceModal(true);
      return;
    }
    void performSave(data);
  }

  function switchTemplate(template: ResumeTemplateId) {
    updateData({ ...data, template });
  }

  return (
    <div className="mx-auto w-full max-w-[1160px] px-3 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-5">
      <div className="flex items-center justify-between gap-2 print:hidden">
        <Link
          href="/resume"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#435775] hover:text-[#082046] transition"
        >
          <ArrowLeft className="size-3.5" />
          All Resume Templates
        </Link>
      </div>

      {/* Top toolbar */}
      <div className="rounded-3xl border border-white bg-white/95 p-3 sm:p-4 shadow-sm space-y-3 print:hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0">
            {RESUME_TEMPLATES.map((t) => {
              const active = data.template === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => switchTemplate(t.id)}
                  className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold transition ${
                    active
                      ? 'bg-[#082046] text-white shadow-xs'
                      : 'bg-[#f0f4f8] text-[#435775] hover:bg-[#e0edfb] hover:text-[#082046]'
                  }`}
                >
                  {t.name}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setPreviewMode((v) => !v)}
              className={`inline-flex h-9 items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition ${
                previewMode
                  ? 'border-[#0e7bf4] bg-[#e0edfb] text-[#082046]'
                  : 'border-slate-200 bg-white text-[#082046] hover:bg-slate-50'
              }`}
            >
              {previewMode ? <FilePenLine className="size-3.5 text-[#0e7bf4]" /> : <Eye className="size-3.5" />}
              <span>{previewMode ? 'Edit Mode' : 'Preview A4'}</span>
            </button>

            <button
              type="button"
              onClick={onDownloadClick}
              disabled={busyAction !== null}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#082046] bg-white px-3.5 text-xs font-bold text-[#082046] hover:bg-[#f0f4f8] disabled:opacity-50 transition"
            >
              <DownloadIcon busy={busyAction === 'download'} failed={downloadFailed} />
              <span>Download PDF</span>
            </button>

            <button
              type="button"
              onClick={onSaveClick}
              disabled={busyAction !== null}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#0e7bf4] px-4 text-xs font-bold text-white shadow-sm hover:bg-[#0c6fdc] disabled:opacity-50 transition"
            >
              {busyAction === 'save' ? <Spinner size={14} className="text-white" /> : <Save className="size-3.5" />}
              <span>Save to Profile</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2 text-[11px] text-[#526987]">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
              <Check className="size-3.5" />
              {savedTime ? `Draft autosaved at ${savedTime}` : 'Draft autosaved locally'}
            </span>
            {effectiveExistingResume && (
              <span className="inline-flex items-center gap-1 font-semibold text-[#0e7bf4]">
                <BookmarkCheck className="size-3.5" />
                Saved on profile: {effectiveExistingResume.file_name}
              </span>
            )}
          </div>
          <div className="flex items-center gap-3">
            {effectiveExistingResume?.details?.builder && (
              <button
                type="button"
                onClick={() => {
                  updateData(normalizeResumeDraft(effectiveExistingResume.details!.builder));
                  flashAppToast('Loaded your saved profile resume.');
                }}
                className="font-bold text-[#0e7bf4] hover:underline"
              >
                Reload saved profile resume
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                if (!confirm('Clear current draft and start blank?')) return;
                clearLocalDraft();
                updateData(createEmptyResume(data.template));
              }}
              className="inline-flex items-center gap-1 font-semibold text-slate-500 hover:text-rose-600"
            >
              <RotateCcw className="size-3" /> Reset
            </button>
          </div>
        </div>
      </div>

      <ResumeSheet data={data} previewMode={previewMode} onChange={updateData} />

      {showAuthModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl border border-white bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-[#e0edfb] text-[#0e7bf4]">
                  <Lock className="size-5" />
                </span>
                <div>
                  <h3 className="text-base font-extrabold text-[#082046]">
                    Sign in or create a free account
                  </h3>
                  <p className="text-xs text-[#526987]">Your draft is saved and will resume automatically.</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAuthModal(null)}
                aria-label="Close"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="size-4" />
              </button>
            </div>

            <p className="text-xs leading-relaxed text-slate-600">
              Sign in with your ApplyFields account to save this PDF and resume data to your profile.
            </p>

            <div className="flex flex-col sm:flex-row gap-2 pt-1">
              <Link
                href={`/login?next=${encodeURIComponent(`/resume/edit?action=${showAuthModal}`)}`}
                className="flex-1 inline-flex items-center justify-center rounded-2xl bg-[#0e7bf4] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#0c6fdc]"
              >
                Sign in to continue
              </Link>
              <Link
                href={`/register?next=${encodeURIComponent(`/resume/edit?action=${showAuthModal}`)}`}
                className="flex-1 inline-flex items-center justify-center rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-[#082046] hover:bg-slate-50"
              >
                Create free account
              </Link>
            </div>
          </div>
        </div>
      )}

      {showReplaceModal && effectiveExistingResume && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl border border-white bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
                  <AlertTriangle className="size-5" />
                </span>
                <div>
                  <h3 className="text-base font-extrabold text-[#082046]">Replace your current resume?</h3>
                  <p className="text-xs text-[#526987]">Saving will overwrite the existing resume on your profile.</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowReplaceModal(false)}
                aria-label="Close"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700">
              Current saved file: <strong className="text-[#082046]">{effectiveExistingResume.file_name || 'Resume'}</strong>
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowReplaceModal(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowReplaceModal(false);
                  void performSave(data);
                }}
                className="rounded-xl bg-[#0e7bf4] px-4 py-2 text-xs font-bold text-white hover:bg-[#0c6fdc]"
              >
                Replace &amp; Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ResumeEditPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm font-semibold text-slate-500">Loading editor…</div>}>
      <EditorInner />
    </Suspense>
  );
}
