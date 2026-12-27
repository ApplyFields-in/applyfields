'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import type {
  LinkHealthReport,
  ScrapeRunItem,
  ScrapeSourceItem,
  ScrapeSourcesListResponse,
  ScrapeTriggerResponse,
} from '@applyfields/types';
import { buttonClass, cn } from '@applyfields/ui';
import { ExternalLink, RefreshCw, Search, X } from 'lucide-react';
import { apiGet, apiPost } from '@/lib/api';
import { explainError, siteStatus, type SiteGroup } from '@/lib/scraper-status';

interface ScrapersUiProps {
  initialData: ScrapeSourcesListResponse;
  initialLinkHealth: LinkHealthReport | null;
}

type Filter = 'all' | SiteGroup;
const ORDER: SiteGroup[] = ['attention', 'working', 'off'];
const DOT: Record<SiteGroup, string> = {
  attention: 'bg-amber-500',
  working: 'bg-emerald-600',
  off: 'bg-zinc-300',
};
const RUN_LABEL: Record<ScrapeRunItem['status'], string> = {
  success: 'Worked',
  partial: 'Some notices failed',
  failed: 'Failed',
  running: 'Checking now',
};

const secondary = cn(buttonClass({ variant: 'secondary', size: 'sm' }), 'whitespace-nowrap');

const dateTime = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata',
});

