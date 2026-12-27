/** The websites this app links out to (colleges, courses, sign-up), set per build profile in eas.json. */
export const CAREER_WEB_URL = (process.env.EXPO_PUBLIC_CAREER_WEB_URL || 'https://applyfields-career.vercel.app').replace(/\/$/, '');
export const WEB_URL = (process.env.EXPO_PUBLIC_WEB_URL || 'https://applyfields-web-two.vercel.app').replace(/\/$/, '');
