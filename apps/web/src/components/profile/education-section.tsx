'use client';

import React, { useMemo, useState } from 'react';
import { GraduationCap, Plus, Pencil, Trash2, X, AlertCircle } from 'lucide-react';
import type { UserEducation, EducationLevel, EducationStatus, ScoreType } from '@applyfields/types';
import { apiPost, apiPut, apiDelete } from '@/lib/api';
import { showAppToast } from '@/components/toast-notification-provider';
import { useProfileText } from '@/lib/i18n/profile-text';
import { ProfileSection } from './profile-section';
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
  const tx = useProfileText();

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
  const [eduYear, setEduYear] = useState<string>('');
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
    setEduYear('');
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
      errors.institution = tx('err_college');
    }

    if (eduScore.trim()) {
      const parsed = parseFloat(eduScore.trim());
      if (isNaN(parsed)) {
        errors.score = tx('err_number');
      } else if (eduScoreType === 'percentage' && (parsed < 0 || parsed > 100)) {
        errors.score = tx('err_percent');
      } else if (eduScoreType === 'cgpa' && (parsed < 0 || parsed > 10)) {
        errors.score = tx('err_cgpa');
      }
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setSaving(true);
    setError(null);
    setFieldErrors({});

    // null (not undefined, which JSON drops) is what empties a saved field
    const payload = {
      level: eduLevel,
      degree: eduDegree.trim() || null,
      stream: eduStream.trim() || null,
      board_or_university: eduBoard.trim() || null,
      institution_name: eduInstitution.trim() || null,
      year_of_passing: eduYear ? parseInt(eduYear, 10) : null,
      score: eduScore.trim() ? parseFloat(eduScore) : null,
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
          showAppToast({ message: tx('saved_toast'), type: 'success' });
        } else {
          setError(res.error || tx('save_failed'));
        }
      } else {
        const res = await apiPost<UserEducation>('/me/education', payload);
        if (res.data) {
          const next = [res.data, ...educations];
          onEducationsChange(next);
          setShowModal(false);
          showAppToast({ message: tx('saved_toast'), type: 'success' });
        } else {
          setError(res.error || tx('save_failed'));
        }
      }
    } catch {
      setError(tx('save_failed'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, label: string) => {
    if (confirm(tx('confirm_remove', { x: label }))) {
      try {
        const res = await apiDelete(`/me/education/${id}`);
        if (!res.error) {
          const next = educations.filter((e) => e.id !== id);
          onEducationsChange(next);
          showAppToast(tx('removed'));
        } else {
          showAppToast(res.error || tx('remove_failed'));
        }
      } catch {
        showAppToast(tx('remove_failed'));
      }
    }
  };

  return (
    <ProfileSection
      id="education-section"
      icon={GraduationCap}
      title={tx('edu_title')}
      hint={tx('edu_hint')}
      action={
        <button
          type="button"
          onClick={handleOpenAddModal}
          className="inline-flex items-center min-h-[44px] gap-2 px-4 py-2 rounded-xl bg-[#082046] hover:bg-slate-800 text-white text-xs font-semibold focus-visible:ring-2 focus-visible:ring-[#0E7BF4] focus-visible:outline-none transition-colors shadow-2xs"
        >
          <Plus className="size-4 stroke-[2.5]" />
          <span>{tx('edu_add')}</span>
        </button>
      }
    >
      {/* Qualifications List / Empty State */}
      {educations.length === 0 ? (
        <div className="mt-5 py-10 text-center space-y-3 rounded-2xl bg-slate-50 border border-slate-200/80">
          <div className="size-12 rounded-2xl bg-white text-slate-400 mx-auto flex items-center justify-center border border-slate-200">
            <GraduationCap className="size-6 text-[#0E7BF4]" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-slate-800">{tx('edu_none')}</h4>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
              {tx('edu_none_hint')}
            </p>
          </div>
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
                    {tx(`lvl_${item.level}`)}
                  </span>
                  <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-[10px] font-bold text-emerald-700 capitalize">
                    {tx(`st_${item.status}`)}
                  </span>
                  {item.year_of_passing && (
                    <span className="text-xs font-mono text-slate-500">
                      {tx('passed_in', { x: item.year_of_passing })}
                    </span>
                  )}
                </div>

                <h4 className="text-sm font-extrabold text-[#082046]">
                  {[item.degree || tx(`lvl_${item.level}`), item.stream].filter(Boolean).join(' · ')}
                </h4>

                <p className="text-xs text-slate-600">
                  {item.institution_name || item.board_or_university || tx('no_institution')}
                </p>

                {item.score != null && (
                  <p className="text-xs font-semibold text-emerald-700 pt-0.5">
                    {tx('edu_score')}: {item.score} {item.score_type === 'cgpa' ? 'CGPA' : '%'}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                <button
                  type="button"
                  onClick={() => handleOpenEditModal(item)}
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-[#0E7BF4] focus-visible:outline-none transition-colors"
                  title={tx('edit')}
                  aria-label={tx('edit_x', { x: item.degree || tx(`lvl_${item.level}`) })}
                >
                  <Pencil className="size-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item.id, item.degree || tx(`lvl_${item.level}`))}
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:text-rose-600 hover:bg-rose-50 focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:outline-none transition-colors"
                  title={tx('remove_x', { x: '' }).trim()}
                  aria-label={tx('remove_x', { x: item.degree || tx(`lvl_${item.level}`) })}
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
                {tx(editingId ? 'edu_edit' : 'edu_add')}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setShowModal(false)}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-700 focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:outline-none"
              aria-label={tx('close')}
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
                {tx('edu_level')} <span className="text-rose-500">*</span>
              </label>
              <select
                id="edu-level"
                value={eduLevel}
                onChange={(e) => setEduLevel(e.target.value as EducationLevel)}
                className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:border-[#0E7BF4] focus-visible:ring-2 focus-visible:ring-[#0E7BF4]/25 transition-all"
                required
              >
                {(Object.keys(EDUCATION_LEVEL_LABELS) as EducationLevel[]).map((level) => (
                  <option key={level} value={level}>
                    {tx(`lvl_${level}`)}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="edu-degree" className="block text-xs font-semibold text-slate-700 mb-1">
                  {tx('edu_degree')}
                </label>
                <SearchableCombobox
                  id="edu-degree"
                  value={eduDegree}
                  onChange={setEduDegree}
                  options={orderedDegreeOptions}
                  placeholder={tx('edu_degree_ph')}
                  emptyText={tx('combo_empty')}
                />
              </div>
              <div>
                <label htmlFor="edu-stream" className="block text-xs font-semibold text-slate-700 mb-1">
                  {tx('edu_stream')}
                </label>
                <SearchableCombobox
                  id="edu-stream"
                  value={eduStream}
                  onChange={setEduStream}
                  options={STREAM_OPTIONS}
                  placeholder={tx('edu_stream_ph')}
                  emptyText={tx('combo_empty')}
                />
              </div>
            </div>

              <div>
                <label htmlFor="edu-institution" className="block text-xs font-semibold text-slate-700 mb-1">
                  {tx('edu_college')} <span className="text-rose-500">*</span>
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
                  {tx('edu_board')}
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
                    {tx('edu_year')}
                  </label>
                  <input
                    id="edu-year"
                    type="number"
                    value={eduYear}
                    onChange={(e) => setEduYear(e.target.value)}
                    className="w-full min-h-[44px] rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:border-[#0E7BF4] focus-visible:ring-2 focus-visible:ring-[#0E7BF4]/25 transition-all"
                  />
                </div>

                <div>
                  <label htmlFor="edu-score" className="block text-xs font-semibold text-slate-700 mb-1">
                    {tx('edu_score')}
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
                    {tx('edu_score_type')}
                  </label>
                  <select
                    id="edu-score-type"
                    value={eduScoreType}
                    onChange={(e) => setEduScoreType(e.target.value as ScoreType)}
                    className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:border-[#0E7BF4] focus-visible:ring-2 focus-visible:ring-[#0E7BF4]/25 transition-all"
                  >
                    <option value="percentage">{tx('sc_percentage')}</option>
                    <option value="cgpa">{tx('sc_cgpa')}</option>
                    <option value="grade">{tx('sc_grade')}</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="edu-status" className="block text-xs font-semibold text-slate-700 mb-1">
                  {tx('status')}
                </label>
                <select
                  id="edu-status"
                  value={eduStatus}
                  onChange={(e) => setEduStatus(e.target.value as EducationStatus)}
                  className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:border-[#0E7BF4] focus-visible:ring-2 focus-visible:ring-[#0E7BF4]/25 transition-all"
                >
                  <option value="completed">{tx('st_completed')}</option>
                  <option value="pursuing">{tx('st_pursuing')}</option>
                </select>
              </div>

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
                  className="inline-flex items-center min-h-[44px] gap-2 px-6 py-2.5 rounded-xl bg-[#0E7BF4] text-white text-xs font-semibold hover:bg-blue-600 focus-visible:ring-2 focus-visible:ring-[#0E7BF4] focus-visible:outline-none disabled:opacity-50 transition-colors shadow-xs"
                >
                  {saving && <Spinner size={16} />}
                  <span>{tx(saving ? 'saving' : 'save')}</span>
                </button>
              </div>
            </form>
          </div>
      </ModalPortal>
    </ProfileSection>
  );
}
