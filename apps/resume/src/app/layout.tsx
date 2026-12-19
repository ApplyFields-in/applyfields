import type { Metadata } from 'next';
import '@fontsource-variable/plus-jakarta-sans';
import './globals.css';
import { FlashToast, OfflineScreen, ScrollToTop } from '@applyfields/ui';
import { AuthProvider } from '@/lib/auth-context';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';

export const metadata: Metadata = {
  metadataBase: new URL('https://resumemaker.applyfields.com'),
  title: {
    default: 'ApplyFields Resume Maker — Free ATS-Friendly A4 Resumes',
    template: '%s · ApplyFields Resume Maker',
  },
  description:
    'Create a clean, selectable-text A4 resume in minutes across 6 free templates — synced with your ApplyFields profile.',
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
        <AuthProvider>
          <div className="flex min-h-screen flex-col justify-between">
            <Navbar />
            <main className="flex-1 w-full">{children}</main>
            <Footer />
          </div>
          <ScrollToTop />
          <FlashToast />
          <OfflineScreen />
        </AuthProvider>
      </body>
    </html>
  );
}