function ago(iso: string): string {
  const minutes = Math.round((Date.now() - new Date(iso).getTime()) / 60_000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes} min ago`;
  if (minutes < 48 * 60) return `${Math.round(minutes / 60)} h ago`;
  return `${Math.round(minutes / 1440)} days ago`;
}

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

export function ScrapersUi({ initialData, initialLinkHealth }: ScrapersUiProps) {
  const [data, setData] = useState(initialData);
  const [linkHealth, setLinkHealth] = useState(initialLinkHealth);
  const [filter, setFilter] = useState<Filter>('all');
  const [query, setQuery] = useState('');
  const [busy, setBusy] = useState<string | null>(null); // a source id, 'refresh' or 'links'
  const [message, setMessage] = useState<{ text: string; error?: boolean } | null>(null);
  const [history, setHistory] = useState<{ site: ScrapeSourceItem; runs: ScrapeRunItem[] | null } | null>(null);
  const [showLinks, setShowLinks] = useState(false);

  const { documents } = data;
  const sites = data.sources
    .map((source) => ({ source, status: siteStatus(source) }))
    .sort((a, b) => ORDER.indexOf(a.status.group) - ORDER.indexOf(b.status.group));
  const count = (group: SiteGroup) => sites.filter((s) => s.status.group === group).length;
  const attention = count('attention');
  const needle = query.trim().toLowerCase();
  const shown = sites.filter(
    ({ source, status }) =>
      (filter === 'all' || status.group === filter) &&
      `${source.name} ${source.key}`.toLowerCase().includes(needle),
  );

  const reload = async () => {
    const res = await apiGet<ScrapeSourcesListResponse>('/admin/sources');
    if (res) setData(res);
    return Boolean(res);
  };

  const refresh = async () => {
    setBusy('refresh');
    if (await reload()) setMessage(null);
    else setMessage({ text: 'Could not refresh. Check your connection and try again.', error: true });
    setBusy(null);
  };

  const checkNow = async (site: ScrapeSourceItem) => {
    setBusy(site.id);
    setMessage({ text: `Checking ${site.name}. This can take a minute…` });
    const res = await apiPost<ScrapeTriggerResponse>(`/admin/sources/${site.id}/trigger`);
    if (res.ok && res.data?.success) {
      const added = res.data.new_items ?? 0;
      setMessage({
        text: added
          ? `${site.name}: ${plural(added, 'new draft')} to review.`
          : `${site.name}: checked, nothing new.`,
      });
    } else {
      const raw = res.data?.message ?? res.error ?? '';
      // The API waits 60 s; the scraper itself carries on after that.
      if (/abort|timeout/i.test(raw) && !/failed \(\d+\)/.test(raw))
        setMessage({ text: `${site.name} is still being checked. Press Refresh in a few minutes.` });
      else
        setMessage({ text: `${site.name}: ${explainError(raw)?.label ?? (raw || 'the check failed')}.`, error: true });
    }
    await reload();
    setBusy(null);
  };

  const openHistory = async (site: ScrapeSourceItem) => {
    setHistory({ site, runs: null });
    const res = await apiGet<{ runs: ScrapeRunItem[] }>(`/admin/sources/${site.id}/runs?limit=25`);
    // Ignore a late answer for a site whose window was closed or replaced.
    setHistory((open) => (open?.site.id === site.id ? { site, runs: res?.runs ?? [] } : open));
  };

  const checkLinks = async () => {
    setBusy('links');
    setMessage({ text: 'Opening the links of published jobs…' });
    const res = await apiPost<LinkHealthReport>('/admin/link-health/check?limit=30');
    if (res.ok && res.data) {
      setLinkHealth(res.data);
      const { broken_count: broken, checked_count: checked } = res.data;
      setMessage({
        text: broken
          ? `${plural(broken, 'job')} of ${checked} checked ${broken === 1 ? 'has' : 'have'} a broken link.`
          : `All links work on the ${plural(checked, 'job')} checked.`,
        error: broken > 0,
      });
    } else setMessage({ text: 'Could not check the links. Try again.', error: true });
    setBusy(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-teal">Scrapers</h2>
          <p className="mt-1 max-w-xl text-sm text-zinc-600">
            Official sites we check for new notices. Each new notice becomes a draft, and nothing goes
            live until someone reviews it.
          </p>
        </div>
        <button type="button" onClick={refresh} disabled={busy !== null} className={secondary}>
          <RefreshCw className={cn('h-4 w-4', busy === 'refresh' && 'animate-spin')} aria-hidden />
          Refresh
        </button>
      </div>

      {/* What to do next */}
      <div className="grid gap-3 md:grid-cols-3">
        <Todo
          count={documents?.drafts_waiting ?? 0}
          title="Drafts waiting for review"
          text={
            documents?.needs_manual
              ? `${plural(documents.needs_manual, 'notice')} in total couldn’t be read by AI and need filling by hand.`
              : 'Check the details, then publish.'
          }
        >
          <Link href="/review" className={cn(buttonClass({ variant: 'primary', size: 'sm' }), 'whitespace-nowrap')}>
            Review drafts
          </Link>
        </Todo>
        <Todo
          count={attention}
          title={attention === 1 ? 'Site needs attention' : 'Sites need attention'}
          text={attention ? 'New notices from these sites may be missing.' : 'Every site is being read.'}
        >
          {attention > 0 && (
            <button type="button" onClick={() => setFilter('attention')} className={secondary}>
              Show them
            </button>
          )}
        </Todo>
        <Todo
          count={linkHealth?.checked_count ? linkHealth.broken_count : null}
          title="Published jobs with a broken link"
          text={
            linkHealth?.checked_count
              ? `${plural(linkHealth.checked_count, 'job')} checked ${ago(linkHealth.checked_at)}.`
              : 'Not checked yet.'
          }
        >
          <button type="button" onClick={checkLinks} disabled={busy !== null} className={secondary}>
            {busy === 'links' ? 'Checking…' : 'Check links'}
          </button>
          {Boolean(linkHealth?.broken_count) && (
            <button type="button" onClick={() => setShowLinks(true)} className={secondary}>
              See broken links
            </button>
          )}
        </Todo>
      </div>

      <div role="status" aria-live="polite">
        {message && (
          <div
            className={cn(
              'flex items-center justify-between gap-3 rounded-lg border px-4 py-2.5 text-sm',
              message.error ? 'border-red-200 bg-red-50 text-red-800' : 'border-zinc-200 bg-zinc-50 text-zinc-800',
            )}
          >
            {message.text}
            <button type="button" onClick={() => setMessage(null)} aria-label="Dismiss message" className="shrink-0 rounded p-1 hover:bg-black/5">
              <X className="h-4 w-4" aria-hidden />
            </button>
          </div>
        )}
      </div>

      {/* Sites */}
      <section aria-label="Sites" className="overflow-hidden rounded-xl border border-zinc-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 p-3">
          <div className="flex flex-wrap gap-1">
            {(
              [
                ['all', 'All', sites.length],
                ['attention', 'Need attention', attention],
                ['working', 'Working', count('working')],
                ['off', 'Turned off', count('off')],
              ] as [Filter, string, number][]
            ).map(([key, label, n]) => (
              <button
                key={key}
                type="button"
                aria-pressed={filter === key}
                onClick={() => setFilter(key)}
                className={cn(
                  'rounded-lg px-3 py-1.5 text-sm font-medium',
                  filter === key ? 'bg-zinc-900 text-white' : 'text-zinc-700 hover:bg-zinc-100',
                )}
              >
                {label} <span className={filter === key ? 'text-zinc-300' : 'text-zinc-500'}>{n}</span>
              </button>
            ))}
          </div>
          <label className="flex w-full items-center gap-2 rounded-lg border border-zinc-300 px-3 py-1.5 focus-within:border-zinc-900 sm:w-64">
            <Search className="h-4 w-4 shrink-0 text-zinc-500" aria-hidden />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Find a site"
              aria-label="Find a site"
              className="w-full bg-transparent text-sm outline-none"
            />
          </label>
        </div>

        <ul className="divide-y divide-zinc-200">
          {shown.map(({ source: s, status }) => (
            <li key={s.id} className="grid gap-3 p-4 lg:grid-cols-[minmax(0,1fr)_11rem_12rem] lg:items-center lg:gap-6">
              <div className="min-w-0">
                <a
                  href={s.list_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-semibold text-zinc-900 hover:underline"
                >
                  {s.name}
                  <ExternalLink className="h-3.5 w-3.5 shrink-0 text-zinc-500" aria-label="(opens the official site)" />
                </a>
                <p className="mt-1 flex items-start gap-2 text-sm text-zinc-800">
                  <span className={cn('mt-1.5 h-2 w-2 shrink-0 rounded-full', DOT[status.group])} aria-hidden />
                  {status.label}
                </p>
                {status.fix && <p className="mt-0.5 pl-4 text-sm text-zinc-600">{status.fix}</p>}
              </div>

              <div className="text-sm text-zinc-600" suppressHydrationWarning>
                {s.last_run_at ? `Checked ${ago(s.last_run_at)}` : 'Never checked'}
                <br />
                {s.latest_run?.new_items
                  ? `${plural(s.latest_run.new_items, 'new draft')} last time`
                  : `${plural(s.total_documents, 'notice')} so far`}
              </div>

              <div className="flex gap-2 lg:justify-end">
                <button type="button" onClick={() => openHistory(s)} aria-label={`History of ${s.name}`} className={secondary}>
                  History
                </button>
                {s.is_active && (
                  <button
                    type="button"
                    onClick={() => checkNow(s)}
                    disabled={busy !== null}
                    aria-label={`Check ${s.name} now`}
                    className={secondary}
                  >
                    {busy === s.id ? 'Checking…' : 'Check now'}
                  </button>
                )}
              </div>
            </li>
          ))}
          {shown.length === 0 && (
            <li className="p-10 text-center text-sm text-zinc-600">
              {needle ? `No site matches “${query.trim()}”.` : 'No sites here.'}
            </li>
          )}
        </ul>
      </section>

      {history && (
        <Modal title={`${history.site.name}: last checks`} onClose={() => setHistory(null)}>
          <p className="mb-3 text-sm text-zinc-600">Checked every {history.site.interval_hours} hours.</p>
          {history.runs === null ? (
            <p className="py-8 text-center text-sm text-zinc-600">Loading…</p>
          ) : history.runs.length === 0 ? (
            <p className="py-8 text-center text-sm text-zinc-600">No checks yet.</p>
          ) : (
            <ul className="divide-y divide-zinc-200">
              {history.runs.map((run) => (
                <li key={run.id} className="py-3 text-sm">
                  <div className="flex flex-wrap justify-between gap-x-4">
                    <span className="font-medium text-zinc-900">
                      {dateTime.format(new Date(run.started_at))} · {RUN_LABEL[run.status]}
                    </span>
                    <span className="text-zinc-600">
                      {plural(run.items_found, 'notice')} seen, {plural(run.new_items, 'new draft')}
                    </span>
                  </div>
                  {run.error && (
                    <details className="mt-1 text-zinc-600">
                      <summary className="cursor-pointer">
                        {explainError(run.error)?.label ?? 'Error'} (technical details)
                      </summary>
                      <p className="mt-1 break-words rounded-lg bg-zinc-50 p-2 font-mono text-xs">{run.error}</p>
                    </details>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Modal>
      )}

      {showLinks && linkHealth && (
        <Modal title="Published jobs with a broken link" onClose={() => setShowLinks(false)}>
          <ul className="divide-y divide-zinc-200">
            {linkHealth.broken_links.map((job) => (
              <li key={job.opportunity_id} className="py-3 text-sm">
                <Link href={`/opportunities/${job.opportunity_id}`} className="font-medium text-zinc-900 hover:underline">
                  {job.title}
                </Link>
                {job.apply_url && !job.apply_url_ok && (
                  <BrokenLink label="Apply link" url={job.apply_url} status={job.apply_url_status} />
                )}
                {job.pdf_url && !job.pdf_url_ok && (
                  <BrokenLink label="Official PDF" url={job.pdf_url} status={job.pdf_url_status} />
                )}
              </li>
            ))}
          </ul>
        </Modal>
      )}
    </div>
  );
}

function Todo({ count, title, text, children }: { count: number | null; title: string; text: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col rounded-xl border border-zinc-200 bg-white p-4">
      <p className="text-3xl font-bold tabular-nums text-zinc-900">{count ?? '–'}</p>
      <p className="mt-1 font-semibold text-zinc-900">{title}</p>
      <p className="mb-3 mt-0.5 text-sm text-zinc-600" suppressHydrationWarning>{text}</p>
      <div className="mt-auto flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

function BrokenLink({ label, url, status }: { label: string; url: string; status: number | null }) {
  return (
    <p className="mt-1 break-all text-zinc-600">
      {label} ({status ? `error ${status}` : 'no answer'}):{' '}
      <a href={url} target="_blank" rel="noopener noreferrer" className="underline">{url}</a>
    </p>
  );
}

/** Native dialog: Escape closes it and focus stays inside. */
function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-label={title}
      className="m-auto w-[min(42rem,calc(100vw-2rem))] rounded-xl border border-zinc-200 bg-white p-0 backdrop:bg-black/40"
    >
      <div className="flex max-h-[85vh] flex-col">
        <div className="flex items-center justify-between gap-3 border-b border-zinc-200 px-5 py-3">
          <h3 className="font-bold text-zinc-900">{title}</h3>
          <button type="button" onClick={() => ref.current?.close()} aria-label="Close" className="rounded-lg p-2 hover:bg-zinc-100">
            <X className="h-5 w-5" aria-hidden />
          </button>
        </div>
        <div className="overflow-y-auto px-5 py-4">{children}</div>
      </div>
    </dialog>
  );
}
