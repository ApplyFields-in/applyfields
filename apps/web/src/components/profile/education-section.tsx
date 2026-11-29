'use client';

import React, { useMemo, useState } from 'react';
import { GraduationCap, Plus, Pencil, Trash2, X, AlertCircle } from 'lucide-react';
import type { UserEducation, EducationLevel, EducationStatus, ScoreType } from '@applyfields/types';
import { apiPost, apiPut, apiDelete } from '@/lib/api';
import { showAppToast } from '@/components/toast-notification-provider';
import { useLanguage } from '@/lib/i18n/language-context';
import { Spinner } from '@applyfields/ui';
import { ModalPortal } from '@/components/ui/modal-portal';
import { SearchableCombobox } from '@/components/ui/searchable-combobox';
import { DEGREE_OPTIONS, STREAM_OPTIONS } from '@/lib/education-catalog';

export const EDUCATION_LEVEL_LABELS: Record<EducationLevel, string> = {
  '10th': '10th / Secondary (SSC)',
  '12th': '12th / Intermediate (HSC)',
  iti: 'ITI (Vocational Training)',
  diploma: 'Polytechnic Diploma',
  graduate: "Bachelor's Degree (Graduation)",
  post_graduate: "Master's Degree (Post-Graduation)",
  phd: 'Doctorate (Ph.D / M.Phil)',
};

interface EducationSectionProps {
  educations: UserEducation[];
  onEducationsChange: (next: UserEducation[]) => void;
}

