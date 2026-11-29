'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Plus, RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import {
  HorizontalOpportunityCard,
  type ExtendedOpportunityCard,
} from '@/components/opportunity/horizontal-opportunity-card';
import { HorizontalServiceCard } from '@/components/services/horizontal-service-card';
import { apiGet } from '@/lib/api';
import type { GovServiceCard, GovServiceList, OpportunityList, OpportunityType } from '@applyfields/types';
import { useLanguage } from '@/lib/i18n/language-context';
import { DeadlineLegend } from '@/lib/format';
import { getMockGovServices, getMockOpportunities } from '@/lib/mock-data';

const SERVICE_CATEGORIES = [
  'Identity & Certificates',
  'Revenue & Land',
  'Transport & Vehicles',
  'Social Welfare & Pensions',
  'Business & Licenses',
  'Utility & Municipal',
];

const STATE_NAME_MAP: Record<string, string> = {
  ALL: 'All India',
  TS: 'Telangana',
  AP: 'Andhra Pradesh',
  KA: 'Karnataka',
  MH: 'Maharashtra',
  DL: 'Delhi',
  TN: 'Tamil Nadu',
  UP: 'Uttar Pradesh',
  KL: 'Kerala',
  BR: 'Bihar',
  RJ: 'Rajasthan',
  MP: 'Madhya Pradesh',
  WB: 'West Bengal',
};

const STATE_CODE_BY_NAME: Record<string, string> = {
  Telangana: 'TS',
  'Andhra Pradesh': 'AP',
  Karnataka: 'KA',
  Maharashtra: 'MH',
  Delhi: 'DL',
  'Tamil Nadu': 'TN',
  'Uttar Pradesh': 'UP',
  Kerala: 'KL',
  Bihar: 'BR',
  Rajasthan: 'RJ',
  'Madhya Pradesh': 'MP',
  'West Bengal': 'WB',
};

const LOCATION_OPTIONS = [
  'All India',
  'Telangana',
  'Andhra Pradesh',
  'Karnataka',
  'Maharashtra',
  'Tamil Nadu',
  'Kerala',
  'Delhi',
  'Uttar Pradesh',
  'Bihar',
  'Rajasthan',
  'Madhya Pradesh',
  'West Bengal',
];

export interface ApplyExplorerProps {
  initialTab?: string;
  initialQuery?: string;
  initialServiceCategory?: string;
  initialLocation?: string;
  initialServices?: GovServiceList;
}

