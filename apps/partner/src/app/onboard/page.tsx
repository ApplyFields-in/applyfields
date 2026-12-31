'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { apiGet, getMyPartner, MAIN_WEB_URL, registerPartner, uploadPartnerFile } from '@/lib/api';
import { canUseDashboard, partnerHome, usePartnerAuth } from '@/lib/auth-context';
import { INDIA_DISTRICTS, INDIAN_STATES } from '@/lib/india-districts';
import { DistrictInput } from '@/components/district-input';
import { EMPTY_TAX, TaxFields } from '@/components/tax-details';
import type { GovServiceList, PartnerRegistrationInput, PartnerTaxInput, PartnerType } from '@applyfields/types';
import { cleanPartnerTax, MAX_SERVED_PINS, parsePinCodes, partnerTaxProblem } from '@applyfields/types/src/partner-tax';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Award,
  Building2,
  Check,
  CheckCircle2,
  FileCheck2,
  FileText,
  Fingerprint,
  Image as ImageIcon,
  LocateFixed,
  Mail,
  MapPin,
  Phone,
  Printer,
  ShieldCheck,
  UploadCloud,
  User,
} from 'lucide-react';
import { flashToast, StepsButton } from '@applyfields/ui';

const CATEGORIES: {
  id: PartnerType;
  title: string;
  desc: string;
  icon: any;
  color: string;
}[] = [
  {
    id: 'meeseva',
    title: 'MeeSeva Center',
    desc: 'State citizen certificate issuance, land records, revenue & utilities',
    icon: Building2,
    color: 'emerald',
  },
  {
    id: 'csc',
    title: 'CSC / Digital Seva',
    desc: 'Aadhaar updates, PM schemes, PAN cards & digital banking kiosks',
    icon: Fingerprint,
    color: 'teal',
  },
  {
    id: 'xerox_printing',
    title: 'Xerox & Printing Hub',
    desc: 'Document photocopy, color printouts, spiral binding & scanning',
    icon: Printer,
    color: 'cyan',
  },
  {
    id: 'browsing_centre',
    title: 'Cyber Cafe / Online Hub',
    desc: 'Internet browsing, computer workstations & student print desks',
    icon: Award,
    color: 'indigo',
  },
  {
    id: 'application_assistance',
    title: 'Job Form Assistance Desk',
    desc: 'Govt & competitive exam registration, photo resizing & admit cards',
    icon: FileCheck2,
    color: 'amber',
  },
  {
    id: 'passport_studio',
    title: 'Passport Photo Studio',
    desc: 'Instant biometric passport photos, visa photo specs & laminations',
    icon: ImageIcon,
    color: 'purple',
  },
  {
    id: 'other',
    title: 'Other Digital Facilitation',
    desc: 'General commercial services desk or multipurpose digital shop',
    icon: Building2,
    color: 'slate',
  },
];

/** Shop work that isn't a government service (those come from the live catalog). Names drive the booking intake forms. */
const SHOP_SERVICES = [
  'Xerox / photocopy',
  'Printouts (B&W / colour)',
  'Lamination',
  'Spiral / thermal binding',
  'Passport size photos',
  'Scanning & email',
  'Online form filling',
  'Typing / DTP',
];

/** One ticked service; key = catalog id, or the name for shop work. Price in rupees as typed. */
type PickedService = { name: string; service_id?: string; price: string };

// Full list of Indian states and UTs imported from @/lib/india-districts

