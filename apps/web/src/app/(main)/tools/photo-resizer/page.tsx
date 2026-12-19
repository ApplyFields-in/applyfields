'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { Download, FileDown, ImageDown, ShieldCheck, TriangleAlert, Upload } from 'lucide-react';
import { buttonClass, Card, cn, PageHeader } from '@applyfields/ui';
import { formatSize as kb, PRESETS, resizeImage, type ResizeResult, type ResizeTarget } from '@/lib/image-resize';

const numberOrUndefined = (v: string) => (v.trim() && Number(v) > 0 ? Number(v) : undefined);

type Custom = { width: string; height: string; minKB: string; maxKB: string };

function targetFor(presetId: string, c: Custom): ResizeTarget | null {
  if (presetId !== 'custom') return PRESETS.find((p) => p.id === presetId)!;
  const maxKB = numberOrUndefined(c.maxKB);
  if (!maxKB) return null;
  return { width: numberOrUndefined(c.width), height: numberOrUndefined(c.height), minKB: numberOrUndefined(c.minKB), maxKB };
}

// ponytail: blob URLs are revoked when replaced, not on leaving the page (a few hundred KB until reload)
const swapUrl = (old: string | undefined, blob: Blob) => {
  if (old) URL.revokeObjectURL(old);
  return URL.createObjectURL(blob);
};

