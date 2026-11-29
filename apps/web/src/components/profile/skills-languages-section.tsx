'use client';

import React, { useMemo, useRef, useState } from 'react';
import {
  Plus,
  Pencil,
  X,
  AlertCircle,
  Check,
  Languages,
  Award,
  Search,
} from 'lucide-react';
import type { UserProfile } from '@applyfields/types';
import { apiPut } from '@/lib/api';
import { showAppToast } from '@/components/toast-notification-provider';
import { Spinner } from '@applyfields/ui';
import { CERTIFICATION_CATEGORIES, SKILLS_CATALOG } from '@/lib/skills-catalog';

export interface UserCertification {
  id: string;
  category: string;
  title: string;
  issuer?: string;
  year?: string;
  credentialId?: string;
}

export function parseCertifications(conditions: string[] = []): UserCertification[] {
  const certs: UserCertification[] = [];
  for (const item of conditions) {
    if (!item.startsWith('cert:')) continue;
    try {
      const parsed = JSON.parse(item.slice(5)) as Partial<UserCertification>;
      if (parsed && parsed.title) {
        certs.push({
          id: parsed.id || `${parsed.title}-${certs.length}`,
          category: parsed.category || 'Other Certification',
          title: parsed.title,
          issuer: parsed.issuer || undefined,
          year: parsed.year || undefined,
          credentialId: parsed.credentialId || undefined,
        });
      }
    } catch {
      const plain = item.slice(5).trim();
      if (plain) {
        certs.push({
          id: `${plain}-${certs.length}`,
          category: 'Other Certification',
          title: plain,
        });
      }
    }
  }
  return certs;
}

interface SkillsLanguagesSectionProps {
  profile: UserProfile | null;
  onProfileUpdate: (updated: UserProfile) => void;
}

