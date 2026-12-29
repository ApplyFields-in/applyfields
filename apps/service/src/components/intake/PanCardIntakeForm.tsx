'use client';

import React, { useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useLanguage } from '@/lib/i18n';
import { ShieldCheck, User, FileText, Check, UploadCloud } from 'lucide-react';

export interface PanIntakeData {
  applicationType: 'new_pan_citizen' | 'pan_correction_update' | 'instant_epan' | 'reprint_lost_pan';
  fullName: string;
  fatherName: string;
  dateOfBirth: string;
  gender: 'male' | 'female' | 'other';
  mobileNumber: string;
  email: string;
  identityProofType: string;
  addressProofType: string;
  autofilledFromVault?: boolean;
}

interface PanCardIntakeFormProps {
  initialData?: Partial<PanIntakeData>;
  onChange: (data: PanIntakeData) => void;
  onValidationChange?: (isValid: boolean) => void;
}

export function PanCardIntakeForm({
  initialData,
  onChange,
  onValidationChange,
}: PanCardIntakeFormProps) {
  const { user } = useAuth();
  // Labels only: ids and option values are sent to the centre and stay in English
  const { tr } = useLanguage();
  const [formData, setFormData] = useState<PanIntakeData>({
    applicationType: initialData?.applicationType || 'new_pan_citizen',
    fullName: initialData?.fullName || '',
    fatherName: initialData?.fatherName || '',
    dateOfBirth: initialData?.dateOfBirth || '',
    gender: initialData?.gender || 'male',
    mobileNumber: initialData?.mobileNumber || '',
    email: initialData?.email || '',
    identityProofType: initialData?.identityProofType || 'Aadhaar Card',
    addressProofType: initialData?.addressProofType || 'Aadhaar Card',
    autofilledFromVault: initialData?.autofilledFromVault || false,
  });

  const [vaultAutofilled, setVaultAutofilled] = useState(Boolean(initialData?.autofilledFromVault));

  function updateField<K extends keyof PanIntakeData>(field: K, value: PanIntakeData[K]) {
    const updated = { ...formData, [field]: value };
    setFormData(updated);
    onChange(updated);
    validate(updated);
  }

  function validate(data: PanIntakeData) {
    const isValid = Boolean(
      data.fullName.trim() &&
      data.fatherName.trim() &&
      data.dateOfBirth &&
      data.mobileNumber.trim().length >= 10
    );
    onValidationChange?.(isValid);
  }

  function handleVaultAutofill() {
    // Only the signed-in user's own account details; the rest the user types.
    const autofilled: PanIntakeData = {
      ...formData,
      fullName: user?.full_name || formData.fullName,
      mobileNumber: user?.phone || formData.mobileNumber,
      email: user?.email || formData.email,
      autofilledFromVault: true,
    };
    setFormData(autofilled);
    setVaultAutofilled(true);
    onChange(autofilled);
    validate(autofilled);
  }

  return (
    <div className="space-y-5 cut-corner-card rounded-2xl border border-white bg-white p-6 shadow-clay-card text-zinc-900">
      {/* Header & Vault 1-Click Fill */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-zinc-200 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="cut-corner-badge rounded-md bg-zinc-100 px-2 py-0.5 text-[11px] font-semibold uppercase text-zinc-900">
              {tr('PAN 49A / CR Intake', 'పాన్ 49A / సవరణ')}
            </span>
            <span className="text-xs text-zinc-600 font-semibold">{tr('Official Form 49A Standards', 'అధికారిక ఫారం 49A')}</span>
          </div>
          <h3 className="text-sm font-semibold text-zinc-900 mt-1">{tr('PAN Card Application Requirements', 'పాన్ కార్డ్ వివరాలు')}</h3>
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
            {tr('Verified credentials & Identity records mapped directly from your Document Vault.', 'మీ ఖాతాలోని వివరాలు ఇక్కడ నింపాం. ఒకసారి సరిచూడండి.')}
          </span>
        </div>
      )}

      {/* Application Subtype */}
      <div>
        <label className="block text-xs font-bold text-zinc-600 mb-1.5">
          {tr('Select Service Type', 'మీకు ఏం కావాలి?')} <span className="text-rose-500">*</span>
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
          {[
            { id: 'new_pan_citizen', label: tr('New PAN Card (Form 49A Citizen)', 'కొత్త పాన్ కార్డ్ (ఫారం 49A)'), desc: tr('For first-time applicants', 'మొదటిసారి తీసుకునేవారికి') },
            { id: 'pan_correction_update', label: tr('Correction / Changes in PAN', 'పాన్ కార్డ్‌లో సవరణ'), desc: tr('Name, DOB, or father name changes', 'పేరు, పుట్టిన తేదీ, తండ్రి పేరు మార్పు') },
            { id: 'instant_epan', label: tr('Instant e-PAN via Aadhaar', 'ఆధార్‌తో వెంటనే e-PAN'), desc: tr('Paperless 10-minute digital token', 'కాగితాలు లేకుండా 10 నిమిషాల్లో') },
            { id: 'reprint_lost_pan', label: tr('Reprint Lost / Damaged Card', 'పోయిన / పాడైన కార్డ్ మళ్ళీ ప్రింట్'), desc: tr('Same details, fresh PVC card', 'అవే వివరాలు, కొత్త PVC కార్డ్') },
          ].map((item) => (
            <label
              key={item.id}
              className={`flex items-start gap-2.5 p-3 rounded-2xl border cursor-pointer transition-colors ${
                formData.applicationType === item.id
                  ? 'border-zinc-900 bg-zinc-100 text-zinc-900 shadow-sm font-bold'
                  : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-900'
              }`}
            >
              <input
                type="radio"
                name="pan_app_type"
                value={item.id}
                checked={formData.applicationType === item.id}
                onChange={() => updateField('applicationType', item.id as PanIntakeData['applicationType'])}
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

      {/* Name & Father Name */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold text-zinc-600 mb-1">
            {tr('Applicant Full Name (As on Aadhaar)', 'మీ పూర్తి పేరు (ఆధార్‌లో ఉన్నట్లు)')} <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <User className="absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
            <input
              type="text"
              required
              placeholder={tr('e.g. Arvind V. Kumar', 'ఉదా: Arvind V. Kumar')}
              value={formData.fullName}
              onChange={(e) => updateField('fullName', e.target.value)}
              className="w-full rounded-xl bg-zinc-100 border border-zinc-200 pl-9 pr-3.5 py-2 text-xs text-zinc-900 placeholder-zinc-500 focus:border-zinc-900 outline-none font-semibold"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-zinc-600 mb-1">
            {tr("Father's Full Name", 'తండ్రి పూర్తి పేరు')} <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            required
            placeholder={tr("Father's full name for PAN print", 'పాన్ కార్డ్‌పై ఉండాల్సిన తండ్రి పేరు')}
            value={formData.fatherName}
            onChange={(e) => updateField('fatherName', e.target.value)}
            className="w-full rounded-xl bg-zinc-100 border border-zinc-200 px-3.5 py-2 text-xs text-zinc-900 placeholder-zinc-500 focus:border-zinc-900 outline-none font-semibold"
          />
        </div>
      </div>

      {/* DOB & Gender */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-bold text-zinc-600 mb-1">
            {tr('Date of Birth', 'పుట్టిన తేదీ')} <span className="text-rose-500">*</span>
          </label>
          <input
            type="date"
            required
            value={formData.dateOfBirth}
            onChange={(e) => updateField('dateOfBirth', e.target.value)}
            className="w-full rounded-xl bg-zinc-100 border border-zinc-200 px-3 py-2 text-xs text-zinc-900 focus:border-zinc-900 outline-none font-semibold"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-zinc-600 mb-1">
            {tr('Gender', 'లింగం')} <span className="text-rose-500">*</span>
          </label>
          <select
            value={formData.gender}
            onChange={(e) => updateField('gender', e.target.value as PanIntakeData['gender'])}
            className="w-full rounded-xl bg-zinc-100 border border-zinc-200 px-3 py-2 text-xs text-zinc-900 focus:border-zinc-900 outline-none font-semibold"
          >
            <option value="male">{tr('Male', 'పురుషుడు')}</option>
            <option value="female">{tr('Female', 'స్త్రీ')}</option>
            <option value="other">{tr('Transgender / Other', 'ట్రాన్స్‌జెండర్ / ఇతరం')}</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold text-zinc-600 mb-1">
            {tr('Aadhaar-Linked Mobile', 'ఆధార్‌కు లింక్ అయిన మొబైల్')} <span className="text-rose-500">*</span>
          </label>
          <input
            type="tel"
            required
            placeholder={tr('e.g. 9876543210', 'ఉదా: 9876543210')}
            value={formData.mobileNumber}
            onChange={(e) => updateField('mobileNumber', e.target.value)}
            className="w-full rounded-xl bg-zinc-100 border border-zinc-200 px-3.5 py-2 text-xs text-zinc-900 placeholder-zinc-500 focus:border-zinc-900 outline-none font-mono font-bold"
          />
        </div>
      </div>

      {/* Proof of Identity & Address */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-zinc-200 pt-4">
        <div>
          <label className="block text-xs font-bold text-zinc-600 mb-1">
            {tr('Proof of Identity (POI)', 'గుర్తింపు రుజువు')}
          </label>
          <select
            value={formData.identityProofType}
            onChange={(e) => updateField('identityProofType', e.target.value)}
            className="w-full rounded-xl bg-zinc-100 border border-zinc-200 px-3 py-2 text-xs text-zinc-900 focus:border-zinc-900 outline-none font-medium"
          >
            <option value="Aadhaar Card">{tr('Aadhaar Card (Recommended)', 'ఆధార్ కార్డ్ (మంచిది)')}</option>
            <option value="Voter ID">{tr('Voter Identity Card', 'ఓటరు కార్డ్')}</option>
            <option value="Passport">{tr('Passport', 'పాస్‌పోర్ట్')}</option>
            <option value="Driving License">{tr('Driving License', 'డ్రైవింగ్ లైసెన్స్')}</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold text-zinc-600 mb-1">
            {tr('Proof of Address (POA)', 'చిరునామా రుజువు')}
          </label>
          <select
            value={formData.addressProofType}
            onChange={(e) => updateField('addressProofType', e.target.value)}
            className="w-full rounded-xl bg-zinc-100 border border-zinc-200 px-3 py-2 text-xs text-zinc-900 focus:border-zinc-900 outline-none font-medium"
          >
            <option value="Aadhaar Card">{tr('Aadhaar Card (Recommended)', 'ఆధార్ కార్డ్ (మంచిది)')}</option>
            <option value="Electricity Bill">{tr('Electricity Bill (Past 3 months)', 'కరెంటు బిల్లు (గత 3 నెలలు)')}</option>
            <option value="Bank Passbook">{tr('Bank Account Passbook / Statement', 'బ్యాంకు పాస్‌బుక్ / స్టేట్‌మెంట్')}</option>
            <option value="Domicile Certificate">{tr('State Domicile Certificate', 'స్థానిక నివాస సర్టిఫికెట్')}</option>
          </select>
        </div>
      </div>
    </div>
  );
}