export function EducationSection({
  educations,
  onEducationsChange,
}: EducationSectionProps) {
  const { t } = useLanguage();

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  // Form Fields
  const [eduLevel, setEduLevel] = useState<EducationLevel>('graduate');
  const [eduDegree, setEduDegree] = useState('');
  const [eduStream, setEduStream] = useState('');
  const [eduBoard, setEduBoard] = useState('');
  const [eduInstitution, setEduInstitution] = useState('');
  const [eduYear, setEduYear] = useState<string>(new Date().getFullYear().toString());
  const [eduScore, setEduScore] = useState<string>('');
  const [eduScoreType, setEduScoreType] = useState<ScoreType>('percentage');
  const [eduStatus, setEduStatus] = useState<EducationStatus>('completed');

  // Put degrees matching the selected education level first in the searchable list
  const orderedDegreeOptions = useMemo(() => {
    const matching = DEGREE_OPTIONS.filter((d) => d.levels?.includes(eduLevel));
    const rest = DEGREE_OPTIONS.filter((d) => !d.levels?.includes(eduLevel));
    return [...matching, ...rest];
  }, [eduLevel]);

  const handleOpenAddModal = () => {
    setEditingId(null);
    setEduLevel('graduate');
    setEduDegree('');
    setEduStream('');
    setEduBoard('');
    setEduInstitution('');
    setEduYear(new Date().getFullYear().toString());
    setEduScore('');
    setEduScoreType('percentage');
    setEduStatus('completed');
    setError(null);
    setFieldErrors({});
    setShowModal(true);
  };

  const handleOpenEditModal = (item: UserEducation) => {
    setEditingId(item.id);
    setEduLevel(item.level);
    setEduDegree(item.degree || '');
    setEduStream(item.stream || '');
    setEduBoard(item.board_or_university || '');
    setEduInstitution(item.institution_name || '');
    setEduYear(item.year_of_passing != null ? item.year_of_passing.toString() : '');
    setEduScore(item.score != null ? item.score.toString() : '');
    setEduScoreType(item.score_type || 'percentage');
    setEduStatus(item.status || 'completed');
    setError(null);
    setFieldErrors({});
    setShowModal(true);
  };

  const handleSaveEducation = async (e: React.FormEvent) => {
    e.preventDefault();
    const errors: Record<string, string> = {};

    if (!eduInstitution.trim()) {
      errors.institution = 'College or school name is required for verification.';
    }

    if (eduScore.trim()) {
      const parsed = parseFloat(eduScore.trim());
      if (isNaN(parsed)) {
        errors.score = 'Please enter a valid numerical score.';
      } else if (eduScoreType === 'percentage' && (parsed < 0 || parsed > 100)) {
        errors.score = 'Percentage must be between 0 and 100.';
      } else if (eduScoreType === 'cgpa' && (parsed < 0 || parsed > 10)) {
        errors.score = 'CGPA must be between 0 and 10.0.';
      }
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setSaving(true);
    setError(null);
    setFieldErrors({});

    const payload = {
      level: eduLevel,
      degree: eduDegree.trim() || undefined,
      stream: eduStream.trim() || undefined,
      board_or_university: eduBoard.trim() || undefined,
      institution_name: eduInstitution.trim() || undefined,
      year_of_passing: eduYear ? parseInt(eduYear, 10) : undefined,
      score: eduScore ? parseFloat(eduScore) : undefined,
      score_type: eduScoreType,
      status: eduStatus,
    };

    try {
      if (editingId) {
        const res = await apiPut<UserEducation>(`/me/education/${editingId}`, payload);
        if (res.data) {
          const next = educations.map((item) => (item.id === editingId ? res.data! : item));
          onEducationsChange(next);
          setShowModal(false);
          showAppToast({ message: 'Educational qualification updated successfully.', type: 'success' });
        } else {
          setError(res.error || 'Failed to update qualification');
        }
      } else {
        const res = await apiPost<UserEducation>('/me/education', payload);
        if (res.data) {
          const next = [res.data, ...educations];
          onEducationsChange(next);
          setShowModal(false);
          showAppToast({ message: 'Educational qualification added successfully.', type: 'success' });
        } else {
          setError(res.error || 'Failed to add qualification');
        }
      }
    } catch {
      setError('An unexpected error occurred while saving your qualification. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, label: string) => {
    if (confirm(`Delete qualification "${label}"?`)) {
      try {
        const res = await apiDelete(`/me/education/${id}`);
        if (!res.error) {
          const next = educations.filter((e) => e.id !== id);
          onEducationsChange(next);
          showAppToast('Qualification removed.');
        } else {
          showAppToast(res.error || 'Failed to remove qualification');
        }
      } catch {
        showAppToast('Failed to remove qualification');
      }
    }
  };

  return (
    <section id="education-section" className="rounded-3xl border border-[#c4d2e3] bg-white p-6 sm:p-7 shadow-xs">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <GraduationCap className="size-5 text-[#0E7BF4]" />
            <h3 className="text-lg font-bold text-slate-900 tracking-tight">
              Educational Qualifications
            </h3>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Degrees and marks required to pass qualification filters for SSC, UPSC, Bank PO, and State exams.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleOpenAddModal}
            className="inline-flex items-center min-h-[44px] gap-2 px-4 py-2 rounded-xl bg-[#082046] hover:bg-slate-800 text-white text-xs font-semibold focus-visible:ring-2 focus-visible:ring-[#0E7BF4] focus-visible:outline-none transition-colors shadow-2xs"
          >
            <Plus className="size-4 stroke-[2.5]" />
            <span>Add Qualification</span>
          </button>
        </div>
      </div>

      {/* Qualifications List / Empty State */}
      {educations.length === 0 ? (
        <div className="mt-5 py-10 text-center space-y-3 rounded-2xl bg-slate-50 border border-slate-200/80">
          <div className="size-12 rounded-2xl bg-white text-slate-400 mx-auto flex items-center justify-center border border-slate-200">
            <GraduationCap className="size-6 text-[#0E7BF4]" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-slate-800">No Qualifications Added Yet</h4>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
              Add your 10th, 12th, or graduation details so jobs and exams can confirm your eligibility.
            </p>
          </div>
          <button
            type="button"
            onClick={handleOpenAddModal}
            className="px-4 py-2 rounded-xl bg-[#082046] text-white text-xs font-semibold hover:bg-slate-800"
          >
            Add Highest Qualification
          </button>
        </div>
      ) : (
        <div className="mt-5 space-y-3">
          {educations.map((item) => (
            <div
              key={item.id}
              className="p-4 sm:p-5 rounded-2xl border border-slate-200 bg-[#ffffff] hover:border-slate-300 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-md border border-[#c4d2e3] bg-[#EDF2F8] text-[11px] font-bold text-[#082046]">
                    {EDUCATION_LEVEL_LABELS[item.level] || item.level}
                  </span>
                  <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-[10px] font-bold text-emerald-700 capitalize">
                    {item.status || 'Completed'}
                  </span>
                  {item.year_of_passing && (
                    <span className="text-xs font-mono text-slate-500">
                      Class of {item.year_of_passing}
                    </span>
                  )}
                </div>

                <h4 className="text-sm font-extrabold text-[#082046]">
                  {item.degree || EDUCATION_LEVEL_LABELS[item.level] || item.level}
                  {item.stream ? ` in ${item.stream}` : ''}
                </h4>

                <p className="text-xs text-slate-600">
                  {item.institution_name || item.board_or_university || 'Institution not specified'}
                </p>

                {item.score != null && (
                  <p className="text-xs font-semibold text-emerald-700 pt-0.5">
                    Score: {item.score} {item.score_type === 'cgpa' ? 'CGPA / 10.0' : '%'}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                <button
                  type="button"
                  onClick={() => handleOpenEditModal(item)}
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-[#0E7BF4] focus-visible:outline-none transition-colors"
                  title="Edit Qualification"
                  aria-label={`Edit ${item.degree || item.level}`}
                >
                  <Pencil className="size-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item.id, item.degree || item.level)}
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:text-rose-600 hover:bg-rose-50 focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:outline-none transition-colors"
                  title="Remove Qualification"
                  aria-label={`Remove ${item.degree || item.level}`}
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Qualification Modal */}
      <ModalPortal open={showModal} onClose={() => setShowModal(false)}>
        <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 sm:p-7 shadow-xl max-h-[90vh] overflow-y-auto my-auto">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <GraduationCap className="size-5 text-[#0E7BF4]" />
              <h3 className="text-base font-bold text-slate-900">
                {editingId ? 'Edit Educational Qualification' : 'Add Educational Qualification'}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setShowModal(false)}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-700 focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:outline-none"
              aria-label="Close modal"
            >
              <X className="size-5" />
            </button>
          </div>

          {error && (
            <div className="mt-3 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center gap-2">
              <AlertCircle className="size-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSaveEducation} className="mt-4 space-y-4">
            <div>
              <label htmlFor="edu-level" className="block text-xs font-semibold text-slate-700 mb-1">
                Education Level <span className="text-rose-500">*</span>
              </label>
              <select
                id="edu-level"
                value={eduLevel}
                onChange={(e) => setEduLevel(e.target.value as EducationLevel)}
                className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:border-[#0E7BF4] focus-visible:ring-2 focus-visible:ring-[#0E7BF4]/25 transition-all"
                required
              >
                {Object.entries(EDUCATION_LEVEL_LABELS).map(([val, label]) => (
                  <option key={val} value={val}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="edu-degree" className="block text-xs font-semibold text-slate-700 mb-1">
                  Degree Title
                </label>
                <SearchableCombobox
                  id="edu-degree"
                  value={eduDegree}
                  onChange={setEduDegree}
                  options={orderedDegreeOptions}
                  placeholder="Search degree (e.g. B.Tech, B.Sc, MBA)"
                  emptyText="No matching preset — press Enter to use your entry."
                />
              </div>
              <div>
                <label htmlFor="edu-stream" className="block text-xs font-semibold text-slate-700 mb-1">
                  Stream / Branch
                </label>
                <SearchableCombobox
                  id="edu-stream"
                  value={eduStream}
                  onChange={setEduStream}
                  options={STREAM_OPTIONS}
                  placeholder="Search branch (e.g. CSE, ECE, Commerce)"
                  emptyText="No matching preset — press Enter to use your entry."
                />
              </div>
            </div>

              <div>
                <label htmlFor="edu-institution" className="block text-xs font-semibold text-slate-700 mb-1">
                  College or Institution Name <span className="text-rose-500">*</span>
                </label>
                <input
                  id="edu-institution"
                  type="text"
                  value={eduInstitution}
                  onChange={(e) => {
                    setEduInstitution(e.target.value);
                    if (fieldErrors.institution) setFieldErrors((prev) => ({ ...prev, institution: '' }));
                  }}
                  placeholder="e.g. NITK Surathkal / University of Delhi"
                  className={`w-full min-h-[44px] rounded-xl border px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:border-[#0E7BF4] focus-visible:ring-2 focus-visible:ring-[#0E7BF4]/25 transition-all ${
                    fieldErrors.institution ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200'
                  }`}
                  aria-invalid={!!fieldErrors.institution}
                  required
                />
                {fieldErrors.institution && (
                  <p className="mt-1 text-xs text-rose-600 flex items-center gap-1 font-medium">
                    <AlertCircle className="size-3 shrink-0" />
                    {fieldErrors.institution}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="edu-board" className="block text-xs font-semibold text-slate-700 mb-1">
                  Board or Affiliating University
                </label>
                <input
                  id="edu-board"
                  type="text"
                  value={eduBoard}
                  onChange={(e) => setEduBoard(e.target.value)}
                  placeholder="e.g. CBSE / VTU / State Board"
                  className="w-full min-h-[44px] rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:border-[#0E7BF4] focus-visible:ring-2 focus-visible:ring-[#0E7BF4]/25 transition-all"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label htmlFor="edu-year" className="block text-xs font-semibold text-slate-700 mb-1">
                    Year of Passing
                  </label>
                  <input
                    id="edu-year"
                    type="number"
                    value={eduYear}
                    onChange={(e) => setEduYear(e.target.value)}
                    placeholder="2025"
                    className="w-full min-h-[44px] rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:border-[#0E7BF4] focus-visible:ring-2 focus-visible:ring-[#0E7BF4]/25 transition-all"
                  />
                </div>

                <div>
                  <label htmlFor="edu-score" className="block text-xs font-semibold text-slate-700 mb-1">
                    Score / Percentage
                  </label>
                  <input
                    id="edu-score"
                    type="text"
                    value={eduScore}
                    onChange={(e) => {
                      setEduScore(e.target.value);
                      if (fieldErrors.score) setFieldErrors((prev) => ({ ...prev, score: '' }));
                    }}
                    placeholder="e.g. 84.5 or 8.8"
                    className={`w-full min-h-[44px] rounded-xl border px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:border-[#0E7BF4] focus-visible:ring-2 focus-visible:ring-[#0E7BF4]/25 transition-all ${
                      fieldErrors.score ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200'
                    }`}
                    aria-invalid={!!fieldErrors.score}
                  />
                  {fieldErrors.score && (
                    <p className="mt-1 text-xs text-rose-600 flex items-center gap-1 font-medium">
                      <AlertCircle className="size-3 shrink-0" />
                      {fieldErrors.score}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="edu-score-type" className="block text-xs font-semibold text-slate-700 mb-1">
                    Score Format
                  </label>
                  <select
                    id="edu-score-type"
                    value={eduScoreType}
                    onChange={(e) => setEduScoreType(e.target.value as ScoreType)}
                    className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:border-[#0E7BF4] focus-visible:ring-2 focus-visible:ring-[#0E7BF4]/25 transition-all"
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="cgpa">CGPA (out of 10.0)</option>
                    <option value="grade">Grade / Division</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="edu-status" className="block text-xs font-semibold text-slate-700 mb-1">
                  Status
                </label>
                <select
                  id="edu-status"
                  value={eduStatus}
                  onChange={(e) => setEduStatus(e.target.value as EducationStatus)}
                  className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:border-[#0E7BF4] focus-visible:ring-2 focus-visible:ring-[#0E7BF4]/25 transition-all"
                >
                  <option value="completed">Completed / Awarded</option>
                  <option value="pursuing">Currently Pursuing (Final Year)</option>
                </select>
              </div>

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
                  className="inline-flex items-center min-h-[44px] gap-2 px-6 py-2.5 rounded-xl bg-[#0E7BF4] text-white text-xs font-semibold hover:bg-blue-600 focus-visible:ring-2 focus-visible:ring-[#0E7BF4] focus-visible:outline-none disabled:opacity-50 transition-colors shadow-xs"
                >
                  {saving && <Spinner size={16} />}
                  <span>{saving ? 'Saving…' : editingId ? 'Update Qualification' : 'Add to Profile'}</span>
                </button>
              </div>
            </form>
          </div>
      </ModalPortal>
    </section>
  );
}