export default function PhotoResizerPage() {
  const [file, setFile] = useState<{ file: File; url: string } | null>(null);
  const [presetId, setPresetId] = useState(PRESETS[0].id);
  const [custom, setCustom] = useState<Custom>({ width: '', height: '', minKB: '', maxKB: '50' });
  const [result, setResult] = useState<(ResizeResult & { url: string }) | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const runId = useRef(0); // only the latest run may write its result
  const resultUrl = useRef<string>(undefined);

  async function run(f: File | undefined, t: ResizeTarget | null) {
    if (!f || !t) return;
    const id = ++runId.current;
    if (t.minKB && t.minKB > t.maxKB) {
      setBusy(false); // a run still in flight now ignores its result, so it won't clear this
      return setError('Minimum KB must be less than maximum KB.');
    }
    setBusy(true);
    setError(null);
    try {
      const r = await resizeImage(f, t);
      if (id !== runId.current) return;
      resultUrl.current = swapUrl(resultUrl.current, r.blob);
      setResult({ ...r, url: resultUrl.current });
    } catch (e) {
      if (id !== runId.current) return;
      setResult(null);
      setError((e as Error).message);
    } finally {
      if (id === runId.current) setBusy(false);
    }
  }

  function pick(f: File | undefined) {
    if (!f) return;
    if (!f.type.startsWith('image/')) return setError('Please choose an image (JPG, PNG or WebP).');
    setResult(null);
    setFile({ file: f, url: swapUrl(file?.url, f) });
    run(f, targetFor(presetId, custom));
  }

  function choosePreset(id: string) {
    setPresetId(id);
    run(file?.file, targetFor(id, custom));
  }

  function editCustom(next: Custom) {
    setCustom(next);
    run(file?.file, targetFor('custom', next));
  }

  const downloadName = `${file?.file.name.replace(/\.[^.]+$/, '') || 'photo'}-${result ? Math.round(result.blob.size / 1024) : ''}kb.jpg`;

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        eyebrow="Free tool"
        icon={<ImageDown />}
        title="Photo & signature resizer"
        description="Get your photo, signature or thumb impression to the exact size an application form asks for."
        actions={
          <Link href="/tools/pdf-compressor" className={buttonClass({ variant: 'secondary', size: 'sm' })}>
            <FileDown /> PDF compressor
          </Link>
        }
      />

      <p className="mb-5 flex items-start gap-2 rounded-2xl bg-tea/60 px-4 py-3 text-sm text-teal">
        <ShieldCheck className="mt-0.5 size-4 shrink-0" />
        Your photo is resized on this device. It is never uploaded to ApplyFields.
      </p>

      <Card className="mb-5 p-4 sm:p-5">
        <h2 className="mb-3 text-sm font-bold">1. What does the form ask for?</h2>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[...PRESETS, { id: 'custom', label: 'Custom size', hint: 'Type your own limits' }].map((p) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={presetId === p.id}
              onClick={() => choosePreset(p.id)}
              className={cn(
                'rounded-2xl border px-3 py-2.5 text-left transition-colors',
                presetId === p.id ? 'border-teal bg-teal text-cream' : 'border-teal/15 bg-cream hover:bg-tea/60',
              )}
            >
              <span className="block text-sm font-semibold">{p.label}</span>
              <span className={cn('block text-xs', presetId === p.id ? 'text-cream/80' : 'text-teal/70')}>{p.hint}</span>
            </button>
          ))}
        </div>

        {presetId === 'custom' && (
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {(
              [
                ['width', 'Width (px)', 'Optional'],
                ['height', 'Height (px)', 'Optional'],
                ['minKB', 'Min size (KB)', 'Optional'],
                ['maxKB', 'Max size (KB)', 'Required'],
              ] as const
            ).map(([key, label, placeholder]) => (
              <label key={key} className="text-xs font-semibold">
                {label}
                <input
                  type="number"
                  inputMode="numeric"
                  min={1}
                  placeholder={placeholder}
                  value={custom[key]}
                  onChange={(e) => editCustom({ ...custom, [key]: e.target.value })}
                  className="mt-1 h-10 w-full rounded-xl border border-teal/15 bg-cream px-3 text-sm font-normal"
                />
              </label>
            ))}
            <p className="col-span-full text-xs text-teal/70">
              Set both width and height to crop to that exact shape. Leave them empty to keep your photo&apos;s shape.
            </p>
          </div>
        )}

        <p className="mt-4 text-xs text-teal/70">
          Every notification sets its own rules. Check the sizes in yours, and pick Custom if they differ.
        </p>
      </Card>

      <Card className="mb-5 p-4 sm:p-5">
        <h2 className="mb-3 text-sm font-bold">2. Choose your photo</h2>
        <label
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            pick(e.dataTransfer.files[0]);
          }}
          className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-teal/20 bg-cream px-4 py-8 text-center hover:bg-tea/40"
        >
          <Upload className="size-6 text-teal/70" />
          <span className="text-sm font-semibold">{file ? file.file.name : 'Tap to choose, or drop a photo here'}</span>
          <span className="text-xs text-teal/70">JPG, PNG or WebP</span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            onChange={(e) => pick(e.target.files?.[0])}
          />
        </label>
      </Card>

      {error && (
        <p role="alert" className="mb-5 flex items-start gap-2 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-800">
          <TriangleAlert className="mt-0.5 size-4 shrink-0" />
          {error}
        </p>
      )}

      {file && (
        <Card className="p-4 sm:p-5" aria-busy={busy}>
          <h2 className="mb-3 text-sm font-bold">3. Check and download</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <figure>
              <div className="flex h-56 items-center justify-center rounded-2xl bg-tea/40 p-2">
                {/* eslint-disable-next-line @next/next/no-img-element -- local blob preview */}
                <img src={file.url} alt="Your original photo" className="max-h-full max-w-full object-contain" />
              </div>
              <figcaption className="mt-2 text-xs text-teal/70">Original · {kb(file.file.size)}</figcaption>
            </figure>
            <figure>
              <div className="flex h-56 items-center justify-center rounded-2xl bg-tea/40 p-2">
                {busy ? (
                  <span className="text-sm text-teal/70">Resizing…</span>
                ) : (
                  result && (
                    // eslint-disable-next-line @next/next/no-img-element -- local blob preview
                    <img src={result.url} alt="Resized photo" className="max-h-full max-w-full object-contain" />
                  )
                )}
              </div>
              {result && !busy && (
                <figcaption className="mt-2 text-xs font-semibold text-teal">
                  Resized · {kb(result.blob.size)} · {result.width}×{result.height} px · JPG
                </figcaption>
              )}
            </figure>
          </div>
          {result && !busy && (
            <a href={result.url} download={downloadName} className={buttonClass({ className: 'mt-5 w-full sm:w-auto' })}>
              <Download /> Download
            </a>
          )}
        </Card>
      )}
    </div>
  );
}
