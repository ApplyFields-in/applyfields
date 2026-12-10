import type { Metadata } from 'next';
// Font files ship with the app (no download from Google at runtime)
import '@fontsource-variable/plus-jakarta-sans';
import './globals.css';
import { LanguageProvider } from '@/lib/i18n/language-context';
import { PipApplyProvider } from '@/context/pip-apply-context';
import { PipApplyCompanion } from '@/components/apply/pip-apply-companion';
import { RealtimeNotificationToast } from '@/components/realtime-notification-toast';
import { NotificationPermissionPrompt } from '@/components/notification-permission-prompt';
import { FloatingAiAssistant } from '@/components/chat/floating-ai-assistant';
import { OfflineScreen, ScrollToTop } from '@applyfields/ui';
import { PageViewTracker } from '@/components/page-view-tracker';
import { headers } from 'next/headers';
import { SITE_URL } from '@/lib/urls';
import { siteOfHost, siteOrigin } from '@/lib/sites';
import { SiteProvider } from '@/lib/site-context';

/** Relative canonicals and share images resolve against the site the page is served on. */
export async function generateMetadata(): Promise<Metadata> {
  const site = siteOfHost((await headers()).get('host'));
  return { ...BASE_METADATA, metadataBase: new URL(site ? siteOrigin(site) : SITE_URL) };
}

const BASE_METADATA: Metadata = {
  title: {
    default: 'ApplyFields — Every opportunity. One place.',
    template: '%s · ApplyFields',
  },
  description:
    'Government jobs, exams, scholarships, admissions, government services and career guidance — in one place.',
  openGraph: { siteName: 'ApplyFields', locale: 'en_IN', type: 'website' },
  twitter: { card: 'summary_large_image' },
  icons: {
    icon: [
      { url: '/icon.png', sizes: '512x512', type: 'image/png' },
      { url: '/favicon.ico', sizes: 'any' },
    ],
    shortcut: '/favicon.ico',
    apple: '/icon.png',
  },
  // Safari's own "Open / Get" app banner on iPhone, once the app is on the App Store.
  ...(process.env.NEXT_PUBLIC_IOS_APP_STORE_ID ? { itunes: { appId: process.env.NEXT_PUBLIC_IOS_APP_STORE_ID } } : {}),
};

/** Tells search engines who runs the site and how to search it (Google's sitelinks search box). */
const SITE_LD = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: 'ApplyFields',
      url: SITE_URL,
      logo: `${SITE_URL}/logo.png`,
      email: 'support@applyfields.com',
      description:
        'Government jobs, exams, scholarships, admissions, government services and career guidance for India, with links to the official application route.',
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      name: 'ApplyFields',
      url: SITE_URL,
      inLanguage: 'en-IN',
      publisher: { '@id': `${SITE_URL}/#organization` },
      potentialAction: {
        '@type': 'SearchAction',
        target: `${SITE_URL}/search?q={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    },
  ],
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const site = siteOfHost((await headers()).get('host'));
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full font-sans">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(SITE_LD).replace(/</g, '\\u003c') }}
        />
        <SiteProvider site={site}>
        <LanguageProvider>
          <PipApplyProvider>
            {children}
            <PageViewTracker />
            <RealtimeNotificationToast />
            <NotificationPermissionPrompt />
            <PipApplyCompanion />
            <FloatingAiAssistant />
            <ScrollToTop />
            <OfflineScreen />
          </PipApplyProvider>
        </LanguageProvider>
        </SiteProvider>
      </body>
    </html>
  );
}


