'use client';

import React, { useState } from 'react';
import {
  Printer,
  UploadCloud,
  FileCheck2,
  Trash2,
  Calculator,
  Layers,
  FileText,
} from 'lucide-react';
import { MAIN_WEB_URL } from '@/lib/api';
import { useLanguage } from '@/lib/i18n';
import type { PrintFiles } from '@/lib/use-print-files';

export interface XeroxUploadedFile {
  id: string;
  name: string;
  sizeMb: number;
  pageCount: number;
}

export interface XeroxIntakeData {
  files: XeroxUploadedFile[];
  printMode: 'black_and_white' | 'color';
  paperSize: 'A4' | 'Legal' | 'A3';
  sides: 'single_sided' | 'double_sided';
  copies: number;
  finishing: 'none' | 'corner_staple' | 'spiral_binding' | 'hard_cover_project_binding' | 'lamination';
  pickupMode: 'store_visit_slot' | 'express_counter';
  estimatedCost: number;
}

interface XeroxIntakeFormProps {
  initialData?: Partial<XeroxIntakeData>;
  onChange: (data: XeroxIntakeData) => void;
  onValidationChange?: (isValid: boolean) => void;
  printFiles?: PrintFiles;
}

export function XeroxIntakeForm({
  initialData,
  onChange,
  onValidationChange,
  printFiles,
}: XeroxIntakeFormProps) {
  // Labels only: ids and option values are sent to the centre and stay in English
  const { tr, trError } = useLanguage();
  const [files, setFiles] = useState<XeroxUploadedFile[]>(
    initialData?.files || [],
  );
  const [printMode, setPrintMode] = useState<XeroxIntakeData['printMode']>(
    initialData?.printMode || 'black_and_white',
  );
  const [paperSize, setPaperSize] = useState<XeroxIntakeData['paperSize']>(
    initialData?.paperSize || 'A4',
  );
  const [sides, setSides] = useState<XeroxIntakeData['sides']>(
    initialData?.sides || 'double_sided',
  );
  const [copies, setCopies] = useState<number>(initialData?.copies || 1);
  const [finishing, setFinishing] = useState<XeroxIntakeData['finishing']>(
    initialData?.finishing || 'corner_staple',
  );
  const [pickupMode, setPickupMode] = useState<XeroxIntakeData['pickupMode']>(
    initialData?.pickupMode || 'store_visit_slot',
  );

  // Calculate costs dynamically
  const totalOriginalPages = files.reduce((acc, f) => acc + f.pageCount, 0);
  const pageRate = printMode === 'color' ? 10 : 2;
  const paperMultiplier = paperSize === 'A3' ? 2 : paperSize === 'Legal' ? 1.25 : 1;
  const finishingCost =
    finishing === 'spiral_binding'
      ? 35
      : finishing === 'hard_cover_project_binding'
        ? 150
        : finishing === 'lamination'
          ? 20
          : 0;

  const estimatedCost = Math.round(
    totalOriginalPages * pageRate * paperMultiplier * copies + finishingCost * copies,
  );

  function broadcast(updatedOverrides?: Partial<XeroxIntakeData>) {
    const nextData: XeroxIntakeData = {
      files: updatedOverrides?.files ?? files,
      printMode: updatedOverrides?.printMode ?? printMode,
      paperSize: updatedOverrides?.paperSize ?? paperSize,
      sides: updatedOverrides?.sides ?? sides,
      copies: updatedOverrides?.copies ?? copies,
      finishing: updatedOverrides?.finishing ?? finishing,
      pickupMode: updatedOverrides?.pickupMode ?? pickupMode,
      estimatedCost,
    };
    onChange(nextData);
    onValidationChange?.(nextData.files.length > 0 && nextData.copies >= 1);
  }

  function handlePick(e: React.ChangeEvent<HTMLInputElement>) {
    const picked = Array.from(e.target.files ?? []);
    e.target.value = ''; // so the same file can be picked again after a failure
    if (picked.length === 0) return;
    const newItems: XeroxUploadedFile[] = picked.map((file, idx) => ({
      id: `file-${Date.now()}-${idx}`,
      name: file.name,
      sizeMb: Number((file.size / (1024 * 1024)).toFixed(1)),
      // ponytail: the citizen types the page count (no PDF parser in the browser); add pdf.js if it matters.
      pageCount: 1,
    }));
    const nextFiles = [...files, ...newItems];
    setFiles(nextFiles);
    broadcast({ files: nextFiles });
    newItems.forEach((item, i) => printFiles?.send(item.id, picked[i]));
  }

  function setPages(id: string, pages: number) {
    const nextFiles = files.map((f) => (f.id === id ? { ...f, pageCount: Math.max(1, Math.min(999, pages || 1)) } : f));
    setFiles(nextFiles);
    broadcast({ files: nextFiles });
  }

  /** What happened to a picked file: sending, sent to My documents, or why not. */
  function fileStatus(id: string) {
    const f = printFiles?.status[id];
    if (!f) return null;
    if (f.state === 'sending') return <p className="text-[11px] font-medium text-zinc-500">{tr('Uploading…', 'అప్‌లోడ్ అవుతోంది…')}</p>;
    if (f.state === 'sent') {
      return <p className="text-[11px] font-semibold text-emerald-700">{tr('Ready. The centre gets it when you book.', 'సిద్ధం. బుక్ చేయగానే కేంద్రానికి అందుతుంది.')}</p>;
    }
    return (
      <p role="alert" className="text-[11px] font-semibold text-rose-600">
        {f.reason === 'size' ? (
          tr('Too big to send (limit 10 MB). Bring it on your phone or a pen drive.', 'ఫైల్ పెద్దది (10 MB వరకే). ఫోన్‌లో లేదా పెన్ డ్రైవ్‌లో తీసుకురండి.')
        ) : f.reason === 'consent' ? (
          <>
            {tr('Turn on My documents once, then add the file again. ', 'ముందు ఒకసారి "నా పత్రాలు" ఆన్ చేసి, ఫైల్ మళ్ళీ చేర్చండి. ')}
            <a href={`${MAIN_WEB_URL}/documents`} target="_blank" rel="noreferrer" className="underline">
              {tr('Open My documents', 'నా పత్రాలు తెరవండి')}
            </a>
          </>
        ) : (
          trError(f.error, 'Could not send this file. Remove it and try again, or bring it with you.', 'ఈ ఫైల్ వెళ్ళలేదు. తీసేసి మళ్ళీ ప్రయత్నించండి, లేదా మీతో తీసుకురండి.')
        )}
      </p>
    );
  }

  function removeFile(id: string) {
    printFiles?.drop(id);
    const nextFiles = files.filter((f) => f.id !== id);
    setFiles(nextFiles);
    broadcast({ files: nextFiles });
  }

  return (
    <div className="space-y-5 cut-corner-card rounded-2xl border border-white bg-white p-6 shadow-clay-card text-zinc-900">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-zinc-100 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="cut-corner-badge bg-zinc-100 px-2.5 py-1 text-[11px] font-bold text-zinc-900">
              {tr('High-Speed Xerox & Print Desk', 'జిరాక్స్, ప్రింట్')}
            </span>
            <span className="text-xs text-zinc-500 font-medium">{tr('Zero-Wait Counter Token', 'వేచి ఉండక్కర్లేదు')}</span>
          </div>
          <h3 className="text-base font-semibold text-zinc-900 mt-1.5 tracking-tight">{tr('Printing & Finishing Specifications', 'ప్రింట్ ఎలా కావాలి?')}</h3>
        </div>

        <div className="inline-flex items-center gap-1.5 cut-corner-badge bg-crimson text-white px-3.5 py-1.5 text-xs font-bold shadow-sm">
          <Calculator className="h-3.5 w-3.5 text-zinc-400" />
          <span>{tr('Estimated:', 'అంచనా ధర:')} ₹{estimatedCost} ({totalOriginalPages * copies} {tr('pages', 'పేజీలు')})</span>
        </div>
      </div>

      {/* Drag & Drop File Upload Area */}
      <div>
        <label className="block text-xs font-bold text-zinc-900 mb-1.5">
          {tr('Upload PDF / Document Files for Printing', 'ప్రింట్ చేయాల్సిన ఫైళ్ళు')} <span className="text-rose-500">*</span>
        </label>
        <div className="relative border-2 border-dashed border-crimson/30 hover:border-crimson transition-all rounded-2xl p-6 text-center bg-zinc-100 shadow-clay-inset group">
          <input
            type="file"
            multiple
            accept=".pdf,.docx,.jpg,.jpeg,.png"
            aria-label={tr('Choose files to print', 'ప్రింట్ ఫైళ్ళు ఎంచుకోండి')}
            onChange={handlePick}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
          />
          <div className="flex flex-col items-center justify-center space-y-2">
            <div className="h-11 w-11 rounded-2xl bg-white text-zinc-900 shadow-sm flex items-center justify-center group-hover:scale-105 transition-transform">
              <UploadCloud className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-zinc-900">
                {tr('Click or drag & drop PDF documents here', 'ఫైళ్ళు ఎంచుకోవడానికి ఇక్కడ నొక్కండి')}
              </p>
              <p className="text-[11px] text-zinc-500 mt-0.5 font-medium">
                {printFiles
                  ? tr('PDF, Word (DOCX), JPG or PNG, up to 10 MB each. Enter the page count of each file. They are saved in My documents, and only the centre you book can open them.', 'PDF, Word (DOCX), JPG లేదా PNG, ఒక్కోటి 10 MB వరకు. ఒక్కో ఫైల్‌లో ఎన్ని పేజీలో రాయండి. ఇవి మీ "నా పత్రాలు"లో ఉంటాయి, మీరు బుక్ చేసిన కేంద్రం మాత్రమే తెరవగలదు.')
                  : tr('Sign in to send the files to the centre. Without signing in, this only estimates the cost: bring the files on your phone or a pen drive.', 'ఫైళ్ళు కేంద్రానికి పంపడానికి సైన్ ఇన్ చేయండి. సైన్ ఇన్ చేయకపోతే ఇది ధర అంచనా మాత్రమే: ఫైళ్ళు ఫోన్‌లో లేదా పెన్ డ్రైవ్‌లో తీసుకురండి.')}
              </p>
            </div>
          </div>
        </div>

        {/* Uploaded File Pill list */}
        {files.length > 0 && (
          <div className="mt-3 space-y-2">
            {files.map((file) => (
              <div
                key={file.id}
                className="flex items-center justify-between rounded-xl border border-zinc-200 bg-zinc-100 px-3.5 py-2 text-xs shadow-sm"
              >
                <div className="min-w-0 space-y-1">
                  <span className="flex items-center gap-2.5 font-semibold text-zinc-900">
                    <FileText className="h-4 w-4 text-crimson shrink-0" />
                    <span className="truncate">{file.name}</span>
                  </span>
                  {fileStatus(file.id)}
                  <label className="flex items-center gap-1 text-[10px] text-zinc-600 font-medium">
                    <input
                      type="number"
                      min={1}
                      max={999}
                      value={file.pageCount}
                      onChange={(e) => setPages(file.id, Number(e.target.value))}
                      aria-label={tr(`Pages in ${file.name}`, `${file.name}: పేజీలు`)}
                      className="w-14 rounded-md border border-zinc-200 bg-white px-1.5 py-0.5 font-mono"
                    />
                    {tr('pages', 'పేజీలు')} · {file.sizeMb} MB
                  </label>
                </div>
                <button
                  type="button"
                  aria-label={tr(`Remove ${file.name}`, `${file.name} తీసేయండి`)}
                  onClick={() => removeFile(file.id)}
                  className="text-zinc-400 hover:text-rose-600 p-1 transition-colors"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Print Mode & Paper Size */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold text-zinc-900 mb-1.5">
            {tr('Colour Mode', 'రంగు')}
          </label>
          <div className="grid grid-cols-2 gap-2.5">
            {[
              { id: 'black_and_white', label: tr('Black & White', 'నలుపు తెలుపు'), price: tr('₹2 / page', '₹2 / పేజీ') },
              { id: 'color', label: tr('Vibrant Colour', 'రంగుల్లో'), price: tr('₹10 / page', '₹10 / పేజీ') },
            ].map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => {
                  setPrintMode(mode.id as XeroxIntakeData['printMode']);
                  broadcast({ printMode: mode.id as XeroxIntakeData['printMode'] });
                }}
                className={`flex flex-col text-left p-3 rounded-xl cut-corner-btn text-xs transition-all ${
                  printMode === mode.id
                    ? 'bg-crimson text-white'
                    : 'bg-zinc-100 text-zinc-900 border border-zinc-200 hover:border-crimson/40'
                }`}
              >
                <span className="font-bold">{mode.label}</span>
                <span className={`text-[11px] font-semibold mt-0.5 ${printMode === mode.id ? 'text-zinc-400' : 'text-zinc-900'}`}>
                  {mode.price}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-zinc-900 mb-1.5">
            {tr('Paper Size & Format', 'కాగితం సైజు')}
          </label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'A4', label: tr('A4 Standard', 'A4 మామూలు'), desc: '80 GSM' },
              { id: 'Legal', label: tr('Legal / Deed', 'లీగల్'), desc: tr('Court format', 'కోర్టు పత్రాలకు') },
              { id: 'A3', label: tr('A3 Chart', 'A3 చార్ట్'), desc: tr('Large format', 'పెద్ద సైజు') },
            ].map((size) => (
              <button
                key={size.id}
                type="button"
                onClick={() => {
                  setPaperSize(size.id as XeroxIntakeData['paperSize']);
                  broadcast({ paperSize: size.id as XeroxIntakeData['paperSize'] });
                }}
                className={`flex flex-col text-left p-2.5 rounded-xl cut-corner-btn text-xs transition-all ${
                  paperSize === size.id
                    ? 'bg-crimson text-white'
                    : 'bg-zinc-100 text-zinc-900 border border-zinc-200 hover:border-crimson/40'
                }`}
              >
                <span className="font-bold">{size.label}</span>
                <span className={`text-[10px] mt-0.5 ${paperSize === size.id ? 'text-zinc-100' : 'text-zinc-500 font-medium'}`}>
                  {size.desc}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Sides, Copies, Finishing */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-bold text-zinc-900 mb-1">
            {tr('Print Sides', 'ఎన్ని వైపులా?')}
          </label>
          <select
            value={sides}
            onChange={(e) => {
              const val = e.target.value as XeroxIntakeData['sides'];
              setSides(val);
              broadcast({ sides: val });
            }}
            className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900 font-medium shadow-clay-inset focus:border-azure focus:outline-none focus:ring-2 focus:ring-azure/20"
          >
            <option value="single_sided">{tr('Single-Sided (One page per sheet)', 'ఒక వైపు')}</option>
            <option value="double_sided">{tr('Double-Sided / Duplex (Paper saver)', 'రెండు వైపులా (కాగితం ఆదా)')}</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold text-zinc-900 mb-1">
            {tr('Number of Complete Copies', 'ఎన్ని కాపీలు?')}
          </label>
          <input
            type="number"
            min={1}
            max={500}
            value={copies}
            onChange={(e) => {
              const val = Math.max(1, parseInt(e.target.value) || 1);
              setCopies(val);
              broadcast({ copies: val });
            }}
            className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs text-zinc-900 font-medium shadow-clay-inset focus:border-azure focus:outline-none focus:ring-2 focus:ring-azure/20"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-zinc-900 mb-1">
            {tr('Finishing & Binding', 'బైండింగ్')}
          </label>
          <select
            value={finishing}
            onChange={(e) => {
              const val = e.target.value as XeroxIntakeData['finishing'];
              setFinishing(val);
              broadcast({ finishing: val });
            }}
            className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900 font-medium shadow-clay-inset focus:border-azure focus:outline-none focus:ring-2 focus:ring-azure/20"
          >
            <option value="none">{tr('No Binding (Loose sheets)', 'బైండింగ్ వద్దు (విడి కాగితాలు)')}</option>
            <option value="corner_staple">{tr('Corner Staple (Free)', 'మూలలో పిన్ (ఉచితం)')}</option>
            <option value="spiral_binding">{tr('Spiral / Coil Binding (+₹35)', 'స్పైరల్ బైండింగ్ (+₹35)')}</option>
            <option value="hard_cover_project_binding">{tr('Hard Cover Golden Embossed (+₹150)', 'గట్టి అట్ట బైండింగ్ (+₹150)')}</option>
            <option value="lamination">{tr('Thermal Lamination (+₹20/sheet)', 'లామినేషన్ (+₹20/కాగితం)')}</option>
          </select>
        </div>
      </div>
    </div>
  );
}
