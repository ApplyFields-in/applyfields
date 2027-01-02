'use client';

import React, { useState, useEffect } from 'react';
import {
  Award,
  Check,
  CheckCircle2,
  Copy,
  GraduationCap,
  Pencil,
  Plus,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import { showAppToast } from '@/components/toast-notification-provider';
import { useProfileText } from '@/lib/i18n/profile-text';
import { apiGet, apiPost, apiPut, apiDelete } from '@/lib/api';
import type { UserCompetitiveExamScore } from '@applyfields/types';
import { ModalPortal } from '@/components/ui/modal-portal';
import { parseScoreFraction } from '@/lib/education-catalog';
import { ProfileSection } from './profile-section';

export type ExamType =
  | 'GATE'
  | 'JEE_MAIN'
  | 'JEE_ADVANCED'
  | 'NEET_UG'
  | 'NEET_PG'
  | 'CAT'
  | 'UGC_NET'
  | 'CSIR_NET'
  | 'OTHER';

export interface CompetitiveExamScore {
  id: string;
  examType: ExamType;
  examName: string;
  year: number;
  rollNumber?: string;
  registrationNumber?: string;
  disciplineOrPaper?: string;
  score?: string; // e.g. "782 / 1000" or marks
  marks?: string;
  percentile?: string; // e.g. "99.45"
  allIndiaRank?: string; // e.g. "412"
  categoryRank?: string; // e.g. "OBC-NCL 64"
  awardOrStatus?: string; // e.g. "Qualified for JRF & Assistant Professor"
  verified?: boolean;
}

const EXAM_PRESETS: { type: ExamType; name: string; category: string }[] = [
  { type: 'GATE', name: 'GATE (Graduate Aptitude Test in Engineering)', category: 'Engineering / PSU' },
  { type: 'JEE_MAIN', name: 'JEE Main (NTA)', category: 'Engineering (NIT/IIIT/GFTI)' },
  { type: 'JEE_ADVANCED', name: 'JEE Advanced (IITs)', category: 'Engineering (IITs)' },
  { type: 'NEET_UG', name: 'NEET-UG (National Eligibility cum Entrance Test)', category: 'Medical (MBBS/BDS)' },
  { type: 'NEET_PG', name: 'NEET-PG (Medical Post-Graduate)', category: 'Medical (MD/MS)' },
  { type: 'CAT', name: 'CAT (Common Admission Test - IIMs)', category: 'Management (MBA)' },
  { type: 'UGC_NET', name: 'UGC-NET (National Eligibility Test)', category: 'Lectureship / JRF' },
  { type: 'CSIR_NET', name: 'CSIR-UGC NET (Science Streams)', category: 'Lectureship / JRF' },
  { type: 'OTHER', name: 'Other State / National Entrance (CET / CUET / CLAT)', category: 'General' },
];

function mapDbScoreToUi(item: UserCompetitiveExamScore): CompetitiveExamScore {
  return {
    id: item.id,
    examType: (item.exam_type as ExamType) || 'OTHER',
    examName: item.exam_name,
    year: item.year,
    rollNumber: item.roll_number ?? undefined,
    registrationNumber: item.registration_number ?? undefined,
    disciplineOrPaper: item.discipline_or_paper ?? undefined,
    score: item.score ?? undefined,
    marks: item.marks ?? undefined,
    percentile: item.percentile ?? undefined,
    allIndiaRank: item.all_india_rank ?? undefined,
    categoryRank: item.category_rank ?? undefined,
    awardOrStatus: item.award_or_status ?? undefined,
    verified: item.verified ?? undefined,
  };
}

interface CompetitiveExamScoresCardProps {
  onScoresChange?: (scores: CompetitiveExamScore[]) => void;
}

export function CompetitiveExamScoresCard({ onScoresChange }: CompetitiveExamScoresCardProps) {
  const tx = useProfileText();
  const [scores, setScores] = useState<CompetitiveExamScore[]>([]);
  const [saving, setSaving] = useState(false);

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [copiedRollId, setCopiedRollId] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  // Form State
  const [examType, setExamType] = useState<ExamType | ''>('');
  const [examName, setExamName] = useState('');
  const [year, setYear] = useState('');
  const [rollNumber, setRollNumber] = useState('');
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [disciplineOrPaper, setDisciplineOrPaper] = useState('');
  const [marksObtained, setMarksObtained] = useState('');
  const [marksTotal, setMarksTotal] = useState('');
  const [marks, setMarks] = useState('');
  const [percentile, setPercentile] = useState('');
  const [allIndiaRank, setAllIndiaRank] = useState('');
  const [categoryRank, setCategoryRank] = useState('');
  const [awardOrStatus, setAwardOrStatus] = useState('');

  const loadScores = async () => {
    try {
      const data = await apiGet<UserCompetitiveExamScore[]>('/me/exam-scores');
      if (Array.isArray(data)) {
        const mapped = data.map(mapDbScoreToUi);
        setScores(mapped);
        onScoresChange?.(mapped);
      }
    } catch {
      // fallback
    }
  };

  useEffect(() => {
    loadScores();
  }, []);

  const handleOpenAddModal = () => {
    setEditingId(null);
    setExamType('');
    setExamName('');
    setYear('');
    setRollNumber('');
    setRegistrationNumber('');
    setDisciplineOrPaper('');
    setMarksObtained('');
    setMarksTotal('');
    setMarks('');
    setPercentile('');
    setAllIndiaRank('');
    setCategoryRank('');
    setAwardOrStatus('');
    setFieldErrors({});
    setShowModal(true);
  };

  const handleOpenEditModal = (item: CompetitiveExamScore) => {
    setEditingId(item.id);
    setExamType(item.examType);
    setExamName(item.examName);
    setYear(String(item.year));
    setRollNumber(item.rollNumber || '');
    setRegistrationNumber(item.registrationNumber || '');
    setDisciplineOrPaper(item.disciplineOrPaper || '');
    const parsedScore = parseScoreFraction(item.score || item.marks);
    setMarksObtained(parsedScore.obtained);
    setMarksTotal(parsedScore.total);
    setMarks(item.marks || '');
    setPercentile(item.percentile || '');
    setAllIndiaRank(item.allIndiaRank || '');
    setCategoryRank(item.categoryRank || '');
    setAwardOrStatus(item.awardOrStatus || '');
    setFieldErrors({});
    setShowModal(true);
  };

  const handleExamTypeSelect = (selectedType: ExamType) => {
    setExamType(selectedType);
    if (fieldErrors.examType) setFieldErrors((prev) => ({ ...prev, examType: '' }));
    // The name follows the exam they picked; "Other" is theirs to type
    setExamName(selectedType === 'OTHER' ? '' : selectedType.replace('_', ' '));
  };

  const handleSaveExamScore = async (e: React.FormEvent) => {
    e.preventDefault();
    const errors: Record<string, string> = {};

    if (!examType) {
      errors.examType = tx('err_exam_type');
    }

    if (!examName.trim()) {
      errors.examName = tx('err_exam_name');
    }

    const yr = Number(year);
    if (isNaN(yr) || yr < 1990 || yr > 2035) {
      errors.year = tx('err_year');
    }

    if (percentile.trim()) {
      const p = parseFloat(percentile.trim());
      if (isNaN(p) || p < 0 || p > 100) {
        errors.percentile = tx('err_percentile');
      }
    }

    if (marksTotal.trim() && !marksObtained.trim()) {
      errors.score = tx('err_marks');
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setSaving(true);
    setFieldErrors({});

    const formattedScore = marksObtained.trim()
      ? marksTotal.trim()
        ? `${marksObtained.trim()} / ${marksTotal.trim()}`
        : marksObtained.trim()
      : null;

    // null (not undefined, which JSON drops) is what empties a saved field
    const payload = {
      exam_type: examType,
      exam_name: examName.trim(),
      year: yr,
      roll_number: rollNumber.trim() || null,
      registration_number: registrationNumber.trim() || null,
      discipline_or_paper: disciplineOrPaper.trim() || null,
      score: formattedScore,
      marks: marks.trim() || null,
      percentile: percentile.trim() || null,
      all_india_rank: allIndiaRank.trim() || null,
      category_rank: categoryRank.trim() || null,
      award_or_status: awardOrStatus.trim() || null,
    };

    try {
      if (editingId) {
        const res = await apiPut<UserCompetitiveExamScore>(`/me/exam-scores/${editingId}`, payload);
        if (res.data) {
          const updated = mapDbScoreToUi(res.data);
          const next = scores.map((s) => (s.id === editingId ? updated : s));
          setScores(next);
          onScoresChange?.(next);
          showAppToast({ message: tx('saved_toast'), type: 'success' });
          setShowModal(false);
        } else {
          showAppToast({ message: res.error || tx('save_failed'), type: 'info' });
        }
      } else {
        const res = await apiPost<UserCompetitiveExamScore>('/me/exam-scores', payload);
        if (res.data) {
          const created = mapDbScoreToUi(res.data);
          const next = [created, ...scores];
          setScores(next);
          onScoresChange?.(next);
          showAppToast({ message: tx('saved_toast'), type: 'success' });
          setShowModal(false);
        } else {
          showAppToast({ message: res.error || tx('save_failed'), type: 'info' });
        }
      }
    } catch {
      showAppToast({ message: tx('save_failed'), type: 'info' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (confirm(tx('confirm_remove', { x: name }))) {
      try {
        const res = await apiDelete(`/me/exam-scores/${id}`);
        if (!res.error) {
          const next = scores.filter((s) => s.id !== id);
          setScores(next);
          onScoresChange?.(next);
          showAppToast(tx('removed'));
        } else {
          showAppToast(res.error || tx('remove_failed'));
        }
      } catch {
        showAppToast(tx('remove_failed'));
      }
    }
  };

  const handleCopyRollNumber = (id: string, roll: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(roll);
      setCopiedRollId(id);
      showAppToast(tx('copied'));
      setTimeout(() => setCopiedRollId(null), 2500);
    }
  };

  return (
    <ProfileSection
      id="exam-scores-section"
      icon={Award}
      title={tx('exam_title')}
      hint={tx('exam_hint')}
      action={
        <button
          type="button"
          onClick={handleOpenAddModal}
          className="inline-flex items-center justify-center min-h-[44px] gap-2 px-4 py-2 rounded-xl bg-[#082046] hover:bg-slate-800 text-white text-xs font-semibold shadow-xs focus-visible:ring-2 focus-visible:ring-[#0e7bf4] focus-visible:outline-none transition-colors shrink-0"
        >
          <Plus className="size-4 stroke-[2.5]" />
          <span>{tx('exam_add')}</span>
        </button>
      }
    >
      {/* Scores Grid / Empty state */}
      {scores.length === 0 ? (
        <div className="py-10 text-center space-y-3">
          <div className="size-12 rounded-2xl bg-slate-100 text-slate-500 mx-auto flex items-center justify-center">
            <GraduationCap className="size-6 text-[#0e7bf4]" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-slate-800">{tx('exam_none')}</h4>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
              {tx('exam_none_hint')}
            </p>
          </div>
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
          {scores.map((item) => {
            const hasRank = Boolean(item.allIndiaRank);
            const hasPercentile = Boolean(item.percentile);

            return (
              <div
                key={item.id}
                className="relative rounded-2xl border border-slate-200/90 bg-[#ffffff] p-4 sm:p-5 hover:border-slate-300 transition-all flex flex-col justify-between"
              >
                <div>
                  {/* Top Row: Exam Badge & Year & Actions */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-md border border-[#c4d2e3] bg-[#EDF2F8] text-[11px] font-bold text-[#082046]">
                        {item.examType.replace('_', ' ')}
                      </span>
                      <span className="inline-flex items-center px-2 py-0.5 rounded-md border border-slate-200 bg-slate-50 text-[11px] font-medium text-slate-600">
                        {item.year}
                      </span>
                      {item.verified && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-[10px] font-bold text-emerald-700">
                          <CheckCircle2 className="size-2.5 stroke-[3]" /> {tx('verified')}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleOpenEditModal(item)}
                        className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-[#0e7bf4] focus-visible:outline-none transition-colors"
                        title={tx('edit')}
                        aria-label={tx('edit_x', { x: item.examName })}
                      >
                        <Pencil className="size-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(item.id, item.examName)}
                        className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:outline-none transition-colors"
                        title={tx('remove_x', { x: '' }).trim()}
                        aria-label={tx('remove_x', { x: item.examName })}
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </div>

                  {/* Title & Paper */}
                  <div className="mt-3">
                    <h4 className="text-sm font-bold text-slate-900 leading-snug">
                      {item.examName}
                    </h4>
                    {item.disciplineOrPaper && (
                      <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">
                        {item.disciplineOrPaper}
                      </p>
                    )}
                  </div>

                  {/* Score & Rank Highlights Bar */}
                  {(() => {
                    const parsedFraction = parseScoreFraction(item.score || item.marks);
                    const scoreDisplay = parsedFraction.total
                      ? `${parsedFraction.obtained} / ${parsedFraction.total}`
                      : item.score || item.marks || '—';
                    return (
                      <>
                        <div className="mt-3.5 grid grid-cols-2 gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200/60">
                          <div>
                            <span className="text-[10px] font-medium text-slate-500 uppercase tracking-wider block">
                              {tx(hasRank ? 'exam_air' : 'edu_score')}
                            </span>
                            <span className="text-sm font-extrabold text-[#082046]">
                              {hasRank ? (
                                `AIR ${item.allIndiaRank}`
                              ) : parsedFraction.total ? (
                                tx('exam_out_of', { a: parsedFraction.obtained, b: parsedFraction.total })
                              ) : (
                                scoreDisplay
                              )}
                            </span>
                          </div>

                          <div>
                            <span className="text-[10px] font-medium text-slate-500 uppercase tracking-wider block">
                              {tx(hasPercentile ? 'exam_percentile' : 'exam_result_short')}
                            </span>
                            <span className="text-sm font-bold text-[#0e7bf4]">
                              {hasPercentile ? `${item.percentile} %ile` : item.awardOrStatus || '—'}
                            </span>
                          </div>
                        </div>

                        {/* Additional Metrics Row */}
                        {(item.score || item.marks || item.categoryRank) && (
                          <div className="mt-3 text-[11px] text-slate-600 space-y-1">
                            {(item.score && (hasRank || parsedFraction.total)) && (
                              <div className="flex items-center justify-between">
                                <span className="text-slate-400 font-medium">{tx('edu_score')}:</span>
                                <span className="font-semibold text-slate-800">
                                  {parsedFraction.total
                                    ? tx('exam_out_of', { a: parsedFraction.obtained, b: parsedFraction.total })
                                    : item.score}
                                </span>
                              </div>
                            )}
                            {item.marks && item.marks !== item.score && (
                              <div className="flex items-center justify-between">
                                <span className="text-slate-400 font-medium">{tx('edu_score')}:</span>
                                <span className="font-semibold text-slate-800">{item.marks}</span>
                              </div>
                            )}
                            {item.categoryRank && (
                              <div className="flex items-center justify-between">
                                <span className="text-slate-400 font-medium">{tx('exam_catrank').replace(/\s*\(.*\)/, '')}:</span>
                                <span className="font-semibold text-slate-800">{item.categoryRank}</span>
                              </div>
                            )}
                          </div>
                        )}
                      </>
                    );
                  })()}
                </div>

                {/* Bottom Roll Number footer */}
                {item.rollNumber && (
                  <div className="mt-3.5 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-[11px] text-slate-400 font-medium">
                      {tx('exam_roll_short')}: <span className="font-mono text-slate-700">{item.rollNumber}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyRollNumber(item.id, item.rollNumber!)}
                      className="min-h-[44px] px-2.5 text-[11px] font-semibold text-slate-500 hover:text-slate-800 flex items-center gap-1.5 rounded-lg focus-visible:ring-2 focus-visible:ring-[#0e7bf4] focus-visible:outline-none transition-colors"
                      aria-label={`${tx('copy')}: ${item.rollNumber}`}
                    >
                      {copiedRollId === item.id ? (
                        <>
                          <Check className="size-3.5 text-emerald-600" />
                          <span className="text-emerald-700">{tx('copied')}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="size-3.5" />
                          <span>{tx('copy')}</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Official Footnote */}
      <div className="mt-4 pt-4 border-t border-slate-100 flex items-center gap-2 text-[11px] text-slate-500">
        <ShieldCheck className="size-3.5 text-slate-400 shrink-0" />
        <span>
          {tx('exam_private')}
        </span>
      </div>

      {/* Add / Edit Exam Score Modal */}
      <ModalPortal open={showModal} onClose={() => setShowModal(false)}>
        <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 sm:p-7 shadow-xl max-h-[90vh] overflow-y-auto my-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Award className="size-5 text-[#0e7bf4]" />
                <h3 className="text-base font-bold text-slate-900">
                  {tx(editingId ? 'exam_edit' : 'exam_add')}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-700 focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:outline-none transition-colors"
                aria-label={tx('close')}
              >
                <X className="size-5" />
              </button>
            </div>

            <form onSubmit={handleSaveExamScore} className="mt-4 space-y-4">
              {/* Exam Selection Dropdown */}
              <div>
                <label htmlFor="exam-type-select" className="block text-xs font-semibold text-slate-700 mb-1">
                  {tx('exam_type')} <span className="text-rose-500">*</span>
                </label>
                <select
                  id="exam-type-select"
                  required
                  value={examType}
                  onChange={(e) => handleExamTypeSelect(e.target.value as ExamType)}
                  className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-800 focus:outline-none focus:border-[#0e7bf4] focus-visible:ring-2 focus-visible:ring-[#0e7bf4]/25 transition-all"
                >
                  <option value="" disabled>
                    {tx('exam_type_select')}
                  </option>
                  {EXAM_PRESETS.map((p) => (
                    <option key={p.type} value={p.type}>
                      {p.name} ({p.category})
                    </option>
                  ))}
                </select>
                {fieldErrors.examType && (
                  <p className="mt-1 text-xs text-rose-600 font-medium">{fieldErrors.examType}</p>
                )}
              </div>

              {/* Exam Display Title & Year */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label htmlFor="exam-title-input" className="block text-xs font-semibold text-slate-700 mb-1">
                    {tx('exam_name')} <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="exam-title-input"
                    type="text"
                    required
                    value={examName}
                    onChange={(e) => {
                      setExamName(e.target.value);
                      if (fieldErrors.examName) setFieldErrors((prev) => ({ ...prev, examName: '' }));
                    }}
                    className={`w-full min-h-[44px] rounded-xl border px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:border-[#0e7bf4] focus-visible:ring-2 focus-visible:ring-[#0e7bf4]/25 transition-all ${
                      fieldErrors.examName ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200'
                    }`}
                    aria-invalid={!!fieldErrors.examName}
                  />
                  {fieldErrors.examName && (
                    <p className="mt-1 text-xs text-rose-600 font-medium">{fieldErrors.examName}</p>
                  )}
                </div>
                <div>
                  <label htmlFor="exam-year-input" className="block text-xs font-semibold text-slate-700 mb-1">
                    {tx('year')} <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="exam-year-input"
                    type="number"
                    min="1990"
                    max="2035"
                    required
                    value={year}
                    onChange={(e) => {
                      setYear(e.target.value);
                      if (fieldErrors.year) setFieldErrors((prev) => ({ ...prev, year: '' }));
                    }}
                    className={`w-full min-h-[44px] rounded-xl border px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:border-[#0e7bf4] focus-visible:ring-2 focus-visible:ring-[#0e7bf4]/25 transition-all ${
                      fieldErrors.year ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200'
                    }`}
                    aria-invalid={!!fieldErrors.year}
                  />
                  {fieldErrors.year && (
                    <p className="mt-1 text-xs text-rose-600 font-medium">{fieldErrors.year}</p>
                  )}
                </div>
              </div>

              {/* Discipline / Paper */}
              <div>
                <label htmlFor="exam-discipline-input" className="block text-xs font-semibold text-slate-700 mb-1">
                  {tx('exam_paper')}
                </label>
                <input
                  id="exam-discipline-input"
                  type="text"
                  value={disciplineOrPaper}
                  onChange={(e) => setDisciplineOrPaper(e.target.value)}
                  placeholder="e.g. Computer Science and IT (CS), Medical, Commerce"
                  className="w-full min-h-[44px] rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:border-[#0e7bf4] focus-visible:ring-2 focus-visible:ring-[#0e7bf4]/25 transition-all"
                />
              </div>

              {/* Roll Number & Registration Number */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="exam-roll-input" className="block text-xs font-semibold text-slate-700 mb-1">
                    {tx('exam_roll')}
                  </label>
                  <input
                    id="exam-roll-input"
                    type="text"
                    value={rollNumber}
                    onChange={(e) => setRollNumber(e.target.value)}
                    placeholder="e.g. CS25S37108420"
                    className="w-full min-h-[44px] rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-mono text-slate-800 focus:outline-none focus:border-[#0e7bf4] focus-visible:ring-2 focus-visible:ring-[#0e7bf4]/25 transition-all"
                  />
                </div>
                <div>
                  <label htmlFor="exam-reg-input" className="block text-xs font-semibold text-slate-700 mb-1">
                    {tx('exam_reg')}
                  </label>
                  <input
                    id="exam-reg-input"
                    type="text"
                    value={registrationNumber}
                    onChange={(e) => setRegistrationNumber(e.target.value)}
                    placeholder="e.g. 240310084912"
                    className="w-full min-h-[44px] rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-mono text-slate-800 focus:outline-none focus:border-[#0e7bf4] focus-visible:ring-2 focus-visible:ring-[#0e7bf4]/25 transition-all"
                  />
                </div>
              </div>

              {/* Ranks & Percentile */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="exam-air-input" className="block text-xs font-semibold text-slate-700 mb-1">
                    {tx('exam_air')}
                  </label>
                  <input
                    id="exam-air-input"
                    type="text"
                    value={allIndiaRank}
                    onChange={(e) => setAllIndiaRank(e.target.value)}
                    placeholder="e.g. 428 or AIR 1280"
                    className="w-full min-h-[44px] rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:border-[#0e7bf4] focus-visible:ring-2 focus-visible:ring-[#0e7bf4]/25 transition-all"
                  />
                </div>
                <div>
                  <label htmlFor="exam-percentile-input" className="block text-xs font-semibold text-slate-700 mb-1">
                    {tx('exam_percentile')}
                  </label>
                  <input
                    id="exam-percentile-input"
                    type="text"
                    value={percentile}
                    onChange={(e) => {
                      setPercentile(e.target.value);
                      if (fieldErrors.percentile) setFieldErrors((prev) => ({ ...prev, percentile: '' }));
                    }}
                    placeholder="e.g. 99.18"
                    className={`w-full min-h-[44px] rounded-xl border px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:border-[#0e7bf4] focus-visible:ring-2 focus-visible:ring-[#0e7bf4]/25 transition-all ${
                      fieldErrors.percentile ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200'
                    }`}
                    aria-invalid={!!fieldErrors.percentile}
                  />
                  {fieldErrors.percentile && (
                    <p className="mt-1 text-xs text-rose-600 font-medium">{fieldErrors.percentile}</p>
                  )}
                </div>
              </div>

              {/* Score / Marks Obtained & Out of Total + Category Rank */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label htmlFor="exam-score-obtained" className="block text-xs font-semibold text-slate-700 mb-1">
                    {tx('exam_marks')}
                  </label>
                  <input
                    id="exam-score-obtained"
                    type="text"
                    value={marksObtained}
                    onChange={(e) => {
                      setMarksObtained(e.target.value);
                      if (fieldErrors.score) setFieldErrors((prev) => ({ ...prev, score: '' }));
                    }}
                    placeholder="e.g. 675 or 768"
                    className={`w-full min-h-[44px] rounded-xl border px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:border-[#0E7BF4] focus-visible:ring-2 focus-visible:ring-[#0E7BF4]/25 transition-all ${
                      fieldErrors.score ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200'
                    }`}
                  />
                </div>
                <div>
                  <label htmlFor="exam-score-total" className="block text-xs font-semibold text-slate-700 mb-1">
                    {tx('exam_total')}
                  </label>
                  <input
                    id="exam-score-total"
                    type="text"
                    value={marksTotal}
                    onChange={(e) => {
                      setMarksTotal(e.target.value);
                      if (fieldErrors.score) setFieldErrors((prev) => ({ ...prev, score: '' }));
                    }}
                    placeholder="e.g. 720 or 1000"
                    className="w-full min-h-[44px] rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:border-[#0E7BF4] focus-visible:ring-2 focus-visible:ring-[#0E7BF4]/25 transition-all"
                  />
                </div>
                <div>
                  <label htmlFor="exam-catrank-input" className="block text-xs font-semibold text-slate-700 mb-1">
                    {tx('exam_catrank')}
                  </label>
                  <input
                    id="exam-catrank-input"
                    type="text"
                    value={categoryRank}
                    onChange={(e) => setCategoryRank(e.target.value)}
                    placeholder="e.g. OBC-NCL AIR 64"
                    className="w-full min-h-[44px] rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:border-[#0E7BF4] focus-visible:ring-2 focus-visible:ring-[#0E7BF4]/25 transition-all"
                  />
                </div>
              </div>
              {fieldErrors.score && (
                <p className="mt-1 text-xs text-rose-600 font-medium">{fieldErrors.score}</p>
              )}

              {/* Award / Status */}
              <div>
                <label htmlFor="exam-award-input" className="block text-xs font-semibold text-slate-700 mb-1">
                  {tx('exam_result')}
                </label>
                <input
                  id="exam-award-input"
                  type="text"
                  value={awardOrStatus}
                  onChange={(e) => setAwardOrStatus(e.target.value)}
                  placeholder={tx('exam_result_ph')}
                  className="w-full min-h-[44px] rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:border-[#0e7bf4] focus-visible:ring-2 focus-visible:ring-[#0e7bf4]/25 transition-all"
                />
              </div>

              {/* Actions */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3 flex-wrap">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:outline-none transition-colors"
                >
                  {tx('cancel')}
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center min-h-[44px] px-6 py-2.5 rounded-xl bg-[#0e7bf4] hover:bg-blue-600 focus-visible:ring-2 focus-visible:ring-[#0e7bf4] focus-visible:outline-none disabled:opacity-50 text-white text-xs font-semibold shadow-xs transition-colors"
                >
                  {tx(saving ? 'saving' : 'save')}
                </button>
              </div>
            </form>
          </div>
      </ModalPortal>
    </ProfileSection>
  );
}

