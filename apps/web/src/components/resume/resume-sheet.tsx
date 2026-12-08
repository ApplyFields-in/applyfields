'use client';

import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import type {
  EducationLevel,
  EducationStatus,
  ResumeBuilderData,
  ScoreType,
  UserGender,
} from '@applyfields/types';
import {
  createBlankCertification,
  createBlankEducation,
  createBlankExperience,
  createBlankProject,
  EDUCATION_LEVEL_LABELS,
  INDIAN_STATES,
  moveItem,
} from '@/lib/resume-draft';

interface ResumeSheetProps {
  data: ResumeBuilderData;
  previewMode?: boolean;
  onChange: (next: ResumeBuilderData) => void;
}

const EDUCATION_LEVELS: EducationLevel[] = [
  '10th',
  '12th',
  'iti',
  'diploma',
  'graduate',
  'post_graduate',
  'phd',
];

function AutoTextarea({
  value,
  onChange,
  placeholder,
  className = '',
  readOnly = false,
  rows = 2,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  className?: string;
  readOnly?: boolean;
  rows?: number;
}) {
  if (readOnly) {
    return value ? <p className={`whitespace-pre-wrap ${className}`}>{value}</p> : null;
  }
  return (
    <textarea
      value={value}
      rows={rows}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      className={`w-full resize-none bg-transparent outline-none rounded border border-transparent hover:border-slate-300/80 focus:border-[#0e7bf4] focus:bg-blue-50/20 px-1 py-0.5 transition ${className}`}
    />
  );
}

function InlineInput({
  value,
  onChange,
  placeholder,
  className = '',
  readOnly = false,
  type = 'text',
  ariaLabel,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  className?: string;
  readOnly?: boolean;
  type?: string;
  ariaLabel?: string;
}) {
  if (readOnly) {
    return value ? <span className={className}>{value}</span> : null;
  }
  return (
    <input
      type={type}
      value={value}
      aria-label={ariaLabel || placeholder}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      className={`w-full bg-transparent outline-none rounded border border-transparent hover:border-slate-300/80 focus:border-[#0e7bf4] focus:bg-blue-50/20 px-1 py-0.5 transition ${className}`}
    />
  );
}

