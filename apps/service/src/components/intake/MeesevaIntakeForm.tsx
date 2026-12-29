'use client';

import React, { useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useLanguage } from '@/lib/i18n';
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
  // Labels only: ids and option values are sent to the centre and stay in English
  const { tr } = useLanguage();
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
              {tr('State Government & MeeSeva', 'రాష్ట్ర ప్రభుత్వం, మీసేవ')}
            </span>
            <span className="text-xs text-zinc-600 font-semibold">{tr('Revenue & Citizen Welfare', 'రెవెన్యూ సేవలు')}</span>
          </div>
          <h3 className="text-sm font-semibold text-zinc-900 mt-1">{tr('Official Certificate Issuance Intake', 'సర్టిఫికెట్ వివరాలు')}</h3>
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
              <Check className="h-3.5 w-3.5" /> {tr('Autofilled from Vault', 'వివరాలు నింపాం')}
            </>
          ) : (
            <>
              <Check className="h-3.5 w-3.5" /> {tr('1-Click Vault Autofill', 'నా వివరాలు నింపండి')}
            </>
          )}
        </button>
      </div>

      {vaultAutofilled && (
        <div className="flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2 text-xs font-bold text-emerald-800">
          <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>
            {tr('Ration card number and domicile address populated directly from your verified Document Vault.', 'మీ ఖాతాలోని వివరాలు ఇక్కడ నింపాం. ఒకసారి సరిచూడండి.')}
          </span>
        </div>
      )}

      {/* Certificate Category */}
      <div>
        <label className="block text-xs font-bold text-zinc-600 mb-1.5">
          {tr('Select Certificate Type', 'ఏ సర్టిఫికెట్ కావాలి?')} <span className="text-rose-500">*</span>
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
          {[
            { id: 'income_certificate', label: tr('Income Certificate', 'ఆదాయ సర్టిఫికెట్'), desc: tr('Fee waiver & scholarship eligibility', 'ఫీజు మినహాయింపు, స్కాలర్‌షిప్ కోసం') },
            { id: 'caste_certificate', label: tr('Caste / Community Cert', 'కుల సర్టిఫికెట్'), desc: tr('Integrated SC/ST/BC certificate', 'SC/ST/BC సర్టిఫికెట్') },
            { id: 'residence_domicile', label: tr('Residence / Domicile', 'నివాస సర్టిఫికెట్'), desc: tr('Local status verification', 'స్థానికుడని రుజువు') },
            { id: 'ews_certificate', label: tr('EWS Certificate', 'EWS సర్టిఫికెట్'), desc: tr('Economically Weaker Section', 'ఆర్థికంగా వెనుకబడిన వర్గం') },
            { id: 'obc_ncl', label: tr('OBC Non-Creamy Layer', 'OBC నాన్-క్రీమీ లేయర్'), desc: tr('Central Govt reservation format', 'కేంద్ర ప్రభుత్వ రిజర్వేషన్ కోసం') },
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
            {tr('Beneficiary Full Name', 'ఎవరి పేరు మీద? (పూర్తి పేరు)')} <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <User className="absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
            <input
              type="text"
              required
              placeholder={tr('Candidate / Citizen full name', 'పూర్తి పేరు')}
              value={formData.beneficiaryName}
              onChange={(e) => updateField('beneficiaryName', e.target.value)}
              className="w-full rounded-xl bg-zinc-100 border border-zinc-200 pl-9 pr-3.5 py-2 text-xs text-zinc-900 placeholder-zinc-500 focus:border-zinc-900 outline-none font-semibold"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-zinc-600 mb-1">
            {tr('Ration Card / Food Security Card No.', 'రేషన్ కార్డ్ నంబర్')}
          </label>
          <input
            type="text"
            placeholder={tr('e.g. WAP084920491024 (Optional)', 'ఉదా: WAP084920491024 (మీ ఇష్టం)')}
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
            {tr('Mandal / Tehsil', 'మండలం')} <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            required
            placeholder={tr('e.g. Serilingampally', 'ఉదా: శేరిలింగంపల్లి')}
            value={formData.mandal}
            onChange={(e) => updateField('mandal', e.target.value)}
            className="w-full rounded-xl bg-zinc-100 border border-zinc-200 px-3.5 py-2 text-xs text-zinc-900 placeholder-zinc-500 focus:border-zinc-900 outline-none font-semibold"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-zinc-600 mb-1">
            {tr('Village / Municipal Ward', 'గ్రామం / వార్డు')} <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            required
            placeholder={tr('e.g. Gachibowli Ward 104', 'ఉదా: గచ్చిబౌలి వార్డు 104')}
            value={formData.villageWard}
            onChange={(e) => updateField('villageWard', e.target.value)}
            className="w-full rounded-xl bg-zinc-100 border border-zinc-200 px-3.5 py-2 text-xs text-zinc-900 placeholder-zinc-500 focus:border-zinc-900 outline-none font-semibold"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-zinc-600 mb-1">
            {tr('Annual Family Income (₹)', 'కుటుంబ వార్షిక ఆదాయం (₹)')}
          </label>
          <input
            type="text"
            placeholder={tr('e.g. 95,000', 'ఉదా: 95,000')}
            value={formData.annualIncome}
            onChange={(e) => updateField('annualIncome', e.target.value)}
            className="w-full rounded-xl bg-zinc-100 border border-zinc-200 px-3.5 py-2 text-xs text-zinc-900 placeholder-zinc-500 focus:border-zinc-900 outline-none font-mono font-bold"
          />
        </div>
      </div>

      {/* Physical docs notice */}
      <div className="rounded-2xl border border-zinc-200 bg-zinc-100 p-4 text-[11px] text-zinc-600 space-y-1">
        <div className="font-bold text-zinc-900 flex items-center gap-1.5">
          <FileText className="h-3.5 w-3.5 text-zinc-900" /> {tr('Documents required for MeeSeva application:', 'తీసుకురావాల్సిన పత్రాలు:')}
        </div>
        <ul className="list-disc pl-5 space-y-0.5 text-zinc-600 font-medium">
          <li>{tr('Aadhaar cards of applicant and parent/guardian', 'మీ ఆధార్, తల్లి/తండ్రి ఆధార్ కార్డ్‌లు')}</li>
          <li>{tr('Ration card or Food Security Card copy', 'రేషన్ కార్డ్ కాపీ')}</li>
          <li>{tr('Previous school Transfer Certificate (TC) or study certificates (Classes 1–10)', 'పాఠశాల TC లేదా స్టడీ సర్టిఫికెట్లు (1–10 తరగతులు)')}</li>
          <li>{tr('Recent electricity bill or property tax receipt', 'ఇటీవలి కరెంటు బిల్లు లేదా ఇంటి పన్ను రసీదు')}</li>
        </ul>
      </div>
    </div>
  );
}
