'use client';

import React, { useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useLanguage } from '@/lib/i18n';
import { ShieldCheck, User, FileText, Check, AlertCircle } from 'lucide-react';

export interface AadhaarIntakeData {
  serviceSubtype:
    | 'address_update_assistance'
    | 'pvc_card_order'
    | 'name_correction_support'
    | 'biometric_slot_guidance'
    | 'mobile_linking_token';
  applicantName: string;
  maskedUid: string;
  mobileLinked: string;
  targetUpdateField?: string;
  supportingDocType: string;
  autofilledFromVault?: boolean;
}

interface AadhaarIntakeFormProps {
  initialData?: Partial<AadhaarIntakeData>;
  onChange: (data: AadhaarIntakeData) => void;
  onValidationChange?: (isValid: boolean) => void;
}

export function AadhaarIntakeForm({
  initialData,
  onChange,
  onValidationChange,
}: AadhaarIntakeFormProps) {
  const { user } = useAuth();
  // Labels only: ids and option values are sent to the centre and stay in English
  const { tr } = useLanguage();
  const [formData, setFormData] = useState<AadhaarIntakeData>({
    serviceSubtype: initialData?.serviceSubtype || 'address_update_assistance',
    applicantName: initialData?.applicantName || '',
    maskedUid: initialData?.maskedUid || '',
    mobileLinked: initialData?.mobileLinked || '',
    targetUpdateField: initialData?.targetUpdateField || 'Residential Address',
    supportingDocType: initialData?.supportingDocType || 'Electricity Bill (Latest)',
    autofilledFromVault: initialData?.autofilledFromVault || false,
  });

  const [vaultAutofilled, setVaultAutofilled] = useState(Boolean(initialData?.autofilledFromVault));

  function updateField<K extends keyof AadhaarIntakeData>(field: K, value: AadhaarIntakeData[K]) {
    const updated = { ...formData, [field]: value };
    setFormData(updated);
    onChange(updated);
    validate(updated);
  }

  function validate(data: AadhaarIntakeData) {
    // Aadhaar and mobile are optional — but if typed, they must be complete (no half-entered numbers)
    const uid = data.maskedUid.trim();
    const mobileDigits = data.mobileLinked.replace(/\D/g, '');
    const isValid = Boolean(
      data.applicantName.trim() &&
      (uid === '' || uid.length >= 4) &&
      (mobileDigits === '' || mobileDigits.length >= 10)
    );
    onValidationChange?.(isValid);
  }

  function handleVaultAutofill() {
    // Only the signed-in user's own account details; the rest the user types.
    const autofilled: AadhaarIntakeData = {
      ...formData,
      applicantName: user?.full_name || formData.applicantName,
      mobileLinked: user?.phone || formData.mobileLinked,
      autofilledFromVault: true,
    };
    setFormData(autofilled);
    setVaultAutofilled(true);
    onChange(autofilled);
    validate(autofilled);
  }

  function formatMaskedUid(val: string) {
    const clean = val.replace(/[^0-9X]/gi, '').toUpperCase();
    if (clean.length <= 4) return clean;
    if (clean.length <= 8) return `${clean.slice(0, 4)}-${clean.slice(4)}`;
    return `${clean.slice(0, 4)}-${clean.slice(4, 8)}-${clean.slice(8, 12)}`;
  }

  return (
    <div className="space-y-5 cut-corner-card rounded-2xl border border-white bg-white p-6 shadow-clay-card text-zinc-900">
      {/* Header & Vault 1-Click Fill */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-zinc-200 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="cut-corner-badge rounded-md bg-zinc-100 px-2 py-0.5 text-[11px] font-semibold uppercase text-zinc-900">
              {tr('UIDAI Facilitation', 'ఆధార్ సహాయం')}
            </span>
            <span className="text-xs text-zinc-600 font-semibold">{tr('Security Encrypted & Masked', 'మీ నంబర్ సురక్షితం')}</span>
          </div>
          <h3 className="text-sm font-semibold text-zinc-900 mt-1">{tr('Aadhaar Center Assistance Intake', 'ఆధార్ సేవ వివరాలు')}</h3>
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
            {tr('Candidate profile & masked UID credentials mapped securely. Full UID numbers are never stored per UIDAI regulations.', 'మీ ఖాతాలోని వివరాలు ఇక్కడ నింపాం. పూర్తి ఆధార్ నంబర్‌ను మేము ఎప్పుడూ దాచుకోము.')}
          </span>
        </div>
      )}

      {/* Assistance Service Subtype */}
      <div>
        <label className="block text-xs font-bold text-zinc-600 mb-1.5">
          {tr('Select Required Assistance Mode', 'మీకు ఏం కావాలి?')} <span className="text-rose-500">*</span>
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
          {[
            { id: 'address_update_assistance', label: tr('Online Address Update Assistance', 'చిరునామా మార్పు (ఆన్‌లైన్)'), desc: tr('POA upload & digital portal filing', 'చిరునామా రుజువు అప్‌లోడ్, దరఖాస్తు') },
            { id: 'pvc_card_order', label: tr('Official PVC Smart Card Order', 'ఆధార్ PVC కార్డ్ ఆర్డర్'), desc: tr('Secure weatherproof card delivered to home', 'గట్టి కార్డ్ మీ ఇంటికే వస్తుంది') },
            { id: 'name_correction_support', label: tr('Demographic Name/DOB Correction', 'పేరు / పుట్టిన తేదీ సవరణ'), desc: tr('Document verification & prep', 'పత్రాలు సరిచూసి సిద్ధం చేస్తారు') },
            { id: 'biometric_slot_guidance', label: tr('Biometric / Iris / Fingerprint Slot', 'వేలిముద్ర / కళ్ళ స్కాన్ సమయం'), desc: tr('Direct token for mandatory in-center scan', 'దీనికి మీరు కేంద్రానికి రావాలి') },
            { id: 'mobile_linking_token', label: tr('Mobile Number Seeding Token', 'మొబైల్ నంబర్ లింక్ చేయడం'), desc: tr('OTP verification preparation', 'OTP కోసం మీ ఫోన్ తీసుకురండి') },
          ].map((item) => (
            <label
              key={item.id}
              className={`flex items-start gap-2.5 p-3 rounded-2xl border cursor-pointer transition-colors ${
                formData.serviceSubtype === item.id
                  ? 'border-zinc-900 bg-zinc-100 text-zinc-900 shadow-sm font-bold'
                  : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-900'
              }`}
            >
              <input
                type="radio"
                name="aadhaar_service_type"
                value={item.id}
                checked={formData.serviceSubtype === item.id}
                onChange={() => updateField('serviceSubtype', item.id as AadhaarIntakeData['serviceSubtype'])}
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

      {/* Masked Aadhaar & Name */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold text-zinc-600 mb-1">
            {tr('Applicant Name (As on Aadhaar)', 'మీ పేరు (ఆధార్‌లో ఉన్నట్లు)')} <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <User className="absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
            <input
              type="text"
              required
              placeholder={tr('Full name as printed on card', 'కార్డ్‌పై ఉన్న పూర్తి పేరు')}
              value={formData.applicantName}
              onChange={(e) => updateField('applicantName', e.target.value)}
              className="w-full rounded-xl bg-zinc-100 border border-zinc-200 pl-9 pr-3.5 py-2 text-xs text-zinc-900 placeholder-zinc-500 focus:border-zinc-900 outline-none font-semibold"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-zinc-600 mb-1">
            {tr('Masked Aadhaar Number (UID)', 'ఆధార్ చివరి 4 అంకెలు')} <span className="font-medium text-zinc-500">{tr('(optional)', '(మీ ఇష్టం)')}</span>
          </label>
          <input
            type="text"
            maxLength={14}
            placeholder="XXXX-XXXX-1234"
            value={formData.maskedUid}
            onChange={(e) => updateField('maskedUid', formatMaskedUid(e.target.value))}
            className="w-full rounded-xl bg-zinc-100 border border-zinc-200 px-3.5 py-2 text-xs text-zinc-900 font-mono font-bold placeholder-zinc-500 focus:border-zinc-900 outline-none"
          />
          <p className="mt-1 text-[10px] text-zinc-600">
            {tr('For privacy, only enter masked format or last 4 digits (e.g. XXXX-XXXX-4567).', 'మీ భద్రత కోసం చివరి 4 అంకెలు మాత్రమే రాయండి (ఉదా: XXXX-XXXX-4567).')}
          </p>
        </div>
      </div>

      {/* Mobile Linked & Supporting Proof */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold text-zinc-600 mb-1">
            {tr('Active Mobile Number (For OTP Verification)', 'మొబైల్ నంబర్ (OTP కోసం)')} <span className="font-medium text-zinc-500">{tr('(optional)', '(మీ ఇష్టం)')}</span>
          </label>
          <input
            type="tel"
            placeholder="+91 98765 43210"
            value={formData.mobileLinked}
            onChange={(e) => updateField('mobileLinked', e.target.value)}
            className="w-full rounded-xl bg-zinc-100 border border-zinc-200 px-3.5 py-2 text-xs text-zinc-900 font-mono font-bold placeholder-zinc-500 focus:border-zinc-900 outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-zinc-600 mb-1">
            {tr('Supporting Document Available', 'మీ దగ్గర ఉన్న పత్రం')}
          </label>
          <select
            value={formData.supportingDocType}
            onChange={(e) => updateField('supportingDocType', e.target.value)}
            className="w-full rounded-xl bg-zinc-100 border border-zinc-200 px-3 py-2 text-xs text-zinc-900 focus:border-zinc-900 outline-none font-medium"
          >
            <option value="Electricity Bill (Latest)">{tr('Electricity / Utility Bill (Past 3 Months)', 'కరెంటు బిల్లు (గత 3 నెలలు)')}</option>
            <option value="Bank Passbook / Statement">{tr('Bank Passbook with Stamped Photo', 'ఫోటో, ముద్ర ఉన్న బ్యాంకు పాస్‌బుక్')}</option>
            <option value="Voter ID Card">{tr('Voter ID / Election Identity Card', 'ఓటరు కార్డ్')}</option>
            <option value="Ration / Food Security Card">{tr('Ration Card / Food Security Card', 'రేషన్ కార్డ్')}</option>
            <option value="Registered Rent Agreement">{tr('Registered Rent Agreement', 'రిజిస్టర్ అయిన అద్దె ఒప్పందం')}</option>
            <option value="Gazette Notification">{tr('Gazette Notification (Name Change)', 'గెజిట్ నోటిఫికేషన్ (పేరు మార్పు)')}</option>
          </select>
        </div>
      </div>

      <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-[11px] text-amber-900 flex items-start gap-2.5">
        <AlertCircle className="h-4 w-4 shrink-0 text-amber-700 mt-0.5" />
        <span>
          <strong>{tr('Important Note:', 'ముఖ్య గమనిక:')}</strong> {tr('ApplyFields operators facilitate official UIDAI portal filings and priority appointment tokens. In-person biometric captures (iris & fingerprint scanning) must take place at the certified partner kiosk.', 'దరఖాస్తు నింపడంలో, సమయం తీసుకోవడంలో కేంద్రం సహాయం చేస్తుంది. వేలిముద్రలు, కళ్ళ స్కాన్ కోసం మీరే ఆధార్ కేంద్రానికి వెళ్ళాలి.')}
        </span>
      </div>
    </div>
  );
}
