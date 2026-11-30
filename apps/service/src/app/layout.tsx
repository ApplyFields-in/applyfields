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

export const metadata: Metadata = {
  metadataBase: new URL('https://service.applyfields.com'),
  title: {
    default: 'ApplyFields Services — Book MeeSeva, CSC, PAN, Aadhaar & Xerox Online',
    template: '%s · ApplyFields Services',
  },
  description:
    'Dedicated citizen service booking portal for Telangana, Andhra Pradesh, Karnataka and Maharashtra. Reserve time slots at local verified centers with zero waiting lines.',
  icons: {
    icon: [
      { url: '/icon.png', sizes: '512x512', type: 'image/png' },
      { url: '/favicon.ico', sizes: 'any' },
    ],
    shortcut: '/favicon.ico',
    apple: '/icon.png',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#F0F4F8] font-sans text-[#082046] antialiased selection:bg-[#38bdf8] selection:text-[#082046]">
        <LanguageProvider>
          <AuthProvider>
            <CartProvider>
              <div className="flex min-h-screen flex-col justify-between">
                <Navbar />
                <PageViewTracker />
                <main className="flex-1 w-full animate-rise">{children}</main>
                <Footer />
              </div>
              <CartDrawer />
              <ScrollToTop />
        <FlashToast />
        <OfflineScreen />
            </CartProvider>
          </AuthProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}

