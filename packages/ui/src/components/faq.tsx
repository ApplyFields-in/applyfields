import { ChevronDown } from 'lucide-react';
import type { ReactNode } from 'react';

export interface FaqItem {
  q: string;
  a: string;
  /** Shown as a numbered list under the answer. */
  steps?: string[];
}
export interface FaqGroup {
  title: string;
  items: FaqItem[];
}

export function FaqAnswer({ item }: { item: FaqItem }) {
  return (
    <>
      <p>{item.a}</p>
      {item.steps && (
        <ol className="mt-2 list-decimal space-y-1 pl-5">
          {item.steps.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
      )}
    </>
  );
}

/**
 * The FAQ page of every portal: one plain list, a question opens on tap, "About" at the end.
 * Colours come from the page's own text colour, so it fits each portal without a theme.
 * Native <details>: works with the keyboard and without JavaScript, and browsers can find text inside.
 */
export function FaqPage({ intro, groups, about, contact }: { intro: string; groups: FaqGroup[]; about: FaqItem; contact: ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-3xl">
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">FAQs</h1>
      <p className="mt-2 max-w-xl text-[15px] leading-relaxed opacity-75">{intro}</p>

      {groups.map((g) => (
        <section key={g.title} className="mt-9">
          <h2 className="text-lg font-bold">{g.title}</h2>
          <div className="mt-2 divide-y divide-current/15 border-y border-current/15">
            {g.items.map((item) => (
              <details key={item.q} className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded py-4 text-[15px] font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 sm:text-base [&::-webkit-details-marker]:hidden">
                  {item.q}
                  <ChevronDown className="size-4.5 shrink-0 opacity-60 transition-transform group-open:rotate-180 motion-reduce:transition-none" aria-hidden="true" />
                </summary>
                <div className="pb-5 pr-8 text-[15px] leading-relaxed opacity-80">
                  <FaqAnswer item={item} />
                </div>
              </details>
            ))}
          </div>
        </section>
      ))}

      <section className="mt-10">
        <h2 className="text-lg font-bold">{about.q}</h2>
        <p className="mt-2 text-[15px] leading-relaxed opacity-80">{about.a}</p>
      </section>

      <p className="mt-10 border-t border-current/15 pt-5 text-[15px] [&_a]:font-semibold [&_a]:underline [&_a]:underline-offset-4">{contact}</p>
    </div>
  );
}