export function SkillsLanguagesSection({
  profile,
  onProfileUpdate,
}: SkillsLanguagesSectionProps) {
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedJustNow, setSavedJustNow] = useState(false);

  const rawConditions = profile?.special_conditions || [];
  const initialSkills = rawConditions
    .filter((c) => c.startsWith('skill:'))
    .map((c) => c.replace('skill:', ''));
  const initialLanguages = rawConditions
    .filter((c) => c.startsWith('lang:'))
    .map((c) => c.replace('lang:', ''));
  const initialCerts = parseCertifications(rawConditions);

  const [skills, setSkills] = useState<string[]>(
    initialSkills.length > 0 ? initialSkills : ['MS Excel', 'Data Entry', 'Accounting / Tally'],
  );
  const [languages, setLanguages] = useState<string[]>(
    initialLanguages.length > 0 ? initialLanguages : ['English', 'Hindi'],
  );
  const [certifications, setCertifications] = useState<UserCertification[]>(initialCerts);

  const [newSkill, setNewSkill] = useState('');
  const [skillFocused, setSkillFocused] = useState(false);
  const [activeSuggestionIdx, setActiveSuggestionIdx] = useState(0);
  const skillContainerRef = useRef<HTMLDivElement>(null);

  const [newLanguage, setNewLanguage] = useState('');

  const [certCategory, setCertCategory] = useState(CERTIFICATION_CATEGORIES[0]);
  const [certTitle, setCertTitle] = useState('');
  const [certIssuer, setCertIssuer] = useState('');
  const [certYear, setCertYear] = useState('');
  const [certCredentialId, setCertCredentialId] = useState('');

  const skillRecommendations = useMemo(() => {
    const q = newSkill.trim().toLowerCase();
    const existingSet = new Set(skills.map((s) => s.toLowerCase()));
    const available = SKILLS_CATALOG.filter((s) => !existingSet.has(s.toLowerCase()));

    if (!q) return available.slice(0, 8);

    const prefixMatches: string[] = [];
    const wordMatches: string[] = [];
    const substringMatches: string[] = [];

    for (const item of available) {
      const lower = item.toLowerCase();
      if (lower.startsWith(q)) {
        prefixMatches.push(item);
      } else if (lower.split(/[\s/&()-]+/).some((w) => w.startsWith(q))) {
        wordMatches.push(item);
      } else if (lower.includes(q)) {
        substringMatches.push(item);
      }
    }

    return [...prefixMatches, ...wordMatches, ...substringMatches].slice(0, 12);
  }, [newSkill, skills]);

  const handleStartEdit = () => {
    setSkills(initialSkills.length > 0 ? initialSkills : ['MS Excel', 'Data Entry', 'Accounting / Tally']);
    setLanguages(initialLanguages.length > 0 ? initialLanguages : ['English', 'Hindi']);
    setCertifications(initialCerts);
    setNewSkill('');
    setNewLanguage('');
    setCertCategory(CERTIFICATION_CATEGORIES[0]);
    setCertTitle('');
    setCertIssuer('');
    setCertYear('');
    setCertCredentialId('');
    setError(null);
    setEditing(true);
  };

  const handleCancelEdit = () => {
    setEditing(false);
    setError(null);
  };

  const addSkillValue = (val: string) => {
    const trimmed = val.trim();
    if (!trimmed) return;
    if (skills.some((s) => s.toLowerCase() === trimmed.toLowerCase())) {
      setNewSkill('');
      return;
    }
    setSkills([...skills, trimmed]);
    setNewSkill('');
    setActiveSuggestionIdx(0);
  };

  const handleAddSkill = (e?: React.FormEvent) => {
    e?.preventDefault();
    addSkillValue(newSkill);
  };

  const handleSkillKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown' && skillRecommendations.length > 0) {
      e.preventDefault();
      setActiveSuggestionIdx((prev) => Math.min(prev + 1, skillRecommendations.length - 1));
    } else if (e.key === 'ArrowUp' && skillRecommendations.length > 0) {
      e.preventDefault();
      setActiveSuggestionIdx((prev) => Math.max(prev - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (newSkill.trim() && skillRecommendations[activeSuggestionIdx]) {
        addSkillValue(skillRecommendations[activeSuggestionIdx]);
      } else {
        addSkillValue(newSkill);
      }
    } else if (e.key === 'Escape') {
      setSkillFocused(false);
    }
  };

  const handleRemoveSkill = (item: string) => {
    setSkills(skills.filter((s) => s !== item));
  };

  const handleAddLanguage = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newLanguage.trim();
    if (!trimmed || languages.some((l) => l.toLowerCase() === trimmed.toLowerCase())) return;
    setLanguages([...languages, trimmed]);
    setNewLanguage('');
  };

  const handleRemoveLanguage = (item: string) => {
    setLanguages(languages.filter((l) => l !== item));
  };

  const handleAddCertification = () => {
    const title = certTitle.trim();
    if (!title) return;
    const nextCert: UserCertification = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      category: certCategory || 'Other Certification',
      title,
      issuer: certIssuer.trim() || undefined,
      year: certYear.trim() || undefined,
      credentialId: certCredentialId.trim() || undefined,
    };
    setCertifications([...certifications, nextCert]);
    setCertTitle('');
    setCertIssuer('');
    setCertYear('');
    setCertCredentialId('');
  };

  const handleRemoveCertification = (id: string) => {
    setCertifications(certifications.filter((c) => c.id !== id));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    let finalCerts = certifications;
    if (certTitle.trim()) {
      finalCerts = [
        ...certifications,
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          category: certCategory || 'Other Certification',
          title: certTitle.trim(),
          issuer: certIssuer.trim() || undefined,
          year: certYear.trim() || undefined,
          credentialId: certCredentialId.trim() || undefined,
        },
      ];
      setCertifications(finalCerts);
      setCertTitle('');
      setCertIssuer('');
      setCertYear('');
      setCertCredentialId('');
    }

    const existing = profile?.special_conditions || [];
    const preserved = existing.filter(
      (c) => !c.startsWith('skill:') && !c.startsWith('lang:') && !c.startsWith('cert:'),
    );

    const updated = [
      ...preserved,
      ...skills.map((s) => `skill:${s}`),
      ...languages.map((l) => `lang:${l}`),
      ...finalCerts.map((c) => `cert:${JSON.stringify(c)}`),
    ];

    const res = await apiPut<UserProfile>('/me/profile', {
      special_conditions: updated,
    });
    setSaving(false);

    if (res.error || !res.data) {
      setError(res.error || 'Failed to update skills, certifications & languages.');
    } else {
      onProfileUpdate(res.data);
      setEditing(false);
      setSavedJustNow(true);
      setTimeout(() => setSavedJustNow(false), 4500);
      showAppToast({ message: 'Skills, certifications & languages updated!', type: 'success' });
    }
  };

  return (
    <section id="skills-languages-section" className="rounded-3xl border border-[#c4d2e3] bg-white p-6 sm:p-7 shadow-xs">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-lg font-bold text-slate-900 tracking-tight">
              Skills, Certifications & Languages
            </h3>
            {savedJustNow && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                <Check className="size-3.5" />
                Saved
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Helps qualify for typing exams, stenographer posts, technical officer positions, and language proficiency tests.
          </p>
        </div>

        <div>
          {!editing ? (
            <button
              type="button"
              onClick={handleStartEdit}
              className="inline-flex items-center min-h-[44px] gap-2 px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-[#0E7BF4] focus-visible:outline-none transition-colors shadow-2xs"
            >
              <Pencil className="size-3.5" />
              <span>Edit Skills & Certs</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleCancelEdit}
              className="inline-flex items-center min-h-[44px] gap-2 px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-500 hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:outline-none transition-colors"
            >
              <X className="size-3.5" />
              <span>Cancel</span>
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="mt-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center gap-2">
          <AlertCircle className="size-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* VIEW MODE */}
      {!editing ? (
        <div className="mt-5 space-y-5">
          {/* Technical Skills */}
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-2">
              Technical & Vocational Competencies
            </span>
            <div className="flex flex-wrap gap-2">
              {skills.length > 0 ? (
                skills.map((s) => (
                  <span
                    key={s}
                    className="px-3 py-1 rounded-xl bg-[#F8FBFF] text-[#082046] text-xs font-semibold border border-[#c4d2e3]/70"
                  >
                    {s}
                  </span>
                ))
              ) : (
                <span className="text-xs text-slate-400 italic">No skills listed yet</span>
              )}
            </div>
          </div>

          {/* Certifications */}
          <div className="pt-4 border-t border-slate-100">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
              <Award className="size-3.5 text-[#0E7BF4]" />
              Certifications & Credentials
            </span>
            {certifications.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {certifications.map((cert) => (
                  <div
                    key={cert.id}
                    className="p-3.5 rounded-2xl border border-slate-200 bg-[#F8FBFF]/60 space-y-1"
                  >
                    <span className="inline-block px-2 py-0.5 rounded-md bg-blue-50 border border-blue-200/70 text-[10px] font-bold text-[#0E7BF4]">
                      {cert.category}
                    </span>
                    <h4 className="text-xs font-bold text-[#082046] leading-snug">{cert.title}</h4>
                    <div className="text-[11px] text-slate-600 flex flex-wrap items-center gap-2">
                      {cert.issuer && <span>{cert.issuer}</span>}
                      {cert.year && <span>· {cert.year}</span>}
                      {cert.credentialId && (
                        <span className="font-mono text-slate-500">· ID: {cert.credentialId}</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <span className="text-xs text-slate-400 italic">
                No certifications added yet (click &ldquo;Edit Skills &amp; Certs&rdquo; to add CCC, Typing, NPTEL, NCC, Cloud, etc.)
              </span>
            )}
          </div>

          {/* Languages */}
          <div className="pt-4 border-t border-slate-100">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
              <Languages className="size-3.5 text-[#0E7BF4]" />
              Languages Known
            </span>
            <div className="flex flex-wrap gap-2">
              {languages.length > 0 ? (
                languages.map((l) => (
                  <span
                    key={l}
                    className="px-3 py-1 rounded-xl bg-slate-100 text-slate-800 text-xs font-semibold border border-slate-200"
                  >
                    {l}
                  </span>
                ))
              ) : (
                <span className="text-xs text-slate-400 italic">No languages listed yet</span>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* EDIT FORM MODE */
        <form onSubmit={handleSave} className="mt-5 space-y-6">
          {/* Technical Skills Editor with 200+ Live Recommendations */}
          <div ref={skillContainerRef}>
            <label htmlFor="input-new-skill" className="block text-xs font-semibold text-slate-700 mb-1">
              Technical & Vocational Skills
            </label>
            <p className="text-[11px] text-slate-500 mb-2.5">
              Start typing (e.g. &ldquo;py&rdquo;, &ldquo;excel&rdquo;, &ldquo;steno&rdquo;, &ldquo;cad&rdquo;) to pick from 200+ recommended skills, or add your own.
            </p>
            <div className="flex flex-wrap gap-2 mb-3">
              {skills.map((s) => (
                <span
                  key={s}
                  className="inline-flex items-center min-h-[40px] gap-2 px-3 py-1 rounded-xl bg-[#F8FBFF] text-[#082046] text-xs font-semibold border border-blue-200"
                >
                  <span>{s}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveSkill(s)}
                    className="size-6 flex items-center justify-center rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                    aria-label={`Remove skill ${s}`}
                  >
                    <X className="size-3.5" />
                  </button>
                </span>
              ))}
            </div>

            <div className="relative max-w-lg">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
                  <input
                    id="input-new-skill"
                    type="text"
                    value={newSkill}
                    onFocus={() => setSkillFocused(true)}
                    onBlur={() => setTimeout(() => setSkillFocused(false), 150)}
                    onChange={(e) => {
                      setNewSkill(e.target.value);
                      setSkillFocused(true);
                      setActiveSuggestionIdx(0);
                    }}
                    onKeyDown={handleSkillKeyDown}
                    placeholder="Type skill (e.g. py → Python, Typing 40 WPM)..."
                    autoComplete="off"
                    className="w-full min-h-[44px] rounded-xl border border-slate-200 pl-9 pr-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:border-[#0E7BF4] focus-visible:ring-2 focus-visible:ring-[#0E7BF4]/25"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleAddSkill}
                  className="min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 focus-visible:ring-2 focus-visible:ring-[#0E7BF4] focus-visible:outline-none shrink-0 transition-colors"
                >
                  Add Skill
                </button>
              </div>

              {(skillFocused || newSkill.trim().length > 0) && skillRecommendations.length > 0 && (
                <div className="mt-1.5 rounded-2xl border border-slate-200 bg-white p-2 shadow-lg">
                  <div className="px-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    {newSkill.trim() ? 'Recommended Skills' : 'Popular Suggestions'}
                  </div>
                  <div className="flex flex-wrap gap-1.5 max-h-44 overflow-y-auto">
                    {skillRecommendations.map((rec, idx) => (
                      <button
                        key={rec}
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          addSkillValue(rec);
                        }}
                        className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-medium border transition-colors ${
                          idx === activeSuggestionIdx && newSkill.trim()
                            ? 'bg-blue-50 border-[#0E7BF4] text-[#0E7BF4] font-semibold'
                            : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-blue-50 hover:border-blue-200 hover:text-[#0E7BF4]'
                        }`}
                      >
                        <Plus className="size-3" />
                        <span>{rec}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Certifications Editor */}
          <div className="pt-4 border-t border-slate-100 space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Certifications
              </label>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Add official certificates (CCC/NIELIT, Typing/Shorthand, NPTEL, PMKVY, Cloud, NCC, etc.).
              </p>
            </div>

            {certifications.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {certifications.map((cert) => (
                  <div
                    key={cert.id}
                    className="p-3 rounded-2xl border border-blue-200 bg-[#F8FBFF] flex items-start justify-between gap-2"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <span className="text-[10px] font-bold text-[#0E7BF4] block truncate">
                        {cert.category}
                      </span>
                      <p className="text-xs font-bold text-[#082046] truncate">{cert.title}</p>
                      <p className="text-[11px] text-slate-500 truncate">
                        {[cert.issuer, cert.year, cert.credentialId ? `ID: ${cert.credentialId}` : '']
                          .filter(Boolean)
                          .join(' · ') || 'Details not specified'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveCertification(cert.id)}
                      className="size-7 shrink-0 flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                      aria-label={`Remove certification ${cert.title}`}
                    >
                      <X className="size-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="cert-category" className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Which Certification (Type / Category)
                  </label>
                  <select
                    id="cert-category"
                    value={certCategory}
                    onChange={(e) => setCertCategory(e.target.value)}
                    className="w-full min-h-[42px] rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-[#0E7BF4]"
                  >
                    {CERTIFICATION_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="cert-title" className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Certification Title
                  </label>
                  <input
                    id="cert-title"
                    type="text"
                    value={certTitle}
                    onChange={(e) => setCertTitle(e.target.value)}
                    placeholder="e.g. Course on Computer Concepts (CCC)"
                    className="w-full min-h-[42px] rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-[#0E7BF4]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label htmlFor="cert-issuer" className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Issuing Organization
                  </label>
                  <input
                    id="cert-issuer"
                    type="text"
                    value={certIssuer}
                    onChange={(e) => setCertIssuer(e.target.value)}
                    placeholder="e.g. NIELIT / NPTEL / AWS"
                    className="w-full min-h-[42px] rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-[#0E7BF4]"
                  />
                </div>
                <div>
                  <label htmlFor="cert-year" className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Year
                  </label>
                  <input
                    id="cert-year"
                    type="text"
                    value={certYear}
                    onChange={(e) => setCertYear(e.target.value)}
                    placeholder="e.g. 2025"
                    className="w-full min-h-[42px] rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-[#0E7BF4]"
                  />
                </div>
                <div>
                  <label htmlFor="cert-cred" className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Certificate ID (Optional)
                  </label>
                  <input
                    id="cert-cred"
                    type="text"
                    value={certCredentialId}
                    onChange={(e) => setCertCredentialId(e.target.value)}
                    placeholder="e.g. NIELIT-90412"
                    className="w-full min-h-[42px] rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-mono text-slate-800 focus:outline-none focus:border-[#0E7BF4]"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleAddCertification}
                  disabled={!certTitle.trim()}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 disabled:opacity-40 transition-colors"
                >
                  <Plus className="size-3.5" />
                  <span>Add Certification</span>
                </button>
              </div>
            </div>
          </div>

          {/* Languages Editor */}
          <div className="pt-4 border-t border-slate-100">
            <label htmlFor="input-new-lang" className="block text-xs font-semibold text-slate-700 mb-2">
              Languages Known
            </label>
            <div className="flex flex-wrap gap-2 mb-3">
              {languages.map((l) => (
                <span
                  key={l}
                  className="inline-flex items-center min-h-[44px] gap-2 px-3.5 py-1.5 rounded-xl bg-slate-100 text-slate-800 text-xs font-semibold border border-slate-200"
                >
                  <span>{l}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveLanguage(l)}
                    className="size-6 flex items-center justify-center rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                    aria-label={`Remove language ${l}`}
                  >
                    <X className="size-3.5" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2 max-w-md">
              <input
                id="input-new-lang"
                type="text"
                value={newLanguage}
                onChange={(e) => setNewLanguage(e.target.value)}
                placeholder="e.g. Kannada / Telugu / Hindi"
                className="flex-1 min-h-[44px] rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:border-[#0E7BF4] focus-visible:ring-2 focus-visible:ring-[#0E7BF4]/25"
              />
              <button
                type="button"
                onClick={handleAddLanguage}
                className="min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 focus-visible:ring-2 focus-visible:ring-[#0E7BF4] focus-visible:outline-none shrink-0 transition-colors"
              >
                Add Language
              </button>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3 flex-wrap">
            <button
              type="button"
              onClick={handleCancelEdit}
              className="min-h-[44px] px-5 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:outline-none transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center min-h-[44px] gap-2 px-6 py-2.5 rounded-xl bg-[#0E7BF4] text-white text-xs font-semibold hover:bg-blue-600 focus-visible:ring-2 focus-visible:ring-[#0E7BF4] focus-visible:outline-none disabled:opacity-50 transition-colors shadow-xs"
            >
              {saving && <Spinner size={16} />}
              <span>{saving ? 'Saving...' : 'Save Skills, Certs & Languages'}</span>
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
