'use client';

import React from 'react';
import Link from 'next/link';
import { ExternalLink } from 'lucide-react';
import type { GovServiceCard } from '@applyfields/types';

function extractDomain(url?: string | null): string | null {
  if (!url) return null;
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return null;
  }
}

/** Minimalistic horizontal service row matching the Apply page opportunity rows. */
export function HorizontalServiceCard({ item }: { item: GovServiceCard }) {
  const domain = extractDomain(item.official_url || item.apply_url);

  return (
    <div className="bg-white rounded-xl border border-slate-200/80 p-4 sm:p-5 hover:border-slate-300 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div className="space-y-1.5 min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          {item.category && (
            <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700">
              {item.category}
            </span>
          )}
          {item.location && (
            <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-md bg-slate-50 border border-slate-200/70 text-slate-600">
              {item.location}
            </span>
          )}
          {item.assistance_available && (
            <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-md bg-blue-50 text-[#0e7bf4]">
              MeeSeva / CSC help
            </span>
          )}
        </div>

        <div>
          <Link
            href={`/services/${item.slug}`}
            className="font-bold text-base text-slate-900 hover:text-[#0e7bf4] transition-colors leading-snug line-clamp-1"
          >
            {item.name}
          </Link>
          <p className="text-xs text-slate-500 mt-0.5 truncate">
            {item.authority_name || item.organization || 'Official Government Service'}
            {item.required_documents_count > 0
              ? ` · ${item.required_documents_count} document${item.required_documents_count === 1 ? '' : 's'} required`
              : ''}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap md:flex-nowrap items-center justify-between md:justify-end gap-x-4 gap-y-3 sm:gap-x-7 md:shrink-0 pt-3 md:pt-0 border-t md:border-t-0 border-slate-100">
        {domain && (
          <div className="text-left">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Official Portal</p>
            <a
              href={item.official_url || item.apply_url || `https://${domain}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-medium text-slate-700 hover:text-[#0e7bf4] flex items-center gap-1 mt-0.5 font-mono"
            >
              <span>{domain}</span>
              <ExternalLink className="size-3 text-slate-400" />
            </a>
          </div>
        )}

        <div className="text-left min-w-[96px]">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Fee &amp; Time</p>
          <p className="mt-0.5 text-xs font-semibold text-slate-800">
            {item.fee_text || 'Official Fee'}
            {item.processing_time_text ? (
              <span className="text-slate-500 font-normal"> · {item.processing_time_text}</span>
            ) : null}
          </p>
        </div>

        <Link
          href={`/services/${item.slug}`}
          className="px-3.5 py-1.5 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold text-xs transition-colors shrink-0"
        >
          View details
        </Link>
      </div>
    </div>
  );
}
