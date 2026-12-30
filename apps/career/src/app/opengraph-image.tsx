import { ogCard, ogSize } from '@/lib/og-card';

// The preview card for every career page without its own (WhatsApp, X, LinkedIn).
export const alt = 'ApplyFields Career: careers, courses, colleges and roadmaps';
export const size = ogSize;
export const contentType = 'image/png';

export default function Image() {
  return ogCard({ kicker: 'ApplyFields Career', title: 'Find your career, course and college', facts: ['Careers', 'Courses', 'Colleges', 'Roadmaps'] });
}
