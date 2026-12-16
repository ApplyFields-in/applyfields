/**
 * The career site (apps/career): career pages are no longer on the citizen website, so chatbot
 * actions and notifications link there directly. Set CAREER_URL on Render when the domain is final.
 */
export const careerUrl = (): string =>
  (process.env.CAREER_URL ?? (process.env.NODE_ENV === 'production' ? 'https://career.applyfields.com' : 'http://localhost:3005')).replace(/\/$/, '');
