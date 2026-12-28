'use client';

import React, { useState, useEffect } from 'react';
import {
  X,
  Download,
  Copy,
  Check,
  Eye,
  EyeOff,
  ZoomIn,
  ZoomOut,
  RotateCw,
  Maximize2,
  FileText,
  ShieldCheck,
  Edit3,
  Save,
  Plus,
  Trash2,
  ExternalLink,
  Lock,
  Calendar,
  User,
  GraduationCap,
  MapPin,
  Building,
} from 'lucide-react';
import type { UserDocumentSummary, ExtractedFieldItem } from '@applyfields/types';
import { API_URL, apiPatch } from '@/lib/api';

interface DocumentPreviewExtractorModalProps {
  document: UserDocumentSummary | null;
  isOpen: boolean;
  onClose: () => void;
  onDocumentUpdated?: (updated: UserDocumentSummary) => void;
}

export function DocumentPreviewExtractorModal({
  document,
  isOpen,
  onClose,
  onDocumentUpdated,
}: DocumentPreviewExtractorModalProps) {
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [copiedAll, setCopiedAll] = useState(false);
  const [unmaskedKeys, setUnmaskedKeys] = useState<Record<string, boolean>>({});

  // Editable fields state
  const [isEditing, setIsEditing] = useState(false);
  const [fields, setFields] = useState<ExtractedFieldItem[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Sync fields when document changes
  useEffect(() => {
    if (!document) {
      setFields([]);
      return;
    }

    setZoom(1);
    setRotation(0);
    setIsEditing(false);
    setSaveSuccess(false);

    const extracted = document.details?.extracted_fields;
    if (extracted && Array.isArray(extracted) && extracted.length > 0) {
      setFields([...extracted]);
    } else {
      // Nothing is read from the file yet: start empty, never with invented details.
      setFields([]);
    }
  }, [document]);

  if (!isOpen || !document) return null;

  const hasFile = Boolean(document.file_name && !document.details?.no_file_stored);
  const isPdf = hasFile && (document.mime_type?.includes('pdf') || document.file_name?.toLowerCase().endsWith('.pdf'));
  const previewUrl = `${API_URL}/documents/${document.id}/preview`;
  const downloadUrl = `${API_URL}/documents/${document.id}/download`;

  const copyToClipboard = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      // Fallback
      const textArea = window.document.createElement('textarea');
      textArea.value = text;
      window.document.body.appendChild(textArea);
      textArea.select();
      window.document.execCommand('copy');
      window.document.body.removeChild(textArea);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    }
  };

  const copyAllSummary = async () => {
    const summaryLines = [
      `=== ApplyFields: saved document details ===`,
      `Document: ${document.title || document.file_name}`,
      `Type: ${document.document_type_name || document.document_type_code}`,
      `Verification: Uploaded by you`,
      `-------------------------------------------`,
      ...fields.map((f) => `${f.label}: ${f.value}`),
      `===========================================`,
    ];
    await copyToClipboard(summaryLines.join('\n'), 'ALL');
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 2500);
  };

  const toggleUnmask = (key: string) => {
    setUnmaskedKeys((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleFieldChange = (index: number, val: string) => {
    setFields((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], value: val };
      return next;
    });
  };

  const handleAddField = () => {
    const newKey = `custom_${Date.now()}`;
    setFields((prev) => [
      ...prev,
      {
        key: newKey,
        label: 'Custom Field',
        value: '',
        category: 'general',
      },
    ]);
  };

  const handleRemoveField = (index: number) => {
    setFields((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSaveChanges = async () => {
    setIsSaving(true);
    try {
      const res = await apiPatch<UserDocumentSummary>(`/documents/${document.id}/details`, {
        details: {
          ...document.details,
          extracted_fields: fields,
        },
      });

      if (res.data) {
        setSaveSuccess(true);
        setIsEditing(false);
        if (onDocumentUpdated) onDocumentUpdated(res.data);
        setTimeout(() => setSaveSuccess(false), 3000);
      }
    } catch (err) {
      console.error('Failed to save document details', err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-2 sm:p-4 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative flex h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl border border-slate-200">
        {/* Header Bar */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50/80 px-5 py-3.5">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-[#0e7bf4]/10 text-[#0e7bf4]">
              <FileText className="size-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="truncate text-base font-bold text-[#082046]">
                  {document.title || document.file_name}
                </h3>
                <span className="shrink-0 rounded-md bg-slate-200/80 px-2 py-0.5 text-[11px] font-mono font-bold text-slate-700">
                  {!hasFile ? 'DETAILS' : isPdf ? 'PDF' : 'IMAGE'}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-2.5 py-0.5 text-[11px] font-bold text-blue-800">
                  <Lock className="size-3" />
                  Encrypted Vault
                </span>
              </div>
              <p className="truncate text-xs text-slate-500">
                {hasFile
                  ? `${document.file_name} • ${document.size_bytes ? `${(document.size_bytes / 1024).toFixed(1)} KB • ` : ''}`
                  : 'QR details only (no image stored) • '}
                Added on {new Date(document.created_at).toLocaleDateString('en-IN')}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {hasFile && (
              <a
                href={downloadUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50 transition"
              >
                <Download className="size-3.5 text-[#0e7bf4]" />
                <span className="hidden sm:inline">Download</span>
              </a>
            )}
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl p-2 text-slate-400 hover:bg-slate-200/60 hover:text-slate-700 transition"
              aria-label="Close"
            >
              <X className="size-5" />
            </button>
          </div>
        </div>

        {/* Split Screen Layout: Left Viewer + Right Smart Extractor */}
        <div className="grid flex-1 grid-cols-1 overflow-hidden md:grid-cols-12">
          {/* Left: Document Live Preview (7 cols on desktop) */}
          <div className="relative flex flex-col border-b md:border-b-0 md:border-r border-slate-200 bg-slate-900/95 md:col-span-7">
            {/* Viewer Controls */}
            <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950 px-4 py-2 text-xs text-slate-300">
              <span className="font-mono text-[11px] text-slate-400">
                {!hasFile
                  ? 'Privacy Mode • Image discarded'
                  : `Live Viewer • ${isPdf ? 'Embedded PDF Stream' : `${Math.round(zoom * 100)}%`}`}
              </span>
              {hasFile && (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.max(0.6, z - 0.2))}
                    title="Zoom Out"
                    className="rounded-lg p-1.5 hover:bg-slate-800 hover:text-white"
                  >
                    <ZoomOut className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setZoom(1);
                      setRotation(0);
                    }}
                    title="Reset Zoom"
                    className="rounded-lg px-2 py-1 text-[11px] hover:bg-slate-800 hover:text-white"
                  >
                    Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.min(2.5, z + 0.2))}
                    title="Zoom In"
                    className="rounded-lg p-1.5 hover:bg-slate-800 hover:text-white"
                  >
                    <ZoomIn className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setRotation((r) => (r + 90) % 360)}
                    title="Rotate 90°"
                    className="rounded-lg p-1.5 hover:bg-slate-800 hover:text-white"
                  >
                    <RotateCw className="size-3.5" />
                  </button>
                  <a
                    href={previewUrl}
                    target="_blank"
                    rel="noreferrer"
                    title="Open in Full Window"
                    className="rounded-lg p-1.5 hover:bg-slate-800 hover:text-white ml-1"
                  >
                    <ExternalLink className="size-3.5" />
                  </a>
                </div>
              )}
            </div>

            {/* Viewer Content Canvas */}
            <div className="relative flex-1 overflow-auto p-4 flex items-center justify-center">
              {!hasFile ? (
                <div className="max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-6 text-center text-slate-200 space-y-3">
                  <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400">
                    <ShieldCheck className="size-6" />
                  </div>
                  <h4 className="text-sm font-bold text-white">No Aadhaar Image Stored</h4>
                  <p className="text-xs leading-relaxed text-slate-300">
                    To make sure your full 12-digit Aadhaar number can never leak, your photo or PDF was discarded immediately after reading the QR. Only your masked number (<code className="font-mono text-white">{document.masked_identifier || '**** ****'}</code>) and the QR details on the right were kept.
                  </p>
                  <span
                    className={`inline-block rounded-full px-3 py-1 text-[11px] font-semibold ${
                      document.details?.aadhaar_qr_verified
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-amber-500/20 text-amber-200'
                    }`}
                  >
                    {document.details?.aadhaar_qr_verified
                      ? 'UIDAI Signature Verified'
                      : 'QR Parsed (Signature Not Verified)'}
                  </span>
                </div>
              ) : isPdf ? (
                <div className="size-full overflow-hidden rounded-2xl bg-white shadow-xl">
                  <iframe
                    src={`${previewUrl}#toolbar=1&navpanes=0`}
                    className="size-full border-0"
                    title={document.file_name || 'Document PDF Preview'}
                  />
                </div>
              ) : (
                <div
                  className="transition-transform duration-200 ease-out flex items-center justify-center"
                  style={{
                    transform: `scale(${zoom}) rotate(${rotation}deg)`,
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={previewUrl}
                    alt={document.file_name || 'Document preview'}
                    className="max-h-[70vh] max-w-full rounded-xl object-contain shadow-2xl bg-white"
                    onError={(e) => {
                      // Fallback placeholder if image load fails
                      const target = e.currentTarget;
                      target.style.display = 'none';
                    }}
                  />
                </div>
              )}
            </div>

            {/* Bottom Disclaimer */}
            <div className="border-t border-slate-800 bg-slate-950 px-4 py-2 text-center text-[11px] text-slate-400">
              Stored privately. Only you can open this file.
            </div>
          </div>

          {/* Right: Smart Data Extractor & 1-Click Copy Panel (5 cols on desktop) */}
          <div className="flex flex-col bg-slate-50 md:col-span-5 overflow-hidden">
            {/* Extractor Header */}
            <div className="border-b border-slate-200 bg-white p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div>
                    <h4 className="text-sm font-bold text-[#082046]">Saved details</h4>
                    <p className="text-[11px] text-slate-500">Copy into official exam & job forms</p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setIsEditing(!isEditing)}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    <Edit3 className="size-3" />
                    <span>{isEditing ? 'Cancel' : 'Edit'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={copyAllSummary}
                    className="inline-flex items-center gap-1 rounded-xl bg-[#0e7bf4] px-3 py-1 text-xs font-bold text-white shadow-sm hover:bg-[#0c6cd7] transition"
                  >
                    {copiedAll ? (
                      <>
                        <Check className="size-3.5 text-emerald-200" />
                        <span>All Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="size-3" />
                        <span>Copy All</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {saveSuccess && (
                <div className="mt-2.5 flex items-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 border border-emerald-200">
                  <Check className="size-3.5 text-emerald-600" />
                  <span>Saved successfully! Changes updated in your vault.</span>
                </div>
              )}
            </div>

            {/* Extracted Fields List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {fields.length === 0 && !isEditing && (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-4 text-xs leading-relaxed text-slate-600">
                  <p className="font-semibold text-[#082046]">No details saved for this document yet.</p>
                  <p className="mt-1">
                    Tap Edit to add the details you want to copy into application forms, such as a roll number or
                    certificate number. Aadhaar numbers are saved as the last 4 digits only.
                  </p>
                </div>
              )}
              {fields.map((field, idx) => {
                const isMasked = field.isSensitive && !unmaskedKeys[field.key];
                const displayVal = isMasked
                  ? maskFieldDisplay(field.value)
                  : field.value;
                const isCopied = copiedKey === field.key;

                return (
                  <div
                    key={`${field.key}-${idx}`}
                    className="group relative rounded-2xl border border-slate-200 bg-white p-3 shadow-sm hover:border-[#0e7bf4]/50 transition"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                        {getFieldIcon(field.category)}
                        <span>{field.label}</span>
                      </div>

                      <div className="flex items-center gap-1">
                        {field.isSensitive && !isEditing && (
                          <button
                            type="button"
                            onClick={() => toggleUnmask(field.key)}
                            title={isMasked ? 'Reveal full number' : 'Mask number'}
                            className="rounded-lg p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                          >
                            {isMasked ? <Eye className="size-3.5" /> : <EyeOff className="size-3.5" />}
                          </button>
                        )}

                        {!isEditing && (
                          <button
                            type="button"
                            onClick={() => copyToClipboard(field.value, field.key)}
                            className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1 text-xs font-bold transition shadow-sm ${
                              isCopied
                                ? 'bg-emerald-600 text-white'
                                : 'bg-slate-100 text-slate-700 hover:bg-[#0e7bf4] hover:text-white'
                            }`}
                          >
                            {isCopied ? (
                              <>
                                <Check className="size-3" />
                                <span>Copied!</span>
                              </>
                            ) : (
                              <>
                                <Copy className="size-3" />
                                <span>Copy</span>
                              </>
                            )}
                          </button>
                        )}

                        {isEditing && (
                          <button
                            type="button"
                            onClick={() => handleRemoveField(idx)}
                            className="rounded-lg p-1 text-rose-500 hover:bg-rose-50"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="mt-1.5">
                      {isEditing ? (
                        <input
                          type="text"
                          value={field.value}
                          onChange={(e) => handleFieldChange(idx, e.target.value)}
                          className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-medium text-[#082046] focus:border-[#0e7bf4] focus:bg-white outline-none"
                        />
                      ) : (
                        <div className="font-mono text-sm font-bold text-[#082046] break-all select-all">
                          {displayVal || '—'}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}

              {isEditing && (
                <button
                  type="button"
                  onClick={handleAddField}
                  className="w-full py-2.5 rounded-2xl border border-dashed border-[#0e7bf4]/60 bg-[#0e7bf4]/5 text-xs font-bold text-[#0e7bf4] hover:bg-[#0e7bf4]/10 transition flex items-center justify-center gap-1.5"
                >
                  <Plus className="size-4" />
                  <span>Add Another Field</span>
                </button>
              )}
            </div>

            {/* Extractor Footer */}
            <div className="border-t border-slate-200 bg-white p-3.5">
              {isEditing ? (
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveChanges}
                    disabled={isSaving}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#0e7bf4] px-4 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-[#0c6cd7] disabled:opacity-50"
                  >
                    <Save className="size-3.5" />
                    <span>{isSaving ? 'Saving...' : 'Save details'}</span>
                  </button>
                </div>
              ) : (
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <div className="flex items-center gap-1">
                    <ShieldCheck className="size-3.5 text-emerald-600" />
                    <span className="text-[11px]">Ready for UPSC, SSC, and State Form Filling</span>
                  </div>
                  <span className="font-mono text-[11px] font-bold text-[#082046]">
                    {fields.length} saved {fields.length === 1 ? 'detail' : 'details'}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function getFieldIcon(category?: string) {
  switch (category) {
    case 'academic':
      return <GraduationCap className="size-3.5 text-indigo-600" />;
    case 'reservation':
      return <Building className="size-3.5 text-amber-600" />;
    case 'identity':
      return <User className="size-3.5 text-cyan-600" />;
    case 'personal':
      return <MapPin className="size-3.5 text-teal" />;
    default:
      return <Calendar className="size-3.5 text-slate-400" />;
  }
}

function maskFieldDisplay(val: string): string {
  const cleaned = val.replace(/\s+/g, '');
  if (cleaned.length < 4) return '****';
  // Aadhaar 12-digit
  if (cleaned.length === 12 && /^\d{12}$/.test(cleaned)) {
    return `**** **** ${cleaned.slice(-4)}`;
  }
  // PAN 10-char
  if (cleaned.length === 10 && /^[A-Z]{5}\d{4}[A-Z]$/i.test(cleaned)) {
    return `*****${cleaned.slice(5)}`;
  }
  return `**** **** ${cleaned.slice(-4)}`;
}
