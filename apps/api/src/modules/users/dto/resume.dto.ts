import { IsNotEmpty, IsObject, IsOptional, IsString } from 'class-validator';
import { z } from 'zod';
import type { ResumeBuilderData } from '@applyfields/types';

export const MAX_RESUME_BUILDER_BYTES = 100 * 1024; // 100 KB

/** Runtime copy of template IDs & education levels from @applyfields/types; verified by users.service.spec.ts. */
export const RESUME_TEMPLATE_IDS = [
  'classic',
  'modern',
  'fresher',
  'two-column',
  'minimal',
  'compact',
] as const;

export const RESUME_EDUCATION_LEVELS = [
  '10th',
  '12th',
  'iti',
  'diploma',
  'graduate',
  'post_graduate',
  'phd',
] as const;

export const resumeBuilderSchema = z.object({
  version: z.literal(1).default(1),
  template: z.enum(RESUME_TEMPLATE_IDS),
  personal: z.object({
    full_name: z.string().max(160).default(''),
    headline: z.string().max(200).default(''),
    email: z.string().max(200).default(''),
    phone: z.string().max(40).default(''),
    city: z.string().max(120).default(''),
    state_code: z.string().max(40).default(''),
    pin_code: z.string().max(12).default(''),
    date_of_birth: z.string().max(20).default(''),
    gender: z.enum(['', 'male', 'female', 'transgender', 'prefer_not_to_say']).default(''),
    linkedin: z.string().max(300).default(''),
    github: z.string().max(300).default(''),
    portfolio: z.string().max(300).default(''),
  }),
  summary: z.string().max(3000).default(''),
  experience: z
    .array(
      z.object({
        id: z.string().max(80),
        role: z.string().max(160).default(''),
        company: z.string().max(160).default(''),
        location: z.string().max(120).default(''),
        start_date: z.string().max(40).default(''),
        end_date: z.string().max(40).default(''),
        current: z.boolean().default(false),
        bullets: z.array(z.string().max(500)).max(20).default([]),
      }),
    )
    .max(20)
    .default([]),
  education: z
    .array(
      z.object({
        id: z.string().max(80),
        level: z.enum(RESUME_EDUCATION_LEVELS),
        degree: z.string().max(160).default(''),
        stream: z.string().max(160).default(''),
        institution_name: z.string().max(200).default(''),
        board_or_university: z.string().max(200).default(''),
        year_of_passing: z.number().int().min(1950).max(2040).nullable().default(null),
        score: z.number().min(0).max(100).nullable().default(null),
        score_type: z.enum(['percentage', 'cgpa', 'grade']).default('percentage'),
        status: z.enum(['completed', 'pursuing']).default('completed'),
      }),
    )
    .max(15)
    .default([]),
  projects: z
    .array(
      z.object({
        id: z.string().max(80),
        name: z.string().max(160).default(''),
        tech_stack: z.string().max(200).default(''),
        link: z.string().max(300).default(''),
        bullets: z.array(z.string().max(500)).max(20).default([]),
      }),
    )
    .max(20)
    .default([]),
  certifications: z
    .array(
      z.object({
        id: z.string().max(80),
        title: z.string().max(200).default(''),
        issuer: z.string().max(160).default(''),
        year: z.string().max(20).default(''),
        credential_id: z.string().max(120).default(''),
      }),
    )
    .max(20)
    .default([]),
  skills: z.array(z.string().max(80)).max(60).default([]),
  languages: z.array(z.string().max(60)).max(20).default([]),
  updated_at: z.string().max(40).optional(),
});

export class UploadResumeDto {
  @IsNotEmpty({ message: 'File name is required' })
  @IsString()
  fileName!: string;

  @IsNotEmpty({ message: 'MIME type is required' })
  @IsString()
  mimeType!: string;

  @IsNotEmpty({ message: 'File base64 content is required' })
  @IsString()
  fileBase64!: string;

  @IsOptional()
  @IsString()
  text?: string;

  @IsOptional()
  @IsObject()
  builder?: ResumeBuilderData;
}
