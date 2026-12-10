'use client';

import { useEffect, useState } from 'react';
import type { CareerSummary, UserCareerProfile } from '@applyfields/types';
import { cn } from '@applyfields/ui';
import { useSite } from '@/lib/site-context';
import { siteHref } from '@/lib/sites';
import {
  ArrowRight,
  BookOpen,
  Check,
  Compass,
  GraduationCap,
  Layers,
  Lightbulb,
  Save,
  Target,
} from 'lucide-react';
import Link from 'next/link';
import { apiGet, apiPost } from '@/lib/api';
import { Spinner } from '@applyfields/ui';

const EDUCATION_STAGES = [
  '10th Grade / Secondary School',
  '12th Grade / Higher Secondary (Science)',
  '12th Grade / Higher Secondary (Commerce)',
  '12th Grade / Higher Secondary (Arts)',
  'Undergraduate (B.Tech / B.E. / BCA)',
  'Undergraduate (B.Sc / Medical / Allied)',
  'Undergraduate (B.Com / BBA / Finance)',
  'Undergraduate (BA / Humanities / Law)',
  'Postgraduate / Master’s Degree',
  'Early Working Professional',
];

const POPULAR_INTERESTS = [
  'Software Development',
  'Artificial Intelligence & ML',
  'Civil Services & Governance',
  'Defense & Armed Forces',
  'Medicine & Healthcare',
  'Banking & Investment',
  'Commercial Aviation & Piloting',
  'Data Science & Analytics',
  'Product Design & UI/UX',
  'Public Administration',
  'Cybersecurity',
  'Renewable Energy',
];

const SKILLS_LIST = [
  'Problem Solving',
  'Coding & Algorithms',
  'Analytical Thinking',
  'Leadership & Command',
  'Public Policy',
  'Quantitative Aptitude',
  'Logical Reasoning',
  'Patient Care',
  'Physical Fitness & Discipline',
  'Communication & Debate',
  'Financial Modeling',
  'System Architecture',
];

const DIRECTIONS = [
  { id: 'govt', label: 'Government & Public Service', desc: 'Stability, nation-building, administrative prestige' },
  { id: 'tech', label: 'High-Growth Tech & Startups', desc: 'Global scale, innovation, high earning velocity' },
  { id: 'defense', label: 'National Defense & Armed Forces', desc: 'Patriotism, discipline, operational leadership' },
  { id: 'finance', label: 'Banking & Financial Markets', desc: 'Wealth creation, economics, strategic advisory' },
  { id: 'healthcare', label: 'Clinical Medicine & Healthcare', desc: 'Saving lives, specialized clinical excellence' },
];

