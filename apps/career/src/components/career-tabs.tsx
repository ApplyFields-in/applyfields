'use client';

import { useSyncExternalStore } from 'react';
import { BookOpen, BriefcaseBusiness, CircleHelp, Home, Route, Shapes } from 'lucide-react';

/** Every section a career page can have, in tab order. Each id is an element id on the page. */
const TABS = [
  { id: 'overview', label: 'Overview', icon: Home },
  { id: 'roadmap', label: 'Roadmap', icon: Route },
  { id: 'skills', label: 'Skills', icon: Shapes },
  { id: 'resources', label: 'Learning Resources', icon: BookOpen },
  { id: 'opportunities', label: 'Jobs & Exams', icon: BriefcaseBusiness },
  { id: 'faqs', label: 'FAQs', icon: CircleHelp },
] as const;

export type CareerTabId = (typeof TABS)[number]['id'];

const onHashChange = (cb: () => void) => {
  window.addEventListener('hashchange', cb);
  return () => window.removeEventListener('hashchange', cb);
};

/**
 * Section tabs under the career header: plain #anchors, so every section stays on one page (and in
 * search results). The underline follows the URL hash; no hash = Overview. Only sections the page
 * actually has are passed in.
 */
export function CareerTabs({ ids }: { ids: CareerTabId[] }) {
  const hash = useSyncExternalStore(onHashChange, () => window.location.hash.slice(1), () => '');
  const active = ids.includes(hash as CareerTabId) ? hash : ids[0];

  return (
    <nav aria-label="Career sections" className="border-b border-[#f5ead7]">
      <div className="mx-auto flex max-w-[1360px] gap-1 overflow-x-auto px-4 scrollbar-none sm:gap-4 sm:px-6 lg:px-8">
        {TABS.filter((t) => ids.includes(t.id)).map(({ id, label, icon: Icon }) => {
          const on = id === active;
          return (
            <a
              key={id}
              href={`#${id}`}
              aria-current={on ? 'location' : undefined}
              className={`-mb-px flex shrink-0 items-center gap-2 whitespace-nowrap border-b-[3px] px-3 py-4 text-[15px] transition-colors ${
                on
                  ? 'border-[#082046] font-bold text-[#082046]'
                  : 'border-transparent font-semibold text-[#2c3e57] hover:text-[#082046]'
              }`}
            >
              <Icon className="size-5" aria-hidden="true" />
              {label}
            </a>
          );
        })}
      </div>
    </nav>
  );
}
