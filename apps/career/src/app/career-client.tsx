'use client';

import { useEffect, useRef, useState } from 'react';
import { BoyArt } from '@applyfields/ui';
import Link from 'next/link';
import { Search, X } from 'lucide-react';
import { apiGet } from '@/lib/api';
import type { CareerCategory, CareerDetail, CareerSummary } from '@applyfields/types';
import { useLanguage } from '@/lib/i18n/language-context';
import { MAIN_WEB_URL } from '@/lib/urls';

const CATEGORY_NAMES_LOCALE: Record<string, { te: string; hi: string }> = {
  'software-technology': { te: 'సాఫ్ట్‌వేర్ & టెక్నాలజీ', hi: 'सॉफ्टवेयर और प्रौद्योगिकी' },
  'civil-services-governance': { te: 'సివిల్ సర్వీసెస్ & పాలన', hi: 'सिविल सेवा और शासन' },
  'defense-armed-forces': { te: 'రక్షణ & సాయుధ దళాలు', hi: 'रक्षा और सशस्त्र बल' },
  'medicine-healthcare': { te: 'వైద్యం & ఆరోగ్య సంరక్షణ', hi: 'चिकित्सा और स्वास्थ्य सेवा' },
  'banking-finance': { te: 'బ్యాంకింగ్ & ఫైనాన్స్', hi: 'बैंकिंग और वित्त' },
  'aviation-aerospace': { te: 'ఏవియేషన్ & ఏరోస్పేస్', hi: 'विमानन और एयरोस्पेस' },
  'teaching-education': { te: 'బోధన & విద్య', hi: 'शिक्षण और शिक्षा' },
  'law-judiciary': { te: 'చట్టం & న్యాయవ్యవస్థ', hi: 'कानून और न्यायपालिका' },
  'agriculture-farming': { te: 'వ్యవసాయం & వ్యవసాయ శాస్త్రం', hi: 'कृषि और खेती' },
};

export interface CareerInitial {
  categories: CareerCategory[] | null;
  /** The category the server loaded (from ?category=); defaults to the first. */
  category?: string;
  careers: CareerSummary[] | null;
  detail: CareerDetail | null;
}

