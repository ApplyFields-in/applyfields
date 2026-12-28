'use client';

import { useState } from 'react';
import type { UserDocumentSummary } from '@applyfields/types';
import { QrCode, ShieldCheck, X, UploadCloud, Lock, AlertCircle } from 'lucide-react';
import { apiPost } from '@/lib/api';
import {
  PdfPasswordRequiredError,
  prepareAadhaarUpload,
  type PreparedAadhaarUpload,
} from '@/lib/aadhaar-upload';

interface AadhaarQrModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (doc: UserDocumentSummary) => void;
}

export function AadhaarQrModal({ isOpen, onClose, onSuccess }: AadhaarQrModalProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [prepared, setPrepared] = useState<PreparedAadhaarUpload | null>(null);
  const [needsPdfPassword, setNeedsPdfPassword] = useState(false);
  const [pdfPassword, setPdfPassword] = useState('');
  const [preparing, setPreparing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  function resetAndClose() {
    setSelectedFile(null);
    setPrepared(null);
    setNeedsPdfPassword(false);
    setPdfPassword('');
    setError(null);
    onClose();
  }

  async function processSelectedFile(file: File, password?: string) {
    setPreparing(true);
    setError(null);
    try {
      const result = await prepareAadhaarUpload(file, { pdfPassword: password });
      setPrepared(result);
      setNeedsPdfPassword(false);
    } catch (err: unknown) {
      setPrepared(null);
      if (err instanceof PdfPasswordRequiredError) {
        setNeedsPdfPassword(true);
        setError(err.invalidPassword ? err.message : null);
      } else {
        setNeedsPdfPassword(false);
        setError(
          err instanceof Error
            ? err.message
            : 'Could not prepare this Aadhaar file. Please choose a clear PNG, JPG, or PDF.',
        );
      }
    } finally {
      setPreparing(false);
    }
  }

  function handlePickFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setSelectedFile(file);
    setPdfPassword('');
    void processSelectedFile(file);
  }

  async function handleUnlockPdf() {
    if (!selectedFile || !pdfPassword.trim()) return;
    await processSelectedFile(selectedFile, pdfPassword.trim());
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedFile || !prepared) {
      setError('Please select a valid Aadhaar photo or e-Aadhaar PDF showing the QR code.');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const res = await apiPost<UserDocumentSummary>('/documents/aadhaar-qr', {
        fileName: selectedFile.name,
        fileBase64: prepared.dataUrl,
      });
      if (res.error || !res.data) {
        throw new Error(res.error || 'Could not read UIDAI QR details from this file.');
      }
      const saved = res.data;
      setSelectedFile(null);
      setPrepared(null);
      setPdfPassword('');
      setNeedsPdfPassword(false);
      onSuccess(saved);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to process Aadhaar QR.');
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
                Aadhaar Upload (QR Details Only)
              </h2>
              <p className="text-xs text-[#536780]">
                Reads the UIDAI QR to save only your last 4 digits and details — never stores the picture.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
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
              <strong>Extract &amp; Discard (No Picture Stored):</strong> Full 12-digit Aadhaar numbers and card images are never saved. Only your last 4 digits (<code className="font-mono">XXXX XXXX 1234</code>) and basic QR details are kept.
            </span>
          </div>

          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-950 flex items-start gap-2">
            <AlertCircle className="size-4 shrink-0 text-amber-700 mt-0.5" />
            <span>
              Details are read from the QR code on your image and saved as unverified until UIDAI cryptographic signature verification is enabled.
            </span>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#082046]">
              Select Aadhaar Photo or e-Aadhaar PDF (PNG, JPG, WebP, or PDF with QR code)
            </label>
            <input
              type="file"
              accept=".png,.jpg,.jpeg,.webp,.pdf"
              onChange={handlePickFile}
              className="mt-1 w-full rounded-xl border border-[#c4d2e3] bg-[#F8FBFF] p-2.5 text-xs text-[#082046]"
            />
          </div>

          {needsPdfPassword && selectedFile && (
            <div className="space-y-2 rounded-xl border border-[#c4d2e3] bg-[#F8FBFF] p-3">
              <label className="flex items-center gap-1.5 text-xs font-bold text-[#082046]">
                <Lock className="size-3.5 text-[#0e7bf4]" />
                <span>e-Aadhaar PDF Password Required</span>
              </label>
              <p className="text-[11px] text-[#536780]">
                UIDAI PDFs usually use the first 4 CAPITAL letters of your name + birth year (e.g. <code className="font-mono">RAME1998</code>). Unlocked locally in your browser.
              </p>
              <div className="flex gap-2">
                <input
                  type="password"
                  value={pdfPassword}
                  onChange={(e) => setPdfPassword(e.target.value)}
                  placeholder="Enter PDF password"
                  className="flex-1 rounded-xl border border-[#c4d2e3] bg-white px-3 py-2 text-xs text-[#082046] outline-none focus:border-[#0e7bf4]"
                />
                <button
                  type="button"
                  onClick={() => void handleUnlockPdf()}
                  disabled={preparing || !pdfPassword.trim()}
                  className="rounded-xl bg-[#0e7bf4] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#0c6cd7] disabled:opacity-50"
                >
                  {preparing ? 'Opening...' : 'Unlock'}
                </button>
              </div>
            </div>
          )}

          {preparing && !needsPdfPassword && (
            <div className="rounded-xl border border-[#c4d2e3] bg-[#F8FBFF] p-4 text-center text-xs text-[#536780]">
              Preparing image for QR scan...
            </div>
          )}

          {prepared && selectedFile && (
            <div className="space-y-2 rounded-xl border border-[#c4d2e3] bg-[#F8FBFF] p-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-[#082046]">
                <span>Local Preview (discarded after reading QR)</span>
                <span className="font-mono text-[11px] text-[#536780]">
                  {(selectedFile.size / 1024).toFixed(0)} KB → {(prepared.byteLength / 1024).toFixed(0)} KB ({prepared.width}×{prepared.height})
                </span>
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element -- local sanitized canvas preview only */}
              <img
                src={prepared.dataUrl}
                alt="Local Aadhaar QR preview"
                className="max-h-64 w-full rounded-lg border border-[#c4d2e3] bg-white object-contain"
              />
            </div>
          )}

          <div className="flex items-center justify-end gap-2 border-t border-[#c4d2e3]/60 pt-4">
            <button
              type="button"
              onClick={resetAndClose}
              className="rounded-xl border border-[#c4d2e3] px-4 py-2 text-xs font-semibold text-[#536780] hover:bg-[#F0F4F8]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || preparing || !prepared}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#082046] px-5 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#061835] disabled:opacity-50"
            >
              <UploadCloud className="size-3.5" />
              {submitting ? 'Extracting Details...' : 'Extract Details & Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
