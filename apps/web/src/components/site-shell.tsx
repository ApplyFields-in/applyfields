'use client';

import { useInternalPathname } from '@/lib/site-context';
import { type ReactNode } from 'react';
import { FloatingCapsuleNavbar } from '@/components/layout/floating-capsule-navbar';
import { ModuleNav } from '@/components/layout/module-nav';
import { DarkNavyFooter } from '@/components/layout/dark-navy-footer';
import { CookieConsentBanner } from '@/components/cookie-banner';
import { CompareProvider } from '@/components/opportunity-compare/compare-context';
import { CompareFloatingBar } from '@/components/opportunity-compare/compare-bar';
import { MobileBottomNav } from '@/components/layout/mobile-bottom-nav';
import { ToastNotificationProvider } from '@/components/toast-notification-provider';
import { ReadingThemeInitializer } from '@/components/layout/reading-theme-initializer';
import { OpenInAppBanner } from '@/components/open-in-app-banner';
import { WelcomeTour } from '@/components/welcome-tour';
import { OnboardingGate } from '@/components/onboarding/onboarding-gate';

export function SiteShell({ children }: { children: ReactNode }) {

  // Landing pages that supply their own full-width hero/banner containers
  const internal = useInternalPathname();
  // These pages draw their own full-width header band (Apply home style).
  const isCustomBleed =
    ['/', '/apply', '/jobs', '/exams', '/scholarships', '/admissions', '/search'].includes(internal) ||
    internal === '/career' ||
    internal.startsWith('/career/');

  return (
    <CompareProvider>
      <div className="min-h-screen bg-[#F0F4F8] flex flex-col justify-between text-[#082046]">
        <FloatingCapsuleNavbar />
        <ModuleNav />
        <main id="main" className="flex-1 w-full animate-rise pt-2 sm:pt-4 pb-24 sm:pb-0">
          <div className="px-4">
            <OpenInAppBanner pathname={internal} />
          </div>
          {isCustomBleed ? (
            children
          ) : (
            <div className="mx-auto max-w-[1360px] px-4 pt-6 pb-12 sm:pt-8 sm:pb-16 sm:px-6 lg:px-8">
              {children}
            </div>
          )}
        </main>
        <DarkNavyFooter />
        <CookieConsentBanner />
        <CompareFloatingBar />
        <MobileBottomNav />
        <ToastNotificationProvider />
        <WelcomeTour />
        <OnboardingGate />
        <ReadingThemeInitializer />
      </div>
    </CompareProvider>
  );
}

