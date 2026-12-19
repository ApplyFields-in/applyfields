import { describe, expect, it } from 'vitest';
import type { ResumeBuilderData } from '@applyfields/types';
import { RESUME_TEMPLATE_IDS } from '@applyfields/types/src/resume';
import { generateResumePdfBlob } from './pdf-export';

describe('@react-pdf/renderer PDF export', () => {
  const sample: ResumeBuilderData = {
    version: 1,
    template: 'classic',
    personal: {
      full_name: 'Karthik Rao',
      headline: 'Computer Science Graduate',
      email: 'karthik@example.com',
      phone: '+919876543210',
      city: 'Hyderabad',
      state_code: 'TS',
      pin_code: '500016',
      date_of_birth: '2001-05-10',
      gender: 'male',
      linkedin: 'https://linkedin.com/in/karthik',
      github: 'https://github.com/karthik',
      portfolio: '',
    },
    summary: 'Detail-oriented engineer building public digital infrastructure.',
    experience: [
      {
        id: 'exp-1',
        role: 'Software Engineer Intern',
        company: 'ApplyFields',
        location: 'Hyderabad',
        start_date: 'May 2025',
        end_date: 'Aug 2025',
        current: false,
        bullets: ['Built eligibility engine modules and API tests.'],
      },
    ],
    education: [
      {
        id: 'edu-1',
        level: 'graduate',
        degree: 'B.Tech',
        stream: 'Computer Science',
        institution_name: 'JNTU Hyderabad',
        board_or_university: 'JNTUH',
        year_of_passing: 2025,
        score: 8.7,
        score_type: 'cgpa',
        status: 'completed',
      },
    ],
    projects: [
      {
        id: 'proj-1',
        name: 'Govt Exam Tracker',
        tech_stack: 'Next.js, NestJS',
        link: '',
        bullets: ['Indexed 100+ central and state notifications.'],
      },
    ],
    certifications: [
      {
        id: 'cert-1',
        title: 'NPTEL Cloud Computing',
        issuer: 'IIT Kharagpur',
        year: '2024',
        credential_id: 'NPTEL-24',
      },
    ],
    skills: ['TypeScript', 'PostgreSQL', 'React'],
    languages: ['English', 'Telugu'],
  };

  it('generates valid non-empty PDF blobs for all 6 templates', async () => {
    for (const template of RESUME_TEMPLATE_IDS) {
      const blob = await generateResumePdfBlob({ ...sample, template });
      expect(blob.size).toBeGreaterThan(1000);
      const header = await blob.slice(0, 5).text();
      expect(header).toBe('%PDF-');
    }
  });
});