export default function OnboardWizardPage() {
  const router = useRouter();
  const { user, partner, status, refreshSession } = usePartnerAuth();

  const [step, setStep] = useState<number>(1);
  const [submitStep, setSubmitStep] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  // If user already has a partner, redirect appropriately
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.replace('/signup?type=centre');
    } else if (status === 'verified') {
      router.push('/dashboard');
    } else if (status === 'pending_verification') {
      router.push('/under-review');
    }
  }, [status, router]);

  // Form State
  // Step 1: Owner & Business Profile
  const [businessName, setBusinessName] = useState('');
  const [ownerName, setOwnerName] = useState(user?.email?.split('@')[0] || '');
  const [phone, setPhone] = useState(user?.phone?.replace('+91', '') || '');
  const [whatsapp, setWhatsapp] = useState(user?.phone?.replace('+91', '') || '');
  const [sameAsPhone, setSameAsPhone] = useState(true);
  const [email, setEmail] = useState(user?.email || '');

  // Step 2: Category & Services
  const [category, setCategory] = useState<PartnerType>('meeseva');
  const [catalog, setCatalog] = useState<GovServiceList['items']>([]);
  const [picked, setPicked] = useState<Record<string, PickedService>>({});
  const selectedServices = Object.values(picked);

  useEffect(() => {
    void apiGet<GovServiceList>('/services').then((res) => setCatalog(res.data?.items ?? []));
  }, []);

  // Step 3: Location & GPS
  const [address, setAddress] = useState('');
  const [stateCode, setStateCode] = useState('TS');
  const [district, setDistrict] = useState('');
  const [city, setCity] = useState('');
  const [pincode, setPincode] = useState('');
  const [servedPins, setServedPins] = useState('');
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [gpsStatus, setGpsStatus] = useState<'idle' | 'locating' | 'success' | 'error'>('idle');

  // Step 4: KYC & Storefront Upload
  const [regCode, setRegCode] = useState('');
  const [certFile, setCertFile] = useState<File | null>(null);
  const certFileName = certFile?.name ?? '';
  const [storefrontFile, setStorefrontFile] = useState<File | null>(null);
  const [storefrontPreview, setStorefrontPreview] = useState<string | null>(null);
  const [ownerIdFile, setOwnerIdFile] = useState<File | null>(null);

  const [tax, setTax] = useState<PartnerTaxInput>(EMPTY_TAX);
  const cleanTax = cleanPartnerTax(tax);
  // "Skip for now" can leave these half filled: then they are not sent, and the next page asks again.
  const taxReady = partnerTaxProblem(cleanTax) === null;

  // Step 5: Terms Agreement
  const [agreeTerms, setAgreeTerms] = useState(true);

  // Auto-sync whatsapp with phone if checked
  useEffect(() => {
    if (sameAsPhone) {
      setWhatsapp(phone);
    }
  }, [phone, sameAsPhone]);

  // GPS Location Handler
  function handleDetectGps() {
    if (!navigator.geolocation) {
      setGpsStatus('error');
      setError('Geolocation is not supported by your browser.');
      return;
    }

    setGpsStatus('locating');
    setError(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLatitude(Number(pos.coords.latitude.toFixed(6)));
        setLongitude(Number(pos.coords.longitude.toFixed(6)));
        setGpsStatus('success');
      },
      (err) => {
        console.warn('GPS error:', err);
        setGpsStatus('error');
        setError('Could not get your location. Allow location access and try again, or continue with the address only.');
      },
      { timeout: 10000, enableHighAccuracy: true },
    );
  }

  function toggleService(key: string, svc: Omit<PickedService, 'price'>) {
    setPicked((prev) => {
      const next = { ...prev };
      if (next[key]) delete next[key];
      else next[key] = { ...svc, price: '' };
      return next;
    });
  }

  function setPrice(key: string, price: string) {
    setPicked((prev) => ({ ...prev, [key]: { ...prev[key], price } }));
  }

  function handleFileDrop(e: React.ChangeEvent<HTMLInputElement>, type: 'cert' | 'storefront') {
    const file = e.target.files?.[0];
    if (!file) return;

    if (type === 'cert') {
      setCertFile(file);
    } else {
      setStorefrontFile(file);
      setStorefrontPreview(URL.createObjectURL(file));
    }
  }

  // Next Step validation
  function validateStep(s: number): boolean {
    setError(null);
    if (s === 1) {
      if (!businessName.trim() || businessName.trim().length < 2) {
        setError('Please enter your Center / Business name.');
        return false;
      }
      if (!ownerName.trim()) {
        setError('Please enter the owner full name.');
        return false;
      }
      if (!phone.trim() || phone.trim().length < 10) {
        setError('Please enter a valid 10-digit mobile number.');
        return false;
      }
      return true;
    }

    if (s === 2) {
      if (!category) {
        setError('Please select your center type.');
        return false;
      }
      if (selectedServices.length === 0) {
        setError('Please select at least one service offered at your center.');
        return false;
      }
      const badPrice = selectedServices.find((p) => p.price.trim() && !(Number(p.price) >= 0));
      if (badPrice) {
        setError(`Enter the price for "${badPrice.name}" as a number of rupees, or leave it empty.`);
        return false;
      }
      return true;
    }

    if (s === 3) {
      if (!address.trim() || address.trim().length < 5) {
        setError('Please enter your shop full physical street address.');
        return false;
      }
      if (!district.trim() || !city.trim()) {
        setError('Please enter your district and mandal/city.');
        return false;
      }
      if (!/^[1-9][0-9]{5}$/.test(pincode.trim())) {
        setError('Please enter a valid 6-digit Indian PIN code.');
        return false;
      }
      const served = parsePinCodes(servedPins);
      if (!served || served.length > MAX_SERVED_PINS) {
        setError(`Other PIN codes you serve: enter up to ${MAX_SERVED_PINS} six-digit PIN codes with commas between them.`);
        return false;
      }
      return true;
    }

    if (s === 4) {
      if (!regCode.trim()) {
        setError('Please enter your Center Registration / License code.');
        return false;
      }
      // Staff can't approve a centre without all three (API: REQUIRED_CENTRE_DOCUMENTS).
      if (!certFile || !storefrontFile || !ownerIdFile) {
        setError('Upload all three: your licence, a shop-front photo, and the owner Aadhaar or PAN.');
        return false;
      }
      const taxProblem = partnerTaxProblem(cleanTax);
      if (taxProblem) {
        setError(taxProblem);
        return false;
      }
      return true;
    }

    return true;
  }

  function nextStep() {
    if (validateStep(step)) {
      setStep((prev) => Math.min(prev + 1, 5));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function prevStep() {
    setError(null);
    setStep((prev) => Math.max(prev - 1, 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Final Submission
  // The submit button shows these as they really happen; the documents step only exists when files were picked.
  const hasFiles = Boolean(certFile || storefrontFile || ownerIdFile);
  const submitSteps = ['Saving your centre', ...(hasFiles ? ['Sending your documents'] : []), 'Opening your desk'];

  async function handleSubmit() {
    if (!agreeTerms) {
      setError('Please agree to the ApplyFields Partner Terms before submitting.');
      return;
    }

    setSubmitStep(0);
    setError(null);

    try {
      // 2. Register partner record
      const formattedPhone = phone.startsWith('+91') ? phone : `+91${phone}`;
      const formattedWhatsapp = whatsapp.startsWith('+91') ? whatsapp : `+91${whatsapp}`;

      const payload: PartnerRegistrationInput = {
        business_name: businessName.trim(),
        type: category,
        owner_name: ownerName.trim(),
        phone: formattedPhone,
        whatsapp: formattedWhatsapp,
        email: email.trim() || undefined,
        address: address.trim(),
        state_code: stateCode.toUpperCase(),
        district: district.trim(),
        city: city.trim(),
        pincode: pincode.trim(),
        latitude: latitude ?? undefined,
        longitude: longitude ?? undefined,
        service_areas: parsePinCodes(servedPins) ?? [],
        tax: taxReady ? cleanTax : undefined,
        description: regCode.trim() ? `Registration / licence no: ${regCode.trim()}` : undefined,
        services: selectedServices.map((p) => ({
          name: p.name,
          service_id: p.service_id,
          charge_paise: p.price.trim() ? Math.round(Number(p.price) * 100) : undefined,
        })),
      };

      const res = await registerPartner(payload);

      if (res.error || !res.data) {
        setError(res.error || 'Failed to submit partner application. Please try again.');
        setSubmitStep(null);
        return;
      }

      // 3. Upload the KYC files (staff can't approve without them). A failed one can be re-uploaded on the next page.
      if (hasFiles) setSubmitStep(1);
      const uploads = await Promise.all([
        certFile ? uploadPartnerFile('trade_license', certFile) : null,
        storefrontFile ? uploadPartnerFile('kiosk_photo', storefrontFile) : null,
        ownerIdFile ? uploadPartnerFile('owner_id', ownerIdFile) : null,
      ]);
      if (uploads.some((u) => u?.error)) {
        flashToast('Some documents did not upload. Please upload them again on the next page.');
      }

      // 4. Refresh session. All KYC in → dashboard (under review); skipped → under-review to finish it.
      setSubmitStep(submitSteps.length - 1);
      await refreshSession();
      const me = await getMyPartner();
      setSubmitStep(submitSteps.length);
      flashToast(
        me.data && canUseDashboard(me.data)
          ? 'Application submitted. Set up your centre while we review it.'
          : 'Centre saved. Upload your documents to finish verification.',
      );
      router.push(me.data ? partnerHome(me.data) : '/under-review');
    } catch (err: any) {
      setError(err?.message || 'An unexpected error occurred during submission.');
      setSubmitStep(null);
    }
  }

  return (
    <div className="min-h-screen bg-[#f5f5f5] text-[#18181b] selection:bg-[#a1a1aa] selection:text-[#18181b]">
      {/* Header */}
      <header className="border-b border-[#e4e4e7] bg-white backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-4">
            <Link href="/" className="flex items-center gap-2" aria-label="ApplyFields Partners home">
              <Image src="/logo-mark.png" alt="" width={32} height={32} className="size-8 object-contain" />
              <span className="hidden text-base font-black tracking-tight text-[#18181b] sm:inline">
                ApplyFields <span className="font-semibold text-[#52525b]">Partners</span>
              </span>
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 border-l border-[#e4e4e7] pl-4 text-xs font-semibold text-[#52525b] hover:text-[#18181b] transition"
            >
              <ArrowLeft className="h-4 w-4" /> Cancel
            </Link>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-[#52525b]">Step {step} of 5</span>
            <div className="h-2 w-28 overflow-hidden rounded-full bg-[#f4f4f5]">
              <div
                className="h-full bg-[#18181b] transition-all duration-300"
                style={{ width: `${(step / 5) * 100}%` }}
              />
            </div>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:py-12">
        {/* Step Indicator Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between text-xs font-semibold">
            <div
              className={`flex items-center gap-1.5 ${
                step >= 1 ? 'text-[#18181b]' : 'text-[#71717a]'
              }`}
            >
              <span className="flex h-5 w-5 items-center justify-center rounded-full border border-current text-[11px]">
                1
              </span>
              <span className="hidden sm:inline">Owner & Center</span>
            </div>
            <div className="h-px flex-1 bg-[#f4f4f5] mx-3" />
            <div
              className={`flex items-center gap-1.5 ${
                step >= 2 ? 'text-[#18181b]' : 'text-[#71717a]'
              }`}
            >
              <span className="flex h-5 w-5 items-center justify-center rounded-full border border-current text-[11px]">
                2
              </span>
              <span className="hidden sm:inline">Category & Services</span>
            </div>
            <div className="h-px flex-1 bg-[#f4f4f5] mx-3" />
            <div
              className={`flex items-center gap-1.5 ${
                step >= 3 ? 'text-[#18181b]' : 'text-[#71717a]'
              }`}
            >
              <span className="flex h-5 w-5 items-center justify-center rounded-full border border-current text-[11px]">
                3
              </span>
              <span className="hidden sm:inline">Address & GPS</span>
            </div>
            <div className="h-px flex-1 bg-[#f4f4f5] mx-3" />
            <div
              className={`flex items-center gap-1.5 ${
                step >= 4 ? 'text-[#18181b]' : 'text-[#71717a]'
              }`}
            >
              <span className="flex h-5 w-5 items-center justify-center rounded-full border border-current text-[11px]">
                4
              </span>
              <span className="hidden sm:inline">KYC & Storefront</span>
            </div>
            <div className="h-px flex-1 bg-[#f4f4f5] mx-3" />
            <div
              className={`flex items-center gap-1.5 ${
                step >= 5 ? 'text-[#18181b]' : 'text-[#71717a]'
              }`}
            >
              <span className="flex h-5 w-5 items-center justify-center rounded-full border border-current text-[11px]">
                5
              </span>
              <span className="hidden sm:inline">Review & Submit</span>
            </div>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-6 flex items-center gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs font-medium text-rose-700">
            <AlertCircle className="h-5 w-5 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="rounded-2xl border border-[#e4e4e7] bg-white p-6 sm:p-8 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_32px_-16px_rgba(0,0,0,0.18)] backdrop-blur-xl">
          {/* STEP 1: Basic Info */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold text-[#18181b]">Owner & Business Profile</h2>
                <p className="mt-1 text-xs text-[#52525b]">
                  Enter your official center title and contact information for verification and citizen communication.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#3f3f46]">
                    Center / Shop Full Name *
                  </label>
                  <div className="relative mt-1">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-[#71717a]">
                      <Building2 className="h-4 w-4" />
                    </div>
                    <input
                      type="text"
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      placeholder="e.g. Sri Balaji MeeSeva & Xerox Centre"
                      className="block w-full rounded-xl border border-[#d4d4d8] bg-white pl-10 pr-4 py-2.5 text-sm text-[#18181b] placeholder-[#71717a] focus:border-[#18181b] focus:outline-none focus:ring-1 focus:ring-[#18181b]/20"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#3f3f46]">
                    Owner / Manager Full Name *
                  </label>
                  <div className="relative mt-1">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-[#71717a]">
                      <User className="h-4 w-4" />
                    </div>
                    <input
                      type="text"
                      value={ownerName}
                      onChange={(e) => setOwnerName(e.target.value)}
                      placeholder="e.g. Ramesh Kumar"
                      className="block w-full rounded-xl border border-[#d4d4d8] bg-white pl-10 pr-4 py-2.5 text-sm text-[#18181b] placeholder-[#71717a] focus:border-[#18181b] focus:outline-none focus:ring-1 focus:ring-[#18181b]/20"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#3f3f46]">
                    Mobile Phone (+91) *
                  </label>
                  <div className="relative mt-1">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-[#71717a]">
                      <Phone className="h-4 w-4" />
                    </div>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="10-digit mobile number"
                      maxLength={10}
                      className="block w-full rounded-xl border border-[#d4d4d8] bg-white pl-10 pr-4 py-2.5 text-sm text-[#18181b] placeholder-[#71717a] focus:border-[#18181b] focus:outline-none focus:ring-1 focus:ring-[#18181b]/20"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-semibold text-[#3f3f46]">
                      WhatsApp Business Number
                    </label>
                    <label className="flex items-center gap-1.5 text-[11px] text-[#52525b] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={sameAsPhone}
                        onChange={(e) => setSameAsPhone(e.target.checked)}
                        className="rounded border-[#d4d4d8] text-[#18181b] focus:ring-[#18181b]/20"
                      />
                      Same as phone
                    </label>
                  </div>
                  <div className="relative mt-1">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-[#71717a]">
                      <Phone className="h-4 w-4" />
                    </div>
                    <input
                      type="tel"
                      disabled={sameAsPhone}
                      value={whatsapp}
                      onChange={(e) => setWhatsapp(e.target.value)}
                      placeholder="WhatsApp number"
                      className="block w-full rounded-xl border border-[#d4d4d8] bg-white pl-10 pr-4 py-2.5 text-sm text-[#18181b] placeholder-[#71717a] focus:border-[#18181b] focus:outline-none focus:ring-1 focus:ring-[#18181b]/20 disabled:opacity-50"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#3f3f46]">
                    Business Email
                  </label>
                  <div className="relative mt-1">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-[#71717a]">
                      <Mail className="h-4 w-4" />
                    </div>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="center@gmail.com"
                      className="block w-full rounded-xl border border-[#d4d4d8] bg-white pl-10 pr-4 py-2.5 text-sm text-[#18181b] placeholder-[#71717a] focus:border-[#18181b] focus:outline-none focus:ring-1 focus:ring-[#18181b]/20"
                    />
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* STEP 2: Category & Services */}
          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold text-[#18181b]">Hub Type & Service Menu</h2>
                <p className="mt-1 text-xs text-[#52525b]">
                  Select your primary operating classification and the main services you fulfill for citizens.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {CATEGORIES.map((cat) => {
                  const Icon = cat.icon;
                  const isSelected = category === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCategory(cat.id)}
                      className={`flex items-start gap-3.5 rounded-xl border p-4 text-left transition ${
                        isSelected
                          ? 'border-[#18181b] bg-[#18181b]/10 ring-1 ring-[#18181b]'
                          : 'border-[#e4e4e7] bg-[#fafafa] hover:border-[#d4d4d8] hover:bg-[#f4f4f5]'
                      }`}
                    >
                      <div
                        className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg ${
                          isSelected
                            ? 'bg-[#18181b] text-white font-bold'
                            : 'bg-[#dfe7f1] text-[#3f3f46]'
                        }`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-bold text-[#18181b]">{cat.title}</span>
                          {isSelected && <Check className="h-4 w-4 text-[#18181b]" />}
                        </div>
                        <p className="mt-1 text-xs text-[#52525b] leading-relaxed">{cat.desc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="pt-4 border-t border-[#e4e4e7] space-y-4">
                <div>
                  <h3 className="text-xs font-semibold text-[#3f3f46]">Services you offer</h3>
                  <p className="text-[11px] text-[#52525b]">
                    Tick everything you do. Add your price now or later from your dashboard; citizens can book a
                    service online once it has a price.
                  </p>
                </div>
                {[
                  {
                    title: 'Government services',
                    rows: catalog.map((c) => ({ key: c.id, name: c.name, service_id: c.id as string | undefined })),
                  },
                  { title: 'Shop services', rows: SHOP_SERVICES.map((n) => ({ key: n, name: n, service_id: undefined })) },
                ].map((group) => (
                  <fieldset key={group.title}>
                    <legend className="mb-2 text-[11px] font-bold text-[#52525b]">
                      {group.title}
                    </legend>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {group.rows.map((row) => {
                        const sel = picked[row.key];
                        return (
                          <div
                            key={row.key}
                            className={`rounded-xl border px-3.5 py-2.5 text-xs transition ${
                              sel ? 'border-[#18181b]/40 bg-[#18181b]/10' : 'border-[#e4e4e7] bg-[#fafafa]'
                            }`}
                          >
                            <label className="flex cursor-pointer items-center gap-2.5 font-medium text-[#3f3f46]">
                              <input
                                type="checkbox"
                                checked={Boolean(sel)}
                                onChange={() => toggleService(row.key, { name: row.name, service_id: row.service_id })}
                                className="size-4 rounded border-[#d4d4d8] text-[#18181b] focus:ring-[#18181b]/20"
                              />
                              <span>{row.name}</span>
                            </label>
                            {sel && (
                              <label className="mt-2 flex items-center gap-2 pl-6 text-[11px] text-[#52525b]">
                                Price ₹
                                <input
                                  type="number"
                                  inputMode="decimal"
                                  min={0}
                                  value={sel.price}
                                  onChange={(e) => setPrice(row.key, e.target.value)}
                                  placeholder="optional"
                                  className="w-24 rounded-lg border border-[#d4d4d8] bg-white px-2 py-1 text-xs text-[#18181b] focus:border-[#18181b] focus:outline-none"
                                />
                              </label>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </fieldset>
                ))}
              </div>
            </div>
          )}

          {/* STEP 3: Location & GPS Pinpoint */}
          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold text-[#18181b]">Center Location & GPS Geolocation</h2>
                <p className="mt-1 text-xs text-[#52525b]">
                  Citizens on <span className="font-mono text-[#18181b]">service.applyfields.com</span> discover centers closest to them. GPS pinpointing maximizes your footfall.
                </p>
              </div>

              {/* GPS Detection Box */}
              <div className="rounded-2xl border border-zinc-200 bg-[#fafafa] p-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 font-bold text-[#18181b] text-sm">
                      <MapPin className="h-4 w-4" /> Center GPS Coordinates
                    </div>
                    <p className="mt-1 text-xs text-[#3f3f46]">
                      Detect your current browser GPS location or use auto-detected coordinates.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleDetectGps}
                    disabled={gpsStatus === 'locating'}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#18181b] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#3f3f46] transition"
                  >
                    <LocateFixed className="h-4 w-4" />
                    {gpsStatus === 'locating' ? 'Detecting GPS...' : 'Use Current GPS Pin'}
                  </button>
                </div>

                {latitude && longitude ? (
                  <div className="mt-4 flex flex-wrap items-center gap-3 pt-3 border-t border-[#18181b]/25 text-xs">
                    <span className="rounded-md bg-[#18181b]/15 px-2.5 py-1 font-mono font-bold text-[#18181b]">
                      LAT: {latitude}
                    </span>
                    <span className="rounded-md bg-[#18181b]/15 px-2.5 py-1 font-mono font-bold text-[#18181b]">
                      LNG: {longitude}
                    </span>
                    <span className="flex items-center gap-1 text-[#18181b] font-semibold">
                      <CheckCircle2 className="h-3.5 w-3.5" /> GPS Accuracy Confirmed
                    </span>
                  </div>
                ) : (
                  <div className="mt-3 text-xs text-[#52525b]">
                    No GPS captured yet. Click &ldquo;Use Current GPS Pin&rdquo; to calibrate.
                  </div>
                )}
              </div>

              {/* Physical Address Fields */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#3f3f46]">
                    Physical Address (Shop No., Building, Street, Landmark) *
                  </label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="e.g. Shop #12, Ground Floor, Opp. Metro Pillar 1042"
                    className="mt-1 block w-full rounded-xl border border-[#d4d4d8] bg-white px-4 py-2.5 text-sm text-[#18181b] placeholder-[#71717a] focus:border-[#18181b] focus:outline-none focus:ring-1 focus:ring-[#18181b]/20"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#3f3f46]">
                    State *
                  </label>
                  <select
                    value={stateCode}
                    onChange={(e) => {
                      const next = e.target.value;
                      setStateCode(next);
                      const valid = (INDIA_DISTRICTS[next] ?? []).some(
                        (d) => d.toLowerCase() === district.trim().toLowerCase(),
                      );
                      if (!valid) setDistrict('');
                    }}
                    className="mt-1 block w-full rounded-xl border border-[#d4d4d8] bg-white px-4 py-2.5 text-sm text-[#18181b] focus:border-[#18181b] focus:outline-none focus:ring-1 focus:ring-[#18181b]/20"
                  >
                    {INDIAN_STATES.map((st) => (
                      <option key={st.code} value={st.code}>
                        {st.name} ({st.code})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#3f3f46]">
                    District *
                  </label>
                  <DistrictInput
                    stateCode={stateCode}
                    value={district}
                    onChange={setDistrict}
                    required
                    className="mt-1 block w-full rounded-xl border border-[#d4d4d8] bg-white px-4 py-2.5 text-sm text-[#18181b] placeholder-[#71717a] focus:border-[#18181b] focus:outline-none focus:ring-1 focus:ring-[#18181b]/20"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#3f3f46]">
                    City / Mandal / Town *
                  </label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g. Ameerpet"
                    className="mt-1 block w-full rounded-xl border border-[#d4d4d8] bg-white px-4 py-2.5 text-sm text-[#18181b] placeholder-[#71717a] focus:border-[#18181b] focus:outline-none focus:ring-1 focus:ring-[#18181b]/20"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#3f3f46]">
                    6-Digit Postal PIN Code *
                  </label>
                  <input
                    type="text"
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    placeholder="500016"
                    maxLength={6}
                    className="mt-1 block w-full rounded-xl border border-[#d4d4d8] bg-white px-4 py-2.5 text-sm font-mono text-[#18181b] placeholder-[#71717a] focus:border-[#18181b] focus:outline-none focus:ring-1 focus:ring-[#18181b]/20"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="served-pins" className="block text-xs font-semibold text-[#3f3f46]">
                    Other PIN codes you serve (optional)
                  </label>
                  <input
                    id="served-pins"
                    type="text"
                    value={servedPins}
                    onChange={(e) => setServedPins(e.target.value)}
                    placeholder="500038, 500072"
                    className="mt-1 block w-full rounded-xl border border-[#d4d4d8] bg-white px-4 py-2.5 text-sm font-mono text-[#18181b] placeholder-[#71717a] focus:border-[#18181b] focus:outline-none focus:ring-1 focus:ring-[#18181b]/20"
                  />
                  <p className="mt-1 text-[11px] text-[#71717a]">People searching these PIN codes will find your centre too.</p>
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: KYC & Storefront Upload */}
          {step === 4 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold text-[#18181b]">KYC Verification & Storefront Upload</h2>
                <p className="mt-1 text-xs text-[#52525b]">
                  Government Center Registration Code, License document, and a photo of your shop exterior front board.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#3f3f46]">
                  Center Registration / License Code *
                </label>
                <p className="text-[11px] text-[#71717a]">
                  CSC VLE ID, MeeSeva Center ID, Trade License, or Shop & Establishment Certificate Number.
                </p>
                <input
                  type="text"
                  value={regCode}
                  onChange={(e) => setRegCode(e.target.value)}
                  placeholder="e.g. CSC-VLE-849201"
                  className="mt-1 block w-full rounded-xl border border-[#d4d4d8] bg-white px-4 py-2.5 text-sm font-mono text-[#18181b] placeholder-[#71717a] focus:border-[#18181b] focus:outline-none focus:ring-1 focus:ring-[#18181b]/20"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {/* Registration Certificate Upload */}
                <div className="rounded-xl border border-dashed border-[#d4d4d8] bg-[#fafafa] p-5 text-center">
                  <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-lg bg-[#18181b]/10 text-[#18181b]">
                    <FileText className="h-5 w-5" />
                  </div>
                  <h3 className="mt-2 text-xs font-bold text-[#18181b]">License Certificate (PDF/JPG) *</h3>
                  <p className="mt-1 text-[11px] text-[#52525b]">
                    MeeSeva / CSC certificate or Trade license
                  </p>
                  <div className="mt-3">
                    <label className="inline-flex items-center gap-1.5 rounded-lg bg-[#f4f4f5] px-3 py-1.5 text-xs font-semibold text-[#18181b] hover:bg-[#e4e4e7] cursor-pointer">
                      <UploadCloud className="h-3.5 w-3.5" /> Browse File
                      <input
                        type="file"
                        className="hidden"
                        accept=".pdf,.png,.jpg,.jpeg"
                        onChange={(e) => handleFileDrop(e, 'cert')}
                      />
                    </label>
                  </div>
                  {certFileName && (
                    <div className="mt-2 text-[11px] text-[#18181b] font-medium truncate flex items-center gap-1">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                      <span>{certFileName}</span>
                    </div>
                  )}
                </div>

                {/* Storefront Exterior Board Photo */}
                <div className="rounded-xl border border-dashed border-[#d4d4d8] bg-[#fafafa] p-5 text-center">
                  <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-lg bg-zinc-100 text-[#18181b]">
                    <ImageIcon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-2 text-xs font-bold text-[#18181b]">Storefront Board Photo *</h3>
                  <p className="mt-1 text-[11px] text-[#52525b]">
                    Exterior view showing your center name board
                  </p>
                  <div className="mt-3">
                    <label className="inline-flex items-center gap-1.5 rounded-lg bg-[#f4f4f5] px-3 py-1.5 text-xs font-semibold text-[#18181b] hover:bg-[#e4e4e7] cursor-pointer">
                      <UploadCloud className="h-3.5 w-3.5" /> Choose Image
                      <input
                        type="file"
                        className="hidden"
                        accept="image/*"
                        onChange={(e) => handleFileDrop(e, 'storefront')}
                      />
                    </label>
                  </div>
                  {storefrontPreview && (
                    <div className="mt-2 flex items-center justify-center gap-1.5 text-[11px] text-[#18181b] font-medium">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                      <span>Storefront image attached</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Owner ID */}
              <div className="rounded-xl border border-dashed border-[#d4d4d8] bg-[#fafafa] p-5 text-center">
                <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-lg bg-[#18181b]/10 text-[#18181b]">
                  <Fingerprint className="h-5 w-5" />
                </div>
                <h3 className="mt-2 text-xs font-bold text-[#18181b]">Owner Aadhaar or PAN *</h3>
                <p className="mt-1 text-[11px] text-[#52525b]">Photo or PDF. On Aadhaar, cover the first 8 digits.</p>
                <label className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-[#f4f4f5] px-3 py-1.5 text-xs font-semibold text-[#18181b] hover:bg-[#e4e4e7] cursor-pointer">
                  <UploadCloud className="h-3.5 w-3.5" /> Choose File
                  <input
                    type="file"
                    className="hidden"
                    accept=".pdf,.png,.jpg,.jpeg,.webp"
                    onChange={(e) => setOwnerIdFile(e.target.files?.[0] ?? null)}
                  />
                </label>
                {ownerIdFile && (
                  <div className="mt-2 flex items-center justify-center gap-1 text-[11px] font-medium text-[#18181b]">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{ownerIdFile.name}</span>
                  </div>
                )}
              </div>

              {storefrontPreview && (
                <div className="rounded-xl border border-[#e4e4e7] bg-white p-3">
                  <div className="text-[11px] font-semibold text-[#52525b] mb-2">Storefront Preview:</div>
                  <img
                    src={storefrontPreview}
                    alt="Storefront Preview"
                    className="h-32 w-full object-cover rounded-lg border border-[#e4e4e7]"
                  />
                </div>
              )}

              <div className="space-y-4 border-t border-[#e4e4e7] pt-6">
                <div>
                  <h3 className="text-sm font-bold text-[#18181b]">Tax and bank details</h3>
                  <p className="mt-1 text-xs text-[#52525b]">
                    Used to work out tax and pay you. Citizens never see this. Your account number is stored encrypted.
                  </p>
                </div>
                <TaxFields value={tax} onChange={setTax} />
              </div>
            </div>
          )}

          {/* STEP 5: Review & Submit */}
          {step === 5 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold text-[#18181b]">Review Center Application</h2>
                <p className="mt-1 text-xs text-[#52525b]">
                  Please confirm your center details before submitting to the ApplyFields verification desk.
                </p>
              </div>

              <div className="rounded-xl border border-[#e4e4e7] bg-[#fafafa] p-5 space-y-4 text-xs">
                <div className="grid grid-cols-2 gap-3 pb-3 border-b border-[#e4e4e7]">
                  <div>
                    <span className="text-[#52525b]">Center Name:</span>
                    <div className="font-bold text-[#18181b] text-sm mt-0.5">{businessName}</div>
                  </div>
                  <div>
                    <span className="text-[#52525b]">Center Type:</span>
                    <div className="font-bold text-[#18181b] mt-0.5">
                      {category.replace('_', ' ')}
                    </div>
                  </div>
                  <div>
                    <span className="text-[#52525b]">Owner / Manager:</span>
                    <div className="font-semibold text-[#18181b] mt-0.5">{ownerName}</div>
                  </div>
                  <div>
                    <span className="text-[#52525b]">Contact Mobile:</span>
                    <div className="font-semibold text-[#18181b] mt-0.5">+91 {phone}</div>
                  </div>
                </div>

                <div className="pb-3 border-b border-[#e4e4e7]">
                  <span className="text-[#52525b]">Physical Location & GPS:</span>
                  <div className="font-medium text-[#18181b] mt-0.5">
                    {address}, {city}, {district}, {stateCode} - {pincode}
                  </div>
                  {servedPins.trim() && (
                    <div className="mt-1 text-[#3f3f46]">Also serves: {(parsePinCodes(servedPins) ?? []).join(', ')}</div>
                  )}
                  {latitude && longitude && (
                    <div className="mt-1.5 flex items-center gap-2 text-[#18181b] text-[11px] font-mono">
                      <MapPin className="h-3.5 w-3.5" /> LAT: {latitude}, LNG: {longitude}
                    </div>
                  )}
                </div>

                <div className="pb-3 border-b border-[#e4e4e7]">
                  <span className="text-[#52525b]">Services Offered ({selectedServices.length}):</span>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {selectedServices.map((p) => (
                      <span
                        key={p.service_id ?? p.name}
                        className="rounded-md bg-[#f4f4f5] px-2.5 py-1 text-[11px] text-[#18181b] font-medium"
                      >
                        {p.name}
                        {p.price.trim() ? ` · ₹${p.price}` : ''}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="text-[#52525b]">KYC License Code:</span>
                  <div className="font-mono text-[#18181b] font-bold mt-0.5">{regCode || 'Add later'}</div>
                </div>

                <div className="border-t border-[#e4e4e7] pt-3">
                  <span className="text-[#52525b]">Tax and bank details:</span>
                  <div className="mt-0.5 font-semibold text-[#18181b]">
                    {taxReady
                      ? `PAN ${cleanTax.pan}, ${cleanTax.gstin ? `GSTIN ${cleanTax.gstin}` : 'not registered for GST'}, bank account ending ${cleanTax.bank_account?.slice(-4)}`
                      : 'Add later'}
                  </div>
                </div>
              </div>

              {/* Agreement */}
              <label className="flex items-start gap-3 rounded-xl border border-[#e4e4e7] bg-white p-4 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={agreeTerms}
                  onChange={(e) => setAgreeTerms(e.target.checked)}
                  className="mt-0.5 rounded border-[#d4d4d8] text-[#18181b] focus:ring-[#18181b]/20"
                />
                <span className="text-[#3f3f46] leading-relaxed">
                  I solemnly declare that all information, registration credentials, and storefront documents provided are genuine and belong to my establishment. I agree to the ApplyFields{' '}
                  <a href={`${MAIN_WEB_URL}/partner-terms`} target="_blank" rel="noopener noreferrer" className="font-semibold underline">Partner Terms</a>.
                </span>
              </label>
            </div>
          )}

          {/* Stepper Navigation Buttons */}
          <div className="mt-8 flex items-center justify-between border-t border-[#e4e4e7] pt-6">
            {step > 1 ? (
              <button
                type="button"
                onClick={prevStep}
                disabled={submitStep !== null}
                className="inline-flex items-center gap-2 rounded-xl border border-[#d4d4d8] bg-[#f4f4f5] px-5 py-2.5 text-xs font-semibold text-[#3f3f46] hover:bg-[#e4e4e7] hover:text-[#18181b] transition"
              >
                <ArrowLeft className="h-4 w-4" /> Previous
              </button>
            ) : (
              <div />
            )}

            {step < 5 ? (
              <div className="flex items-center gap-3">
                {/* KYC can wait: the dashboard opens once all documents are in (under-review page). */}
                {step === 4 && (
                  <button
                    type="button"
                    onClick={() => {
                      setError(null);
                      setStep(5);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="text-xs font-semibold text-[#52525b] underline hover:text-[#18181b]"
                  >
                    Skip for now
                  </button>
                )}
                <button
                  type="button"
                  onClick={nextStep}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#18181b] px-6 py-2.5 text-xs font-bold text-white hover:bg-[#3f3f46] transition"
                >
                  Continue <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <StepsButton
                onClick={handleSubmit}
                steps={submitSteps}
                step={submitStep}
                doneLabel="Submitted"
                className="rounded-xl bg-[#18181b] px-8 py-3 text-sm font-bold text-white shadow-lg shadow-[#18181b]/20 transition hover:bg-[#3f3f46]"
              >
                Submit Center Application
                <Check className="h-4 w-4" />
              </StepsButton>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
