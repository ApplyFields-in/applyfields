import Link from 'next/link';
import type { RoadmapSummary } from '@applyfields/types';
import {
  ArrowRight,
  Briefcase,
  Clock,
  Code,
  Coins,
  Compass,
  Flag,
  Landmark,
  Plane,
  Scale,
  ShieldCheck,
  Stethoscope,
  type LucideIcon,
} from 'lucide-react';
import { StarButton } from '@/components/star-button';

/** Field name → icon + tint. Matched by keyword so new categories still get a sensible look. */
const FIELD_LOOKS: [RegExp, LucideIcon, string, string][] = [
  [/software|tech|computer|data/i, Code, '#e6f0ff', '#0e5fd8'],
  [/medic|health|pharm/i, Stethoscope, '#e3f6ef', '#0d8a5f'],
  [/civil serv|govern/i, Landmark, '#f3ecff', '#6b3fd1'],
  [/commerce|financ|business|account/i, Coins, '#fff3dc', '#b86e00'],
  [/aviation|aero/i, Plane, '#e4f5fb', '#0a7ea4'],
  [/defen|police|army/i, ShieldCheck, '#eaf0e4', '#4a6b1f'],
  [/law|legal/i, Scale, '#fbeaea', '#b03a3a'],
  [/engineer/i, Briefcase, '#eef1f6', '#3c5577'],
];

export function fieldLook(name?: string | null): { Icon: LucideIcon; bg: string; ink: string } {
  const hit = FIELD_LOOKS.find(([re]) => re.test(name ?? ''));
  return hit ? { Icon: hit[1], bg: hit[2], ink: hit[3] } : { Icon: Compass, bg: '#f1ece2', ink: '#76562d' };
}

/** A roadmap as a card: field, title, the step it starts with, a small path of its steps, and a star. */
export function RoadmapCard({
  roadmap: r,
  stepLabel,
  step,
}: {
  roadmap: RoadmapSummary;
  stepLabel?: string;
  step?: string | null;
}) {
  const { Icon, bg, ink } = fieldLook(r.category_name);
  const title = r.career_title || r.title;
  const dots = Math.min(r.steps_count || 0, 8);

  return (
    <article className="group relative flex min-w-0 flex-col rounded-2xl border border-[#e8dcc6] bg-white p-4 transition duration-200 hover:-translate-y-0.5 hover:border-[#c9b48f] hover:shadow-[0_14px_30px_-18px_rgba(8,32,70,0.35)] focus-within:ring-2 focus-within:ring-[#0e7bf4]/40">
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl" style={{ backgroundColor: bg, color: ink }}>
          <Icon className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          {r.category_name && <p className="truncate text-[11px] font-semibold" style={{ color: ink }}>{r.category_name}</p>}
          <h3 className="text-[15px] leading-snug font-bold text-[#082046]">
            <Link href={`/roadmaps/${r.slug}`} className="outline-none after:absolute after:inset-0 after:rounded-2xl">
              {title}
            </Link>
          </h3>
        </div>
        {/* Above the card-wide link so the star gets its own click. */}
        <StarButton slug={r.slug} title={title} className="relative z-10 -mt-1 -mr-1" />
      </div>

      {step && (
        <div className="mt-3 rounded-xl bg-[#faf6ee] px-3 py-2">
          <p className="text-[11px] font-semibold text-[#9a7b4f]">{stepLabel ?? 'Starts with'}</p>
          <p className="mt-0.5 line-clamp-2 text-[13px] font-medium text-[#243b5b]">{step}</p>
        </div>
      )}

      <div className="mt-auto flex items-center gap-3 pt-4">
        {dots > 0 && (
          <span className="flex items-center" aria-label={`${r.steps_count} steps`}>
            {Array.from({ length: dots }, (_, i) => (
              <span key={i} className="flex items-center">
                {i > 0 && <span className="h-px w-2.5 bg-[#dccbab]" />}
                <span
                  className="size-2 rounded-full border transition-colors duration-300"
                  style={{ borderColor: ink, backgroundColor: i === 0 || i === dots - 1 ? ink : 'transparent' }}
                />
              </span>
            ))}
            {r.steps_count > dots && <span className="ml-1 text-[11px] text-[#9a7b4f]">+{r.steps_count - dots}</span>}
            {dots === r.steps_count && <Flag className="ml-1 size-3 text-[#9a7b4f]" aria-hidden="true" />}
          </span>
        )}
        {r.estimated_duration_text && (
          <span className="flex min-w-0 items-center gap-1 text-[11px] text-[#5b6b82]">
            <Clock className="size-3 shrink-0" aria-hidden="true" />
            <span className="truncate">{r.estimated_duration_text}</span>
          </span>
        )}
        <ArrowRight className="ml-auto size-4 shrink-0 text-[#082046] transition group-hover:translate-x-0.5" aria-hidden="true" />
      </div>
    </article>
  );
}
