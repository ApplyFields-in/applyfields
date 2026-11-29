import { Logo } from '@applyfields/ui';
import type { ReactNode } from 'react';

/** First-sign-in setup (/welcome): one wide card, choices laid out across the page. */
export default function SetupLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-paper p-3 sm:p-6">
      <div className="w-full max-w-[1100px] rounded-[2rem] bg-cream px-5 py-8 shadow-[0_40px_80px_-40px_rgb(8_32_70/0.35)] sm:px-10 sm:py-10 lg:px-14">
        <Logo size="lg" />
        <div className="mt-8">{children}</div>
      </div>
      <p className="mt-4 text-center text-xs text-teal/45">
        ApplyFields is not a government website. Always apply through the official link.
      </p>
    </div>
  );
}
