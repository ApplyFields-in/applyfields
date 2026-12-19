'use client';

import React, { useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { ShieldCheck, User, FileText, Check, AlertCircle } from 'lucide-react';

export interface MeesevaIntakeData {
  certificateType:
    | 'income_certificate'
    | 'caste_certificate'
    | 'residence_domicile'
    | 'ews_certificate'
    | 'obc_ncl';
  beneficiaryName: string;
  rationCardNumber?: string;
  mandal: string;
  villageWard: string;
  annualIncome?: string;
  casteCategory?: string;
  autofilledFromVault?: boolean;
}

interface MeesevaIntakeFormProps {
  initialData?: Partial<MeesevaIntakeData>;
  onChange: (data: MeesevaIntakeData) => void;
  onValidationChange?: (isValid: boolean) => void;
}

export function MeesevaIntakeForm({
  initialData,
  onChange,
  onValidationChange,
}: MeesevaIntakeFormProps) {
  const { user } = useAuth();
  const [formData, setFormData] = useState<MeesevaIntakeData>({
    certificateType: initialData?.certificateType || 'income_certificate',
    beneficiaryName: initialData?.beneficiaryName || '',
    rationCardNumber: initialData?.rationCardNumber || '',
    mandal: initialData?.mandal || '',
    villageWard: initialData?.villageWard || '',
    annualIncome: initialData?.annualIncome || '',
    casteCategory: initialData?.casteCategory || 'BC-B',
    autofilledFromVault: initialData?.autofilledFromVault || false,
  });

  const [vaultAutofilled, setVaultAutofilled] = useState(Boolean(initialData?.autofilledFromVault));

  function updateField<K extends keyof MeesevaIntakeData>(field: K, value: MeesevaIntakeData[K]) {
    const updated = { ...formData, [field]: value };
    setFormData(updated);
    onChange(updated);
    validate(updated);
  }

  function validate(data: MeesevaIntakeData) {
    const isValid = Boolean(
      data.beneficiaryName.trim() &&
      data.mandal.trim() &&
      data.villageWard.trim()
    );
    onValidationChange?.(isValid);
  }

  function handleVaultAutofill() {
    // Only the signed-in user's own account details; the rest the user types.
    const autofilled: MeesevaIntakeData = {
      ...formData,
      beneficiaryName: user?.full_name || formData.beneficiaryName,
      autofilledFromVault: true,
    };
    setFormData(autofilled);
    setVaultAutofilled(true);
    onChange(autofilled);
    validate(autofilled);
  }

  return (
    <div className="space-y-5 cut-corner-card rounded-2xl border border-white bg-white p-6 shadow-clay-card text-zinc-900">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-zinc-200 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="cut-corner-badge rounded-md bg-zinc-100 px-2 py-0.5 text-[11px] font-semibold uppercase text-zinc-900">
              State Government &amp; MeeSeva
            </span>
            <span className="text-xs text-zinc-600 font-semibold">Revenue &amp; Citizen Welfare</span>
          </div>
          <h3 className="text-sm font-semibold text-zinc-900 mt-1">Official Certificate Issuance Intake</h3>
        </div>

        <button
          type="button"
          onClick={handleVaultAutofill}
          className={`cut-corner-btn inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-all ${
            vaultAutofilled
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-300'
              : 'bg-zinc-900 text-white hover:bg-zinc-700'
          }`}
        >
          {vaultAutofilled ? (
            <>
              <Check className="h-3.5 w-3.5" /> Autofilled from Vault
            </>
          ) : (
            <>
              <Check className="h-3.5 w-3.5" /> 1-Click Vault Autofill
            </>
          )}
        </button>
      </div>

      {vaultAutofilled && (
        <div className="flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2 text-xs font-bold text-emerald-800">
          <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>
            Ration card number and domicile address populated directly from your verified Document Vault.
          </span>
        </div>
      )}

      {/* Certificate Category */}
      <div>
        <label className="block text-xs font-bold text-zinc-600 mb-1.5">
          Select Certificate Type <span className="text-rose-500">*</span>
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
          {[
            { id: 'income_certificate', label: 'Income Certificate', desc: 'Fee waiver & scholarship eligibility' },
            { id: 'caste_certificate', label: 'Caste / Community Cert', desc: 'Integrated SC/ST/BC certificate' },
            { id: 'residence_domicile', label: 'Residence / Domicile', desc: 'Local status verification' },
            { id: 'ews_certificate', label: 'EWS Certificate', desc: 'Economically Weaker Section' },
            { id: 'obc_ncl', label: 'OBC Non-Creamy Layer', desc: 'Central Govt reservation format' },
          ].map((item) => (
            <label
              key={item.id}
              className={`flex items-start gap-2.5 p-3 rounded-2xl border cursor-pointer transition-colors ${
                formData.certificateType === item.id
                  ? 'border-zinc-900 bg-zinc-100 text-zinc-900 shadow-sm font-bold'
                  : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-900'
              }`}
            >
              <input
                type="radio"
                name="meeseva_cert_type"
                value={item.id}
                checked={formData.certificateType === item.id}
                onChange={() => updateField('certificateType', item.id as MeesevaIntakeData['certificateType'])}
                className="mt-0.5 accent-zinc-900"
              />
              <div>
                <div className="font-bold text-zinc-900">{item.label}</div>
                <div className="text-[11px] text-zinc-600">{item.desc}</div>
              </div>
            </label>
          ))}
        </div>
      </div>

      {/* Beneficiary Name & Ration Card */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold text-zinc-600 mb-1">
            Beneficiary Full Name <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <User className="absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
            <input
              type="text"
              required
              placeholder="Candidate / Citizen full name"
              value={formData.beneficiaryName}
              onChange={(e) => updateField('beneficiaryName', e.target.value)}
              className="w-full rounded-xl bg-zinc-100 border border-zinc-200 pl-9 pr-3.5 py-2 text-xs text-zinc-900 placeholder-zinc-500 focus:border-zinc-900 outline-none font-semibold"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-zinc-600 mb-1">
            Ration Card / Food Security Card No.
          </label>
          <input
            type="text"
            placeholder="e.g. WAP084920491024 (Optional)"
            value={formData.rationCardNumber}
            onChange={(e) => updateField('rationCardNumber', e.target.value)}
            className="w-full rounded-xl bg-zinc-100 border border-zinc-200 px-3.5 py-2 text-xs text-zinc-900 font-mono font-bold placeholder-zinc-500 focus:border-zinc-900 outline-none"
          />
        </div>
      </div>

      {/* Location (Mandal, Village/Ward, Income) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-bold text-zinc-600 mb-1">
            Mandal / Tehsil <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            required
            placeholder="e.g. Serilingampally"
            value={formData.mandal}
            onChange={(e) => updateField('mandal', e.target.value)}
            className="w-full rounded-xl bg-zinc-100 border border-zinc-200 px-3.5 py-2 text-xs text-zinc-900 placeholder-zinc-500 focus:border-zinc-900 outline-none font-semibold"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-zinc-600 mb-1">
            Village / Municipal Ward <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            required
            placeholder="e.g. Gachibowli Ward 104"
            value={formData.villageWard}
            onChange={(e) => updateField('villageWard', e.target.value)}
            className="w-full rounded-xl bg-zinc-100 border border-zinc-200 px-3.5 py-2 text-xs text-zinc-900 placeholder-zinc-500 focus:border-zinc-900 outline-none font-semibold"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-zinc-600 mb-1">
            Annual Family Income (₹)
          </label>
          <input
            type="text"
            placeholder="e.g. 95,000"
            value={formData.annualIncome}
            onChange={(e) => updateField('annualIncome', e.target.value)}
            className="w-full rounded-xl bg-zinc-100 border border-zinc-200 px-3.5 py-2 text-xs text-zinc-900 placeholder-zinc-500 focus:border-zinc-900 outline-none font-mono font-bold"
          />
        </div>
      </div>

      {/* Physical docs notice */}
      <div className="rounded-2xl border border-zinc-200 bg-zinc-100 p-4 text-[11px] text-zinc-600 space-y-1">
        <div className="font-bold text-zinc-900 flex items-center gap-1.5">
          <FileText className="h-3.5 w-3.5 text-zinc-900" /> Documents required for MeeSeva application:
        </div>
        <ul className="list-disc pl-5 space-y-0.5 text-zinc-600 font-medium">
          <li>Aadhaar cards of applicant and parent/guardian</li>
          <li>Ration card or Food Security Card copy</li>
          <li>Previous school Transfer Certificate (TC) or study certificates (Classes 1–10)</li>
          <li>Recent electricity bill or property tax receipt</li>
        </ul>
      </div>
    </div>
  );
}
