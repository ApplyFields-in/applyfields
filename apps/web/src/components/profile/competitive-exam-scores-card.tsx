'use client';

import React, { useState, useEffect } from 'react';
import {
  Award,
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  Edit2,
  ExternalLink,
  GraduationCap,
  Hash,
  Info,
  Pencil,
  Plus,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import { showAppToast } from '@/components/toast-notification-provider';
import { useLanguage } from '@/lib/i18n/language-context';
import { apiGet, apiPost, apiPut, apiDelete } from '@/lib/api';
import type { UserCompetitiveExamScore } from '@applyfields/types';
import { ModalPortal } from '@/components/ui/modal-portal';
import { parseScoreFraction } from '@/lib/education-catalog';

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
  const { t } = useLanguage();
  const [scores, setScores] = useState<CompetitiveExamScore[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [copiedRollId, setCopiedRollId] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  // Form State
  const [examType, setExamType] = useState<ExamType>('GATE');
  const [examName, setExamName] = useState('');
  const [year, setYear] = useState<number>(2025);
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
    setLoading(true);
    try {
      const data = await apiGet<UserCompetitiveExamScore[]>('/me/exam-scores');
      if (Array.isArray(data)) {
        const mapped = data.map(mapDbScoreToUi);
        setScores(mapped);
        onScoresChange?.(mapped);
      }
    } catch {
      // fallback
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadScores();
  }, []);

  const handleOpenAddModal = () => {
    setEditingId(null);
    setExamType('GATE');
    setExamName('GATE 2025');
    setYear(2025);
    setRollNumber('');
    setRegistrationNumber('');
    setDisciplineOrPaper('Computer Science and Information Technology (CS)');
    setMarksObtained('');
    setMarksTotal('');
    setMarks('');
    setPercentile('');
    setAllIndiaRank('');
    setCategoryRank('');
    setAwardOrStatus('Qualified');
    setFieldErrors({});
    setShowModal(true);
  };

  const handleOpenEditModal = (item: CompetitiveExamScore) => {
    setEditingId(item.id);
    setExamType(item.examType);
    setExamName(item.examName);
    setYear(item.year);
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
    const preset = EXAM_PRESETS.find((p) => p.type === selectedType);
    if (preset) {
      setExamName(`${preset.type === 'OTHER' ? 'State Entrance Exam' : preset.type.replace('_', ' ')} ${year}`);
    }
    // Set sensible discipline default
    if (selectedType === 'GATE') {
      setDisciplineOrPaper('Computer Science & IT (CS)');
    } else if (selectedType === 'NEET_UG' || selectedType === 'NEET_PG') {
      setDisciplineOrPaper('Medical / Dental');
    } else if (selectedType === 'JEE_MAIN' || selectedType === 'JEE_ADVANCED') {
      setDisciplineOrPaper('Paper 1: B.E. / B.Tech');
    } else if (selectedType === 'CAT') {
      setDisciplineOrPaper('Management Aptitude (VARC, DILR, QA)');
    } else if (selectedType === 'UGC_NET') {
      setDisciplineOrPaper('Commerce / Computer Science');
    }
  };

  const handleSaveExamScore = async (e: React.FormEvent) => {
    e.preventDefault();
    const errors: Record<string, string> = {};

    if (!examName.trim()) {
      errors.examName = 'Please enter a valid examination title.';
    }

    const yr = Number(year);
    if (isNaN(yr) || yr < 1990 || yr > 2035) {
      errors.year = 'Please enter a valid year between 1990 and 2035.';
    }

    if (percentile.trim()) {
      const p = parseFloat(percentile.trim());
      if (isNaN(p) || p < 0 || p > 100) {
        errors.percentile = 'Percentile must be between 0 and 100.';
      }
    }

    if (marksTotal.trim() && !marksObtained.trim()) {
      errors.score = 'Enter marks obtained along with the total marks.';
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
      : undefined;

    const payload = {
      exam_type: examType,
      exam_name: examName.trim() || `${examType} ${year}`,
      year: Number(year) || new Date().getFullYear(),
      roll_number: rollNumber.trim() || undefined,
      registration_number: registrationNumber.trim() || undefined,
      discipline_or_paper: disciplineOrPaper.trim() || undefined,
      score: formattedScore,
      marks: marks.trim() || undefined,
      percentile: percentile.trim() || undefined,
      all_india_rank: allIndiaRank.trim() || undefined,
      category_rank: categoryRank.trim() || undefined,
      award_or_status: awardOrStatus.trim() || 'Qualified',
    };

    try {
      if (editingId) {
        const res = await apiPut<UserCompetitiveExamScore>(`/me/exam-scores/${editingId}`, payload);
        if (res.data) {
          const updated = mapDbScoreToUi(res.data);
          const next = scores.map((s) => (s.id === editingId ? updated : s));
          setScores(next);
          onScoresChange?.(next);
          showAppToast({ message: 'Competitive exam score updated successfully.', type: 'success' });
          setShowModal(false);
        } else {
          showAppToast({ message: res.error || 'Failed to update exam score', type: 'info' });
        }
      } else {
        const res = await apiPost<UserCompetitiveExamScore>('/me/exam-scores', payload);
        if (res.data) {
          const created = mapDbScoreToUi(res.data);
          const next = [created, ...scores];
          setScores(next);
          onScoresChange?.(next);
          showAppToast({ message: 'Competitive exam score added to your credentials.', type: 'success' });
          setShowModal(false);
        } else {
          showAppToast({ message: res.error || 'Failed to add exam score', type: 'info' });
        }
      }
    } catch {
      showAppToast({ message: 'An unexpected network error occurred. Please try again.', type: 'info' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (confirm(`Remove record for ${name}?`)) {
      try {
        const res = await apiDelete(`/me/exam-scores/${id}`);
        if (!res.error) {
          const next = scores.filter((s) => s.id !== id);
          setScores(next);
          onScoresChange?.(next);
          showAppToast('Exam record removed.');
        } else {
          showAppToast(res.error || 'Failed to remove exam record');
        }
      } catch {
        showAppToast('Failed to remove exam record');
      }
    }
  };

  const handleCopyRollNumber = (id: string, roll: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(roll);
      setCopiedRollId(id);
      showAppToast(`Roll number copied: ${roll}`);
      setTimeout(() => setCopiedRollId(null), 2500);
    }
  };

  return (
    <div
      id="exam-scores"
      className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-7 shadow-sm transition-all"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <Award className="size-5 text-[#0e7bf4]" />
            <h3 className="text-lg font-bold text-slate-900 tracking-tight">
              {t('profile_exam_scores_title')}
            </h3>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            {t('profile_exam_scores_desc')}
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAddModal}
          className="inline-flex items-center justify-center min-h-[44px] gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold shadow-xs focus-visible:ring-2 focus-visible:ring-[#0e7bf4] focus-visible:outline-none transition-colors shrink-0"
        >
          <Plus className="size-4 stroke-[2.5]" />
          <span>{t('profile_btn_add_exam')}</span>
        </button>
      </div>

      {/* Scores Grid / Empty state */}
      {scores.length === 0 ? (
        <div className="py-10 text-center space-y-3">
          <div className="size-12 rounded-2xl bg-slate-100 text-slate-500 mx-auto flex items-center justify-center">
            <GraduationCap className="size-6 text-[#0e7bf4]" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-slate-800">{t('profile_no_exams')}</h4>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
              {t('profile_no_exams_desc')}
            </p>
          </div>
          <button
            type="button"
            onClick={handleOpenAddModal}
            className="inline-flex items-center min-h-[44px] px-5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-[#0e7bf4] focus-visible:outline-none transition-colors"
          >
            {t('profile_btn_add_exam')}
          </button>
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
                          <CheckCircle2 className="size-2.5 stroke-[3]" /> Verified
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleOpenEditModal(item)}
                        className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-[#0e7bf4] focus-visible:outline-none transition-colors"
                        title="Edit Score"
                        aria-label={`Edit ${item.examName}`}
                      >
                        <Pencil className="size-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(item.id, item.examName)}
                        className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:outline-none transition-colors"
                        title="Delete Record"
                        aria-label={`Delete ${item.examName}`}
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
                      : item.score || item.marks || 'Qualified';
                    return (
                      <>
                        <div className="mt-3.5 grid grid-cols-2 gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200/60">
                          <div>
                            <span className="text-[10px] font-medium text-slate-500 uppercase tracking-wider block">
                              {hasRank ? 'All India Rank' : 'Marks Obtained'}
                            </span>
                            <span className="text-sm font-extrabold text-[#082046]">
                              {hasRank ? (
                                `AIR ${item.allIndiaRank}`
                              ) : parsedFraction.total ? (
                                <>
                                  {parsedFraction.obtained}{' '}
                                  <span className="text-xs font-semibold text-slate-500">
                                    out of {parsedFraction.total}
                                  </span>
                                </>
                              ) : (
                                scoreDisplay
                              )}
                            </span>
                          </div>

                          <div>
                            <span className="text-[10px] font-medium text-slate-500 uppercase tracking-wider block">
                              {hasPercentile ? 'Percentile' : 'Status'}
                            </span>
                            <span className="text-sm font-bold text-[#0e7bf4]">
                              {hasPercentile ? `${item.percentile} %ile` : item.awardOrStatus || 'Eligible'}
                            </span>
                          </div>
                        </div>

                        {/* Additional Metrics Row */}
                        {(item.score || item.marks || item.categoryRank) && (
                          <div className="mt-3 text-[11px] text-slate-600 space-y-1">
                            {(item.score && (hasRank || parsedFraction.total)) && (
                              <div className="flex items-center justify-between">
                                <span className="text-slate-400 font-medium">Marks / Total:</span>
                                <span className="font-semibold text-slate-800">
                                  {parsedFraction.total
                                    ? `${parsedFraction.obtained} out of ${parsedFraction.total}`
                                    : item.score}
                                </span>
                              </div>
                            )}
                            {item.marks && item.marks !== item.score && (
                              <div className="flex items-center justify-between">
                                <span className="text-slate-400 font-medium">Marks:</span>
                                <span className="font-semibold text-slate-800">{item.marks}</span>
                              </div>
                            )}
                            {item.categoryRank && (
                              <div className="flex items-center justify-between">
                                <span className="text-slate-400 font-medium">Category Rank:</span>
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
                      Roll No: <span className="font-mono text-slate-700">{item.rollNumber}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyRollNumber(item.id, item.rollNumber!)}
                      className="min-h-[44px] px-2.5 text-[11px] font-semibold text-slate-500 hover:text-slate-800 flex items-center gap-1.5 rounded-lg focus-visible:ring-2 focus-visible:ring-[#0e7bf4] focus-visible:outline-none transition-colors"
                      aria-label={`Copy roll number ${item.rollNumber}`}
                    >
                      {copiedRollId === item.id ? (
                        <>
                          <Check className="size-3.5 text-emerald-600" />
                          <span className="text-emerald-700">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="size-3.5" />
                          <span>Copy</span>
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
          Exam scores and roll numbers are saved directly to your ApplyFields account database and formatted for counseling verification and PSU job notifications.
        </span>
      </div>

      {/* Add / Edit Exam Score Modal */}
      <ModalPortal open={showModal} onClose={() => setShowModal(false)}>
        <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 sm:p-7 shadow-xl max-h-[90vh] overflow-y-auto my-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Award className="size-5 text-[#0e7bf4]" />
                <h3 className="text-base font-bold text-slate-900">
                  {editingId ? 'Edit Exam Score' : 'Add Competitive Exam Score'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-700 focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:outline-none transition-colors"
                aria-label="Close exam modal"
              >
                <X className="size-5" />
              </button>
            </div>

            <form onSubmit={handleSaveExamScore} className="mt-4 space-y-4">
              {/* Exam Selection Dropdown */}
              <div>
                <label htmlFor="exam-type-select" className="block text-xs font-semibold text-slate-700 mb-1">
                  Examination Type
                </label>
                <select
                  id="exam-type-select"
                  value={examType}
                  onChange={(e) => handleExamTypeSelect(e.target.value as ExamType)}
                  className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-800 focus:outline-none focus:border-[#0e7bf4] focus-visible:ring-2 focus-visible:ring-[#0e7bf4]/25 transition-all"
                >
                  {EXAM_PRESETS.map((p) => (
                    <option key={p.type} value={p.type}>
                      {p.name} ({p.category})
                    </option>
                  ))}
                </select>
              </div>

              {/* Exam Display Title & Year */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label htmlFor="exam-title-input" className="block text-xs font-semibold text-slate-700 mb-1">
                    Exam Title <span className="text-rose-500">*</span>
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
                    placeholder="e.g. GATE 2025"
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
                    Year <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="exam-year-input"
                    type="number"
                    min="1990"
                    max="2035"
                    required
                    value={year}
                    onChange={(e) => {
                      setYear(Number(e.target.value));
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
                  Discipline / Paper / Subject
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
                    Roll Number / Hall Ticket No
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
                    Application / Registration No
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
                    All India Rank (AIR)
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
                    NTA / Overall Percentile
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
                    Marks Obtained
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
                    Out of (Total)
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
                    Category Rank (Optional)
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
                  Status / Award Qualification
                </label>
                <input
                  id="exam-award-input"
                  type="text"
                  value={awardOrStatus}
                  onChange={(e) => setAwardOrStatus(e.target.value)}
                  placeholder="e.g. Qualified for PSU Recruitment / JRF & Assistant Professor"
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
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center min-h-[44px] px-6 py-2.5 rounded-xl bg-[#0e7bf4] hover:bg-blue-600 focus-visible:ring-2 focus-visible:ring-[#0e7bf4] focus-visible:outline-none disabled:opacity-50 text-white text-xs font-semibold shadow-xs transition-colors"
                >
                  {saving ? 'Saving…' : editingId ? 'Save Changes' : 'Record Score'}
                </button>
              </div>
            </form>
          </div>
      </ModalPortal>
    </div>
  );
}