export function ApplyExplorer({
  initialTab = 'all',
  initialQuery = '',
  initialServiceCategory = 'Any',
  initialLocation = 'Any',
  initialServices,
}: ApplyExplorerProps) {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState(initialTab);
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [opportunities, setOpportunities] = useState<ExtendedOpportunityCard[]>([]);
  const [loadedOppKey, setLoadedOppKey] = useState<string | null>(null);
  const [services, setServices] = useState<GovServiceCard[]>(initialServices?.items || []);
  const [loadedSvcKey, setLoadedSvcKey] = useState<string | null>(
    initialTab === 'service' && initialServices ? '__initial__' : null,
  );
  const [apiUnavailable, setApiUnavailable] = useState(false);
  const [usingMock, setUsingMock] = useState(
    Boolean(initialTab === 'service' && initialServices && initialServices.items.length > 0 && initialServices.query === ''),
  );

  // Filter popover state
  const [filterOpen, setFilterOpen] = useState(false);
  const filterPopoverRef = useRef<HTMLDivElement>(null);

  // Opportunity & Service Filters (no Eligibility or Authority inline clutter)
  const [typeFilter, setTypeFilter] = useState('Any');
  const [educationFilter, setEducationFilter] = useState('Any');
  const [locationFilter, setLocationFilter] = useState(() => {
    if (initialLocation && initialLocation !== 'Any') {
      return STATE_NAME_MAP[initialLocation] || initialLocation;
    }
    return 'Any';
  });
  const [deadlineFilter, setDeadlineFilter] = useState('Any');
  const [serviceCategoryFilter, setServiceCategoryFilter] = useState(
    initialServiceCategory && initialServiceCategory.trim() ? initialServiceCategory : 'Any',
  );
  const [urlEligibility, setUrlEligibility] = useState(false);

  const categoryTabs = [
    { id: 'all', label: t('apply_tab_all', 'All') },
    { id: 'govt_job', label: t('apply_tab_jobs', 'Government Jobs') },
    { id: 'exam', label: t('apply_tab_exams', 'Exams') },
    { id: 'scholarship', label: t('apply_tab_scholarships', 'Scholarships') },
    { id: 'admission', label: t('apply_tab_admissions', 'Admissions') },
    { id: 'service', label: t('apply_tab_services', 'Public Services') },
  ];

  // Close Add Filter popover on outside click / Escape
  useEffect(() => {
    if (!filterOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (filterPopoverRef.current && !filterPopoverRef.current.contains(e.target as Node)) {
        setFilterOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFilterOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [filterOpen]);

  // Pre-load user state preference and URL query params after mount to keep SSR hydration consistent
  useEffect(() => {
    if (typeof window === 'undefined') return;
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      if (initialLocation === 'Any') {
        const savedState = localStorage.getItem('applyfields_pref_state');
        if (savedState && savedState !== 'ALL' && STATE_NAME_MAP[savedState]) {
          setLocationFilter(STATE_NAME_MAP[savedState]);
        }
      }
      const url = new URLSearchParams(window.location.search);
      const tabParam = url.get('tab') || url.get('type');
      if (tabParam && ['all', 'govt_job', 'exam', 'scholarship', 'admission', 'service'].includes(tabParam)) {
        setActiveTab(tabParam);
      }
      const d = url.get('deadline');
      if (d === '7d' || d === '30d' || d === 'ended') setDeadlineFilter(d);
      if (url.get('eligibility') === 'eligible') setUrlEligibility(true);
    });
    return () => {
      cancelled = true;
    };
  }, [initialLocation]);

  const isServiceTab = activeTab === 'service';

  const deadline =
    deadlineFilter === '7d' ? '7_days' : deadlineFilter === '30d' ? '30_days' : deadlineFilter === 'ended' ? 'ended' : '';

  const oppQueryParams = new URLSearchParams();
  if (deadline) oppQueryParams.set('deadline', deadline);
  if (urlEligibility) oppQueryParams.set('eligible', 'true');
  if (!isServiceTab && activeTab !== 'all') oppQueryParams.set('type', activeTab);
  if (searchQuery.trim()) oppQueryParams.set('q', searchQuery.trim());
  const oppQueryKey = oppQueryParams.toString();

  const svcQueryParams = new URLSearchParams();
  if (searchQuery.trim()) svcQueryParams.set('q', searchQuery.trim());
  if (serviceCategoryFilter !== 'Any') svcQueryParams.set('category', serviceCategoryFilter);
  if (locationFilter !== 'Any' && locationFilter !== 'All India') {
    svcQueryParams.set('state', STATE_CODE_BY_NAME[locationFilter] || locationFilter);
  }
  const svcQueryKey = svcQueryParams.toString();

  const loading = isServiceTab ? loadedSvcKey !== svcQueryKey && loadedSvcKey !== '__initial__' : loadedOppKey !== oppQueryKey;

  useEffect(() => {
    if (isServiceTab) return;
    let active = true;
    apiGet<OpportunityList>(`/opportunities?${oppQueryKey}`).then((res) => {
      if (!active) return;
      if (res && !res.sample && res.total > 0) {
        setOpportunities(res.items);
        setUsingMock(false);
      } else {
        const type = activeTab === 'all' ? undefined : (activeTab as OpportunityType);
        setOpportunities(
          getMockOpportunities(type, {
            q: searchQuery.trim(),
            deadline,
            eligible: urlEligibility,
          }).items,
        );
        setUsingMock(true);
      }
      setApiUnavailable(!res);
      setLoadedOppKey(oppQueryKey);
    });
    return () => {
      active = false;
    };
  }, [isServiceTab, oppQueryKey, activeTab, searchQuery, deadline, urlEligibility]);

  useEffect(() => {
    if (!isServiceTab) return;
    let active = true;
    const stateCode =
      locationFilter !== 'Any' && locationFilter !== 'All India'
        ? STATE_CODE_BY_NAME[locationFilter] || locationFilter
        : '';

    apiGet<GovServiceList>(`/services${svcQueryKey ? `?${svcQueryKey}` : ''}`).then((res) => {
      if (!active) return;
      if (res && res.total > 0) {
        setServices(res.items);
        setUsingMock(false);
      } else {
        setServices(
          getMockGovServices({
            q: searchQuery.trim(),
            category: serviceCategoryFilter !== 'Any' ? serviceCategoryFilter : '',
            state: stateCode,
          }).items,
        );
        setUsingMock(true);
      }
      setApiUnavailable(!res);
      setLoadedSvcKey(svcQueryKey);
    });
    return () => {
      active = false;
    };
  }, [isServiceTab, svcQueryKey, searchQuery, serviceCategoryFilter, locationFilter]);

  const filteredOpps = opportunities.filter((item) => {
    if (!isServiceTab && activeTab !== 'all' && item.type !== activeTab) return false;
    if (typeFilter !== 'Any' && item.type !== typeFilter) return false;
    if (educationFilter !== 'Any') {
      if (!item.qualification?.toLowerCase().includes(educationFilter.toLowerCase())) return false;
    }
    if (locationFilter !== 'Any') {
      if (!item.location?.toLowerCase().includes(locationFilter.toLowerCase())) return false;
    }
    return true;
  });

  const filteredServices = services.filter((srv) => {
    if (serviceCategoryFilter !== 'Any') {
      if (srv.category?.toLowerCase() !== serviceCategoryFilter.toLowerCase()) return false;
    }
    if (locationFilter !== 'Any') {
      const code = STATE_CODE_BY_NAME[locationFilter] || locationFilter;
      const matchesLoc = srv.location?.toLowerCase().includes(locationFilter.toLowerCase());
      const matchesCode = Array.isArray(srv.state_codes) && srv.state_codes.includes(code);
      const isPanIndia = locationFilter === 'All India' || srv.location?.toLowerCase().includes('all india');
      if (!matchesLoc && !matchesCode && !isPanIndia) return false;
    }
    if (searchQuery.trim()) {
      const qLower = searchQuery.trim().toLowerCase();
      const hay = `${srv.name} ${srv.description || ''} ${srv.authority_name || ''} ${srv.category || ''}`.toLowerCase();
      if (!hay.includes(qLower)) return false;
    }
    return true;
  });

  const activeFilters: { key: string; label: string; onRemove: () => void }[] = [];
  if (isServiceTab) {
    if (serviceCategoryFilter !== 'Any') {
      activeFilters.push({
        key: 'svc_cat',
        label: `Category: ${serviceCategoryFilter}`,
        onRemove: () => setServiceCategoryFilter('Any'),
      });
    }
    if (locationFilter !== 'Any') {
      activeFilters.push({
        key: 'loc',
        label: `Location: ${locationFilter}`,
        onRemove: () => setLocationFilter('Any'),
      });
    }
  } else {
    if (typeFilter !== 'Any') {
      const typeLabel = categoryTabs.find((c) => c.id === typeFilter)?.label || typeFilter;
      activeFilters.push({
        key: 'type',
        label: `Type: ${typeLabel}`,
        onRemove: () => setTypeFilter('Any'),
      });
    }
    if (educationFilter !== 'Any') {
      activeFilters.push({
        key: 'edu',
        label: `Education: ${educationFilter}`,
        onRemove: () => setEducationFilter('Any'),
      });
    }
    if (locationFilter !== 'Any') {
      activeFilters.push({
        key: 'loc',
        label: `Location: ${locationFilter}`,
        onRemove: () => setLocationFilter('Any'),
      });
    }
    if (deadlineFilter !== 'Any') {
      const dLabel =
        deadlineFilter === '7d' ? 'Closing in 7 days' : deadlineFilter === '30d' ? 'Closing in 30 days' : 'Ended';
      activeFilters.push({
        key: 'deadline',
        label: `Deadline: ${dLabel}`,
        onRemove: () => setDeadlineFilter('Any'),
      });
    }
  }

  function clearAllFilters() {
    setTypeFilter('Any');
    setEducationFilter('Any');
    setLocationFilter('Any');
    setDeadlineFilter('Any');
    setServiceCategoryFilter('Any');
    setUrlEligibility(false);
  }

  const resultCount = isServiceTab ? filteredServices.length : filteredOpps.length;

  return (
    <div>
      <section className="border-y border-[#c4d2e3] bg-[#DCE7F3]">
        <div className="mx-auto max-w-[1360px] space-y-5 px-4 pt-8 pb-7 sm:pt-10 sm:pb-8 sm:px-6 lg:px-8">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#082046] sm:text-3xl">
              {t('apply_page_title', 'Apply')}
            </h1>
            <p className="mt-1 text-sm text-[#435775]">
              {isServiceTab
                ? 'PAN, passport, certificates and public services — simple checklists and official portals.'
                : t(
                    'apply_page_subtitle',
                    'Find an opportunity, check eligibility and go to the official application route.',
                  )}
            </p>
          </div>

          <div className="flex max-w-3xl items-center gap-2">
            <div className="flex flex-1 items-center rounded-xl border border-[#c4d2e3] bg-[#F8FBFF] px-4 py-3 shadow-sm transition focus-within:border-[#0e7bf4] focus-within:ring-2 focus-within:ring-blue-100">
              <Search className="mr-2 size-4 shrink-0 text-[#435775]" />
              <input
                type="text"
                placeholder={
                  isServiceTab
                    ? 'Search public services (PAN, passport, caste certificate, driving license)...'
                    : t('apply_search_placeholder', 'Search jobs, exams, scholarships, careers, courses...')
                }
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-transparent text-sm text-[#082046] outline-none placeholder:text-[#64748b]"
              />
            </div>
            <button
              type="button"
              className="shrink-0 rounded-xl bg-[#0e7bf4] px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#0c6fdc]"
            >
              {t('apply_search_btn', 'Search')}
            </button>
          </div>

          <div className="flex items-center gap-1 overflow-x-auto border-b border-[#c4d2e3] scrollbar-none">
            {categoryTabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    setFilterOpen(false);
                  }}
                  className={`whitespace-nowrap rounded-t-lg px-4 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#F0F4F8] text-[#082046] font-bold border-b-2 border-[#0e7bf4]'
                      : 'text-[#435775] hover:bg-white/60 hover:text-[#082046]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1360px] space-y-4 px-4 py-6 sm:px-6 lg:px-8">
        {/* Compact Add Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-[#435775]">
          <div className="relative flex flex-wrap items-center gap-2" ref={filterPopoverRef}>
            <button
              type="button"
              onClick={() => setFilterOpen((prev) => !prev)}
              aria-expanded={filterOpen}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs sm:text-sm font-semibold transition-colors ${
                filterOpen || activeFilters.length > 0
                  ? 'border-[#0e7bf4] bg-white text-[#0e7bf4]'
                  : 'border-[#c4d2e3] bg-[#F8FBFF] text-[#243b5b] hover:border-[#91a8c7]'
              }`}
            >
              <SlidersHorizontal className="size-3.5" />
              <span>Add Filter</span>
              {activeFilters.length > 0 ? (
                <span className="ml-0.5 rounded-full bg-[#0e7bf4] px-1.5 py-0.2 text-[11px] font-bold text-white">
                  {activeFilters.length}
                </span>
              ) : (
                <Plus className="size-3.5" />
              )}
            </button>

            {/* Removable Active Filter Chips */}
            {activeFilters.map((f) => (
              <span
                key={f.key}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#c4d2e3] bg-white px-2.5 py-1.5 text-xs font-medium text-[#082046]"
              >
                <span>{f.label}</span>
                <button
                  type="button"
                  onClick={f.onRemove}
                  aria-label={`Remove ${f.label}`}
                  className="text-slate-400 hover:text-slate-700"
                >
                  <X className="size-3.5" />
                </button>
              </span>
            ))}

            {activeFilters.length > 0 && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-[#0e7bf4] px-1.5 py-1"
              >
                <RotateCcw className="size-3" />
                Clear all
              </button>
            )}

            {/* Filter Popover */}
            {filterOpen && (
              <div className="absolute left-0 top-full z-30 mt-2 w-[min(92vw,420px)] rounded-xl border border-[#c4d2e3] bg-white p-4 shadow-lg space-y-3">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    {isServiceTab ? 'Filter Public Services' : 'Filter Opportunities'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setFilterOpen(false)}
                    className="text-slate-400 hover:text-slate-700"
                    aria-label="Close filters"
                  >
                    <X className="size-4" />
                  </button>
                </div>

                {isServiceTab ? (
                  <div className="grid grid-cols-1 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Category
                      </label>
                      <select
                        value={serviceCategoryFilter}
                        onChange={(e) => setServiceCategoryFilter(e.target.value)}
                        className="w-full rounded-lg border border-slate-200 bg-[#F8FBFF] px-3 py-2 text-sm text-[#243b5b] outline-none focus:border-[#0e7bf4]"
                      >
                        <option value="Any">All Categories</option>
                        {SERVICE_CATEGORIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Location / State
                      </label>
                      <select
                        value={locationFilter}
                        onChange={(e) => setLocationFilter(e.target.value)}
                        className="w-full rounded-lg border border-slate-200 bg-[#F8FBFF] px-3 py-2 text-sm text-[#243b5b] outline-none focus:border-[#0e7bf4]"
                      >
                        <option value="Any">Any Location</option>
                        {LOCATION_OPTIONS.map((loc) => (
                          <option key={loc} value={loc}>
                            {loc}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        {t('apply_filter_type', 'Type')}
                      </label>
                      <select
                        value={typeFilter}
                        onChange={(e) => setTypeFilter(e.target.value)}
                        className="w-full rounded-lg border border-slate-200 bg-[#F8FBFF] px-3 py-2 text-sm text-[#243b5b] outline-none focus:border-[#0e7bf4]"
                      >
                        <option value="Any">Any</option>
                        <option value="govt_job">{t('apply_tab_jobs', 'Government Jobs')}</option>
                        <option value="exam">{t('apply_tab_exams', 'Exams')}</option>
                        <option value="scholarship">{t('apply_tab_scholarships', 'Scholarships')}</option>
                        <option value="admission">{t('apply_tab_admissions', 'Admissions')}</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        {t('apply_filter_education', 'Education')}
                      </label>
                      <select
                        value={educationFilter}
                        onChange={(e) => setEducationFilter(e.target.value)}
                        className="w-full rounded-lg border border-slate-200 bg-[#F8FBFF] px-3 py-2 text-sm text-[#243b5b] outline-none focus:border-[#0e7bf4]"
                      >
                        <option value="Any">Any</option>
                        <option value="Graduate">Bachelor&apos;s degree</option>
                        <option value="12th">Class 12th pass</option>
                        <option value="10th">Class 10th pass</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        {t('apply_filter_location', 'Location')}
                      </label>
                      <select
                        value={locationFilter}
                        onChange={(e) => setLocationFilter(e.target.value)}
                        className="w-full rounded-lg border border-slate-200 bg-[#F8FBFF] px-3 py-2 text-sm text-[#243b5b] outline-none focus:border-[#0e7bf4]"
                      >
                        <option value="Any">Any</option>
                        {LOCATION_OPTIONS.map((loc) => (
                          <option key={loc} value={loc}>
                            {loc}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        {t('apply_filter_deadline', 'Deadline')}
                      </label>
                      <select
                        value={deadlineFilter}
                        onChange={(e) => setDeadlineFilter(e.target.value)}
                        className="w-full rounded-lg border border-slate-200 bg-[#F8FBFF] px-3 py-2 text-sm text-[#243b5b] outline-none focus:border-[#0e7bf4]"
                      >
                        <option value="Any">Any</option>
                        <option value="7d">Closing in 7 days</option>
                        <option value="30d">Closing in 30 days</option>
                        <option value="ended">Ended (last date passed)</option>
                      </select>
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="text-xs font-semibold text-slate-500 hover:text-slate-800"
                  >
                    Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setFilterOpen(false)}
                    className="rounded-lg bg-[#0e7bf4] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#0c6fdc]"
                  >
                    Done
                  </button>
                </div>
              </div>
            )}
          </div>

          <span className="text-sm font-medium text-[#435775]">
            {resultCount} {!isServiceTab && deadlineFilter === 'ended' ? 'ended' : ''} results
            {usingMock && (
              <span className="ml-2 rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                Demo Data
              </span>
            )}
          </span>
        </div>

        {!isServiceTab && (
          <div className="flex flex-wrap items-center gap-3">
            <DeadlineLegend />
            <button
              type="button"
              onClick={() => setDeadlineFilter(deadlineFilter === 'ended' ? 'Any' : 'ended')}
              className="text-xs font-semibold text-[#0e7bf4] underline-offset-2 hover:underline"
            >
              {deadlineFilter === 'ended' ? 'Show open ones' : 'Show ended ones'}
            </button>
          </div>
        )}

        {/* List Rows */}
        <div className="space-y-3 border-t border-[#c4d2e3] pt-4">
          {loading ? (
            <p className="rounded-xl border border-[#c4d2e3] bg-[#F8FBFF] p-6 text-sm text-[#435775]">
              {isServiceTab ? 'Loading public services…' : 'Loading opportunities…'}
            </p>
          ) : isServiceTab ? (
            filteredServices.length ? (
              filteredServices.map((srv) => <HorizontalServiceCard key={srv.slug} item={srv} />)
            ) : (
              <div className="rounded-xl border border-[#c4d2e3] bg-[#F8FBFF] p-8 text-center space-y-2">
                <h3 className="text-base font-bold text-[#082046]">No matching public services</h3>
                <p className="text-xs text-[#526987]">
                  Try clearing filters or searching with simpler service names like PAN, Passport, or Caste Certificate.
                </p>
              </div>
            )
          ) : filteredOpps.length ? (
            filteredOpps.map((item) => <HorizontalOpportunityCard key={item.slug} item={item} />)
          ) : (
            <div className="rounded-xl border border-[#c4d2e3] bg-[#F8FBFF] p-8 text-center space-y-2">
              <h3 className="text-base font-bold text-[#082046]">{t('apply_empty_title')}</h3>
              <p className="text-xs text-[#526987]">
                {apiUnavailable
                  ? 'Opportunities are temporarily unavailable. Please try again shortly.'
                  : t('apply_empty_desc')}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
