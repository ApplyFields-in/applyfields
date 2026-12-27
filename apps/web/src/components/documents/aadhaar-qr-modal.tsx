'use client';

import { useEffect, useRef, useState } from 'react';
import type { UserDocumentSummary } from '@applyfields/types';
import { QrCode, ShieldCheck, X, EyeOff, UploadCloud } from 'lucide-react';
import { apiPost } from '@/lib/api';

interface MaskBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface AadhaarQrModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (doc: UserDocumentSummary) => void;
}

const DEFAULT_MASK_BOX: MaskBox = {
  x: 0.24,
  y: 0.72,
  width: 0.34,
  height: 0.14,
};

export function AadhaarQrModal({ isOpen, onClose, onSuccess }: AadhaarQrModalProps) {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState('aadhaar.png');
  const [maskBox, setMaskBox] = useState<MaskBox>(DEFAULT_MASK_BOX);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    return () => {
      if (imageUrl) URL.revokeObjectURL(imageUrl);
    };
  }, [isOpen, imageUrl]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img || !imageUrl) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = img.naturalWidth || 800;
    canvas.height = img.naturalHeight || 500;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    // Draw live preview of the solid 8-digit masking bar
    ctx.fillStyle = '#082046';
    ctx.fillRect(
      maskBox.x * canvas.width,
      maskBox.y * canvas.height,
      maskBox.width * canvas.width,
      maskBox.height * canvas.height,
    );
    ctx.fillStyle = '#ffffff';
    ctx.font = `bold ${Math.max(12, Math.round(canvas.height * 0.04))}px sans-serif`;
    ctx.fillText(
      'XXXX XXXX',
      maskBox.x * canvas.width + 6,
      (maskBox.y + maskBox.height * 0.68) * canvas.height,
    );
  }, [imageUrl, maskBox]);

  if (!isOpen) return null;

  function handlePickFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      setError('Image exceeds the 10 MB maximum limit.');
      return;
    }
    setError(null);
    setFileName(file.name);
    if (imageUrl) URL.revokeObjectURL(imageUrl);
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      imgRef.current = img;
      setImageUrl(url);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      setError('Could not load image. Please select a clear PNG or JPG Aadhaar image.');
    };
    img.src = url;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const img = imgRef.current;
    if (!img || !imageUrl) {
      setError('Please select your Aadhaar image first.');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      // Export unmasked PNG in-memory so server jsQR can still read the QR cleanly,
      // while server redacts `maskBoxes`, discards unmasked bytes, and stores only masked PNG + last 4 digits.
      const rawCanvas = document.createElement('canvas');
      rawCanvas.width = img.naturalWidth || 800;
      rawCanvas.height = img.naturalHeight || 500;
      const rawCtx = rawCanvas.getContext('2d');
      if (!rawCtx) throw new Error('Browser canvas unavailable.');
      rawCtx.drawImage(img, 0, 0, rawCanvas.width, rawCanvas.height);
      const fileBase64 = rawCanvas.toDataURL('image/png');

      const res = await apiPost<UserDocumentSummary>('/documents/aadhaar-qr', {
        fileName,
        fileBase64,
        maskBoxes: [maskBox],
      });
      if (res.error || !res.data) {
        throw new Error(res.error || 'Could not process Aadhaar Secure QR.');
      }
      onSuccess(res.data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to process Aadhaar image.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="aadhaar-qr-title"
    >
      <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#c4d2e3] bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3 border-b border-[#c4d2e3]/60 pb-4">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-[#0e7bf4]/10 p-2.5 text-[#0e7bf4]">
              <QrCode className="size-5" />
            </div>
            <div>
              <h2 id="aadhaar-qr-title" className="text-base font-bold text-[#082046]">
                Aadhaar Masked Upload (UIDAI Secure QR)
              </h2>
              <p className="text-xs text-[#536780]">
                Extracts only the last 4 digits from your Secure QR and discards the unmasked image.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1 text-[#536780] hover:bg-[#F0F4F8]"
          >
            <X className="size-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs text-emerald-950 flex items-start gap-2">
            <ShieldCheck className="size-4 shrink-0 text-emerald-700 mt-0.5" />
            <span>
              <strong>Extract &amp; Discard:</strong> Full 12-digit Aadhaar numbers and unmasked images are never stored. Only your masked image and last 4 digits (<code className="font-mono">XXXX XXXX 1234</code>) are saved.
            </span>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#082046]">
              Select Aadhaar Card Image (PNG or JPG showing QR code)
            </label>
            <input
              type="file"
              accept=".png,.jpg,.jpeg"
              onChange={handlePickFile}
              className="mt-1 w-full rounded-xl border border-[#c4d2e3] bg-[#F8FBFF] p-2.5 text-xs text-[#082046]"
            />
          </div>

          {imageUrl && (
            <div className="space-y-3 rounded-xl border border-[#c4d2e3] bg-[#F8FBFF] p-3">
              <div className="flex items-center justify-between text-xs font-semibold text-[#082046]">
                <span className="inline-flex items-center gap-1.5">
                  <EyeOff className="size-3.5 text-[#0e7bf4]" />
                  Masked Image Preview
                </span>
                <button
                  type="button"
                  onClick={() => setMaskBox(DEFAULT_MASK_BOX)}
                  className="text-[11px] font-semibold text-[#0e7bf4] hover:underline"
                >
                  Reset mask position
                </button>
              </div>
              <canvas
                ref={canvasRef}
                className="max-h-64 w-full rounded-lg border border-[#c4d2e3] bg-white object-contain"
              />
              <div className="grid grid-cols-2 gap-3 text-[11px] text-[#536780]">
                <label className="space-y-1">
                  <span className="block font-semibold text-[#082046]">Mask X Position</span>
                  <input
                    type="range"
                    min={0}
                    max={0.85}
                    step={0.01}
                    value={maskBox.x}
                    onChange={(e) => setMaskBox((b) => ({ ...b, x: Number(e.target.value) }))}
                    className="w-full"
                  />
                </label>
                <label className="space-y-1">
                  <span className="block font-semibold text-[#082046]">Mask Y Position</span>
                  <input
                    type="range"
                    min={0}
                    max={0.9}
                    step={0.01}
                    value={maskBox.y}
                    onChange={(e) => setMaskBox((b) => ({ ...b, y: Number(e.target.value) }))}
                    className="w-full"
                  />
                </label>
                <label className="space-y-1">
                  <span className="block font-semibold text-[#082046]">Mask Width</span>
                  <input
                    type="range"
                    min={0.1}
                    max={0.8}
                    step={0.01}
                    value={maskBox.width}
                    onChange={(e) => setMaskBox((b) => ({ ...b, width: Number(e.target.value) }))}
                    className="w-full"
                  />
                </label>
                <label className="space-y-1">
                  <span className="block font-semibold text-[#082046]">Mask Height</span>
                  <input
                    type="range"
                    min={0.05}
                    max={0.4}
                    step={0.01}
                    value={maskBox.height}
                    onChange={(e) => setMaskBox((b) => ({ ...b, height: Number(e.target.value) }))}
                    className="w-full"
                  />
                </label>
              </div>
            </div>
          )}

          <div className="flex items-center justify-end gap-2 border-t border-[#c4d2e3]/60 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#c4d2e3] px-4 py-2 text-xs font-semibold text-[#536780] hover:bg-[#F0F4F8]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || !imageUrl}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#082046] px-5 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#061835] disabled:opacity-50"
            >
              <UploadCloud className="size-3.5" />
              {submitting ? 'Extracting & Masking...' : 'Save Masked Aadhaar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
