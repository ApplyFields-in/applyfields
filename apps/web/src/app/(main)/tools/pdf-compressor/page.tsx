'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { Download, ExternalLink, FileDown, ImageDown, ShieldCheck, TriangleAlert, Upload } from 'lucide-react';
import { buttonClass, Card, cn, PageHeader } from '@applyfields/ui';
import { formatSize } from '@/lib/image-resize';
import { compressPdf, MAX_PAGES, PDF_PRESETS } from '@/lib/pdf-compress';

type Result = { blob: Blob; url: string } | { already: true };

export default function PdfCompressorPage() {
  const [file, setFile] = useState<File | null>(null);
  const [presetId, setPresetId] = useState('300');
  const [customKB, setCustomKB] = useState('300');
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState<string | null>(null);
  const runId = useRef(0); // only the latest run may write its result
  const resultUrl = useRef<string>(undefined);

  const maxKBFor = (id: string, custom: string) => (id === 'custom' ? Number(custom) || 0 : Number(id));

  async function run(f: File | null, maxKB: number) {
    if (!f || maxKB <= 0) return;
    const id = ++runId.current; // a run still in flight now ignores its result, so clear its progress too
    setError(null);
    setProgress(null);
    if (f.size <= maxKB * 1024) return setResult({ already: true });
    setResult(null);
    setProgress('Opening your PDF…');
    try {
      const blob = await compressPdf(f, maxKB, (page, total) => id === runId.current && setProgress(`Compressing page ${page} of ${total}…`));
      if (id !== runId.current) return;
      if (resultUrl.current) URL.revokeObjectURL(resultUrl.current); // ponytail: the last one lives until reload
      resultUrl.current = URL.createObjectURL(blob);
      setResult({ blob, url: resultUrl.current });
    } catch (e) {
      if (id === runId.current) setError((e as Error).message);
    } finally {
      if (id === runId.current) setProgress(null);
    }
  }

  function pick(f: File | undefined) {
    if (!f) return;
    if (f.type !== 'application/pdf' && !f.name.toLowerCase().endsWith('.pdf')) return setError('Please choose a PDF file.');
    setFile(f);
    run(f, maxKBFor(presetId, customKB));
  }

  const downloadName = `${file?.name.replace(/\.pdf$/i, '') || 'document'}-compressed.pdf`;

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        eyebrow="Free tool"
        icon={<FileDown />}
        title="Scanned PDF compressor"
        description="Shrink a scanned certificate, marksheet or ID card PDF to the size an application form accepts."
        actions={
          <Link href="/tools/photo-resizer" className={buttonClass({ variant: 'secondary', size: 'sm' })}>
            <ImageDown /> Photo resizer
          </Link>
        }
      />

      <p className="mb-5 flex items-start gap-2 rounded-2xl bg-tea/60 px-4 py-3 text-sm text-teal">
        <ShieldCheck className="mt-0.5 size-4 shrink-0" />
        Your PDF is compressed on this device. It is never uploaded to ApplyFields.
      </p>

      <Card className="mb-5 p-4 sm:p-5">
        <h2 className="mb-3 text-sm font-bold">1. What size does the form allow?</h2>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {[...PDF_PRESETS, { id: 'custom', label: 'Custom size' }].map((p) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={presetId === p.id}
              onClick={() => {
                setPresetId(p.id);
                run(file, maxKBFor(p.id, customKB));
              }}
              className={cn(
                'h-11 rounded-2xl border px-3 text-left text-sm font-semibold transition-colors',
                presetId === p.id ? 'border-teal bg-teal text-cream' : 'border-teal/15 bg-cream hover:bg-tea/60',
              )}
            >
              {p.label}
            </button>
          ))}
        </div>
        {presetId === 'custom' && (
          <label className="mt-4 block max-w-48 text-xs font-semibold">
            Max size (KB)
            <input
              type="number"
              inputMode="numeric"
              min={1}
              value={customKB}
              onChange={(e) => {
                setCustomKB(e.target.value);
                run(file, maxKBFor('custom', e.target.value));
              }}
              className="mt-1 h-10 w-full rounded-xl border border-teal/15 bg-cream px-3 text-sm font-normal"
            />
          </label>
        )}
        <p className="mt-4 text-xs text-teal/70">
          Made for scanned documents: each page becomes an image, so text can&apos;t be selected afterwards. Up to {MAX_PAGES}{' '}
          pages.
        </p>
      </Card>

      <Card className="mb-5 p-4 sm:p-5">
        <h2 className="mb-3 text-sm font-bold">2. Choose your PDF</h2>
        <label
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            pick(e.dataTransfer.files[0]);
          }}
          className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-teal/20 bg-cream px-4 py-8 text-center hover:bg-tea/40"
        >
          <Upload className="size-6 text-teal/70" />
          <span className="text-sm font-semibold">{file ? `${file.name} · ${formatSize(file.size)}` : 'Tap to choose, or drop a PDF here'}</span>
          <span className="text-xs text-teal/70">PDF only</span>
          <input type="file" accept="application/pdf,.pdf" className="sr-only" onChange={(e) => pick(e.target.files?.[0])} />
        </label>
      </Card>

      {error && (
        <p role="alert" className="mb-5 flex items-start gap-2 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-800">
          <TriangleAlert className="mt-0.5 size-4 shrink-0" />
          {error}
        </p>
      )}

      {file && (progress || result) && (
        <Card className="p-4 sm:p-5" aria-busy={!!progress}>
          <h2 className="mb-3 text-sm font-bold">3. Check and download</h2>
          {progress ? (
            <p className="text-sm text-teal/80" aria-live="polite">
              {progress}
            </p>
          ) : result && 'already' in result ? (
            <p className="text-sm text-teal">
              Your PDF is already {formatSize(file.size)}, which is under the limit. You can upload it as it is.
            </p>
          ) : (
            result && (
              <>
                <p className="text-sm text-teal">
                  {formatSize(file.size)} → <strong>{formatSize(result.blob.size)}</strong>
                </p>
                <p className="mt-1 text-xs text-teal/70">Open it and check every page is readable before you upload it.</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <a href={result.url} download={downloadName} className={buttonClass()}>
                    <Download /> Download
                  </a>
                  <a href={result.url} target="_blank" rel="noopener" className={buttonClass({ variant: 'secondary' })}>
                    <ExternalLink /> Open to check
                  </a>
                </div>
              </>
            )
          )}
        </Card>
      )}
    </div>
  );
}
