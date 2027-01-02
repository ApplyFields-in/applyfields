import type { Metadata } from 'next';
import '@fontsource-variable/plus-jakarta-sans';
import './globals.css';
import { AuthProvider } from '@/lib/auth-context';
import { CartProvider } from '@/lib/cart-context';
import { LanguageProvider } from '@/lib/i18n';
import { Navbar } from '@/components/navbar';
import { CartDrawer } from '@/components/cart-drawer';
import { Footer } from '@/components/footer';
import { FlashToast, OfflineScreen, ScrollToTop } from '@applyfields/ui';
import { PageViewTracker } from '@/components/page-view-tracker';

const SITE_URL = 'https://service.applyfields.com';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'ApplyFields Services — Book MeeSeva, CSC, PAN, Aadhaar & Xerox Online',
    template: '%s · ApplyFields Services',
  },
  description:
    'Dedicated citizen service booking portal for Telangana, Andhra Pradesh, Karnataka and Maharashtra. Reserve time slots at local verified centers with zero waiting lines.',
  openGraph: { siteName: 'ApplyFields Services', locale: 'en_IN', type: 'website' },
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
  name: 'ApplyFields Services',
  url: SITE_URL,
  inLanguage: 'en-IN',
  publisher: { '@type': 'Organization', '@id': 'https://applyfields.com/#organization', name: 'ApplyFields', url: 'https://applyfields.com' },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Before first paint: does this browser hold a session? The home page hides its signed-out hero with it. */}
        <script
          dangerouslySetInnerHTML={{
            __html: "try{if(localStorage.getItem('currentUser'))document.documentElement.classList.add('has-session')}catch(e){}",
          }}
        />
      </head>
      <body className="min-h-screen bg-page font-sans text-zinc-900 antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(SITE_LD).replace(/</g, '\\u003c') }}
        />
        <LanguageProvider>
          <AuthProvider>
            <CartProvider>
              <div className="flex min-h-screen flex-col justify-between">
                <Navbar />
                <PageViewTracker />
                <main className="shrink-headline flex-1 w-full animate-rise">{children}</main>
                <Footer />
              </div>
              <CartDrawer />
              <ScrollToTop className="bg-burgundy/95! hover:bg-crimson! hover:shadow-none! focus:ring-azure! [&_circle:last-child]:stroke-blush" />
        <FlashToast />
        <OfflineScreen />
            </CartProvider>
          </AuthProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}

