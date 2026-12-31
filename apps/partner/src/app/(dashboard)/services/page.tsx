'use client';

import { useState, useEffect } from 'react';
import {
  Layers,
  Plus,
  Edit2,
  Power,
  Clock,
  Tag,
  Search,
  Printer,
  Fingerprint,
  CreditCard,
  Building2,
  FileCheck2,
  AlertCircle,
  Save,
  Check,
  ChevronDown,
  X,
  ShieldCheck,
} from 'lucide-react';
import {
  listPartnerServices,
  createPartnerService,
  updatePartnerService,
  deletePartnerService,
} from '@/lib/api';
import { DeleteButton, ServiceIcon, SuccessCheck } from '@applyfields/ui';
import { serviceKind, type ServiceKind } from '@applyfields/types/src/service-kind';
import type { PartnerServiceDetail } from '@applyfields/types';

export interface ServiceItem {
  id: string;
  title: string;
  category: 'xerox' | 'aadhaar' | 'pan' | 'meeseva' | 'exams' | 'custom';
  categoryLabel: string;
  description: string;
  price: number | null; // in INR; null = the partner hasn't set one
  /** Staff approval; missing until the service is saved. */
  approval?: PartnerServiceDetail['approval_status'];
  approvalNote?: string | null;
  turnaround: string; // e.g. "Instant", "1-2 Hours", "Same Day", "24 Hours"
  requiredDocs: string[];
  isActive: boolean;
  isCustom?: boolean;
}

const CATEGORY_OF: Record<ServiceKind, ServiceItem['category']> = {
  pan: 'pan',
  aadhaar: 'aadhaar',
  certificate: 'meeseva',
  print: 'xerox',
  exam: 'exams',
  photo: 'custom',
};

const categoryOf = (name: string): ServiceItem['category'] => {
  const kind = serviceKind(name);
  return kind ? CATEGORY_OF[kind.id] : 'custom';
};

