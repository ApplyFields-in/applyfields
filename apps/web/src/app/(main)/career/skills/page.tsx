'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  Clock,
  Lightbulb,
  Route,
  Search,
} from 'lucide-react';
import { SKILL_GUIDES } from '@/lib/skill-guides';

interface ExploreSkillCard {
  slug: string;
  name: string;
  domain: string;
  demand: 'Crucial' | 'High Growth' | 'Foundational';
  description: string;
  careers: string[];
  learningSource: string;
  topicsCount?: number;
  estimatedHours?: number;
  hasGuide: boolean;
  topicTitles?: string[];
}

const NON_TECH_SKILLS: ExploreSkillCard[] = [
  {
    slug: 'public-policy',
    name: 'Public Administration & Constitutional Law',
    domain: 'Civil Services & Governance',
    demand: 'Crucial',
    description:
      'Constitutional framework, parliamentary procedures, public governance ethics, and policy formulation.',
    careers: ['IAS Officer', 'IPS Officer', 'Public Policy Analyst'],
    learningSource: 'M. Laxmikanth Indian Polity, PRS Legislative Research',
    hasGuide: false,
  },
  {
    slug: 'quant-aptitude',
    name: 'Quantitative Aptitude & Data Interpretation',
    domain: 'Civil Services & Governance',
    demand: 'Foundational',
    description:
      'Mathematical problem solving, statistics, probability, and numerical reasoning tested in competitive government exams.',
    careers: ['SSC CGL Officer', 'Bank PO', 'RBI Grade B Officer'],
    learningSource: 'RS Aggarwal Quantitative Aptitude, Oliveboard',
    hasGuide: false,
  },
  {
    slug: 'financial-modeling',
    name: 'Financial Modeling & Valuation',
    domain: 'Finance & Markets',
    demand: 'High Growth',
    description:
      'Discounted cash flow, three-statement modeling, risk evaluation, and investment banking analysis.',
    careers: ['Investment Banker', 'Chartered Accountant', 'Financial Analyst'],
    learningSource: 'CFI Financial Modeling, Zerodha Varsity',
    hasGuide: false,
  },
  {
    slug: 'clinical-medicine',
    name: 'Clinical Diagnostics & Patient Care',
    domain: 'Healthcare & Medicine',
    demand: 'Crucial',
    description:
      'Differential diagnosis, pathology evaluation, pharmacological therapy, and emergency care.',
    careers: ['Physician (MBBS)', 'Surgeon', 'Clinical Researcher'],
    learningSource: 'Harrison’s Principles of Internal Medicine, Marrow',
    hasGuide: false,
  },
];

