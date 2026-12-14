import { Logo } from '@applyfields/ui';
import type { ReactNode } from 'react';

/** Login / Register: one plain card in the middle of the page. */
export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-paper px-3 py-8 sm:px-6">
      <div className="w-full max-w-md rounded-2xl border border-line bg-cream px-5 py-8 shadow-[0_24px_48px_-32px_rgb(8_32_70/0.35)] sm:px-8">
        <Logo size="lg" />
        <div className="mt-7">{children}</div>
      </div>
      <p className="mt-4 max-w-md text-center text-xs text-teal/45">
        ApplyFields is not a government website. Always apply through the official link.
      </p>
    </div>
  );
}
