import type { PrepareGuide } from '@applyfields/types';
import { Card, SectionTitle } from '@applyfields/ui';
import { BookOpen, ExternalLink, Lightbulb, Lock, Play } from 'lucide-react';
import Link from 'next/link';
import { formatDate } from '@/lib/format';

const plural = (n: number, word: string) => `${n} more ${word}${n === 1 ? '' : 's'}`;

/** "How to prepare": topics, one book and one channel for everyone; the rest and the plan for Plus members. */
export function PrepareCard({ guide }: { guide: PrepareGuide }) {
  const books = [guide.book, ...(guide.more?.books ?? [])].filter((b) => b !== null);
  const channels = [guide.channel, ...(guide.more?.channels ?? [])].filter((c) => c !== null);
  const { locked } = guide;
  const lockedText = [
    locked.books > 0 && plural(locked.books, 'book'),
    locked.channels > 0 && plural(locked.channels, 'channel'),
    locked.plan_weeks > 0 && `a ${locked.plan_weeks}-week study plan`,
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <Card className="p-5 sm:p-6">
      <SectionTitle
        title={
          <div className="flex items-center gap-2 text-teal">
            <Lightbulb className="size-5" aria-hidden="true" />
            <span>How to prepare for {guide.exam}</span>
          </div>
        }
      />

      <Heading>What to learn</Heading>
      <ul className="flex flex-wrap gap-2">
        {guide.topics.map((t) => (
          <li key={t} className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-teal">
            {t}
          </li>
        ))}
      </ul>

      {books.length > 0 && (
        <>
          <Heading>Books</Heading>
          <ul className="space-y-2">
            {books.map((b) => (
              <li key={b.title} className="flex gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
                <BookOpen className="mt-0.5 size-4 shrink-0 text-teal/70" aria-hidden="true" />
                <div className="min-w-0 text-xs text-teal/80">
                  <p className="font-bold text-teal">{b.title}</p>
                  <p>{b.author === b.publisher ? b.publisher : `${b.author} · ${b.publisher}`}</p>
                  <p className="mt-0.5">{b.use_for}</p>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}

      {channels.length > 0 && (
        <>
          <Heading>YouTube channels</Heading>
          <ul className="space-y-2">
            {channels.map((c) => (
              <li key={c.url}>
                <a
                  href={c.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex gap-3 rounded-xl border border-slate-200 bg-white p-3 transition hover:bg-slate-50"
                >
                  <Play className="mt-0.5 size-4 shrink-0 text-teal/70" aria-hidden="true" />
                  <span className="min-w-0 flex-1 text-xs text-teal/80">
                    <span className="block font-bold text-teal">{c.name}</span>
                    <span className="block">
                      {c.use_for} · {c.language}
                    </span>
                  </span>
                  <ExternalLink className="mt-0.5 size-3.5 shrink-0 text-teal/60" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </>
      )}

      {guide.more && guide.more.plan.length > 0 && (
        <>
          <Heading>Suggested study plan</Heading>
          <ol className="space-y-2">
            {guide.more.plan.map((w) => (
              <li key={w.from} className="flex gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-teal/80">
                <span className="w-20 shrink-0 font-bold text-teal">
                  {w.from === w.to ? `Week ${w.from}` : `Weeks ${w.from}–${w.to}`}
                </span>
                <span>{w.focus}</span>
              </li>
            ))}
          </ol>
        </>
      )}

      {!guide.more && lockedText && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4">
          <p className="flex min-w-0 items-center gap-2 text-xs font-semibold text-teal">
            <Lock className="size-4 shrink-0" aria-hidden="true" />
            {lockedText}
          </p>
          <Link
            href="/account"
            className="rounded-xl bg-sea px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#0c6fdc]"
          >
            Unlock with Plus · ₹50/month
          </Link>
        </div>
      )}

      <p className="mt-3 text-[11px] text-teal/70">
        Suggestions from ApplyFields, last checked on {formatDate(guide.checked_on)}. The official syllabus always comes first.
      </p>
    </Card>
  );
}

function Heading({ children }: { children: React.ReactNode }) {
  return <h4 className="mb-2 mt-4 text-xs font-bold uppercase tracking-wider text-teal">{children}</h4>;
}