const PRECONFIGURED_PRESETS: ServiceItem[] = [
  // Xerox Desk
  {
    id: 'pre-xerox-bw',
    title: 'Black & White Xerox / Printout',
    category: 'xerox',
    categoryLabel: 'Xerox & Print Desk',
    description: 'High-speed laser printing on 75 GSM paper (single or double sided).',
    price: 3,
    turnaround: 'Instant (2-5m)',
    requiredDocs: ['Digital File / Hard Copy'],
    isActive: true,
  },
  {
    id: 'pre-xerox-color',
    title: 'Full Color Printout / Photostat',
    category: 'xerox',
    categoryLabel: 'Xerox & Print Desk',
    description: 'High-resolution vibrant color printing for admit cards, certificates, and project reports.',
    price: 15,
    turnaround: 'Instant (2-5m)',
    requiredDocs: ['Digital PDF / Image File'],
    isActive: true,
  },
  {
    id: 'pre-xerox-scan',
    title: 'Document Scanning & PDF Compression',
    category: 'xerox',
    categoryLabel: 'Xerox & Print Desk',
    description: 'Scanning hard copies up to 600 DPI and compressing to exact portal specifications (under 200 KB).',
    price: 10,
    turnaround: 'Instant (5-10m)',
    requiredDocs: ['Original Documents'],
    isActive: true,
  },
  {
    id: 'pre-xerox-spiral',
    title: 'Spiral Binding & Document Lamination',
    category: 'xerox',
    categoryLabel: 'Xerox & Print Desk',
    description: 'Durable clear-cover spiral binding up to 200 pages and waterproof heat lamination.',
    price: 40,
    turnaround: '15-20 Mins',
    requiredDocs: ['Printed Document Sheets'],
    isActive: true,
  },

  // Aadhaar Facilitation
  {
    id: 'pre-aadhaar-pvc',
    title: 'High-Quality Aadhaar PVC Smart Card',
    category: 'aadhaar',
    categoryLabel: 'Aadhaar Services',
    description: 'Official UIDAI-grade pocket PVC card with holographic security overlay and readable QR code.',
    price: 50,
    turnaround: '15 Mins',
    requiredDocs: ['Aadhaar Number / OTP', 'Digital Aadhaar PDF'],
    isActive: true,
  },
  {
    id: 'pre-aadhaar-update',
    title: 'Aadhaar Demographic Update Assistance',
    category: 'aadhaar',
    categoryLabel: 'Aadhaar Services',
    description: 'Guidance and document verification for updating name, address, gender, or date of birth.',
    price: 50,
    turnaround: 'Same Day',
    requiredDocs: ['Address Proof (Voter ID / Electricity Bill)', 'Existing Aadhaar'],
    isActive: true,
  },

  // PAN Card Desk
  {
    id: 'pre-pan-epan',
    title: 'Instant e-PAN Card Application',
    category: 'pan',
    categoryLabel: 'PAN Card Desk',
    description: 'Paperless 10-minute instant digital PAN allotment linked to Aadhaar.',
    price: 80,
    turnaround: '1-2 Hours',
    requiredDocs: ['Aadhaar Card with linked Mobile Number'],
    isActive: true,
  },
  {
    id: 'pre-pan-physical',
    title: 'New Physical NSDL / UTI PAN Card',
    category: 'pan',
    categoryLabel: 'PAN Card Desk',
    description: 'Complete application with biometric/signature upload, tracking ID, and physical card door-delivery.',
    price: 150,
    turnaround: 'Same Day Filing',
    requiredDocs: ['Aadhaar Card', '2 Passport Photos', 'Signature Scan'],
    isActive: true,
  },
  {
    id: 'pre-pan-correction',
    title: 'PAN Card Correction & Minor-to-Major Update',
    category: 'pan',
    categoryLabel: 'PAN Card Desk',
    description: 'Filing corrections for misspelled name, father’s name, DOB, or updating minor photo to adult photo.',
    price: 120,
    turnaround: 'Same Day Filing',
    requiredDocs: ['Existing PAN Card', '10th Marksheet or Gazette', 'Aadhaar'],
    isActive: true,
  },

  // MeeSeva / CSC Certificates
  {
    id: 'pre-cert-caste',
    title: 'Caste / Community Certificate Filing',
    category: 'meeseva',
    categoryLabel: 'MeeSeva / CSC',
    description: 'Online application for OBC-NCL, SC, ST, or BC certificates with MeeSeva transaction acknowledgment.',
    price: 100,
    turnaround: 'Same Day Filing',
    requiredDocs: ['Applicant Aadhaar', 'School Leaving Certificate', 'Ration Card / Parent Certificate'],
    isActive: true,
  },
  {
    id: 'pre-cert-income',
    title: 'Integrated Income Certificate Application',
    category: 'meeseva',
    categoryLabel: 'MeeSeva / CSC',
    description: 'Official revenue department income declaration filing for scholarships, fee reimbursement, and housing.',
    price: 100,
    turnaround: 'Same Day Filing',
    requiredDocs: ['Ration Card / Food Security Card', 'Aadhaar Card', 'Salary Slip / Self Declaration'],
    isActive: true,
  },
  {
    id: 'pre-cert-domicile',
    title: 'Residence / Domicile / Nativity Certificate',
    category: 'meeseva',
    categoryLabel: 'MeeSeva / CSC',
    description: 'State domicile verification filing for central and state quota college entrance admissions.',
    price: 100,
    turnaround: 'Same Day Filing',
    requiredDocs: ['Study Certificates (7 Years)', 'Aadhaar Card', 'Electricity Bill'],
    isActive: true,
  },
  {
    id: 'pre-cert-ews',
    title: 'EWS (Economically Weaker Section) Certificate',
    category: 'meeseva',
    categoryLabel: 'MeeSeva / CSC',
    description: '10% Central/State general quota reservation certificate application with revenue inspector verification tracking.',
    price: 150,
    turnaround: 'Same Day Filing',
    requiredDocs: ['Income Certificate', 'Land / Property Documents', 'ITR / Form 16 (if any)'],
    isActive: true,
  },

  // Job & Exam Form Filing
  {
    id: 'pre-exam-ssc',
    title: 'SSC Form Filing Assistance (CGL, CHSL, MTS, GD)',
    category: 'exams',
    categoryLabel: 'Exam & Job Form Filing',
    description: 'OTR profile creation, live photo capture per SSC AI guidelines, fee payment, and hall ticket confirmation.',
    price: 150,
    turnaround: 'Same Day',
    requiredDocs: ['SSC OTR Login / Aadhaar', '10th/12th/Degree Memo', 'Signature Scan'],
    isActive: true,
  },
  {
    id: 'pre-exam-upsc',
    title: 'UPSC Civil Services / NDA / CDS Application Filing',
    category: 'exams',
    categoryLabel: 'Exam & Job Form Filing',
    description: 'OTR registration, examination center selection, photo with name and date stamping, and preview check.',
    price: 200,
    turnaround: 'Same Day',
    requiredDocs: ['Photo ID Proof (Aadhaar / Passport)', 'Graduation Details', 'Passport Photo'],
    isActive: true,
  },
  {
    id: 'pre-exam-rrb',
    title: 'Railway RRB (NTPC, Group D, ALP) Form Filing',
    category: 'exams',
    categoryLabel: 'Exam & Job Form Filing',
    description: 'Recruitment portal submission, zone preference mapping, post priority sorting, and payment verification.',
    price: 150,
    turnaround: 'Same Day',
    requiredDocs: ['10th Memo / ITI / Diploma', 'Caste Certificate (for fee concession)', 'Aadhaar'],
    isActive: true,
  },
  {
    id: 'pre-exam-police',
    title: 'State Police Constable & Sub-Inspector Filing',
    category: 'exams',
    categoryLabel: 'Exam & Job Form Filing',
    description: 'Physical measurement standard checklist verification, agency exam booking, and reservation quota tagging.',
    price: 150,
    turnaround: 'Same Day',
    requiredDocs: ['Intermediate / Degree Certificate', 'Agency Registration Slip', 'Aadhaar'],
    isActive: true,
  },
];

