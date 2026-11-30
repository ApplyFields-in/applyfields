import { describe, expect, it } from 'vitest';
import type { MeResponse } from '@applyfields/types';
import {
  createBlankEducation,
  createBlankExperience,
  createEmptyResume,
  getPdfFileName,
  hasResumeContent,
  moveItem,
  normalizeResumeDraft,
  prefillFromAccount,
} from './resume-draft';

describe('Resume Draft & Prefill Helpers', () => {
  it('starts empty without inventing fake details', () => {
    const empty = createEmptyResume('modern');
    expect(empty.template).toBe('modern');
    expect(empty.personal.full_name).toBe('');
    expect(empty.experience).toEqual([]);
    expect(empty.education).toEqual([]);
    expect(hasResumeContent(empty)).toBe(false);
  });

  it('prefills only missing fields from /me and /me/education without overwriting user edits', () => {
    const me: MeResponse = {
      user: {
        id: 'u-1',
        email: 'karthik@example.com',
        phone: '+919876543210',
        status: 'active',
        email_verified: true,
        phone_verified: true,
        created_at: '2026-01-01T00:00:00Z',
      },
      profile: {
        user_id: 'u-1',
        full_name: 'Karthik Rao',
        date_of_birth: '2001-05-10T00:00:00Z',
        gender: 'male',
        category: 'GEN',
        is_pwbd: false,
        pwbd_type: null,
        is_ex_serviceman: false,
        is_minority: false,
        special_conditions: [
          'pincode:500016',
          'skill:TypeScript',
          'skill:SQL',
          'lang:English',
          'lang:Telugu',
          'cert:{"id":"c1","title":"NPTEL Cloud","issuer":"IIT Madras","year":"2025"}',
        ],
        annual_family_income: null,
        state_code: 'TS',
        district: 'Hyderabad',
        domicile_state_code: 'TS',
        preferred_language: 'en',
        avatar_url: null,
        updated_at: '2026-01-01T00:00:00Z',
      },
      education: [
        {
          id: 'ed-1',
          user_id: 'u-1',
          level: 'graduate',
          degree: 'B.Tech',
          stream: 'CSE',
          board_or_university: 'JNTUH',
          institution_name: 'JNTU Hyderabad',
          year_of_passing: 2025,
          score: 8.6,
          score_type: 'cgpa',
          status: 'completed',
          created_at: '2026-01-01T00:00:00Z',
          updated_at: '2026-01-01T00:00:00Z',
        },
      ],
    };

    const draft = createEmptyResume('classic');
    draft.personal.full_name = 'Custom Typed Name';
    const filled = prefillFromAccount(draft, me);

    expect(filled.personal.full_name).toBe('Custom Typed Name');
    expect(filled.personal.email).toBe('karthik@example.com');
    expect(filled.personal.phone).toBe('+919876543210');
    expect(filled.personal.city).toBe('Hyderabad');
    expect(filled.personal.state_code).toBe('TS');
    expect(filled.personal.pin_code).toBe('500016');
    expect(filled.personal.date_of_birth).toBe('2001-05-10');
    expect(filled.skills).toEqual(['TypeScript', 'SQL']);
    expect(filled.languages).toEqual(['English', 'Telugu']);
    expect(filled.certifications[0].title).toBe('NPTEL Cloud');
    expect(filled.education[0].level).toBe('graduate');
    expect(filled.education[0].degree).toBe('B.Tech');
  });

  it('preserves all data when switching templates via normalizeResumeDraft', () => {
    const draft = createEmptyResume('classic');
    draft.personal.full_name = 'Ananya Sharma';
    draft.summary = 'Civil services aspirant & economics graduate.';
    draft.experience.push({ ...createBlankExperience(), role: 'Research Intern', company: 'NITI Aayog' });
    draft.education.push({ ...createBlankEducation('graduate'), degree: 'B.A.', stream: 'Economics' });

    const switched = normalizeResumeDraft({ ...draft, template: 'two-column' });
    expect(switched.template).toBe('two-column');
    expect(switched.personal.full_name).toBe('Ananya Sharma');
    expect(switched.summary).toBe(draft.summary);
    expect(switched.experience).toHaveLength(1);
    expect(switched.education).toHaveLength(1);
  });

  it('formats PDF file names cleanly as Name_Resume.pdf', () => {
    const d = createEmptyResume('minimal');
    expect(getPdfFileName(d)).toBe('My_Resume.pdf');
    d.personal.full_name = 'Karthik Rao Y.';
    expect(getPdfFileName(d)).toBe('Karthik_Rao_Y_Resume.pdf');
  });

  it('moves section items up and down safely', () => {
    const items = ['a', 'b', 'c'];
    expect(moveItem(items, 0, -1)).toEqual(['a', 'b', 'c']);
    expect(moveItem(items, 1, -1)).toEqual(['b', 'a', 'c']);
    expect(moveItem(items, 1, 1)).toEqual(['a', 'c', 'b']);
    expect(moveItem(items, 2, 1)).toEqual(['a', 'b', 'c']);
  });
});
