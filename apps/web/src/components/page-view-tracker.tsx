'use client';

import { useEffect } from 'react';
import { useInternalPathname } from '@/lib/site-context';
import { trackEvent } from '@/lib/analytics/tracker';

/** One anonymous page_view per page (path only, never the query string). Only with analytics consent. */
export function PageViewTracker() {
  const path = useInternalPathname(); // apply./career. "/" logs as /apply, /career, same as before the split
  useEffect(() => {
    if (path) trackEvent('page_view', { metadata: { site: 'web', path: path.slice(0, 200) } });
  }, [path]);
  return null;
}