function ItemToolbar({
  index,
  total,
  onMove,
  onDelete,
  label,
}: {
  index: number;
  total: number;
  onMove: (dir: -1 | 1) => void;
  onDelete: () => void;
  label: string;
}) {
  return (
    <div className="flex items-center gap-1 print:hidden">
      <button
        type="button"
        onClick={() => onMove(-1)}
        disabled={index === 0}
        aria-label={`Move ${label} up`}
        title="Move up"
        className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-[#082046] disabled:opacity-30"
      >
        <ArrowUp className="size-3.5" />
      </button>
      <button
        type="button"
        onClick={() => onMove(1)}
        disabled={index === total - 1}
        aria-label={`Move ${label} down`}
        title="Move down"
        className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-[#082046] disabled:opacity-30"
      >
        <ArrowDown className="size-3.5" />
      </button>
      <button
        type="button"
        onClick={onDelete}
        aria-label={`Delete ${label}`}
        title="Delete"
        className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
      >
        <Trash2 className="size-3.5" />
      </button>
    </div>
  );
}

export function ResumeSheet({ data, previewMode = false, onChange }: ResumeSheetProps) {
  const [skillInput, setSkillInput] = useState('');
  const [langInput, setLangInput] = useState('');
  const [showSummaryBox, setShowSummaryBox] = useState(false);
  const [showSkillsBox, setShowSkillsBox] = useState(false);
  const [showLangsBox, setShowLangsBox] = useState(false);

  const template = data.template;
  const isClassic = template === 'classic';
  const isModern = template === 'modern';
  const isFresher = template === 'fresher';
  const isTwoCol = template === 'two-column';
  const isMinimal = template === 'minimal';
  const isCompact = template === 'compact';

  const setPersonal = (patch: Partial<ResumeBuilderData['personal']>) =>
    onChange({ ...data, personal: { ...data.personal, ...patch } });

  const addSkill = () => {
    const clean = skillInput.trim();
    if (!clean) return;
    if (!data.skills.some((s) => s.toLowerCase() === clean.toLowerCase())) {
      onChange({ ...data, skills: [...data.skills, clean] });
    }
    setSkillInput('');
  };

  const addLang = () => {
    const clean = langInput.trim();
    if (!clean) return;
    if (!data.languages.some((l) => l.toLowerCase() === clean.toLowerCase())) {
      onChange({ ...data, languages: [...data.languages, clean] });
    }
    setLangInput('');
  };

  const showSummary = Boolean(data.summary.trim()) || (!previewMode && showSummaryBox);
  const showExperience = data.experience.length > 0;
  const showEducation = data.education.length > 0;
  const showProjects = data.projects.length > 0;
  const showCerts = data.certifications.length > 0;
  const showSkills = data.skills.length > 0 || (!previewMode && showSkillsBox);
  const showLanguages = data.languages.length > 0 || (!previewMode && showLangsBox);

  const sectionHeadingClass = isClassic
    ? 'text-[12px] font-bold uppercase tracking-[0.12em] text-[#082046] border-b border-[#082046] pb-0.5 mb-2'
    : isModern || isFresher || isTwoCol
      ? 'text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#0e7bf4] border-b border-[#d5e6fb] pb-1 mb-2'
      : isMinimal
        ? 'text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500 mb-2'
        : 'text-[11px] font-bold uppercase tracking-wider text-[#082046] border-b border-slate-300 pb-0.5 mb-1.5';

  const renderSummarySection = () =>
    showSummary ? (
      <section key="summary" className={isCompact ? 'mb-3' : 'mb-4'}>
        <div className="flex items-center justify-between gap-2">
          <h2 className={sectionHeadingClass}>
            {isFresher || isClassic ? 'Career Objective' : 'Professional Summary'}
          </h2>
          {!previewMode && (
            <button
              type="button"
              onClick={() => {
                setShowSummaryBox(false);
                onChange({ ...data, summary: '' });
              }}
              className="text-[11px] text-slate-400 hover:text-rose-600 mb-1"
              title="Remove summary"
            >
              Hide
            </button>
          )}
        </div>
        <AutoTextarea
          readOnly={previewMode}
          value={data.summary}
          rows={isCompact ? 2 : 3}
          onChange={(v) => onChange({ ...data, summary: v })}
          placeholder="Write 2–3 crisp lines about your background, key strengths, and target role or exam..."
          className="text-[12.5px] leading-relaxed text-slate-700"
        />
      </section>
    ) : null;

  const renderExperienceSection = () =>
    showExperience ? (
      <section key="experience" className={isCompact ? 'mb-3' : 'mb-4'}>
        <div className="flex items-center justify-between gap-2 mb-1">
          <h2 className={`${sectionHeadingClass} flex-1 mb-0`}>Experience</h2>
          {!previewMode && (
            <button
              type="button"
              onClick={() => onChange({ ...data, experience: [...data.experience, createBlankExperience()] })}
              className="inline-flex items-center gap-1 rounded-lg bg-[#e0edfb] px-2 py-0.5 text-[11px] font-bold text-[#0e7bf4] hover:bg-[#cfe3fb]"
            >
              <Plus className="size-3" /> Add
            </button>
          )}
        </div>
        <div className={isCompact ? 'space-y-2' : 'space-y-3'}>
          {data.experience.map((exp, idx) => (
            <div key={exp.id} className="group rounded-lg p-1 -mx-1 hover:bg-slate-50/70">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1 grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-1">
                  <InlineInput
                    readOnly={previewMode}
                    value={exp.role}
                    placeholder="Role / Designation (e.g. Junior Software Intern)"
                    className="text-[13px] font-bold text-[#082046]"
                    onChange={(v) => {
                      const next = [...data.experience];
                      next[idx] = { ...exp, role: v };
                      onChange({ ...data, experience: next });
                    }}
                  />
                  {previewMode ? (
                    <span className="text-[11.5px] text-slate-500 whitespace-nowrap">
                      {[exp.start_date, exp.current ? 'Present' : exp.end_date].filter(Boolean).join(' – ')}
                    </span>
                  ) : (
                    <div className="flex items-center gap-1 text-[11.5px] text-slate-500">
                      <input
                        type="text"
                        value={exp.start_date}
                        placeholder="Start (e.g. Jun 2024)"
                        onChange={(e) => {
                          const next = [...data.experience];
                          next[idx] = { ...exp, start_date: e.target.value };
                          onChange({ ...data, experience: next });
                        }}
                        className="w-24 rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[11px]"
                      />
                      <span>–</span>
                      {!exp.current && (
                        <input
                          type="text"
                          value={exp.end_date}
                          placeholder="End"
                          onChange={(e) => {
                            const next = [...data.experience];
                            next[idx] = { ...exp, end_date: e.target.value };
                            onChange({ ...data, experience: next });
                          }}
                          className="w-24 rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[11px]"
                        />
                      )}
                      <label className="inline-flex items-center gap-1 text-[10.5px] font-semibold cursor-pointer">
                        <input
                          type="checkbox"
                          checked={exp.current}
                          onChange={(e) => {
                            const next = [...data.experience];
                            next[idx] = { ...exp, current: e.target.checked };
                            onChange({ ...data, experience: next });
                          }}
                        />
                        Present
                      </label>
                    </div>
                  )}
                </div>
                {!previewMode && (
                  <ItemToolbar
                    index={idx}
                    total={data.experience.length}
                    label="experience"
                    onMove={(dir) => onChange({ ...data, experience: moveItem(data.experience, idx, dir) })}
                    onDelete={() =>
                      onChange({ ...data, experience: data.experience.filter((_, i) => i !== idx) })
                    }
                  />
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                <InlineInput
                  readOnly={previewMode}
                  value={exp.company}
                  placeholder="Organization / Company"
                  className="text-[12px] font-semibold text-slate-700"
                  onChange={(v) => {
                    const next = [...data.experience];
                    next[idx] = { ...exp, company: v };
                    onChange({ ...data, experience: next });
                  }}
                />
                <InlineInput
                  readOnly={previewMode}
                  value={exp.location}
                  placeholder="City (e.g. Hyderabad)"
                  className="text-[11.5px] text-slate-500 sm:text-right"
                  onChange={(v) => {
                    const next = [...data.experience];
                    next[idx] = { ...exp, location: v };
                    onChange({ ...data, experience: next });
                  }}
                />
              </div>

              <ul className="mt-1 space-y-0.5 pl-4 list-disc">
                {exp.bullets.map((b, bIdx) =>
                  previewMode && !b.trim() ? null : (
                    <li key={bIdx} className="text-[12px] text-slate-700">
                      <div className="flex items-start gap-1">
                        <InlineInput
                          readOnly={previewMode}
                          value={b}
                          placeholder="Describe impact or key responsibility..."
                          className="text-[12px] text-slate-700"
                          onChange={(v) => {
                            const next = [...data.experience];
                            const bullets = [...exp.bullets];
                            bullets[bIdx] = v;
                            next[idx] = { ...exp, bullets };
                            onChange({ ...data, experience: next });
                          }}
                        />
                        {!previewMode && exp.bullets.length > 1 && (
                          <button
                            type="button"
                            onClick={() => {
                              const next = [...data.experience];
                              next[idx] = { ...exp, bullets: exp.bullets.filter((_, j) => j !== bIdx) };
                              onChange({ ...data, experience: next });
                            }}
                            aria-label="Remove bullet"
                            className="p-0.5 text-slate-400 hover:text-rose-600"
                          >
                            <X className="size-3" />
                          </button>
                        )}
                      </div>
                    </li>
                  ),
                )}
              </ul>
              {!previewMode && (
                <button
                  type="button"
                  onClick={() => {
                    const next = [...data.experience];
                    next[idx] = { ...exp, bullets: [...exp.bullets, ''] };
                    onChange({ ...data, experience: next });
                  }}
                  className="mt-1 ml-4 text-[11px] font-semibold text-[#0e7bf4] hover:underline"
                >
                  + Add bullet
                </button>
              )}
            </div>
          ))}
        </div>
      </section>
    ) : null;

  const renderEducationSection = () =>
    showEducation ? (
      <section key="education" className={isCompact ? 'mb-3' : 'mb-4'}>
        <div className="flex items-center justify-between gap-2 mb-1">
          <h2 className={`${sectionHeadingClass} flex-1 mb-0`}>Education</h2>
          {!previewMode && (
            <button
              type="button"
              onClick={() => onChange({ ...data, education: [...data.education, createBlankEducation()] })}
              className="inline-flex items-center gap-1 rounded-lg bg-[#e0edfb] px-2 py-0.5 text-[11px] font-bold text-[#0e7bf4] hover:bg-[#cfe3fb]"
            >
              <Plus className="size-3" /> Add
            </button>
          )}
        </div>
        <div className={isCompact ? 'space-y-1.5' : 'space-y-2.5'}>
          {data.education.map((edu, idx) => {
            const titleText =
              edu.degree && edu.stream
                ? `${edu.degree} in ${edu.stream}`
                : edu.degree || edu.stream || EDUCATION_LEVEL_LABELS[edu.level];
            const scoreText =
              edu.score != null
                ? edu.score_type === 'cgpa'
                  ? `${edu.score} CGPA`
                  : edu.score_type === 'percentage'
                    ? `${edu.score}%`
                    : `${edu.score} Grade`
                : '';

            return (
              <div key={edu.id} className="rounded-lg p-1 -mx-1 hover:bg-slate-50/70">
                <div className="flex items-start justify-between gap-2">
                  {previewMode ? (
                    <div className="flex-1">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="text-[13px] font-bold text-[#082046]">{titleText}</span>
                        <span className="text-[11.5px] text-slate-500">
                          {edu.status === 'pursuing'
                            ? edu.year_of_passing
                              ? `Pursuing (${edu.year_of_passing})`
                              : 'Pursuing'
                            : edu.year_of_passing || ''}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-baseline justify-between gap-2 text-[12px] text-slate-700">
                        <span>
                          {[edu.institution_name, edu.board_or_university].filter(Boolean).join(' · ')}
                        </span>
                        {scoreText && <span className="font-semibold text-[#082046]">{scoreText}</span>}
                      </div>
                    </div>
                  ) : (
                    <div className="flex-1 space-y-1.5">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
                        <select
                          aria-label="Education level"
                          value={edu.level}
                          onChange={(e) => {
                            const next = [...data.education];
                            next[idx] = { ...edu, level: e.target.value as EducationLevel };
                            onChange({ ...data, education: next });
                          }}
                          className="rounded border border-slate-200 bg-white px-2 py-1 text-[11.5px] font-semibold text-[#082046]"
                        >
                          {EDUCATION_LEVELS.map((lvl) => (
                            <option key={lvl} value={lvl}>
                              {EDUCATION_LEVEL_LABELS[lvl]}
                            </option>
                          ))}
                        </select>
                        <InlineInput
                          value={edu.degree}
                          placeholder="Degree (e.g. B.Tech / SSC)"
                          className="text-[12.5px] font-bold text-[#082046]"
                          onChange={(v) => {
                            const next = [...data.education];
                            next[idx] = { ...edu, degree: v };
                            onChange({ ...data, education: next });
                          }}
                        />
                        <InlineInput
                          value={edu.stream}
                          placeholder="Stream / Branch (e.g. CSE)"
                          className="text-[12px] text-slate-700"
                          onChange={(v) => {
                            const next = [...data.education];
                            next[idx] = { ...edu, stream: v };
                            onChange({ ...data, education: next });
                          }}
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        <InlineInput
                          value={edu.institution_name}
                          placeholder="School / College Name"
                          className="text-[12px] text-slate-700"
                          onChange={(v) => {
                            const next = [...data.education];
                            next[idx] = { ...edu, institution_name: v };
                            onChange({ ...data, education: next });
                          }}
                        />
                        <InlineInput
                          value={edu.board_or_university}
                          placeholder="Board / University (e.g. JNTUH / CBSE)"
                          className="text-[12px] text-slate-600"
                          onChange={(v) => {
                            const next = [...data.education];
                            next[idx] = { ...edu, board_or_university: v };
                            onChange({ ...data, education: next });
                          }}
                        />
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 text-[11.5px]">
                        <input
                          type="number"
                          value={edu.year_of_passing ?? ''}
                          placeholder="Year (e.g. 2025)"
                          min={1950}
                          max={2040}
                          onChange={(e) => {
                            const n = e.target.value ? parseInt(e.target.value, 10) : null;
                            const next = [...data.education];
                            next[idx] = { ...edu, year_of_passing: Number.isNaN(n) ? null : n };
                            onChange({ ...data, education: next });
                          }}
                          className="w-24 rounded border border-slate-200 bg-white px-1.5 py-0.5"
                        />
                        <input
                          type="number"
                          step="0.01"
                          value={edu.score ?? ''}
                          placeholder="Score"
                          min={0}
                          max={100}
                          onChange={(e) => {
                            const n = e.target.value ? parseFloat(e.target.value) : null;
                            const next = [...data.education];
                            next[idx] = { ...edu, score: n != null && !Number.isNaN(n) ? n : null };
                            onChange({ ...data, education: next });
                          }}
                          className="w-20 rounded border border-slate-200 bg-white px-1.5 py-0.5"
                        />
                        <select
                          aria-label="Score type"
                          value={edu.score_type}
                          onChange={(e) => {
                            const next = [...data.education];
                            next[idx] = { ...edu, score_type: e.target.value as ScoreType };
                            onChange({ ...data, education: next });
                          }}
                          className="rounded border border-slate-200 bg-white px-1.5 py-0.5"
                        >
                          <option value="percentage">%</option>
                          <option value="cgpa">CGPA</option>
                          <option value="grade">Grade</option>
                        </select>
                        <select
                          aria-label="Education status"
                          value={edu.status}
                          onChange={(e) => {
                            const next = [...data.education];
                            next[idx] = { ...edu, status: e.target.value as EducationStatus };
                            onChange({ ...data, education: next });
                          }}
                          className="rounded border border-slate-200 bg-white px-1.5 py-0.5"
                        >
                          <option value="completed">Completed</option>
                          <option value="pursuing">Pursuing</option>
                        </select>
                      </div>
                    </div>
                  )}
                  {!previewMode && (
                    <ItemToolbar
                      index={idx}
                      total={data.education.length}
                      label="education"
                      onMove={(dir) => onChange({ ...data, education: moveItem(data.education, idx, dir) })}
                      onDelete={() =>
                        onChange({ ...data, education: data.education.filter((_, i) => i !== idx) })
                      }
                    />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    ) : null;

  const renderProjectsSection = () =>
    showProjects ? (
      <section key="projects" className={isCompact ? 'mb-3' : 'mb-4'}>
        <div className="flex items-center justify-between gap-2 mb-1">
          <h2 className={`${sectionHeadingClass} flex-1 mb-0`}>Projects</h2>
          {!previewMode && (
            <button
              type="button"
              onClick={() => onChange({ ...data, projects: [...data.projects, createBlankProject()] })}
              className="inline-flex items-center gap-1 rounded-lg bg-[#e0edfb] px-2 py-0.5 text-[11px] font-bold text-[#0e7bf4] hover:bg-[#cfe3fb]"
            >
              <Plus className="size-3" /> Add
            </button>
          )}
        </div>
        <div className={isCompact ? 'space-y-2' : 'space-y-2.5'}>
          {data.projects.map((proj, idx) => (
            <div key={proj.id} className="rounded-lg p-1 -mx-1 hover:bg-slate-50/70">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-1">
                  <InlineInput
                    readOnly={previewMode}
                    value={proj.name}
                    placeholder="Project Name (e.g. Scholarship Eligibility Checker)"
                    className="text-[13px] font-bold text-[#082046]"
                    onChange={(v) => {
                      const next = [...data.projects];
                      next[idx] = { ...proj, name: v };
                      onChange({ ...data, projects: next });
                    }}
                  />
                  <InlineInput
                    readOnly={previewMode}
                    value={proj.tech_stack}
                    placeholder="Tech stack (e.g. React, PostgreSQL)"
                    className="text-[11.5px] font-medium text-[#0e7bf4] sm:text-right"
                    onChange={(v) => {
                      const next = [...data.projects];
                      next[idx] = { ...proj, tech_stack: v };
                      onChange({ ...data, projects: next });
                    }}
                  />
                </div>
                {!previewMode && (
                  <ItemToolbar
                    index={idx}
                    total={data.projects.length}
                    label="project"
                    onMove={(dir) => onChange({ ...data, projects: moveItem(data.projects, idx, dir) })}
                    onDelete={() =>
                      onChange({ ...data, projects: data.projects.filter((_, i) => i !== idx) })
                    }
                  />
                )}
              </div>

              {(!previewMode || proj.link) && (
                <InlineInput
                  readOnly={previewMode}
                  value={proj.link}
                  placeholder="Project URL (optional)"
                  className="text-[11px] text-slate-500"
                  onChange={(v) => {
                    const next = [...data.projects];
                    next[idx] = { ...proj, link: v };
                    onChange({ ...data, projects: next });
                  }}
                />
              )}

              <ul className="mt-1 space-y-0.5 pl-4 list-disc">
                {proj.bullets.map((b, bIdx) =>
                  previewMode && !b.trim() ? null : (
                    <li key={bIdx} className="text-[12px] text-slate-700">
                      <div className="flex items-start gap-1">
                        <InlineInput
                          readOnly={previewMode}
                          value={b}
                          placeholder="What you built and the measurable outcome..."
                          className="text-[12px] text-slate-700"
                          onChange={(v) => {
                            const next = [...data.projects];
                            const bullets = [...proj.bullets];
                            bullets[bIdx] = v;
                            next[idx] = { ...proj, bullets };
                            onChange({ ...data, projects: next });
                          }}
                        />
                        {!previewMode && proj.bullets.length > 1 && (
                          <button
                            type="button"
                            onClick={() => {
                              const next = [...data.projects];
                              next[idx] = { ...proj, bullets: proj.bullets.filter((_, j) => j !== bIdx) };
                              onChange({ ...data, projects: next });
                            }}
                            aria-label="Remove project bullet"
                            className="p-0.5 text-slate-400 hover:text-rose-600"
                          >
                            <X className="size-3" />
                          </button>
                        )}
                      </div>
                    </li>
                  ),
                )}
              </ul>
              {!previewMode && (
                <button
                  type="button"
                  onClick={() => {
                    const next = [...data.projects];
                    next[idx] = { ...proj, bullets: [...proj.bullets, ''] };
                    onChange({ ...data, projects: next });
                  }}
                  className="mt-1 ml-4 text-[11px] font-semibold text-[#0e7bf4] hover:underline"
                >
                  + Add bullet
                </button>
              )}
            </div>
          ))}
        </div>
      </section>
    ) : null;

  const renderCertsSection = () =>
    showCerts ? (
      <section key="certifications" className={isCompact ? 'mb-3' : 'mb-4'}>
        <div className="flex items-center justify-between gap-2 mb-1">
          <h2 className={`${sectionHeadingClass} flex-1 mb-0`}>Certifications</h2>
          {!previewMode && (
            <button
              type="button"
              onClick={() =>
                onChange({ ...data, certifications: [...data.certifications, createBlankCertification()] })
              }
              className="inline-flex items-center gap-1 rounded-lg bg-[#e0edfb] px-2 py-0.5 text-[11px] font-bold text-[#0e7bf4] hover:bg-[#cfe3fb]"
            >
              <Plus className="size-3" /> Add
            </button>
          )}
        </div>
        <div className="space-y-1.5">
          {data.certifications.map((cert, idx) => (
            <div key={cert.id} className="flex items-start justify-between gap-2 rounded-lg p-1 -mx-1 hover:bg-slate-50/70">
              {previewMode ? (
                <div className="text-[12px] text-slate-700">
                  <span className="font-bold text-[#082046]">{cert.title}</span>
                  {(cert.issuer || cert.year) && (
                    <span> · {[cert.issuer, cert.year].filter(Boolean).join(' (') + (cert.year && cert.issuer ? ')' : '')}</span>
                  )}
                  {cert.credential_id && <span className="text-slate-500"> · ID: {cert.credential_id}</span>}
                </div>
              ) : (
                <div className="flex-1 grid grid-cols-1 sm:grid-cols-4 gap-1">
                  <InlineInput
                    value={cert.title}
                    placeholder="Certificate name (e.g. CCC / AWS)"
                    className="sm:col-span-2 text-[12px] font-bold text-[#082046]"
                    onChange={(v) => {
                      const next = [...data.certifications];
                      next[idx] = { ...cert, title: v };
                      onChange({ ...data, certifications: next });
                    }}
                  />
                  <InlineInput
                    value={cert.issuer}
                    placeholder="Issuer (e.g. NIELIT)"
                    className="text-[12px] text-slate-700"
                    onChange={(v) => {
                      const next = [...data.certifications];
                      next[idx] = { ...cert, issuer: v };
                      onChange({ ...data, certifications: next });
                    }}
                  />
                  <InlineInput
                    value={cert.year}
                    placeholder="Year (e.g. 2025)"
                    className="text-[12px] text-slate-600"
                    onChange={(v) => {
                      const next = [...data.certifications];
                      next[idx] = { ...cert, year: v };
                      onChange({ ...data, certifications: next });
                    }}
                  />
                </div>
              )}
              {!previewMode && (
                <ItemToolbar
                  index={idx}
                  total={data.certifications.length}
                  label="certification"
                  onMove={(dir) => onChange({ ...data, certifications: moveItem(data.certifications, idx, dir) })}
                  onDelete={() =>
                    onChange({ ...data, certifications: data.certifications.filter((_, i) => i !== idx) })
                  }
                />
              )}
            </div>
          ))}
        </div>
      </section>
    ) : null;

  const renderSkillsSection = () =>
    showSkills ? (
      <section key="skills" className={isCompact ? 'mb-3' : 'mb-4'}>
        <div className="flex items-center justify-between gap-2 mb-1">
          <h2 className={`${sectionHeadingClass} flex-1 mb-0`}>Skills</h2>
          {!previewMode && data.skills.length === 0 && (
            <button
              type="button"
              onClick={() => setShowSkillsBox(false)}
              className="text-[11px] text-slate-400 hover:text-rose-600"
            >
              Hide
            </button>
          )}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {data.skills.map((skill, idx) => (
            <span
              key={`${skill}-${idx}`}
              className="inline-flex items-center gap-1 rounded-full border border-[#c4d7ec] bg-[#f4f8fe] px-2.5 py-0.5 text-[11.5px] font-semibold text-[#082046]"
            >
              <span>{skill}</span>
              {!previewMode && (
                <button
                  type="button"
                  onClick={() =>
                    onChange({ ...data, skills: data.skills.filter((_, i) => i !== idx) })
                  }
                  aria-label={`Remove skill ${skill}`}
                  className="text-slate-400 hover:text-rose-600"
                >
                  <X className="size-3" />
                </button>
              )}
            </span>
          ))}
        </div>
        {!previewMode && (
          <div className="mt-2 flex items-center gap-1.5">
            <input
              type="text"
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ',') {
                  e.preventDefault();
                  addSkill();
                }
              }}
              placeholder="Type a skill and press Enter (e.g. MS Excel, Python)"
              className="flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs outline-none focus:border-[#0e7bf4]"
            />
            <button
              type="button"
              onClick={addSkill}
              className="rounded-lg bg-[#082046] px-2.5 py-1 text-xs font-bold text-white hover:bg-[#0e7bf4]"
            >
              Add
            </button>
          </div>
        )}
      </section>
    ) : null;

  const renderLanguagesSection = () =>
    showLanguages ? (
      <section key="languages" className={isCompact ? 'mb-2' : 'mb-3'}>
        <div className="flex items-center justify-between gap-2 mb-1">
          <h2 className={`${sectionHeadingClass} flex-1 mb-0`}>Languages</h2>
          {!previewMode && data.languages.length === 0 && (
            <button
              type="button"
              onClick={() => setShowLangsBox(false)}
              className="text-[11px] text-slate-400 hover:text-rose-600"
            >
              Hide
            </button>
          )}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {data.languages.map((lang, idx) => (
            <span
              key={`${lang}-${idx}`}
              className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11.5px] font-medium text-slate-700"
            >
              <span>{lang}</span>
              {!previewMode && (
                <button
                  type="button"
                  onClick={() =>
                    onChange({ ...data, languages: data.languages.filter((_, i) => i !== idx) })
                  }
                  aria-label={`Remove language ${lang}`}
                  className="text-slate-400 hover:text-rose-600"
                >
                  <X className="size-3" />
                </button>
              )}
            </span>
          ))}
        </div>
        {!previewMode && (
          <div className="mt-2 flex items-center gap-1.5">
            <input
              type="text"
              value={langInput}
              onChange={(e) => setLangInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ',') {
                  e.preventDefault();
                  addLang();
                }
              }}
              placeholder="Add language (e.g. English, Telugu, Hindi)"
              className="flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs outline-none focus:border-[#0e7bf4]"
            />
            <button
              type="button"
              onClick={addLang}
              className="rounded-lg bg-[#082046] px-2.5 py-1 text-xs font-bold text-white hover:bg-[#0e7bf4]"
            >
              Add
            </button>
          </div>
        )}
      </section>
    ) : null;

  const renderHeader = () => {
    const stateLabel =
      INDIAN_STATES.find((s) => s.code === data.personal.state_code)?.name || data.personal.state_code;
    const locationStr = [data.personal.city, stateLabel, data.personal.pin_code].filter(Boolean).join(', ');
    const contactLine = [
      data.personal.email,
      data.personal.phone,
      locationStr,
      data.personal.linkedin,
      data.personal.github,
      data.personal.portfolio,
    ]
      .filter(Boolean)
      .join('  ·  ');

    return (
      <header
        className={
          isModern
            ? 'bg-[#0e7bf4] text-white -mx-4 sm:-mx-10 -mt-5 sm:-mt-9 px-4 sm:px-10 py-5 mb-5'
            : isFresher
              ? 'rounded-2xl bg-[#f2f7fe] border-l-4 border-[#0e7bf4] p-4 mb-5'
              : isClassic
                ? 'text-center border-b-2 border-[#082046] pb-3 mb-4'
                : isMinimal
                  ? 'border-b border-slate-200 pb-3 mb-4'
                  : 'border-b border-slate-300 pb-2.5 mb-3'
        }
      >
        <InlineInput
          readOnly={previewMode}
          value={data.personal.full_name}
          placeholder="Your Full Name"
          ariaLabel="Full Name"
          className={`block text-xl sm:text-2xl font-black tracking-tight ${
            isModern ? 'text-white placeholder:text-white/70' : 'text-[#082046]'
          } ${isClassic ? 'text-center' : ''}`}
          onChange={(v) => setPersonal({ full_name: v })}
        />
        {(data.personal.headline || !previewMode) && (
          <InlineInput
            readOnly={previewMode}
            value={data.personal.headline}
            placeholder="Headline (e.g. B.Tech Graduate · SSC / Banking Aspirant)"
            ariaLabel="Headline"
            className={`block text-[13px] font-semibold mt-0.5 ${
              isModern ? 'text-blue-50 placeholder:text-blue-100/75' : 'text-slate-600'
            } ${isClassic ? 'text-center' : ''}`}
            onChange={(v) => setPersonal({ headline: v })}
          />
        )}

        {previewMode ? (
          <>
            {contactLine && (
              <p className={`mt-1.5 text-[11.5px] ${isModern ? 'text-blue-50' : 'text-slate-600'} ${isClassic ? 'text-center' : ''}`}>
                {contactLine}
              </p>
            )}
            {(data.personal.date_of_birth || data.personal.gender) && (
              <p className={`mt-0.5 text-[11px] ${isModern ? 'text-blue-100' : 'text-slate-500'} ${isClassic ? 'text-center' : ''}`}>
                {[
                  data.personal.date_of_birth ? `DOB: ${data.personal.date_of_birth}` : '',
                  data.personal.gender ? `Gender: ${data.personal.gender.replace(/_/g, ' ')}` : '',
                ]
                  .filter(Boolean)
                  .join('  ·  ')}
              </p>
            )}
          </>
        ) : (
          <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-3 gap-1.5 text-left">
            <InlineInput
              value={data.personal.email}
              placeholder="Email address"
              className={`text-[11.5px] ${isModern ? 'bg-white/10 text-white placeholder:text-blue-100/70' : 'text-slate-700'}`}
              onChange={(v) => setPersonal({ email: v })}
            />
            <InlineInput
              value={data.personal.phone}
              placeholder="Phone (+91...)"
              className={`text-[11.5px] ${isModern ? 'bg-white/10 text-white placeholder:text-blue-100/70' : 'text-slate-700'}`}
              onChange={(v) => setPersonal({ phone: v })}
            />
            <InlineInput
              value={data.personal.city}
              placeholder="City / District"
              className={`text-[11.5px] ${isModern ? 'bg-white/10 text-white placeholder:text-blue-100/70' : 'text-slate-700'}`}
              onChange={(v) => setPersonal({ city: v })}
            />
            <select
              aria-label="State"
              value={data.personal.state_code}
              onChange={(e) => setPersonal({ state_code: e.target.value })}
              className={`rounded border px-1.5 py-0.5 text-[11.5px] outline-none ${
                isModern
                  ? 'border-white/25 bg-white/15 text-white [&>option]:text-[#082046]'
                  : 'border-slate-200 bg-white text-slate-700'
              }`}
            >
              <option value="">State (optional)</option>
              {INDIAN_STATES.map((s) => (
                <option key={s.code} value={s.code}>
                  {s.name}
                </option>
              ))}
            </select>
            <InlineInput
              value={data.personal.pin_code}
              placeholder="PIN Code"
              className={`text-[11.5px] ${isModern ? 'bg-white/10 text-white placeholder:text-blue-100/70' : 'text-slate-700'}`}
              onChange={(v) => setPersonal({ pin_code: v })}
            />
            <InlineInput
              value={data.personal.linkedin}
              placeholder="LinkedIn URL (optional)"
              className={`text-[11.5px] ${isModern ? 'bg-white/10 text-white placeholder:text-blue-100/70' : 'text-slate-700'}`}
              onChange={(v) => setPersonal({ linkedin: v })}
            />
            <InlineInput
              value={data.personal.github}
              placeholder="GitHub / Portfolio URL"
              className={`text-[11.5px] ${isModern ? 'bg-white/10 text-white placeholder:text-blue-100/70' : 'text-slate-700'}`}
              onChange={(v) => setPersonal({ github: v })}
            />
            <input
              type="date"
              aria-label="Date of birth"
              value={data.personal.date_of_birth}
              onChange={(e) => setPersonal({ date_of_birth: e.target.value })}
              title="Date of birth (optional, useful for govt/bank resumes)"
              className={`rounded border px-1.5 py-0.5 text-[11.5px] outline-none ${
                isModern ? 'border-white/25 bg-white/15 text-white' : 'border-slate-200 bg-white text-slate-700'
              }`}
            />
            <select
              aria-label="Gender"
              value={data.personal.gender}
              onChange={(e) => setPersonal({ gender: e.target.value as UserGender | '' })}
              className={`rounded border px-1.5 py-0.5 text-[11.5px] outline-none ${
                isModern
                  ? 'border-white/25 bg-white/15 text-white [&>option]:text-[#082046]'
                  : 'border-slate-200 bg-white text-slate-700'
              }`}
            >
              <option value="">Gender (optional)</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="transgender">Transgender</option>
              <option value="prefer_not_to_say">Prefer not to say</option>
            </select>
          </div>
        )}
      </header>
    );
  };

  const singleColumnSections = isFresher
    ? [
        renderSummarySection(),
        renderEducationSection(),
        renderSkillsSection(),
        renderProjectsSection(),
        renderExperienceSection(),
        renderCertsSection(),
        renderLanguagesSection(),
      ]
    : isClassic
      ? [
          renderSummarySection(),
          renderEducationSection(),
          renderExperienceSection(),
          renderProjectsSection(),
          renderCertsSection(),
          renderSkillsSection(),
          renderLanguagesSection(),
        ]
      : [
          renderSummarySection(),
          renderExperienceSection(),
          renderEducationSection(),
          renderProjectsSection(),
          renderCertsSection(),
          renderSkillsSection(),
          renderLanguagesSection(),
        ];

  return (
    <div className="space-y-4">
      <article
        className={`mx-auto w-full max-w-[794px] sm:min-h-[1123px] rounded-2xl sm:rounded-none border border-slate-200 bg-white px-4 py-5 sm:px-10 sm:py-9 shadow-lg overflow-hidden ${
          isClassic ? 'font-serif' : 'font-sans'
        }`}
      >
        {renderHeader()}

        {isTwoCol ? (
          <div className="grid grid-cols-1 sm:grid-cols-[230px_1fr] gap-6">
            <aside className="rounded-xl bg-[#f4f7fb] p-3.5 space-y-3 self-start">
              {renderSkillsSection()}
              {renderLanguagesSection()}
              {renderCertsSection()}
              {!previewMode && !showSkills && !showLanguages && !showCerts && (
                <p className="text-[11px] text-slate-400">
                  Add Skills, Languages, or Certifications below to populate this sidebar.
                </p>
              )}
            </aside>
            <div>
              {renderSummarySection()}
              {renderExperienceSection()}
              {renderEducationSection()}
              {renderProjectsSection()}
            </div>
          </div>
        ) : (
          <div>{singleColumnSections}</div>
        )}
      </article>

      {/* Add-section dock for hidden empty sections */}
      {!previewMode && (
        <div className="mx-auto max-w-[794px] rounded-2xl border border-dashed border-[#c4d7ec] bg-white/90 p-3 sm:p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
            Add or show resume sections (empty sections stay hidden from your PDF)
          </p>
          <div className="flex flex-wrap gap-2">
            {!showSummary && (
              <button
                type="button"
                onClick={() => setShowSummaryBox(true)}
                className="inline-flex items-center gap-1 rounded-full border border-[#c4d7ec] bg-[#f4f8fe] px-3 py-1.5 text-xs font-bold text-[#082046] hover:border-[#0e7bf4] hover:text-[#0e7bf4]"
              >
                <Plus className="size-3.5 text-[#0e7bf4]" /> Summary
              </button>
            )}
            <button
              type="button"
              onClick={() => onChange({ ...data, experience: [...data.experience, createBlankExperience()] })}
              className="inline-flex items-center gap-1 rounded-full border border-[#c4d7ec] bg-[#f4f8fe] px-3 py-1.5 text-xs font-bold text-[#082046] hover:border-[#0e7bf4] hover:text-[#0e7bf4]"
            >
              <Plus className="size-3.5 text-[#0e7bf4]" /> Experience
            </button>
            <button
              type="button"
              onClick={() => onChange({ ...data, education: [...data.education, createBlankEducation()] })}
              className="inline-flex items-center gap-1 rounded-full border border-[#c4d7ec] bg-[#f4f8fe] px-3 py-1.5 text-xs font-bold text-[#082046] hover:border-[#0e7bf4] hover:text-[#0e7bf4]"
            >
              <Plus className="size-3.5 text-[#0e7bf4]" /> Education
            </button>
            <button
              type="button"
              onClick={() => onChange({ ...data, projects: [...data.projects, createBlankProject()] })}
              className="inline-flex items-center gap-1 rounded-full border border-[#c4d7ec] bg-[#f4f8fe] px-3 py-1.5 text-xs font-bold text-[#082046] hover:border-[#0e7bf4] hover:text-[#0e7bf4]"
            >
              <Plus className="size-3.5 text-[#0e7bf4]" /> Project
            </button>
            <button
              type="button"
              onClick={() =>
                onChange({ ...data, certifications: [...data.certifications, createBlankCertification()] })
              }
              className="inline-flex items-center gap-1 rounded-full border border-[#c4d7ec] bg-[#f4f8fe] px-3 py-1.5 text-xs font-bold text-[#082046] hover:border-[#0e7bf4] hover:text-[#0e7bf4]"
            >
              <Plus className="size-3.5 text-[#0e7bf4]" /> Certification
            </button>
            {!showSkills && (
              <button
                type="button"
                onClick={() => setShowSkillsBox(true)}
                className="inline-flex items-center gap-1 rounded-full border border-[#c4d7ec] bg-[#f4f8fe] px-3 py-1.5 text-xs font-bold text-[#082046] hover:border-[#0e7bf4] hover:text-[#0e7bf4]"
              >
                <Plus className="size-3.5 text-[#0e7bf4]" /> Skills
              </button>
            )}
            {!showLanguages && (
              <button
                type="button"
                onClick={() => setShowLangsBox(true)}
                className="inline-flex items-center gap-1 rounded-full border border-[#c4d7ec] bg-[#f4f8fe] px-3 py-1.5 text-xs font-bold text-[#082046] hover:border-[#0e7bf4] hover:text-[#0e7bf4]"
              >
                <Plus className="size-3.5 text-[#0e7bf4]" /> Languages
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
