'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Briefcase,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Code2,
  Copy,
  ExternalLink,
  Layers,
  Terminal,
} from 'lucide-react';
import { Breadcrumbs } from '@/components/layout/breadcrumbs';
import { PrintExportButton } from '@/components/print-export-button';
import type { SkillGuide, TopicDifficulty } from '@/lib/skill-guides-types';
import { SKILL_GUIDES } from '@/lib/skill-guides';

const DIFFICULTY_STYLES: Record<TopicDifficulty, string> = {
  Beginner: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  Intermediate: 'border-amber-200 bg-amber-50 text-amber-800',
  Advanced: 'border-rose-200 bg-rose-50 text-rose-800',
};

const DEMAND_STYLES: Record<string, string> = {
  Crucial: 'border-rose-200 bg-rose-50 text-rose-800',
  'High Growth': 'border-blue-200 bg-blue-50 text-[#0e7bf4]',
  Foundational: 'border-emerald-200 bg-emerald-50 text-emerald-800',
};

export function SkillGuideClient({ guide }: { guide: SkillGuide }) {
  const storageKey = `applyfields_skill_progress_${guide.slug}`;
  const [completedTopics, setCompletedTopics] = useState<string[]>([]);
  const [difficultyFilter, setDifficultyFilter] = useState<'All' | TopicDifficulty>('All');
  const [copiedTopicSlug, setCopiedTopicSlug] = useState<string | null>(null);
  const [revealedAnswers, setRevealedAnswers] = useState<Record<string, boolean>>({});
  const [activeAnchor, setActiveAnchor] = useState<string>('overview');

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      try {
        const raw = localStorage.getItem(storageKey);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) setCompletedTopics(parsed);
        }
      } catch {
        // Ignore storage errors
      }
    });
    return () => {
      cancelled = true;
    };
  }, [storageKey]);

  function toggleTopicDone(topicSlug: string) {
    setCompletedTopics((prev) => {
      const next = prev.includes(topicSlug) ? prev.filter((s) => s !== topicSlug) : [...prev, topicSlug];
      try {
        localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }

  async function handleCopyCode(topicSlug: string, code: string) {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedTopicSlug(topicSlug);
      setTimeout(() => {
        setCopiedTopicSlug((cur) => (cur === topicSlug ? null : cur));
      }, 1800);
    } catch {
      // Clipboard unsupported
    }
  }

  function toggleAnswer(key: string) {
    setRevealedAnswers((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  const totalHours = useMemo(
    () => guide.topics.reduce((sum, t) => sum + (t.estimated_hours || 0), 0),
    [guide.topics],
  );

  const visibleTopics = useMemo(
    () =>
      difficultyFilter === 'All'
        ? guide.topics
        : guide.topics.filter((t) => t.difficulty === difficultyFilter),
    [guide.topics, difficultyFilter],
  );

  const completedCount = guide.topics.filter((t) => completedTopics.includes(t.slug)).length;
  const progressPct = guide.topics.length ? Math.round((completedCount / guide.topics.length) * 100) : 0;

  return (
    <div>
      {/* Warm Career Header Band */}
      <section className="border-y border-[#e5d0aa] bg-[#F4E8D1]">
        <div className="mx-auto max-w-[1360px] space-y-4 px-4 pt-6 pb-6 sm:pt-8 sm:pb-7 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Breadcrumbs
              items={[
                { label: 'Career', href: '/career' },
                { label: 'Skills', href: '/career/skills' },
                { label: guide.name },
              ]}
            />

            <div className="flex items-center gap-2">
              <PrintExportButton
                label="Print / Save PDF"
                documentTitle={`${guide.name} Study Guide - ApplyFields`}
              />
              <Link
                href="/career/skills"
                className="print:hidden inline-flex items-center gap-1.5 text-xs font-semibold text-[#76562d] hover:text-[#082046] transition-colors"
              >
                <ArrowLeft className="size-3.5" /> All Skills
              </Link>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded border border-[#dec9a5] bg-[#f8f5ef] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#76562d]">
              {guide.domain}
            </span>
            <span
              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                DEMAND_STYLES[guide.demand] || 'border-slate-200 bg-white text-slate-700'
              }`}
            >
              {guide.demand}
            </span>
            <span className="inline-flex items-center gap-1 rounded border border-[#dec9a5] bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#082046]">
              <BookOpen className="size-3 text-[#76562d]" /> {guide.topics.length} Topics
            </span>
            <span className="inline-flex items-center gap-1 rounded border border-[#dec9a5] bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#082046]">
              <Clock className="size-3 text-[#76562d]" /> ~{totalHours} Hours
            </span>
          </div>

          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#082046] sm:text-3xl lg:text-4xl">
              {guide.name}
            </h1>
            <p className="mt-2 max-w-3xl text-xs sm:text-sm text-[#435775] leading-relaxed">
              {guide.short_description}
            </p>
          </div>

          {/* Local Study Progress Strip */}
          <div className="rounded-md border border-[#dec9a5] bg-white p-3.5 sm:p-4 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[#082046]">
              <span>Your Topic Progress</span>
              <span className="tabular-nums">
                {completedCount} of {guide.topics.length} topics completed ({progressPct}%)
              </span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#f8f5ef] border border-[#dec9a5]/60">
              <div
                className="h-full rounded-full bg-[#0e7bf4] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Area with W3Schools / GeeksforGeeks Left Sidebar */}
      <div className="bg-[#F2F1ED] min-h-screen">
        <div className="mx-auto max-w-[1360px] px-4 py-6 pb-20 sm:px-6 lg:px-8">
          {/* Mobile Quick Topic Strip */}
          <div className="mb-5 lg:hidden overflow-x-auto pb-2 scrollbar-none">
            <div className="flex items-center gap-1.5">
              <a
                href="#overview"
                className="shrink-0 rounded-lg border border-[#dec9a5] bg-white px-3 py-1.5 text-xs font-semibold text-[#082046]"
              >
                Overview
              </a>
              <a
                href="#types"
                className="shrink-0 rounded-lg border border-[#dec9a5] bg-white px-3 py-1.5 text-xs font-semibold text-[#082046]"
              >
                Types
              </a>
              {guide.topics.map((t, idx) => (
                <a
                  key={t.slug}
                  href={`#topic-${t.slug}`}
                  className="shrink-0 rounded-lg border border-[#dec9a5] bg-white px-3 py-1.5 text-xs font-semibold text-[#082046]"
                >
                  {idx + 1}. {t.title}
                </a>
              ))}
              <a
                href="#resources"
                className="shrink-0 rounded-lg border border-[#dec9a5] bg-white px-3 py-1.5 text-xs font-semibold text-[#082046]"
              >
                Resources
              </a>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-[270px_minmax(0,1fr)] lg:items-start">
            {/* Left Sidebar Tutorial Menu (Desktop Sticky) */}
            <aside className="hidden lg:block sticky top-24 space-y-4">
              <nav
                aria-label="Skill tutorial chapters"
                className="rounded-xl border border-[#dec9a5] bg-white p-3.5 shadow-2xs space-y-3"
              >
                <p className="px-2 text-[11px] font-bold uppercase tracking-wider text-[#76562d]">
                  Tutorial Contents
                </p>

                <div className="space-y-1 text-xs">
                  <a
                    href="#overview"
                    onClick={() => setActiveAnchor('overview')}
                    className={`flex items-center justify-between rounded-lg px-2.5 py-2 font-semibold transition-colors ${
                      activeAnchor === 'overview'
                        ? 'bg-[#F4E8D1] text-[#082046]'
                        : 'text-[#435775] hover:bg-[#f8f5ef] hover:text-[#082046]'
                    }`}
                  >
                    <span>Importance &amp; Overview</span>
                  </a>
                  <a
                    href="#types"
                    onClick={() => setActiveAnchor('types')}
                    className={`flex items-center justify-between rounded-lg px-2.5 py-2 font-semibold transition-colors ${
                      activeAnchor === 'types'
                        ? 'bg-[#F4E8D1] text-[#082046]'
                        : 'text-[#435775] hover:bg-[#f8f5ef] hover:text-[#082046]'
                    }`}
                  >
                    <span>Types &amp; Categories</span>
                  </a>

                  <div className="pt-2 pb-1 px-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Important Topics ({guide.topics.length})
                  </div>

                  {guide.topics.map((topic, idx) => {
                    const done = completedTopics.includes(topic.slug);
                    const anchorId = `topic-${topic.slug}`;
                    return (
                      <a
                        key={topic.slug}
                        href={`#${anchorId}`}
                        onClick={() => {
                          setDifficultyFilter('All');
                          setActiveAnchor(anchorId);
                        }}
                        className={`flex items-start gap-2 rounded-lg px-2.5 py-2 transition-colors ${
                          activeAnchor === anchorId
                            ? 'bg-[#082046] text-white font-semibold'
                            : 'text-[#334a69] hover:bg-[#f8f5ef] hover:text-[#082046]'
                        }`}
                      >
                        <span className="mt-0.5 text-[11px] font-bold opacity-70 tabular-nums shrink-0">
                          {idx + 1}.
                        </span>
                        <span className="flex-1 leading-snug">{topic.title}</span>
                        {done && (
                          <CheckCircle2
                            className={`size-3.5 mt-0.5 shrink-0 ${
                              activeAnchor === anchorId ? 'text-emerald-300' : 'text-emerald-600'
                            }`}
                          />
                        )}
                      </a>
                    );
                  })}

                  <div className="pt-2 border-t border-slate-100">
                    <a
                      href="#resources"
                      onClick={() => setActiveAnchor('resources')}
                      className={`flex items-center justify-between rounded-lg px-2.5 py-2 font-semibold transition-colors ${
                        activeAnchor === 'resources'
                          ? 'bg-[#F4E8D1] text-[#082046]'
                          : 'text-[#435775] hover:bg-[#f8f5ef] hover:text-[#082046]'
                      }`}
                    >
                      <span>Resources &amp; Careers</span>
                    </a>
                  </div>
                </div>
              </nav>

              {/* Switch to Other Guides */}
              <div className="rounded-xl border border-[#dec9a5] bg-white p-3.5 shadow-2xs space-y-2.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#76562d]">
                  Other Tech Guides
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {SKILL_GUIDES.map((other) => (
                    <Link
                      key={other.slug}
                      href={`/career/skills/${other.slug}`}
                      className={`rounded-md border px-2 py-1 text-[11px] font-semibold transition-colors ${
                        other.slug === guide.slug
                          ? 'border-[#082046] bg-[#082046] text-white'
                          : 'border-[#dec9a5]/80 bg-[#f8f5ef] text-[#243b5b] hover:bg-[#F4E8D1]'
                      }`}
                    >
                      {other.name.replace(/ Programming| & Relational Databases| and Organization/g, '')}
                    </Link>
                  ))}
                </div>
              </div>
            </aside>

            {/* Right Main Reading Content */}
            <div className="space-y-6 min-w-0">
              {/* 1. Importance & Overview */}
              <section
                id="overview"
                className="scroll-mt-24 rounded-xl border border-[#dec9a5] bg-white p-5 sm:p-6 shadow-2xs space-y-4"
              >
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <BookOpen className="size-4.5 text-[#0e7bf4]" />
                  <h2 className="text-lg font-bold text-[#082046]">
                    Why {guide.name} Is Important
                  </h2>
                </div>
                <p className="text-sm text-[#334a69] leading-relaxed">{guide.importance.summary}</p>
                <div className="space-y-2 pt-1">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#76562d]">
                    Where It Is Used
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {guide.importance.where_used.map((useCase) => (
                      <span
                        key={useCase}
                        className="rounded-md border border-[#dec9a5]/80 bg-[#f8f5ef] px-2.5 py-1 text-xs font-medium text-[#082046]"
                      >
                        {useCase}
                      </span>
                    ))}
                  </div>
                </div>
              </section>

              {/* 2. Types & Classification */}
              <section
                id="types"
                className="scroll-mt-24 rounded-xl border border-[#dec9a5] bg-white p-5 sm:p-6 shadow-2xs space-y-4"
              >
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <Layers className="size-4.5 text-[#0e7bf4]" />
                  <h2 className="text-lg font-bold text-[#082046]">
                    Types &amp; Core Building Blocks
                  </h2>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  {guide.types.map((group) => (
                    <div
                      key={group.name}
                      className="rounded-lg border border-[#dec9a5]/80 bg-[#FCFBF9] p-4 space-y-2.5"
                    >
                      <h3 className="text-sm font-bold text-[#082046]">{group.name}</h3>
                      <p className="text-xs text-[#536780] leading-relaxed">{group.description}</p>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {group.items.map((item) => (
                          <span
                            key={item}
                            className="rounded bg-white border border-slate-200 px-2 py-0.5 text-[11px] font-medium text-[#243b5b]"
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* 3. Topics Syllabus Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <div>
                  <h2 className="text-lg sm:text-xl font-bold text-[#082046]">
                    Important Topics &amp; Examples
                  </h2>
                  <p className="text-xs text-[#536780]">
                    Follow each chapter in order, test the code patterns, and check off completed topics.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((level) => (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setDifficultyFilter(level)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                        difficultyFilter === level
                          ? 'bg-[#082046] text-white'
                          : 'border border-[#dec9a5] bg-white text-[#435775] hover:bg-[#f8f5ef]'
                      }`}
                    >
                      {level}
                    </button>
                  ))}
                </div>
              </div>

              {/* 4. Topic Chapters */}
              <div className="space-y-6">
                {visibleTopics.map((topic) => {
                  const overallIndex = guide.topics.findIndex((t) => t.slug === topic.slug) + 1;
                  const isDone = completedTopics.includes(topic.slug);
                  const isCopied = copiedTopicSlug === topic.slug;

                  return (
                    <article
                      key={topic.slug}
                      id={`topic-${topic.slug}`}
                      className="scroll-mt-24 rounded-xl border border-[#dec9a5] bg-white p-5 sm:p-6 shadow-2xs space-y-5"
                    >
                      {/* Topic Header */}
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-slate-100 pb-4">
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="inline-flex size-6 items-center justify-center rounded-md bg-[#082046] text-xs font-bold text-white">
                              {overallIndex}
                            </span>
                            <span
                              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                                DIFFICULTY_STYLES[topic.difficulty]
                              }`}
                            >
                              {topic.difficulty}
                            </span>
                            <span className="inline-flex items-center gap-1 text-xs text-[#536780] font-medium">
                              <Clock className="size-3" /> ~{topic.estimated_hours} hrs
                            </span>
                          </div>
                          <h3 className="text-lg font-bold text-[#082046]">{topic.title}</h3>
                        </div>

                        <button
                          type="button"
                          onClick={() => toggleTopicDone(topic.slug)}
                          className={`print:hidden inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                            isDone
                              ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                              : 'border-[#dec9a5] bg-[#f8f5ef] text-[#082046] hover:bg-[#F4E8D1]'
                          }`}
                        >
                          <Check className="size-3.5" />
                          <span>{isDone ? 'Completed' : 'Mark Studied'}</span>
                        </button>
                      </div>

                      {/* Explanation */}
                      <p className="text-sm text-[#334a69] leading-relaxed">{topic.explanation}</p>

                      {/* Key Points */}
                      <div className="rounded-lg border border-slate-200/80 bg-[#F8FBFF] p-4 space-y-2">
                        <p className="text-xs font-bold uppercase tracking-wider text-[#082046]">
                          Key Takeaways
                        </p>
                        <ul className="space-y-1.5">
                          {topic.key_points.map((pt) => (
                            <li key={pt} className="flex items-start gap-2 text-xs sm:text-sm text-[#243b5b]">
                              <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-[#0e7bf4]" />
                              <span>{pt}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* W3Schools-style Code / Example Box */}
                      <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-900 text-slate-100">
                        <div className="flex items-center justify-between gap-2 border-b border-slate-800 bg-slate-950/70 px-4 py-2.5">
                          <div className="flex items-center gap-2 min-w-0">
                            <Code2 className="size-4 text-sky-400 shrink-0" />
                            <span className="truncate text-xs font-semibold text-white">
                              {topic.code_example.title}
                            </span>
                            <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-mono uppercase text-slate-300">
                              {topic.code_example.language}
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleCopyCode(topic.slug, topic.code_example.code)}
                            className="print:hidden inline-flex items-center gap-1 rounded border border-slate-700 bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:bg-slate-700 transition-colors shrink-0"
                          >
                            {isCopied ? <Check className="size-3 text-emerald-400" /> : <Copy className="size-3" />}
                            <span>{isCopied ? 'Copied' : 'Copy'}</span>
                          </button>
                        </div>

                        <pre className="overflow-x-auto p-4 text-xs leading-relaxed font-mono text-slate-100">
                          <code>{topic.code_example.code}</code>
                        </pre>

                        {topic.code_example.output && (
                          <div className="border-t border-slate-800 bg-slate-950/60 px-4 py-3">
                            <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-400 mb-1">
                              <Terminal className="size-3" />
                              <span>Output / Expected Result</span>
                            </div>
                            <pre className="overflow-x-auto text-xs font-mono text-emerald-200 whitespace-pre-wrap">
                              {topic.code_example.output}
                            </pre>
                          </div>
                        )}
                      </div>

                      {/* Complexity / Syntax Highlight */}
                      <div className="rounded-lg border border-[#dec9a5] bg-[#FFFDF8] px-4 py-2.5 text-xs text-[#082046]">
                        <span className="font-bold text-[#76562d]">Syntax / Complexity Note: </span>
                        <span className="font-medium">{topic.complexity_or_syntax}</span>
                      </div>

                      {/* Practice Interview Questions */}
                      {topic.practice_questions.length > 0 && (
                        <div className="space-y-2 pt-1">
                          <p className="text-xs font-bold uppercase tracking-wider text-[#76562d]">
                            Practice Questions ({topic.practice_questions.length})
                          </p>
                          <div className="space-y-2">
                            {topic.practice_questions.map((pq, qIdx) => {
                              const key = `${topic.slug}-${qIdx}`;
                              const open = Boolean(revealedAnswers[key]);
                              return (
                                <div
                                  key={key}
                                  className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5"
                                >
                                  <button
                                    type="button"
                                    onClick={() => toggleAnswer(key)}
                                    className="flex w-full items-center justify-between gap-3 text-left text-xs sm:text-sm font-semibold text-[#082046]"
                                  >
                                    <span>Q{qIdx + 1}: {pq.q}</span>
                                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0e7bf4] shrink-0">
                                      {open ? (
                                        <>
                                          Hide <ChevronUp className="size-3.5" />
                                        </>
                                      ) : (
                                        <>
                                          Answer <ChevronDown className="size-3.5" />
                                        </>
                                      )}
                                    </span>
                                  </button>
                                  {open && (
                                    <p className="mt-2 border-t border-slate-200/80 pt-2 text-xs sm:text-sm text-[#334a69] leading-relaxed">
                                      {pq.a}
                                    </p>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>

              {/* 5. Recommended Resources & Matching Careers */}
              <section
                id="resources"
                className="scroll-mt-24 rounded-xl border border-[#dec9a5] bg-white p-5 sm:p-6 shadow-2xs space-y-5"
              >
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <Briefcase className="size-4.5 text-[#0e7bf4]" />
                  <h2 className="text-lg font-bold text-[#082046]">
                    Practice Platforms &amp; Career Pathways
                  </h2>
                </div>

                <div className="space-y-2.5">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#76562d]">
                    Recommended Learning Resources
                  </p>
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {guide.resources.map((res) => (
                      <a
                        key={res.url + res.title}
                        href={res.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-[#FCFBF9] p-3 hover:border-[#0e7bf4] hover:bg-[#F8FBFF] transition-colors"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-[#082046]">{res.title}</p>
                          <div className="mt-1 flex items-center gap-1.5">
                            <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-slate-600">
                              {res.type}
                            </span>
                            <span
                              className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                                res.is_free ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                              }`}
                            >
                              {res.is_free ? 'Free' : 'Freemium / Paid'}
                            </span>
                          </div>
                        </div>
                        <ExternalLink className="size-3.5 text-slate-400 shrink-0" />
                      </a>
                    ))}
                  </div>
                </div>

                <div className="space-y-2.5 border-t border-slate-100 pt-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#76562d]">
                    Careers Using {guide.name}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {guide.linked_career_slugs.map((careerSlug) => {
                      const label = careerSlug
                        .split('-')
                        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
                        .join(' ');
                      return (
                        <Link
                          key={careerSlug}
                          href={`/career?q=${encodeURIComponent(label)}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#dec9a5] bg-[#f8f5ef] px-3 py-1.5 text-xs font-semibold text-[#082046] hover:bg-[#F4E8D1] transition-colors"
                        >
                          <span>{label}</span>
                          <ArrowRight className="size-3 text-[#76562d]" />
                        </Link>
                      );
                    })}
                  </div>
                </div>
              </section>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
