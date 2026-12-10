'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  Clock,
  Route,
  Search,
} from 'lucide-react';
import { SKILL_GUIDES } from '@/lib/skill-guides';
import { useSite } from '@/lib/site-context';
import { siteHref } from '@/lib/sites';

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
  const site = useSite();
  const href = (internal: string) => siteHref(site, internal);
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
    <div>
      <section className="border-y border-[#e5d0aa] bg-[#F4E8D1]">
        <div className="mx-auto max-w-[1360px] space-y-4 px-4 pt-8 pb-6 sm:pt-10 sm:pb-7 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-[#082046] sm:text-3xl">Skills</h1>
              <p className="mt-1 max-w-2xl text-sm text-[#435775]">
                Study guides for the skills employers and exams ask for: topics, examples and practice questions.
              </p>
            </div>
            <Link
              href={href('/career/roadmaps')}
              className="inline-flex min-h-9 shrink-0 items-center gap-2 self-start rounded-md border border-[#dec9a5] bg-[#f8f5ef] px-3.5 text-xs font-semibold text-[#082046] shadow-sm transition-colors hover:bg-[#ffffff]"
            >
              <Route className="size-4 text-[#76562d]" aria-hidden="true" /> Career roadmaps
            </Link>
          </div>

          <div className="relative max-w-2xl">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#76562d]" aria-hidden="true" />
            <input
              type="search"
              aria-label="Search skills"
              placeholder="Search skills or topics: DSA, SQL, joins, pointers, OS…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-10 w-full rounded-md border border-[#dec9a5] bg-[#ffffff] pl-9 pr-4 text-sm text-[#082046] placeholder:text-[#536780]/70 focus:border-[#082046] focus:outline-none"
            />
          </div>

          <nav aria-label="Skill areas" className="flex gap-2 overflow-x-auto pt-1 scrollbar-none">
            {DOMAIN_GROUPS.map((dom) => (
              <button
                key={dom.id}
                type="button"
                onClick={() => setSelectedDomain(dom.id)}
                aria-pressed={selectedDomain === dom.id}
                className={`min-h-9 shrink-0 rounded-md border px-3.5 text-xs font-medium transition-colors ${
                  selectedDomain === dom.id
                    ? 'border-[#082046] bg-[#082046] text-[#ffffff]'
                    : 'border-[#dec9a5] bg-[#f8f5ef] text-[#243b5b] hover:bg-[#ffffff]'
                }`}
              >
                {dom.label}
              </button>
            ))}
          </nav>
        </div>
      </section>

      <div className="bg-[#F2F1ED]">
        <div className="mx-auto max-w-[1360px] space-y-5 px-4 py-6 pb-12 sm:px-6 lg:px-8">
          <p className="text-sm text-[#536780]">
            {filteredSkills.length} {filteredSkills.length === 1 ? 'skill' : 'skills'}
            {searchQuery.trim() ? ` for “${searchQuery.trim()}”` : ''}
          </p>

          {filteredSkills.length === 0 ? (
            <div className="rounded-md border border-[#dec9a5] bg-[#f8f5ef] p-6">
              <h2 className="font-semibold text-[#082046]">No skills match that search.</h2>
              <p className="mt-1 text-sm text-[#536780]">Try a shorter word, or pick “All” above.</p>
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {filteredSkills.map((skill) => (
                <div
                  key={skill.slug}
                  className="flex flex-col justify-between space-y-4 rounded-md border border-[#dec9a5] bg-[#ffffff] p-5 transition-colors hover:border-[#76562d]"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2 text-xs">
                      <span className="text-[#536780]">{skill.domain}</span>
                      <span className="font-semibold text-[#76562d]">{skill.demand}</span>
                    </div>

                    {skill.hasGuide ? (
                      <Link
                        href={href(`/career/skills/${skill.slug}`)}
                        className="block text-lg font-bold leading-snug text-[#082046] transition-colors hover:text-[#0e7bf4]"
                      >
                        {skill.name}
                      </Link>
                    ) : (
                      <h3 className="text-lg font-bold leading-snug text-[#082046]">{skill.name}</h3>
                    )}

                    <p className="text-sm leading-relaxed text-[#536780] line-clamp-4">{skill.description}</p>

                    {skill.hasGuide && skill.topicsCount ? (
                      <p className="flex flex-wrap items-center gap-3 text-xs text-[#76562d]">
                        <span className="inline-flex items-center gap-1"><BookOpen className="size-3.5" aria-hidden="true" /> {skill.topicsCount} topics</span>
                        {skill.estimatedHours ? (
                          <span className="inline-flex items-center gap-1"><Clock className="size-3.5" aria-hidden="true" /> about {skill.estimatedHours} hours</span>
                        ) : null}
                      </p>
                    ) : null}

                    {skill.careers.length > 0 && (
                      <div className="space-y-1.5 border-t border-[#ebdcc0] pt-3">
                        <p className="text-xs font-semibold text-[#082046]">Useful for</p>
                        <div className="flex flex-wrap gap-1.5">
                          {skill.careers.map((c) => (
                            <span key={c} className="rounded border border-[#ebdcc0] bg-[#f8f5ef] px-2 py-0.5 text-xs text-[#243b5b]">
                              {c}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {skill.learningSource && (
                      <p className="text-xs text-[#536780]">
                        <span className="font-semibold text-[#082046]">Where to learn:</span> {skill.learningSource}
                      </p>
                    )}
                  </div>

                  <div className="border-t border-[#ebdcc0] pt-3">
                    <Link
                      href={skill.hasGuide ? href(`/career/skills/${skill.slug}`) : href(`/career?q=${encodeURIComponent(skill.name)}`)}
                      className="flex items-center justify-between text-xs font-semibold text-[#0e7bf4] hover:underline"
                    >
                      <span>{skill.hasGuide ? 'Open study guide' : 'Find careers that use this'}</span>
                      <ArrowRight className="size-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
