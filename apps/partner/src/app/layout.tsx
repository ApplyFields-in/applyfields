import type { Metadata } from 'next';
import '@fontsource-variable/plus-jakarta-sans';
import './globals.css';
import { PartnerAuthProvider } from '@/lib/auth-context';
import { FlashToast, OfflineScreen, ScrollToTop } from '@applyfields/ui';
import { Footer } from '@/components/footer';
import { PartnerApprovalWatcher } from '@/components/partner-approval-watcher';

export const metadata: Metadata = {
  metadataBase: new URL('https://partners.applyfields.com'),
  title: {
    default: 'ApplyFields Partner Portal · Operator Desk',
    template: '%s · ApplyFields Partner Portal',
  },
  description:
    'Dedicated operator workspace for MeeSeva centers, CSC digital seva hubs, Xerox printing shops, and application desks across India.',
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
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full font-sans bg-[#f5f5f5] text-[#18181b] selection:bg-[#a1a1aa] selection:text-[#18181b]">
        <PartnerAuthProvider>
          {children}
          <PartnerApprovalWatcher />
          <Footer />
          <ScrollToTop />
        <FlashToast />
        <OfflineScreen />
        </PartnerAuthProvider>
      </body>
    </html>
  );
}