function formatCareerLabel(slug: string): string {
  return slug
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

const ALL_SKILLS: ExploreSkillCard[] = [
  ...SKILL_GUIDES.map((g) => ({
    slug: g.slug,
    name: g.name,
    domain: g.domain,
    demand: g.demand,
    description: g.short_description,
    careers: g.linked_career_slugs.slice(0, 3).map(formatCareerLabel),
    learningSource: g.resources
      .slice(0, 2)
      .map((r) => r.title)
      .join(', '),
    topicsCount: g.topics.length,
    estimatedHours: g.topics.reduce((acc, t) => acc + (t.estimated_hours || 0), 0),
    hasGuide: true,
    topicTitles: g.topics.map((t) => t.title),
  })),
  ...NON_TECH_SKILLS,
];

const DOMAIN_GROUPS: Array<{ id: string; label: string; matches?: string[] }> = [
  { id: 'all', label: 'All Domains' },
  { id: 'Computer Science', label: 'Computer Science' },
  { id: 'Programming', label: 'Programming' },
  {
    id: 'Software Development',
    label: 'Web, Mobile & 3D',
    matches: ['Software Development', 'Web Development and Graphics', 'Software Engineering Tools'],
  },
  {
    id: 'Artificial Intelligence',
    label: 'AI, ML & Data',
    matches: ['Artificial Intelligence', 'Data and Analytics', 'AI Infrastructure'],
  },
  {
    id: 'Cloud and Infrastructure',
    label: 'Cloud, DevOps & Security',
    matches: ['Cloud and Infrastructure', 'Tech & Software'],
  },
  {
    id: 'Civil Services & Governance',
    label: 'UPSC, IFoS & State PSC',
    matches: [
      'Civil Services & Governance',
      'Civil Services Examination',
      'Forest and Environmental Services',
      'State Public Administration',
    ],
  },
  {
    id: 'Government & Banking Exams',
    label: 'SSC, RRB & Banking',
    matches: [
      'Central Government Recruitment',
      'Railway Recruitment',
      'Railway Technical Recruitment',
      'Banking Recruitment',
      'Central Banking and Financial Regulation',
    ],
  },
  {
    id: 'Defence, Police & Teaching',
    label: 'Defence, Police & Teaching',
    matches: [
      'Defence Officer Entry',
      'Defence Recruitment',
      'Police Recruitment and Public Safety',
      'Teaching and Higher Education',
    ],
  },
  { id: 'Finance & Markets', label: 'Finance & Banking' },
  { id: 'Healthcare & Medicine', label: 'Healthcare' },
];

export default function SkillsPage() {
  const [selectedDomain, setSelectedDomain] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredSkills = useMemo(
    () =>
      ALL_SKILLS.filter((skill) => {
        if (selectedDomain !== 'all') {
          const activeGroup = DOMAIN_GROUPS.find((d) => d.id === selectedDomain);
          const allowed = activeGroup?.matches ?? [selectedDomain];
          if (!allowed.includes(skill.domain)) return false;
        }
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          return (
            skill.name.toLowerCase().includes(q) ||
            skill.slug.toLowerCase().includes(q) ||
            skill.description.toLowerCase().includes(q) ||
            skill.careers.some((c) => c.toLowerCase().includes(q)) ||
            Boolean(skill.topicTitles?.some((t) => t.toLowerCase().includes(q)))
          );
        }
        return true;
      }),
    [selectedDomain, searchQuery],
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#0e7bf4]">
            <Lightbulb className="size-4" />
            <span>Career Mode · Skills &amp; Study Guides</span>
          </div>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#082046] sm:text-3xl">
            Skills Explorer
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-[#435775]">
            Open structured study guides with importance, core types, topic breakdowns, code &amp; SQL examples, and interview practice questions.
          </p>
        </div>

        <div>
          <Link
            href="/career/roadmaps"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#082046] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#061835]"
          >
            <Route className="size-4 text-[#0e7bf4]" /> View Career Roadmaps
          </Link>
        </div>
      </div>

      {/* Search & Domain Filter */}
      <div className="rounded-2xl border border-[#c4d2e3] bg-white p-5 shadow-sm space-y-4">
        <div className="flex flex-col gap-3">
          <div className="flex items-center rounded-xl border border-[#c4d2e3] bg-[#F8FBFF] px-4 py-2.5">
            <Search className="mr-3 size-4 text-[#536780]" />
            <input
              type="text"
              placeholder="Search skills, topics (e.g. DSA, SQL, Joins, Pointers, OS), or careers..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-transparent text-sm text-[#082046] outline-none placeholder:text-[#71839b]"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {DOMAIN_GROUPS.map((dom) => (
              <button
                key={dom.id}
                type="button"
                onClick={() => setSelectedDomain(dom.id)}
                className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  selectedDomain === dom.id
                    ? 'bg-[#082046] text-white shadow-sm'
                    : 'bg-[#F0F4F8] text-[#435775] hover:bg-[#e2eaf4] hover:text-[#082046]'
                }`}
              >
                {dom.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Skills Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filteredSkills.map((skill) => {
          const demandColor =
            skill.demand === 'Crucial'
              ? 'bg-rose-100 text-rose-800 border-rose-200'
              : skill.demand === 'High Growth'
                ? 'bg-blue-100 text-blue-800 border-blue-200'
                : 'bg-emerald-100 text-emerald-800 border-emerald-200';

          return (
            <div
              key={skill.slug}
              className="rounded-2xl border border-[#c4d2e3] bg-white p-6 shadow-sm transition hover:border-[#0e7bf4]/60 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#536780]">
                    {skill.domain}
                  </span>
                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${demandColor}`}
                  >
                    {skill.demand}
                  </span>
                </div>

                {skill.hasGuide ? (
                  <Link
                    href={`/career/skills/${skill.slug}`}
                    className="block text-lg font-bold text-[#082046] hover:text-[#0e7bf4] leading-snug transition-colors"
                  >
                    {skill.name}
                  </Link>
                ) : (
                  <h3 className="text-lg font-bold text-[#082046] leading-snug">{skill.name}</h3>
                )}

                <p className="text-xs text-[#536780] leading-relaxed">{skill.description}</p>

                {skill.hasGuide && skill.topicsCount ? (
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-[#082046]">
                    <span className="inline-flex items-center gap-1 rounded-md bg-[#F4E8D1]/70 border border-[#dec9a5] px-2 py-0.5 text-[#76562d]">
                      <BookOpen className="size-3" /> {skill.topicsCount} Topics
                    </span>
                    {skill.estimatedHours ? (
                      <span className="inline-flex items-center gap-1 rounded-md bg-[#F0F4F8] px-2 py-0.5 text-[#435775]">
                        <Clock className="size-3" /> ~{skill.estimatedHours} hrs
                      </span>
                    ) : null}
                  </div>
                ) : null}

                <div className="border-t border-slate-100 pt-3 space-y-1.5">
                  <span className="text-[11px] font-semibold text-[#082046]">
                    Direct Career Pathways:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {skill.careers.map((c) => (
                      <span
                        key={c}
                        className="rounded-md bg-[#F0F4F8] px-2 py-0.5 text-[11px] font-medium text-[#243b5b]"
                      >
                        {c}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="text-[11px] text-[#536780] bg-[#F8FBFF] border border-[#dce7f3] rounded-lg p-2.5">
                  <strong>Recommended Source:</strong> {skill.learningSource}
                </div>
              </div>

              <div className="border-t border-slate-100 pt-3">
                {skill.hasGuide ? (
                  <Link
                    href={`/career/skills/${skill.slug}`}
                    className="flex items-center justify-between text-xs font-bold text-[#0e7bf4] hover:underline"
                  >
                    <span>Open study guide &amp; examples</span>
                    <ArrowRight className="size-3.5" />
                  </Link>
                ) : (
                  <Link
                    href={`/career?q=${encodeURIComponent(skill.name)}`}
                    className="flex items-center justify-between text-xs font-semibold text-[#0e7bf4] hover:underline"
                  >
                    <span>Explore matching careers</span>
                    <ArrowRight className="size-3.5" />
                  </Link>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