export default function CareerProfilePage() {
  const site = useSite();
  const href = (internal: string) => siteHref(site, internal);
  const [stage, setStage] = useState(EDUCATION_STAGES[4]);
  const [selectedInterests, setSelectedInterests] = useState<string[]>([
    'Software Development',
    'Artificial Intelligence & ML',
  ]);
  const [selectedSkills, setSelectedSkills] = useState<string[]>([
    'Problem Solving',
    'Coding & Algorithms',
  ]);
  const [preferredDirection, setPreferredDirection] = useState('tech');
  const [goal, setGoal] = useState('Become a Principal Engineer or Technology Leader');
  const [recommendations, setRecommendations] = useState<CareerSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const [prof, recs] = await Promise.all([
          apiGet<UserCareerProfile>('/career/profile/me'),
          apiGet<CareerSummary[]>('/career/recommendations'),
        ]);

        if (prof) {
          if (prof.education_stage) setStage(prof.education_stage);
          if (prof.interests && prof.interests.length > 0) setSelectedInterests(prof.interests);
          if (prof.skills && prof.skills.length > 0) setSelectedSkills(prof.skills);
          if (prof.preferred_direction) setPreferredDirection(prof.preferred_direction);
          if (prof.goals) setGoal(prof.goals);
        }

        if (recs && recs.length > 0) {
          setRecommendations(recs);
        }
      } catch (err) {
        console.error('Error loading career profile:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const toggleInterest = (item: string) => {
    setSelectedInterests((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item],
    );
  };

  const toggleSkill = (item: string) => {
    setSelectedSkills((prev) =>
      prev.includes(item) ? prev.filter((s) => s !== item) : [...prev, item],
    );
  };

  const handleSave = async () => {
    setSaving(true);
    setSavedSuccess(false);
    try {
      await apiPost('/career/profile/me', {
        education_stage: stage,
        current_qualification: stage,
        subjects: [],
        interests: selectedInterests,
        skills: selectedSkills,
        career_interests: selectedInterests,
        goals: goal,
        preferred_direction: preferredDirection,
      });

      // Refresh recommendations
      const recs = await apiGet<CareerSummary[]>('/career/recommendations');
      if (recs) setRecommendations(recs);

      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 4000);
    } catch (err) {
      console.error('Failed to save career profile:', err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <section className="border-y border-[#e5d0aa] bg-[#F4E8D1]">
        <div className="mx-auto max-w-[1360px] px-4 pt-8 pb-6 sm:pt-10 sm:pb-7 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-[#082046] sm:text-3xl">Your Career Profile</h1>
              <p className="mt-1 max-w-2xl text-sm text-[#435775]">
                Tell us where you study, what you like and where you want to go. We use it to suggest careers and roadmaps.
              </p>
            </div>
            <Link
              href={href('/career')}
              className="inline-flex min-h-9 shrink-0 items-center gap-2 self-start rounded-md border border-[#dec9a5] bg-[#f8f5ef] px-3.5 text-xs font-semibold text-[#082046] shadow-sm transition-colors hover:bg-[#ffffff]"
            >
              <Compass className="size-4 text-[#76562d]" aria-hidden="true" /> Explore careers
            </Link>
          </div>
        </div>
      </section>

      <div className="bg-[#F2F1ED]">
      <div className="mx-auto max-w-[1360px] px-4 py-6 pb-12 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-3">
        {/* Left 2 Cols: Form */}
        <div className="space-y-6 lg:col-span-2">
          {/* Education Stage */}
          <div className="rounded-md border border-[#dec9a5] bg-[#ffffff] p-6">
            <div className="flex items-center gap-2 text-[#082046]">
              <GraduationCap className="size-5" />
              <h2 className="text-lg font-bold">1. Current Education Stage</h2>
            </div>
            <p className="mt-1 text-xs text-[#536780]">
              Select where you currently stand in your academic journey.
            </p>

            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {EDUCATION_STAGES.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStage(s)}
                  className={cn(
                    'flex items-center justify-between rounded-md border p-3 text-left text-xs font-semibold transition-all',
                    stage === s
                      ? 'border-[#082046] bg-[#F4E8D1] text-[#082046]'
                      : 'border-[#ebdcc0] bg-[#f8f5ef] text-[#334a69] hover:border-[#dec9a5] hover:bg-[#f8f5ef]',
                  )}
                >
                  <span>{s}</span>
                  {stage === s && <Check className="size-4 text-[#082046] shrink-0" />}
                </button>
              ))}
            </div>
          </div>

          {/* Interests */}
          <div className="rounded-md border border-[#dec9a5] bg-[#ffffff] p-6">
            <div className="flex items-center gap-2 text-[#082046]">
              <Lightbulb className="size-5" />
              <h2 className="text-lg font-bold">2. Fields of Interest</h2>
            </div>
            <p className="mt-1 text-xs text-[#536780]">
              Pick areas you are genuinely enthusiastic to explore or work in.
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              {POPULAR_INTERESTS.map((item) => {
                const active = selectedInterests.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleInterest(item)}
                    className={cn(
                      'clay-press rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors',
                      active
                        ? 'bg-[#082046] text-[#ffffff]'
                        : 'bg-[#f8f5ef] text-[#334a69] hover:bg-[#F4E8D1] border border-[#ebdcc0]',
                    )}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Skills */}
          <div className="rounded-md border border-[#dec9a5] bg-[#ffffff] p-6">
            <div className="flex items-center gap-2 text-[#082046]">
              <Layers className="size-5" />
              <h2 className="text-lg font-bold">3. Core Skills & Strengths</h2>
            </div>
            <p className="mt-1 text-xs text-[#536780]">
              What are your key problem-solving or domain aptitudes?
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              {SKILLS_LIST.map((item) => {
                const active = selectedSkills.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleSkill(item)}
                    className={cn(
                      'clay-press rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors',
                      active
                        ? 'bg-[#082046] text-[#ffffff]'
                        : 'bg-[#f8f5ef] text-[#334a69] hover:bg-[#F4E8D1] border border-[#ebdcc0]',
                    )}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Preferred Direction */}
          <div className="rounded-md border border-[#dec9a5] bg-[#ffffff] p-6">
            <div className="flex items-center gap-2 text-[#082046]">
              <Target className="size-5" />
              <h2 className="text-lg font-bold">4. Preferred Career Trajectory</h2>
            </div>
            <p className="mt-1 text-xs text-[#536780]">
              Choose the work culture and environment that aligns with your lifestyle goals.
            </p>

            <div className="mt-4 space-y-2.5">
              {DIRECTIONS.map((dir) => (
                <button
                  key={dir.id}
                  type="button"
                  onClick={() => setPreferredDirection(dir.id)}
                  className={cn(
                    'flex w-full items-start justify-between rounded-md border p-3.5 text-left transition-all',
                    preferredDirection === dir.id
                      ? 'border-[#082046] bg-[#F4E8D1]'
                      : 'border-[#ebdcc0] bg-[#f8f5ef] hover:border-[#dec9a5] hover:bg-[#f8f5ef]',
                  )}
                >
                  <div>
                    <h3 className="text-xs font-bold text-[#082046]">{dir.label}</h3>
                    <p className="mt-0.5 text-xs text-[#536780]">{dir.desc}</p>
                  </div>
                  {preferredDirection === dir.id && (
                    <Check className="size-4 text-[#082046] shrink-0 mt-0.5" />
                  )}
                </button>
              ))}
            </div>

            {/* Aspirations / Goal text */}
            <div className="mt-5">
              <label htmlFor="goal" className="block text-xs font-bold text-[#082046]">
                Specific Aspiration or Target Role
              </label>
              <input
                id="goal"
                type="text"
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                placeholder="e.g. Become an IAS Officer or Staff Engineer at a global tech firm"
                className="mt-1.5 w-full rounded-xl border border-[#dec9a5] bg-[#ffffff] px-3.5 py-2.5 text-sm text-[#082046] placeholder:text-[#536780]/70 focus:border-[#082046] focus:outline-none"
              />
            </div>
          </div>

          {/* Save Action */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#F4E8D1] p-4 border border-[#ebdcc0]">
            <div>
              <p className="text-xs font-bold text-[#082046]">Ready to update your guidance recommendations?</p>
              <p className="text-xs text-[#536780]">
                Saved preferences immediately shape your career suggestions and opportunity feed.
              </p>
            </div>
            <div className="flex items-center gap-2">
              {savedSuccess && (
                <span className="text-xs font-bold text-[#082046] flex items-center gap-1">
                  <Check className="size-3.5" /> Saved!
                </span>
              )}
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className={'inline-flex min-h-10 items-center gap-2 rounded-md bg-[#082046] px-4 text-sm font-semibold text-[#ffffff] hover:bg-[#0c2e63] disabled:opacity-50'}
              >
                {saving ? (
                  <>
                    <Spinner size={16} /> Saving...
                  </>
                ) : (
                  <>
                    <Save className="size-4" /> Save Profile
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Right Col: Live Matched Careers */}
        <div className="space-y-6">
          <div className="rounded-md border border-[#dec9a5] bg-[#ffffff] p-6 sticky top-24">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-[#082046]">
                <h3 className="text-base font-bold">Recommended For You</h3>
              </div>
              <span className="rounded bg-[#082046] px-1.5 py-0.5 text-[10px] font-semibold text-[#ffffff]">
                {recommendations.length} Matches
              </span>
            </div>

            <p className="mt-2 text-xs text-[#536780]">
              Careers matched dynamically with your interests and strengths:
            </p>

            {loading ? (
              <div className="mt-8 flex justify-center py-6">
                <Spinner size={24} className="text-[#536780]" />
              </div>
            ) : recommendations.length === 0 ? (
              <p className="mt-6 text-center text-xs text-[#536780] py-6">
                No matching careers found yet. Try selecting more interests.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {recommendations.slice(0, 5).map((rec) => (
                  <Link
                    key={rec.id}
                    href={`/career/${rec.slug}`}
                    className="group block rounded-xl border border-[#ebdcc0] bg-[#ffffff] p-3.5 transition-all hover:border-[#76562d] hover:bg-[#f8f5ef] hover:"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="text-xs font-bold text-[#082046] group-hover:underline">
                        {rec.title}
                      </h4>
                      <span className="rounded border border-[#dec9a5] bg-[#F4E8D1] px-1.5 py-0.5 text-[10px] font-semibold text-[#76562d]">
                        {rec.category_name}
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-2 text-[11px] text-[#536780]">
                      {rec.summary}
                    </p>
                    <div className="mt-2.5 flex items-center justify-between text-[11px] text-[#536780]">
                      <span className="flex items-center gap-1 font-medium">
                        <BookOpen className="size-3 text-[#536780]" />
                        {rec.resources_count} Learning resources
                      </span>
                      <span className="flex items-center gap-0.5 text-[#082046] font-semibold group-hover:translate-x-0.5 transition-transform">
                        Explore <ArrowRight className="size-3" />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}

            <div className="mt-6 border-t border-[#ebdcc0] pt-4">
              <Link
                href="/career"
                className="flex items-center justify-center gap-1.5 text-xs font-bold text-[#082046] hover:underline"
              >
                Browse all career paths <ArrowRight className="size-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
      </div>
      </div>
    </div>
  );
}
