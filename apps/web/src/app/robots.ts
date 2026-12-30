import type { MetadataRoute } from 'next';

// Crawlers that copy pages to train AI models (they send no visitors back). Search engines and
// AI answer engines that link to us (Googlebot, Bingbot, OAI-SearchBot, ChatGPT-User,
// PerplexityBot) stay allowed. robots.txt is honoured by these companies, not by bad actors:
// bulk copying is slowed by the API rate limits instead.
const AI_TRAINING_BOTS = [
  'GPTBot',
  'ClaudeBot',
  'anthropic-ai',
  'CCBot',
  'Google-Extended',
  'Applebot-Extended',
  'Bytespider',
  'Amazonbot',
  'meta-externalagent',
  'FacebookBot',
  'cohere-ai',
  'cohere-training-data-crawler',
  'Diffbot',
  'Omgilibot',
  'ImagesiftBot',
  'Timpibot',
];

export default function robots(): MetadataRoute.Robots {
  const baseUrl = 'https://applyfields.com';

  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/jobs', '/exams', '/scholarships', '/admissions', '/services', '/help'],
        disallow: ['/account', '/profile', '/notifications', '/saved', '/applications', '/documents', '/me/', '/settings', '/sso'],
      },
      { userAgent: AI_TRAINING_BOTS, disallow: '/' },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
