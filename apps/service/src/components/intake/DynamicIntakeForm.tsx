'use client';

import React, { useState } from 'react';
import { PanCardIntakeForm, type PanIntakeData } from './PanCardIntakeForm';
import { AadhaarIntakeForm, type AadhaarIntakeData } from './AadhaarIntakeForm';
import { MeesevaIntakeForm, type MeesevaIntakeData } from './MeesevaIntakeForm';
import { XeroxIntakeForm, type XeroxIntakeData } from './XeroxIntakeForm';
import { FileCheck, AlertCircle } from 'lucide-react';
import type { CartItem } from '@/lib/cart-context';
import type { PrintFiles } from '@/lib/use-print-files';
import { useLanguage } from '@/lib/i18n';

export interface CombinedIntakePayload {
  panData?: PanIntakeData;
  aadhaarData?: AadhaarIntakeData;
  meesevaData?: MeesevaIntakeData;
  xeroxData?: XeroxIntakeData;
  generalNotes?: string;
}

interface DynamicIntakeFormProps {
  items: CartItem[];
  onChange: (payload: CombinedIntakePayload) => void;
  onValidityChange?: (isValid: boolean) => void;
  /** Sends xerox files to the centre. Left out when signed out. */
  printFiles?: PrintFiles;
}

export function DynamicIntakeForm({
  items,
  onChange,
  onValidityChange,
  printFiles,
}: DynamicIntakeFormProps) {
  const [payload, setPayload] = useState<CombinedIntakePayload>({});
  const [generalNotes, setGeneralNotes] = useState('');
  const { tr } = useLanguage();

  // Classify requirements from cart items
  const hasPan = items.some(
    (it) =>
      it.title.toLowerCase().includes('pan') ||
      it.category.toLowerCase().includes('pan'),
  );

  const hasAadhaar = items.some(
    (it) =>
      it.title.toLowerCase().includes('aadhaar') ||
      it.category.toLowerCase().includes('aadhaar'),
  );

  const hasMeeseva = items.some(
    (it) =>
      it.title.toLowerCase().includes('meeseva') ||
      it.title.toLowerCase().includes('caste') ||
      it.title.toLowerCase().includes('income') ||
      it.title.toLowerCase().includes('certificate') ||
      it.category.toLowerCase().includes('certificate') ||
      it.category.toLowerCase().includes('meeseva'),
  );

  const hasXerox = items.some(
    (it) =>
      it.title.toLowerCase().includes('xerox') ||
      it.title.toLowerCase().includes('print') ||
      it.title.toLowerCase().includes('scan') ||
      it.title.toLowerCase().includes('lamination') ||
      it.category.toLowerCase().includes('printing') ||
      it.category.toLowerCase().includes('xerox'),
  );

  // Fallback if no specific category matched
  const isGenericOnly = !hasPan && !hasAadhaar && !hasMeeseva && !hasXerox;

  function updatePayload(patch: Partial<CombinedIntakePayload>) {
    const next = { ...payload, ...patch };
    setPayload(next);
    onChange(next);
    onValidityChange?.(true);
  }

  return (
    <div className="space-y-6">
      {/* Category Intakes */}
      {hasPan && (
        <PanCardIntakeForm
          initialData={payload.panData}
          onChange={(panData) => updatePayload({ panData })}
        />
      )}

      {hasAadhaar && (
        <AadhaarIntakeForm
          initialData={payload.aadhaarData}
          onChange={(aadhaarData) => updatePayload({ aadhaarData })}
        />
      )}

      {hasMeeseva && (
        <MeesevaIntakeForm
          initialData={payload.meesevaData}
          onChange={(meesevaData) => updatePayload({ meesevaData })}
        />
      )}

      {hasXerox && (
        <XeroxIntakeForm
          initialData={payload.xeroxData}
          onChange={(xeroxData) => updatePayload({ xeroxData })}
          printFiles={printFiles}
        />
      )}

      {/* General Instructions & Candidate specific Notes */}
      <div className="cut-corner-card rounded-2xl border border-white bg-white p-5 space-y-2 shadow-clay-card">
        <label className="block text-xs font-semibold text-zinc-900">
          {tr('Special Instructions for the Operator (Optional)', 'కేంద్రానికి ఏమైనా చెప్పాలా? (మీ ఇష్టం)')}
        </label>
        <textarea
          rows={2}
          placeholder={tr('Mention any urgent deadline, specific regional language requirement, or custom instructions...', 'ఉదా: చివరి తేదీ దగ్గర పడింది, తెలుగులో కావాలి...')}
          value={generalNotes}
          onChange={(e) => {
            setGeneralNotes(e.target.value);
            updatePayload({ generalNotes: e.target.value });
          }}
          className="w-full rounded-xl bg-white border border-zinc-200 p-3 text-xs text-zinc-900 placeholder-zinc-500 focus:border-azure focus:outline-none font-medium"
        />
        <p className="text-[11px] text-zinc-600">
          {tr('This note is securely transmitted to the partner desk alongside your slot reservation.', 'మీరు రాసినది బుకింగ్‌తో పాటు కేంద్రానికి వెళ్తుంది.')}
        </p>
      </div>
    </div>
  );
}
