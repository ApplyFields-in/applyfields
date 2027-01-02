import type { Metadata } from 'next';
import '@fontsource-variable/plus-jakarta-sans';
import './globals.css';
import { FlashToast, OfflineScreen, ScrollToTop } from '@applyfields/ui';
import { AuthProvider } from '@/lib/auth-context';
import { LanguageProvider } from '@/lib/i18n/language-context';
import { ToastNotificationProvider } from '@/components/toast-notification-provider';
import { StarSync } from '@/components/star-button';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';
import { FloatingGuide } from '@/components/floating-guide';
import { SITE_URL } from '@/lib/urls';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'ApplyFields Career — Careers, Courses, Colleges & Roadmaps',
    template: '%s · ApplyFields Career',
  },
  description:
    'Explore careers, find the right course and college, follow step-by-step roadmaps and link straight to the exams, scholarships and jobs for each path.',
  openGraph: { siteName: 'ApplyFields Career', locale: 'en_IN', type: 'website' },
  twitter: { card: 'summary_large_image' },
  icons: {
    icon: [
      { url: '/icon.png', sizes: '512x512', type: 'image/png' },
      { url: '/favicon.ico', sizes: 'any' },
    ],
    shortcut: '/favicon.ico',
    apple: '/icon.png',
  },
};

/** Same organisation as the main site, so search engines tie the two together. */
const SITE_LD = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': `${SITE_URL}/#website`,
  name: 'ApplyFields Career',
  url: SITE_URL,
  inLanguage: 'en-IN',
  publisher: { '@type': 'Organization', '@id': 'https://applyfields.com/#organization', name: 'ApplyFields', url: 'https://applyfields.com' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#FBF8F2] bg-[linear-gradient(#F9EFDC_0,#F9EFDC_120px,transparent_120px)] bg-no-repeat font-sans text-[#082046] antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(SITE_LD).replace(/</g, '\\u003c') }}
        />
        <LanguageProvider>
          <AuthProvider>
            <div className="flex min-h-screen flex-col">
              <Navbar />
              <main className="shrink-headline w-full flex-1 pt-3">{children}</main>
              <Footer />
            </div>
            <ToastNotificationProvider />
            <StarSync />
            <ScrollToTop />
            <FloatingGuide />
            <FlashToast />
            <OfflineScreen />
          </AuthProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
