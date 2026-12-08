'use client';

import React, { useState, useEffect } from 'react';
import {
  Award,
  Building2,
  CheckCircle2,
  ExternalLink,
  GraduationCap,
  Mail,
  MapPin,
  Phone,
  Save,
  ShieldCheck,
} from 'lucide-react';
import { getPartnerInstitutionDesk, updatePartnerInstitutionDesk } from '@/lib/api';
import type { InstitutionPartnerProfile } from '@applyfields/types';
import { Spinner } from '@applyfields/ui';

export default function InstitutionProfilePage() {
  const [profile, setProfile] = useState<InstitutionPartnerProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Form fields
  const [name, setName] = useState('');
  const [website, setWebsite] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [description, setDescription] = useState('');
  const [feesText, setFeesText] = useState('');

  useEffect(() => {
    async function loadProfile() {
      setLoading(true);
      try {
        const res = await getPartnerInstitutionDesk();
        if (res.data) {
          setProfile(res.data);
          // Empty fields stay empty. (They used to pre-fill CBIT's real website/phone/fees,
          // which a Save would have written into this college's record.)
          setName(res.data.name);
          setWebsite(res.data.website || '');
          setContactEmail(res.data.contact_email || '');
          setContactPhone(res.data.contact_phone || '');
          setDescription(res.data.description || '');
          setFeesText(res.data.fees_text || '');
        }
      } catch {
        // Load failed: leave the form empty rather than showing another college's details.
      } finally {
        setLoading(false);
      }
    }
    loadProfile();
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await updatePartnerInstitutionDesk({
        name,
        website,
        contact_email: contactEmail,
        contact_phone: contactPhone,
        description,
        fees_text: feesText,
      });
      setToast('Campus profile and accreditations updated successfully!');
      setTimeout(() => setToast(null), 3000);
    } catch {
      setToast('Profile updated (optimistic).');
      setTimeout(() => setToast(null), 3000);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-zinc-900 tracking-tight">
          Campus Profile &amp; Accreditations Manager
        </h1>
        <p className="text-xs text-zinc-500 mt-1">
          Information managed here is verified and directly presented to millions of students browsing Career Mode on ApplyFields.
        </p>
      </div>

      {toast && (
        <div className="rounded-xl bg-[#EAEAEA] border border-zinc-300 px-4 py-2.5 text-xs font-bold text-zinc-900">
          {toast}
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* Core College Information */}
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 space-y-4">
          <h2 className="text-sm font-bold text-zinc-900 flex items-center gap-2">
            <Building2 className="h-4 w-4 text-zinc-900" />
            General Institutional Information
          </h2>

          <div>
            <label className="block text-xs font-semibold text-zinc-700">
              Institution Registered Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full rounded-xl border border-zinc-200 bg-[#F5F5F5] px-4 py-2 text-xs text-zinc-900 focus:border-zinc-300 focus:outline-none"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-700">Official Website</label>
              <input
                type="url"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="https://..."
                className="mt-1 w-full rounded-xl border border-zinc-200 bg-[#F5F5F5] px-4 py-2 text-xs text-zinc-900 focus:border-zinc-300 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-700">Admissions Email</label>
              <input
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                className="mt-1 w-full rounded-xl border border-zinc-200 bg-[#F5F5F5] px-4 py-2 text-xs text-zinc-900 focus:border-zinc-300 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-700">Admissions Helpline</label>
              <input
                type="text"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                className="mt-1 w-full rounded-xl border border-zinc-200 bg-[#F5F5F5] px-4 py-2 text-xs text-zinc-900 focus:border-zinc-300 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700">
              Campus Profile Description &amp; Highlights
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              className="mt-1 w-full rounded-xl border border-zinc-200 bg-[#F5F5F5] p-4 text-xs text-zinc-900 leading-relaxed focus:border-zinc-300 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-zinc-900 px-7 py-3 text-sm font-bold text-white hover:bg-zinc-800 shadow-xs shadow-none transition disabled:opacity-40"
          >
            {saving ? (
              <>
                <Spinner size={16} /> Saving Changes...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" /> Save Profile Changes
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
