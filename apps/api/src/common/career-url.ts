/**
 * The career site (apps/career): career pages are no longer on the citizen website, so chatbot
 * actions and notifications link there directly. Falls back to the live Vercel address until career.applyfields.com has DNS; set CAREER_URL on Render then.
 */
export const careerUrl = (): string =>
  (process.env.CAREER_URL ?? (process.env.NODE_ENV === 'production' ? 'https://applyfields-career.vercel.app' : 'http://localhost:3005')).replace(/\/$/, '');
