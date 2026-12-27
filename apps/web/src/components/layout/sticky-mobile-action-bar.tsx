import { ExternalLink } from 'lucide-react';
import { ExternalApplyLink } from '@/components/analytics-tracker';
import { SaveButton } from '@/components/save-button';
import type { officialAction } from '@/lib/official-action';

/**
 * Phones only: last date, Save and the official link, docked on top of the bottom tabs.
 * While it is on the page, `.apply-bar` lifts the other floating items above it (globals.css).
 */
export function StickyMobileActionBar({
  id,
  slug,
  title,
  saved,
  status,
  lastDate,
  action,
}: {
  id: string;
  slug: string;
  title: string;
  saved: boolean;
  status: string;
  lastDate: string | null;
  action: ReturnType<typeof officialAction>;
}) {
  const linkClass =
    'inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl bg-[#082046] px-4 text-xs font-bold text-white hover:bg-[#0c2e63] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e7bf4]';
  return (
    <div
      role="region"
      aria-label="Apply and save"
      className="apply-bar print:hidden fixed inset-x-0 bottom-16 z-30 flex h-15 items-center gap-2 border-t border-slate-200 bg-white/95 px-4 backdrop-blur-md sm:hidden"
    >
      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-bold text-[#082046]">{status}</p>
        {lastDate && <p className="truncate text-[11px] text-[#536780]">Last date {lastDate}</p>}
      </div>
      <div className="[&_button]:size-11">
        <SaveButton itemType="opportunity" slug={slug} title={title} initial={saved} />
      </div>
      {action?.isApply ? (
        <ExternalApplyLink opportunityId={id} opportunitySlug={slug} href={action.href} className={linkClass}>
          {action.label} <ExternalLink className="size-3.5" aria-hidden="true" />
        </ExternalApplyLink>
      ) : action ? (
        <a href={action.href} target="_blank" rel="noopener noreferrer" className={linkClass}>
          {action.label} <ExternalLink className="size-3.5" aria-hidden="true" />
        </a>
      ) : null}
    </div>
  );
}