/** The server page loads the first category, its careers and the first career; later picks load here. */
export function CareerClient({ initial }: { initial: CareerInitial }) {
  const { t, language } = useLanguage();
  const categories = initial.categories ?? [];
  const [selectedCategory, setSelectedCategory] = useState(initial.category ?? categories[0]?.slug ?? '');
  const [careers, setCareers] = useState<CareerSummary[]>(initial.careers ?? []);
  const [activeCareer, setActiveCareer] = useState<CareerSummary | null>(initial.careers?.[0] ?? null);
  const [careerDetail, setCareerDetail] = useState<CareerDetail | null>(initial.detail);
  const [loadingCareers, setLoadingCareers] = useState(false);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [apiUnavailable, setApiUnavailable] = useState(initial.categories === null || initial.careers === null);
  // What is already on screen, so the first render doesn't fetch it again
  const shownCategory = useRef(selectedCategory);
  const shownCareer = useRef(activeCareer?.slug);

  const getCategoryName = (category: CareerCategory | undefined) => {
    if (!category) return '';
    if (language !== 'en') {
      const match = CATEGORY_NAMES_LOCALE[category.slug]?.[language as 'te' | 'hi'];
      if (match) return match;
    }
    return category.name;
  };

  const getCategoryNameByString = (rawName: string) => {
    if (language === 'en') return rawName;
    const cat = categories.find((c) => c.name === rawName);
    if (cat) return getCategoryName(cat);
    for (const key of Object.keys(CATEGORY_NAMES_LOCALE)) {
      if (rawName.toLowerCase().includes(key.replace(/-/g, ' '))) {
        return CATEGORY_NAMES_LOCALE[key][language as 'te' | 'hi'];
      }
    }
    return rawName;
  };

  // "Find a career": searches every category (GET /career?q=); empty query goes back to the chosen category.
  const [query, setQuery] = useState('');
  const [searched, setSearched] = useState('');
  const [results, setResults] = useState<CareerSummary[] | null>(null);

  useEffect(() => {
    if (!searched) return;
    let cancelled = false;
    apiGet<CareerSummary[]>(`/career?q=${encodeURIComponent(searched)}`).then((result) => {
      if (cancelled) return;
      setResults(result ?? []);
      setActiveCareer(result?.[0] ?? null);
    });
    return () => { cancelled = true; };
  }, [searched]);

  // /explore?q=… (e.g. from a skill's "Find careers that use this") opens with that search.
  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      const q = new URLSearchParams(window.location.search).get('q')?.trim();
      if (!cancelled && q) { setQuery(q); setSearched(q); }
    });
    return () => { cancelled = true; };
  }, []);

  const clearSearch = () => {
    setQuery('');
    setSearched('');
    setResults(null);
    setActiveCareer(careers[0] ?? null);
  };
  const searching = Boolean(searched);
  const listed = searching ? (results ?? []) : careers;
  const shownCategories = categories.filter((category) => (category.careers_count ?? 0) > 0);

  useEffect(() => {
    if (selectedCategory === shownCategory.current) return;
    shownCategory.current = selectedCategory;
    let cancelled = false;
    setLoadingCareers(true);
    setCareers([]);
    setActiveCareer(null);
    setCareerDetail(null);
    const query = selectedCategory ? `?category=${encodeURIComponent(selectedCategory)}` : '';
    apiGet<CareerSummary[]>(`/career${query}`).then((result) => {
      if (cancelled) return;
      setCareers(result ?? []);
      setActiveCareer(result?.[0] ?? null);
      setApiUnavailable((previous) => previous || result === null);
      setLoadingCareers(false);
    });
    return () => { cancelled = true; };
  }, [selectedCategory]);

  useEffect(() => {
    if (!activeCareer || activeCareer.slug === shownCareer.current) return;
    shownCareer.current = activeCareer.slug;
    let cancelled = false;
    setLoadingDetail(true);
    setCareerDetail(null);
    apiGet<CareerDetail>(`/career/${encodeURIComponent(activeCareer.slug)}`).then((result) => {
      if (cancelled) return;
      setCareerDetail(result);
      setApiUnavailable((previous) => previous || result === null);
      setLoadingDetail(false);
    });
    return () => { cancelled = true; };
  }, [activeCareer]);

  return (
    <div>
      <section className="border-b border-[#f0e3cb] bg-[#F9EFDC]">
        <div className="mx-auto max-w-[1360px] space-y-4 px-4 pt-8 pb-6 sm:pt-10 sm:pb-7 sm:px-6 lg:px-8">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-[#082046] sm:text-[40px] sm:leading-tight">{t('career_page_title')}</h1>
            <p className="mt-1 text-sm text-[#435775]">{t('career_page_subtitle')}</p>
          </div>

          <form
            role="search"
            onSubmit={(e) => { e.preventDefault(); const q = query.trim(); if (q) setSearched(q); else clearSearch(); }}
            className="flex max-w-2xl items-center gap-2"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#76562d]" aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label={t('career_search_label', 'Find a career')}
                placeholder={t('career_search_placeholder', 'Find a career: pilot, teacher, data analyst…')}
                className="h-10 w-full rounded-2xl border border-[#f0e3cb] bg-white pl-9 pr-4 text-sm text-[#082046] placeholder:text-[#536780]/70 focus:border-[#082046] focus:outline-none"
              />
            </div>
            <button type="submit" className="inline-flex h-10 items-center rounded-lg bg-[#082046] px-4 text-sm font-semibold text-[#ffffff] hover:bg-[#0c2e63]">
              {t('career_search_btn', 'Search')}
            </button>
          </form>

          {shownCategories.length > 0 && (
            <nav aria-label="Career categories" className="flex gap-2 overflow-x-auto pt-1 scrollbar-none">
              {shownCategories.map((category) => {
                const on = !searching && selectedCategory === category.slug;
                return (
                  <button
                    key={category.id}
                    type="button"
                    onClick={() => { clearSearch(); setSelectedCategory(category.slug); }}
                    aria-pressed={on}
                    className={`min-h-9 shrink-0 rounded-lg border px-3.5 text-xs font-medium transition-colors ${on ? 'border-[#082046] bg-[#082046] text-[#ffffff]' : 'border-[#dec9a5] bg-[#f8f5ef] text-[#243b5b] hover:bg-[#ffffff]'}`}
                  >
                    {getCategoryName(category)}<span className="ml-1.5 opacity-70">{category.careers_count}</span>
                  </button>
                );
              })}
            </nav>
          )}
        </div>
      </section>

      <div className="bg-[#FBF8F2]">
        <div className="mx-auto max-w-[1360px] space-y-5 px-4 py-6 pb-12 sm:px-6 lg:px-8">
          {/* Start from where the student is: roadmaps filtered by stage */}
          <nav aria-label="Roadmaps by stage" className="flex flex-wrap items-center gap-2 rounded-lg border border-[#dec9a5] bg-[#f8f5ef] px-4 py-3">
            <span className="mr-1 text-sm font-semibold text-[#082046]">{t('career_stage_q', 'Where are you now?')}</span>
            {[
              ['school', t('career_stage_school', 'In school (Class 10 to 12)')],
              ['college', t('career_stage_college', 'In college')],
              ['early_career', t('career_stage_job', 'Looking for my first job')],
            ].map(([stage, text]) => (
              <Link key={stage} href={`/roadmaps?stage=${stage}`} className="rounded-2xl border border-[#f0e3cb] bg-white px-3 py-1.5 text-xs font-medium text-[#243b5b] transition-colors hover:border-[#76562d] hover:text-[#082046]">
                {text}
              </Link>
            ))}
            <Link href={'/guidance'} className="ml-auto text-xs font-semibold text-[#0e7bf4] hover:underline">
              {t('career_stage_unsure', 'Not sure? Ask career guidance')}
            </Link>
          </nav>

          {searching && (
            <p className="flex flex-wrap items-center gap-2 text-sm text-[#435775]">
              {results === null ? t('career_searching', 'Searching…') : `${results.length} ${results.length === 1 ? 'career' : 'careers'} for “${searched}”`}
              <button type="button" onClick={clearSearch} className="inline-flex items-center gap-1 text-xs font-semibold text-[#76562d] hover:text-[#082046]">
                <X className="size-3.5" aria-hidden="true" /> {t('career_search_clear', 'Clear search')}
              </button>
            </p>
          )}

          {loadingCareers || (searching && results === null) ? (
            <p className="rounded-lg border border-[#dec9a5] bg-[#f8f5ef] p-6 text-sm text-[#536780]">{t('career_loading', 'Loading careers…')}</p>
          ) : listed.length === 0 ? (
            <div className="rounded-lg border border-[#dec9a5] bg-[#f8f5ef] p-6 text-center">
              {apiUnavailable && !searching ? <BoyArt pose="page-error" /> : <BoyArt pose="no-results" />}
              <h2 className="mt-3 font-semibold text-[#082046]">
                {searching ? `No careers match “${searched}”.` : apiUnavailable ? 'Career information is unavailable right now.' : 'No careers published in this category yet.'}
              </h2>
              <p className="mt-1 text-sm text-[#536780]">{searching ? 'Try a shorter word, like “engineer” or “doctor”.' : 'Try another category or return later.'}</p>
            </div>
          ) : (
            <section className="grid items-start gap-5 lg:grid-cols-[240px_minmax(0,1fr)]">
              <aside>
                <p className="mb-2 px-1 text-xs font-semibold text-[#76562d]">
                  {searching ? t('career_label_results', 'Results') : `${getCategoryName(categories.find((category) => category.slug === selectedCategory))} ${t('career_label_careers_suffix', 'careers')}`}
                </p>
                <ul className="overflow-hidden rounded-lg border border-[#dec9a5] bg-[#f8f5ef]">
                  {listed.map((career) => {
                    const on = activeCareer?.id === career.id;
                    return (
                      <li key={career.id}>
                        <button
                          type="button"
                          onClick={() => setActiveCareer(career)}
                          aria-pressed={on}
                          className={`min-h-11 w-full border-b border-[#ebdcc0] px-4 py-2 text-left text-sm last:border-0 ${on ? 'bg-[#ffffff] font-semibold text-[#082046] shadow-[inset_3px_0_0_#76562d]' : 'text-[#334a69] hover:bg-[#ffffff]'}`}
                        >
                          {career.title}
                          {searching && <span className="block text-xs font-normal text-[#536780]">{getCategoryNameByString(career.category_name)}</span>}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </aside>

              <article className="overflow-hidden rounded-2xl border border-[#f0e3cb] bg-white">
                {activeCareer && <>
                  <header className="flex flex-wrap items-start justify-between gap-4 border-b border-[#ebdcc0] bg-[#f8f5ef] p-5 sm:p-6">
                    <div className="min-w-0">
                      <span className="rounded border border-[#dec9a5] bg-[#F4E8D1] px-2 py-0.5 text-[11px] font-medium text-[#76562d]">
                        {getCategoryNameByString(activeCareer.category_name)}
                      </span>
                      <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#082046]">{activeCareer.title}</h2>
                      <p className="mt-1 text-sm text-[#536780]">{[activeCareer.salary_text, activeCareer.outlook_text].filter(Boolean).join(' · ')}</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Link href={`/roadmaps?career=${encodeURIComponent(activeCareer.slug)}`} className="inline-flex min-h-10 items-center rounded-lg bg-[#082046] px-4 text-sm font-semibold text-[#ffffff] hover:bg-[#0c2e63]">
                        {t('career_btn_explore_roadmap', 'Explore roadmap')}
                      </Link>
                      <Link href={`/${encodeURIComponent(activeCareer.slug)}`} className="inline-flex min-h-10 items-center rounded-2xl border border-[#f0e3cb] bg-white px-4 text-sm font-semibold text-[#082046] hover:bg-[#F4E8D1]">
                        {t('career_btn_full_page', 'Full details')}
                      </Link>
                    </div>
                  </header>

                  <div className="grid gap-5 border-b border-[#ebdcc0] p-5 md:grid-cols-3 sm:p-6">
                    <div><h3 className="mb-2 text-xs font-semibold text-[#76562d]">{t('career_sec_what_you_do', 'What you do')}</h3><p className="text-sm leading-relaxed text-[#334a69]">{careerDetail?.what_it_involves || activeCareer.summary}</p></div>
                    <div><h3 className="mb-2 text-xs font-semibold text-[#76562d]">{t('career_sec_education', 'Education')}</h3><p className="whitespace-pre-line text-sm leading-relaxed text-[#334a69]">{activeCareer.education_required}</p></div>
                    <div><h3 className="mb-2 text-xs font-semibold text-[#76562d]">{t('career_sec_skills', 'Skills')}</h3>{activeCareer.skills.length ? <div className="flex flex-wrap gap-1.5">{activeCareer.skills.map((skill) => <span key={skill} className="rounded border border-[#ebdcc0] bg-[#f8f5ef] px-2 py-1 text-xs text-[#334a69]">{skill}</span>)}</div> : <p className="text-sm text-[#536780]">{t('career_no_skills', 'No skills listed yet.')}</p>}</div>
                  </div>

                  <div className="grid gap-6 p-5 md:grid-cols-[minmax(0,1fr)_260px] sm:p-6">
                    <section>
                      <h3 className="mb-4 text-lg font-bold text-[#082046]">{t('career_sec_path', 'Career path')}</h3>
                      {loadingDetail ? <p className="text-sm text-[#536780]">{t('career_loading_path', 'Loading career path…')}</p> : careerDetail?.pathway_steps.length ? (
                        <ol className="space-y-4 border-l border-[#dec9a5] pl-5">
                          {careerDetail.pathway_steps.map((step) => <li key={step.step} className="relative"><span className="absolute -left-[31px] grid size-5 place-items-center rounded-full border border-[#dec9a5] bg-[#ffffff] text-[10px] font-bold text-[#082046]">{step.step}</span><h4 className="text-sm font-semibold text-[#082046]">{step.title}</h4><p className="mt-0.5 text-sm text-[#536780]">{step.description}</p>{step.duration && <p className="mt-1 text-xs text-[#76562d]">{step.duration}</p>}</li>)}
                        </ol>
                      ) : <p className="text-sm text-[#536780]">A roadmap has not been published for this career yet.</p>}
                    </section>
                    <aside className="space-y-4">
                      {!!careerDetail?.linked_opportunities.length && <div className="rounded-lg border border-[#dec9a5] bg-[#f8f5ef] p-4"><h3 className="text-xs font-semibold text-[#76562d]">{t('career_sec_opportunities', 'Related opportunities')}</h3><ul className="mt-2 space-y-2 text-sm text-[#082046]">{careerDetail.linked_opportunities.map((item) => <li key={`${item.type}-${item.title}`}><Link href={`${MAIN_WEB_URL}/search?q=${encodeURIComponent(item.title)}`} className="hover:text-[#0e7bf4]">{item.title}</Link></li>)}</ul></div>}
                      {!!careerDetail?.cons.length && <div className="rounded-lg border border-[#e7d3ad] bg-[#FFF9EE] p-4"><h3 className="text-xs font-semibold text-[#7C4A03]">{t('career_sec_cons', 'Things to consider')}</h3><ul className="mt-2 list-inside list-disc space-y-1 text-sm text-[#334a69]">{careerDetail.cons.map((item) => <li key={item}>{item}</li>)}</ul></div>}
                    </aside>
                  </div>
                </>}
              </article>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
