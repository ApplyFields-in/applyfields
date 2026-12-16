'use client';

import { LiquidIcon, cn } from '@applyfields/ui';
import { useStored } from '@/lib/use-stored';

const KEY = 'af_career_starred';

/** The starred roadmap slugs on this device (newest first). */
export function useStarred(): [string[], (slug: string) => void] {
  const [raw, setRaw] = useStored(KEY);
  let list: string[] = [];
  try {
    list = raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    list = [];
  }
  const toggle = (slug: string) =>
    setRaw(JSON.stringify(list.includes(slug) ? list.filter((s) => s !== slug) : [slug, ...list]));
  return [list, toggle];
}

/**
 * Star a roadmap to find it again. Kept on this device (no sign-in needed).
 * ponytail: localStorage only; move to the saved API once it accepts roadmaps (it only takes opportunity/service/institution).
 */
export function StarButton({ slug, title, className }: { slug: string; title: string; className?: string }) {
  const [starred, toggle] = useStarred();
  const on = starred.includes(slug);
  return (
    <button
      type="button"
      onClick={() => toggle(slug)}
      aria-pressed={on}
      aria-label={on ? `Unstar ${title}` : `Star ${title}`}
      title={on ? 'Starred' : 'Star this roadmap'}
      className={cn(
        'grid size-9 shrink-0 place-items-center rounded-full border transition active:scale-90',
        on ? 'border-[#f5c451] bg-[#fff6dc] text-[#e0a100]' : 'border-[#e3d6bf] bg-white text-[#9a7b4f] hover:border-[#e0a100] hover:text-[#e0a100]',
        className,
      )}
    >
      <LiquidIcon shape="star" filled={on} size={18} />
    </button>
  );
}
