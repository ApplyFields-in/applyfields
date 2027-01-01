'use client';

import { useRef, useState } from 'react';
import { deleteMyDocument, uploadPrintFile } from './api';

/** Vercel refuses requests over 4.5 MB and base64 adds a third, so this is the biggest file that gets through. */
export const MAX_PRINT_FILE_BYTES = 3 * 1024 * 1024;

export interface PrintFile {
  state: 'sending' | 'sent' | 'failed';
  documentId?: string;
  /** 'consent' = the person has not turned on My documents yet. */
  reason?: 'size' | 'consent' | 'other';
  error?: string | null;
}

export interface PrintFiles {
  /** By the xerox form's file id. */
  status: Record<string, PrintFile>;
  send: (fileId: string, file: File) => void;
  drop: (fileId: string) => void;
}

/**
 * Print files go to the citizen's own My documents, then are shared with the booked centre like any
 * other document: encrypted, every view logged, closed a week after the slot.
 */
export function usePrintFiles(): PrintFiles {
  const [status, setStatus] = useState<Record<string, PrintFile>>({});
  const dropped = useRef(new Set<string>());

  async function send(fileId: string, file: File) {
    const set = (next: PrintFile) => setStatus((s) => ({ ...s, [fileId]: next }));
    if (file.size > MAX_PRINT_FILE_BYTES) return set({ state: 'failed', reason: 'size' });
    set({ state: 'sending' });
    const res = await uploadPrintFile(file);
    if (dropped.current.has(fileId)) {
      // Removed while it was still uploading.
      if (res.data) void deleteMyDocument(res.data.id);
      return;
    }
    if (res.data) return set({ state: 'sent', documentId: res.data.id });
    set({ state: 'failed', reason: res.status === 403 ? 'consent' : 'other', error: res.error });
  }

  function drop(fileId: string) {
    dropped.current.add(fileId);
    const id = status[fileId]?.documentId;
    if (id) void deleteMyDocument(id);
    setStatus((s) => Object.fromEntries(Object.entries(s).filter(([k]) => k !== fileId)));
  }

  return { status, send: (id, file) => void send(id, file), drop };
}
