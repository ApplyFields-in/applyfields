'use client';

import type { UserDocumentSummary } from '@applyfields/types';
import { FileText, RefreshCw } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { listMyDocuments, MAIN_WEB_URL } from '@/lib/api';
import { useLanguage } from '@/lib/i18n';

/**
 * Pick Document Locker files the centre may open for this booking. Shared after the booking is
 * created (PUT /bookings/:id/documents); the centre's access ends a week after the appointment.
 */
export function ShareLockerDocuments({
  signedIn,
  selected,
  onChange,
}: {
  signedIn: boolean;
  selected: string[];
  onChange: (ids: string[]) => void;
}) {
  const [docs, setDocs] = useState<UserDocumentSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { tr, trError } = useLanguage();

  const load = useCallback(async () => {
    setError(null);
    const res = await listMyDocuments();
    if (res.data) setDocs(res.data.items);
    else setError(res.error || '');
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch on sign-in; state is set after the await
    if (signedIn) void load();
  }, [signedIn, load]);

  const toggle = (id: string) =>
    onChange(selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id]);

  return (
    <div className="space-y-3 rounded-2xl border border-white bg-white p-5 shadow-clay-card text-zinc-900">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-bold">{tr('Share documents with the centre (optional)', 'కేంద్రానికి పత్రాలు చూపించండి (మీ ఇష్టం)')}</p>
        {signedIn && (
          <button type="button" onClick={() => void load()} className="inline-flex items-center gap-1 text-[11px] font-bold text-zinc-900">
            <RefreshCw className="h-3 w-3" /> {tr('Refresh', 'రీఫ్రెష్')}
          </button>
        )}
      </div>
      {!signedIn ? (
        <p className="text-[11px] text-zinc-500">{tr('Sign in to share files from your Document Locker, or bring them to the centre.', 'మీ పత్రాల లాకర్ నుండి పంపడానికి సైన్ ఇన్ చేయండి, లేదా పత్రాలు కేంద్రానికి తీసుకురండి.')}</p>
      ) : error !== null ? (
        <p role="alert" className="text-[11px] font-semibold text-rose-600">{trError(error, 'Could not load your documents.', 'మీ పత్రాలు రాలేదు.')}</p>
      ) : !docs ? (
        <p className="text-[11px] text-zinc-500">{tr('Loading your documents…', 'మీ పత్రాలు వస్తున్నాయి…')}</p>
      ) : docs.length === 0 ? (
        <p className="text-[11px] text-zinc-500">{tr('Your Document Locker is empty.', 'మీ పత్రాల లాకర్ ఖాళీగా ఉంది.')}</p>
      ) : (
        <ul className="space-y-1.5">
          {docs.map((d) => {
            const hasFile = Boolean(d.file_name && !d.details?.no_file_stored);
            return (
              <li key={d.id}>
                <label
                  className={`flex items-center gap-2.5 rounded-xl border border-zinc-200 px-3 py-2 text-xs ${
                    hasFile ? 'cursor-pointer bg-zinc-100' : 'cursor-not-allowed bg-zinc-50 opacity-60'
                  }`}
                >
                  <input
                    type="checkbox"
                    disabled={!hasFile}
                    checked={hasFile && selected.includes(d.id)}
                    onChange={() => hasFile && toggle(d.id)}
                    className="accent-zinc-900"
                  />
                  <FileText className="h-4 w-4 shrink-0 text-zinc-900" />
                  <span className="truncate font-semibold">
                    {d.title || d.document_type_name || d.file_name || d.document_type_code}
                  </span>
                  {!hasFile && (
                    <span className="ml-auto shrink-0 text-[10px] font-medium text-zinc-500">
                      {tr('Details only · no file', 'వివరాలు మాత్రమే · ఫైల్ లేదు')}
                    </span>
                  )}
                </label>
              </li>
            );
          })}
        </ul>
      )}
      {signedIn && (
        <a href={`${MAIN_WEB_URL}/documents`} target="_blank" rel="noreferrer" className="inline-block text-[11px] font-bold text-zinc-900">
          {tr('Add files to your Document Locker →', 'మీ పత్రాల లాకర్‌లో ఫైళ్ళు చేర్చండి →')}
        </a>
      )}
      <p className="text-[10px] text-zinc-500">{tr('Only this centre can open them, and only until a week after your visit. Every view is logged.', 'ఈ కేంద్రం మాత్రమే వీటిని చూడగలదు, అది కూడా మీరు వెళ్ళిన వారం వరకే. ఎవరు ఎప్పుడు చూశారో నమోదవుతుంది.')}</p>
    </div>
  );
}
