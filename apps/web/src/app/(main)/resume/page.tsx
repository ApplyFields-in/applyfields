'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  CheckCircle2,
  FileCheck2,
  FilePenLine,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type {
  MeResponse,
  ResumeBuilderData,
  ResumeTemplateId,
  UserResumeDocument,
} from '@applyfields/types';
import { RESUME_TEMPLATES } from '@applyfields/types/src/resume';
import { apiGet, apiGetWithStatus } from '@/lib/api';
import {
  clearLocalDraft,
  createEmptyResume,
  hasResumeContent,
  loadLocalDraft,
  normalizeResumeDraft,
  saveLocalDraft,
} from '@/lib/resume-draft';
import { TemplateThumbnail } from '@/components/resume/template-preview';

export default function ResumeGalleryPage() {
  const router = useRouter();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [localDraft, setLocalDraft] = useState<ResumeBuilderData | null>(null);
  const [savedResume, setSavedResume] = useState<UserResumeDocument | null>(null);

  useEffect(() => {
    queueMicrotask(() => {
      const draft = loadLocalDraft();
      if (draft && hasResumeContent(draft)) {
        setLocalDraft(draft);
      }
    });
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const { data: me } = await apiGetWithStatus<MeResponse>('/me', undefined, { cache: 'no-store' });
      if (cancelled) return;
      if (!me?.user) {
        setIsLoggedIn(false);
        return;
      }
      setIsLoggedIn(true);
      const res = await apiGet<{ resume: UserResumeDocument | null; builder?: ResumeBuilderData | null }>(
        '/me/resume',
        undefined,
        { cache: 'no-store' },
      );
      if (!cancelled && res?.resume) {
        setSavedResume(res.resume);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  const effectiveSavedResume = isLoggedIn ? savedResume : null;
  const savedBuilder = effectiveSavedResume?.details?.builder ?? null;
  const continueDraft = localDraft ?? (savedBuilder ? normalizeResumeDraft(savedBuilder) : null);

  function chooseTemplate(templateId: ResumeTemplateId) {
    const existing = loadLocalDraft();
    const base =
      existing && hasResumeContent(existing)
        ? { ...existing, template: templateId }
        : savedBuilder
          ? { ...normalizeResumeDraft(savedBuilder), template: templateId }
          : createEmptyResume(templateId);
    saveLocalDraft(base);
    router.push(`/resume/edit?template=${templateId}`);
  }

  function handleContinue() {
    if (continueDraft) {
      saveLocalDraft(continueDraft);
      router.push(savedBuilder && !localDraft ? '/resume/edit?source=profile' : '/resume/edit');
    }
  }

  return (
    <div className="mx-auto w-full max-w-[1280px] px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-8">
      {/* Hero */}
      <section className="rounded-3xl border border-white bg-gradient-to-br from-white via-[#f7fbff] to-[#e0edfb]/70 p-6 sm:p-10 shadow-[8px_12px_28px_-12px_rgba(8,32,70,0.14),-8px_-8px_22px_rgba(255,255,255,0.95)]">
        <div className="max-w-2xl space-y-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e0edfb] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#0e7bf4]">
            <Sparkles className="size-3.5" />
            100% Free · ATS-Friendly A4 PDF
          </span>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-[#082046]">
            Build a clean, job-ready resume in minutes
          </h1>
          <p className="text-sm text-[#435775] leading-relaxed">
            Pick any of our 6 free templates, edit directly on the A4 page, and export a selectable-text PDF or save it
            straight to your ApplyFields profile. Switching templates keeps everything you typed.
          </p>
          <div className="flex flex-wrap gap-3 pt-1 text-xs font-semibold text-[#082046]">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="size-4 text-[#0e7bf4]" /> Prefills from your ApplyFields profile
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="size-4 text-[#0e7bf4]" /> Selectable text PDF (no screenshots)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="size-4 text-[#0e7bf4]" /> Works smoothly on mobile &amp; desktop
            </span>
          </div>
        </div>
      </section>

      {/* Continue editing card */}
      {continueDraft && (
        <section className="rounded-3xl border border-[#38bdf8]/40 bg-white p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-[#e0edfb] text-[#0e7bf4]">
              <FileCheck2 className="size-5" />
            </div>
            <div>
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#0e7bf4]">
                {localDraft ? 'Local Draft Found' : 'Saved on Your Profile'}
              </span>
              <h2 className="text-base sm:text-lg font-extrabold text-[#082046]">
                Continue editing {continueDraft.personal.full_name ? `— ${continueDraft.personal.full_name}` : 'your resume'}
              </h2>
              <p className="text-xs text-[#526987] mt-0.5">
                Template: <span className="font-bold capitalize">{continueDraft.template}</span>
                {effectiveSavedResume?.file_name && !localDraft ? ` · ${effectiveSavedResume.file_name}` : ''}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {localDraft && (
              <button
                type="button"
                onClick={() => {
                  clearLocalDraft();
                  setLocalDraft(null);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 hover:border-rose-200 hover:text-rose-600"
              >
                <Trash2 className="size-3.5" /> Discard draft
              </button>
            )}
            <button
              type="button"
              onClick={handleContinue}
              className="inline-flex items-center gap-2 rounded-2xl bg-[#0e7bf4] px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#0c6fdc] transition"
            >
              <FilePenLine className="size-4" />
              <span>Continue editing</span>
              <ArrowRight className="size-3.5" />
            </button>
          </div>
        </section>
      )}

      {/* 6 Templates Gallery */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-[#082046]">Choose a template</h2>
            <p className="text-xs text-[#526987]">
              All 6 templates are free and share one data format — switch anytime without losing your text.
            </p>
          </div>
          <Link href="/resume/edit" className="text-xs font-bold text-[#0e7bf4] hover:underline">
            Jump straight to editor →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {RESUME_TEMPLATES.map((tpl) => {
            const isActive = continueDraft?.template === tpl.id;
            return (
              <div
                key={tpl.id}
                className={`group rounded-3xl border bg-white p-5 transition hover:shadow-lg flex flex-col justify-between ${
                  isActive ? 'border-[#0e7bf4] ring-2 ring-[#0e7bf4]/15' : 'border-slate-200'
                }`}
              >
                <div>
                  <TemplateThumbnail template={tpl.id} />

                  <div className="mt-4 flex items-center justify-between gap-2">
                    <h3 className="text-base font-extrabold text-[#082046]">{tpl.name}</h3>
                    <span className="rounded-full bg-[#e0edfb] px-2.5 py-0.5 text-[10.5px] font-bold text-[#0e7bf4]">
                      {tpl.tag}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-[#526987] leading-relaxed">{tpl.description}</p>
                  <p className="mt-2 text-[11px] font-semibold text-slate-500">Best for: {tpl.recommendedFor}</p>
                </div>

                <button
                  type="button"
                  onClick={() => chooseTemplate(tpl.id)}
                  className="mt-4 w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#082046] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#0e7bf4]"
                >
                  <span>{isActive ? 'Edit with this template' : `Use ${tpl.name}`}</span>
                  <ArrowRight className="size-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