export default function ServicesPage() {
  const [activeServices, setActiveServices] = useState<ServiceItem[]>(PRECONFIGURED_PRESETS.slice(0, 8));
  const [activeTab, setActiveTab] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showCustomModal, setShowCustomModal] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // New Custom Service Form State
  const [customTitle, setCustomTitle] = useState('');
  const [customCategory, setCustomCategory] = useState<'xerox' | 'aadhaar' | 'pan' | 'meeseva' | 'exams' | 'custom'>('custom');
  const [customPrice, setCustomPrice] = useState(100);
  const [customTurnaround, setCustomTurnaround] = useState('Instant (15m)');
  const [customDescription, setCustomDescription] = useState('');
  const [customDocTag, setCustomDocTag] = useState('');
  const [customDocs, setCustomDocs] = useState<string[]>(['Aadhaar Card', 'Mobile Number']);

  // Load saved rate card from API or localStorage on mount
  useEffect(() => {
    async function loadCatalog() {
      try {
        const res = await listPartnerServices();
        if (res.data && res.data.length > 0) {
          const mapped: ServiceItem[] = res.data.map((s) => ({
            id: s.id,
            title: s.name,
            category: categoryOf(s.name),
            categoryLabel: serviceKind(s.name)?.label ?? 'Custom service',
            description: s.description || '',
            price: s.charge_paise == null ? null : s.charge_paise / 100,
            turnaround: s.estimated_time_text || '',
            requiredDocs: ['Original Documents', 'Valid Government ID Proof'],
            isActive: s.is_active,
            approval: s.approval_status,
            approvalNote: s.approval_note,
            isCustom: true,
          }));
          setActiveServices(mapped);
          return;
        }
      } catch {}

      if (typeof window !== 'undefined') {
        const saved = localStorage.getItem('applyfields_partner_services_v1');
        if (saved) {
          try {
            const parsed = JSON.parse(saved);
            if (Array.isArray(parsed) && parsed.length > 0) {
              setActiveServices(parsed);
            }
          } catch {}
        }
      }
    }

    loadCatalog();
  }, []);

  function showToast(msg: string) {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  }

  // Toggle Active/Paused state of a service
  function handleToggleActive(id: string) {
    const target = activeServices.find((s) => s.id === id);
    const nextActive = target ? !target.isActive : true;
    setActiveServices((prev) =>
      prev.map((s) => (s.id === id ? { ...s, isActive: nextActive } : s))
    );
    if (!id.startsWith('pre-') && !id.startsWith('custom-')) {
      updatePartnerService(id, { is_active: nextActive }).catch(() => {});
    }
    showToast('Service availability updated.');
  }

  // Update Price
  function handlePriceChange(id: string, newPrice: number) {
    const validatedPrice = Math.max(1, newPrice);
    setActiveServices((prev) =>
      prev.map((s) => (s.id === id ? { ...s, price: validatedPrice } : s))
    );
    if (!id.startsWith('pre-') && !id.startsWith('custom-')) {
      updatePartnerService(id, { charge_paise: Math.round(validatedPrice * 100) }).catch(() => {});
    }
  }

  // Remove Service
  async function handleRemoveService(id: string) {
    // Presets and new custom rows are not on the server until the rate card is saved.
    if (!id.startsWith('pre-') && !id.startsWith('custom-')) {
      const res = await deletePartnerService(id);
      if (res.error) return showToast(`Could not remove the service: ${res.error}`);
    }
    setActiveServices((prev) => prev.filter((s) => s.id !== id));
    showToast('Service removed from your catalog.');
  }

  // Add 1-Click Preset to Active Rate Card
  function handleAddPreset(preset: ServiceItem) {
    const alreadyExists = activeServices.some((s) => s.id === preset.id || s.title === preset.title);
    if (alreadyExists) {
      showToast('This service is already in your rate card.');
      return;
    }
    setActiveServices((prev) => [preset, ...prev]);
    showToast(`Added "${preset.title}" to your active rate card.`);
  }

  // Add Custom Service
  function handleCreateCustomService() {
    if (!customTitle.trim()) {
      showToast('Enter a service title first.');
      return;
    }
    const newService: ServiceItem = {
      id: `custom-${Date.now()}`,
      title: customTitle.trim(),
      category: customCategory,
      categoryLabel: customCategory === 'custom' ? 'Custom Service' : customCategory.toUpperCase(),
      description: customDescription.trim() || 'Custom service provided directly by operator.',
      price: customPrice,
      turnaround: customTurnaround,
      requiredDocs: customDocs.length > 0 ? customDocs : ['Valid Government ID Proof'],
      isActive: true,
      isCustom: true,
    };

    setActiveServices((prev) => [newService, ...prev]);
    setShowCustomModal(false);
    setCustomTitle('');
    setCustomDescription('');
    setCustomPrice(100);
    showToast(`Created custom service "${newService.title}"`);
  }

  // Save Rate Card to LocalStorage & API
  async function handleSaveRateCard() {
    setIsSaving(true);
    if (typeof window !== 'undefined') {
      localStorage.setItem('applyfields_partner_services_v1', JSON.stringify(activeServices));
    }

    try {
      const failed: string[] = [];
      for (const service of activeServices) {
        const payload = {
          name: service.title,
          description: service.description,
          charge_paise: service.price == null ? undefined : Math.round(service.price * 100),
          estimated_time_text: service.turnaround || undefined,
          is_active: service.isActive,
        };

        if (!service.id.startsWith('pre-') && !service.id.startsWith('custom-')) {
          const res = await updatePartnerService(service.id, payload);
          if (res.error) failed.push(service.title);
        } else {
          const res = await createPartnerService(payload);
          if (res.data?.id) {
            service.id = res.data.id;
            service.approval = res.data.approval_status;
          }
          else failed.push(service.title);
        }
      }
      showToast(failed.length ? `Could not save: ${failed.join(', ')}. Please try again.` : 'Rate card saved. New services go live once ApplyFields approves them.');
    } catch {
      showToast('Rate card saved locally.');
    } finally {
      setIsSaving(false);
    }
  }

  // Add Doc Tag in Modal
  function handleAddDocTag() {
    if (customDocTag.trim() && !customDocs.includes(customDocTag.trim())) {
      setCustomDocs([...customDocs, customDocTag.trim()]);
      setCustomDocTag('');
    }
  }

  // Filter Active Services
  const filteredServices = activeServices.filter((s) => {
    const matchesTab = activeTab === 'all' || s.category === activeTab;
    const matchesQuery =
      s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTab && matchesQuery;
  });

  return (
    <div className="max-w-6xl mx-auto flex flex-col gap-8 pb-16">
      {/* Toast Notice */}
      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-2xl border border-emerald-300 bg-white px-5 py-3 text-sm font-semibold text-zinc-900 shadow-xs shadow-teal-500/20 backdrop-blur-md animate-in fade-in slide-in-from-bottom-2">
          <SuccessCheck key={toastMsg} size={20} className="text-zinc-900 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Header & Save Action Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-200 pb-6">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-zinc-300 bg-zinc-100 px-3 py-1 text-xs font-semibold text-zinc-900 mb-2">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Center Rate Card &amp; Service Menu</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-zinc-900 tracking-tight">
            Services & Rate Card Catalog
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 mt-1">
            Configure your offerings, turnaround badges, and convenience fees reflected on <span className="text-zinc-900 font-mono">service.applyfields.com</span>.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setShowCustomModal(true)}
            className="inline-flex items-center gap-2 rounded-2xl border border-zinc-300 bg-zinc-100 px-4 py-2.5 text-xs font-bold text-zinc-900 hover:bg-zinc-700/20 transition"
          >
            <Plus className="h-4 w-4" />
            <span>Add Custom Service</span>
          </button>

          <button
            type="button"
            onClick={handleSaveRateCard}
            disabled={isSaving}
            className="inline-flex items-center gap-2 rounded-2xl bg-zinc-900 px-5 py-2.5 text-xs font-bold text-white hover:bg-zinc-700 transition active:scale-95 shadow-xs shadow-teal-500/20"
          >
            <Save className="h-4 w-4" />
            <span>{isSaving ? 'Syncing...' : 'Save Rate Card'}</span>
          </button>
        </div>
      </div>

      {/* 1-Click Indian Digital Center Presets Section — shown last: the centre's own rate card
          comes first (on phones it sat below 17 template cards). */}
      <div className="order-last rounded-3xl border border-zinc-200 bg-white p-6 sm:p-8 backdrop-blur-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-200 pb-4">
          <div>
            <h2 className="text-lg font-bold text-zinc-900 flex items-center gap-2">
              <Layers className="h-5 w-5 text-zinc-900" />
              1-Click Indian Kiosk Templates
            </h2>
            <p className="text-xs text-zinc-500 mt-0.5">
              Click &quot;+ Add to Catalog&quot; to quickly add standard Xerox, Aadhaar, PAN, MeeSeva, or Exam filing services.
            </p>
          </div>
          <span className="text-xs font-mono text-zinc-500">
            {PRECONFIGURED_PRESETS.length} Standard Templates
          </span>
        </div>

        {/* Horizontal Scroll / Grid of Quick Presets */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 pt-2">
          {PRECONFIGURED_PRESETS.map((preset) => {
            const isAdded = activeServices.some((s) => s.id === preset.id || s.title === preset.title);
            return (
              <div
                key={preset.id}
                className="flex flex-col justify-between rounded-2xl border border-zinc-200 bg-[#F5F5F5] p-4 transition hover:border-zinc-200"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="rounded-md bg-[#F5F5F5] px-2 py-0.5 text-[10px] font-bold text-zinc-900">
                      {preset.categoryLabel}
                    </span>
                    <span className="font-mono text-sm font-black text-zinc-900">₹{preset.price}</span>
                  </div>
                  <h3 className="flex items-center gap-2.5 text-xs font-bold text-zinc-900 leading-snug">
                    <ServiceIcon kind={serviceKind(preset.title)?.id} className="size-6 shrink-0 stroke-[1.5]" />
                    {preset.title}
                  </h3>
                  <p className="text-[11px] text-zinc-500 mt-1 line-clamp-2 leading-relaxed">
                    {preset.description}
                  </p>
                  <div className="flex items-center gap-1.5 text-[10px] text-zinc-500 mt-2 font-medium">
                    <Clock className="h-3 w-3 text-zinc-900" /> {preset.turnaround}
                  </div>
                </div>

                <div className="mt-3 pt-3 border-t border-zinc-200">
                  {isAdded ? (
                    <span className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-zinc-100 py-1.5 text-xs font-semibold text-zinc-900">
                      <Check className="h-3.5 w-3.5" /> In Your Catalog
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleAddPreset(preset)}
                      className="inline-flex w-full items-center justify-center gap-1 rounded-xl bg-[#F5F5F5] py-1.5 text-xs font-bold text-zinc-900 hover:bg-zinc-700 hover:text-zinc-900 transition"
                    >
                      <Plus className="h-3.5 w-3.5" /> Add to Rate Card
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Your Active Catalog Manager */}
      <div className="rounded-3xl border border-zinc-200 bg-white p-6 sm:p-8 backdrop-blur-sm space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-200 pb-4">
          <div>
            <h2 className="text-lg font-bold text-zinc-900 flex items-center gap-2">
              <Layers className="h-5 w-5 text-zinc-900" />
              Your Active Rate Card ({activeServices.length} Services Listed)
            </h2>
            <p className="text-xs text-zinc-500 mt-0.5">
              Edit pricing directly or use the toggle to pause specific services if materials/toner run out.
            </p>
          </div>

          {/* Search Box */}
          <div className="relative w-full md:w-64">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
            <input
              type="text"
              placeholder="Search services..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border border-zinc-200 bg-[#F7F7F7] pl-9 pr-3 py-2 text-xs text-zinc-900 placeholder:text-zinc-400 outline-none focus:border-zinc-300"
            />
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap gap-2 text-xs">
          {[
            { id: 'all', label: 'All Services' },
            { id: 'xerox', label: 'Xerox & Print' },
            { id: 'aadhaar', label: 'Aadhaar' },
            { id: 'pan', label: 'PAN Card' },
            { id: 'meeseva', label: 'MeeSeva / CSC' },
            { id: 'exams', label: 'Exam Applications' },
            { id: 'custom', label: 'Custom' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-xl px-3.5 py-1.5 font-bold transition ${
                activeTab === tab.id
                  ? 'bg-zinc-900 text-white shadow-sm'
                  : 'bg-[#F5F5F5] text-zinc-700 hover:bg-[#EAEAEA]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Active Services Grid */}
        {filteredServices.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-zinc-200 p-8 text-center text-xs text-zinc-500">
            No services found matching this filter. Use the 1-click templates above or create a custom service.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {filteredServices.map((service) => (
              <div
                key={service.id}
                className={`flex flex-col justify-between rounded-2xl border p-5 transition-all ${
                  service.isActive
                    ? 'border-zinc-200 bg-[#F7F7F7] hover:border-zinc-200'
                    : 'border-zinc-200 bg-[#F5F5F5] opacity-70'
                }`}
              >
                <div>
                  {/* Top Bar: Category Pill & Active Switch */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-md bg-[#F5F5F5] px-2 py-0.5 text-[10px] font-bold text-zinc-900">
                      {service.categoryLabel}
                    </span>

                    {/* Instant Active / Paused Switch */}
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[11px] font-bold ${
                          service.isActive ? 'text-zinc-900' : 'text-rose-600'
                        }`}
                      >
                        {service.isActive ? 'Active' : 'Paused'}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleToggleActive(service.id)}
                        className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                          service.isActive ? 'bg-zinc-900' : 'bg-[#EAEAEA]'
                        }`}
                        title="Toggle service availability"
                      >
                        <span
                          className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                            service.isActive ? 'translate-x-4' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>
                  </div>

                  {/* Title & Description */}
                  <h3 className="mt-2.5 flex items-center gap-3 text-sm font-bold text-zinc-900">
                    <ServiceIcon kind={serviceKind(service.title)?.id} className="size-7 shrink-0 stroke-[1.5]" />
                    {service.title}
                  </h3>
                  <p className="mt-1 text-xs text-zinc-500 leading-relaxed">{service.description}</p>
                  {service.approval === 'pending' && (
                    <p className="mt-2 text-xs font-semibold text-amber-800">
                      Waiting for approval. Citizens can&apos;t see it yet.
                    </p>
                  )}
                  {service.approval === 'rejected' && (
                    <p className="mt-2 text-xs font-semibold text-rose-700">
                      Not approved{service.approvalNote ? `: ${service.approvalNote}` : '.'} Remove it and add a corrected one to
                      have it checked again.
                    </p>
                  )}

                  {/* Required Documents Tags */}
                  {service.requiredDocs.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1">
                      {service.requiredDocs.map((doc, i) => (
                        <span
                          key={i}
                          className="rounded-md bg-white border border-zinc-200 px-2 py-0.5 text-[10px] text-zinc-700"
                        >
                          {doc}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Bottom Row: Editable Fee, Turnaround, Delete Button */}
                <div className="mt-4 pt-3 border-t border-zinc-200 flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="text-zinc-500 font-semibold">Fee:</span>
                    <div className="flex items-center rounded-lg border border-zinc-200 bg-white px-2 py-1 font-mono font-bold text-zinc-900 text-xs">
                      <span>₹</span>
                      <input
                        type="number"
                        min="1"
                        value={service.price ?? ''}
                        placeholder="Set"
                        onChange={(e) => handlePriceChange(service.id, parseInt(e.target.value) || 0)}
                        className="w-14 bg-transparent outline-none pl-1 text-zinc-900 font-mono"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    {service.turnaround && (
                      <span className="text-[11px] text-zinc-500 flex items-center gap-1">
                        <Clock className="h-3 w-3 text-zinc-900" /> {service.turnaround}
                      </span>
                    )}

                    <DeleteButton label="Remove" aria-label={`Remove ${service.title} from your rate card`} onClick={() => void handleRemoveService(service.id)} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal: Custom Service Creator */}
      {showCustomModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#F7F7F7] p-4 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-lg rounded-3xl border border-zinc-200 bg-white p-6 sm:p-7 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-200 pb-3">
              <h3 className="text-base font-bold text-zinc-900 flex items-center gap-2">
                <Plus className="h-4 w-4 text-zinc-900" />
                Add Custom Service to Catalog
              </h3>
              <button
                type="button"
                onClick={() => setShowCustomModal(false)}
                className="text-zinc-500 hover:text-zinc-900 text-xs"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="space-y-3.5 text-xs">
              {/* Title */}
              <div>
                <label className="block text-zinc-700 font-semibold mb-1">Service Title *</label>
                <input
                  type="text"
                  placeholder="e.g. Police Clearance Certificate Application"
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 bg-[#F7F7F7] px-3 py-2 text-zinc-900 outline-none focus:border-zinc-300 text-xs"
                />
              </div>

              {/* Category & Fee Row */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-zinc-700 font-semibold mb-1">Category</label>
                  <select
                    value={customCategory}
                    onChange={(e) => setCustomCategory(e.target.value as any)}
                    className="w-full rounded-xl border border-zinc-200 bg-[#F7F7F7] px-3 py-2 text-zinc-900 outline-none focus:border-zinc-300 text-xs"
                  >
                    <option value="xerox">Xerox & Print Desk</option>
                    <option value="aadhaar">Aadhaar Services</option>
                    <option value="pan">PAN Card Services</option>
                    <option value="meeseva">MeeSeva / CSC Certificates</option>
                    <option value="exams">Exam Applications</option>
                    <option value="custom">Other Custom Service</option>
                  </select>
                </div>

                <div>
                  <label className="block text-zinc-700 font-semibold mb-1">Fee (₹ INR) *</label>
                  <input
                    type="number"
                    min="1"
                    value={customPrice}
                    onChange={(e) => setCustomPrice(parseInt(e.target.value) || 0)}
                    className="w-full rounded-xl border border-zinc-200 bg-[#F7F7F7] px-3 py-2 text-zinc-900 outline-none focus:border-zinc-300 font-mono text-xs"
                  />
                </div>
              </div>

              {/* Turnaround Time */}
              <div>
                <label className="block text-zinc-700 font-semibold mb-1">Turnaround Time</label>
                <select
                  value={customTurnaround}
                  onChange={(e) => setCustomTurnaround(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 bg-[#F7F7F7] px-3 py-2 text-zinc-900 outline-none focus:border-zinc-300 text-xs"
                >
                  <option value="Instant (10-15m)">Instant (10-15 mins)</option>
                  <option value="1-2 Hours">1-2 Hours</option>
                  <option value="Same Day">Same Day</option>
                  <option value="24-48 Hours">24-48 Hours</option>
                  <option value="3-5 Working Days">3-5 Working Days</option>
                </select>
              </div>

              {/* Description */}
              <div>
                <label className="block text-zinc-700 font-semibold mb-1">Description</label>
                <textarea
                  rows={2}
                  placeholder="Details of what is included in this service..."
                  value={customDescription}
                  onChange={(e) => setCustomDescription(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 bg-[#F7F7F7] px-3 py-2 text-zinc-900 outline-none focus:border-zinc-300 text-xs"
                />
              </div>

              {/* Required Documents Tags */}
              <div>
                <label className="block text-zinc-700 font-semibold mb-1">
                  Required Documents Checklist
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="e.g. Passport Photo, SSC Memo..."
                    value={customDocTag}
                    onChange={(e) => setCustomDocTag(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddDocTag())}
                    className="flex-1 rounded-xl border border-zinc-200 bg-[#F7F7F7] px-3 py-1.5 text-zinc-900 outline-none focus:border-zinc-300 text-xs"
                  />
                  <button
                    type="button"
                    onClick={handleAddDocTag}
                    className="rounded-xl bg-[#F5F5F5] px-3 py-1.5 font-bold text-zinc-900 hover:bg-[#EAEAEA] text-xs"
                  >
                    Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {customDocs.map((doc, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1 rounded-lg bg-zinc-100 border border-zinc-300 px-2 py-0.5 text-[11px] text-zinc-900"
                    >
                      {doc}
                      <button
                        type="button"
                        onClick={() => setCustomDocs(customDocs.filter((_, i) => i !== idx))}
                        className="text-zinc-900 hover:text-rose-600 ml-0.5"
                      >
                        <X className="size-4" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-zinc-200">
              <button
                type="button"
                onClick={() => setShowCustomModal(false)}
                className="rounded-xl border border-zinc-200 bg-[#F5F5F5] px-4 py-2 text-xs font-semibold text-zinc-700 hover:bg-[#EAEAEA]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleCreateCustomService}
                className="rounded-xl bg-zinc-900 px-5 py-2 text-xs font-bold text-white hover:bg-zinc-700"
              >
                Create Service
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
