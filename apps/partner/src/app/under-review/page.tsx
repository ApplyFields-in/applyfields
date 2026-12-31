'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { KycDocuments } from '@/components/kyc-documents';
import { TaxDetailsCard } from '@/components/tax-details';
import { RejectedNotice } from '@/components/rejected-notice';
import { NotifyMeButton } from '@/components/notify-me-button';
import { canUseDashboard, partnerHome, usePartnerAuth } from '@/lib/auth-context';
import { kycSubmitted } from '@applyfields/types/src/partner-documents';
import {
  AlertCircle,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileCheck2,
  HelpCircle,
  LogOut,
  MapPin,
  MessageSquare,
  Phone,
  RefreshCw,
  ShieldAlert,
  Zap,
} from 'lucide-react';

export default function UnderReviewPage() {
  const router = useRouter();
  const { status, user, partner, refreshSession, logout } = usePartnerAuth();
  const [refreshing, setRefreshing] = useState(false);
  // Skipped KYC at sign-up: this page is where they finish it.
  const docsNeeded = !!partner && partner.verification_status === 'pending' && !kycSubmitted(partner);

  // KYC sent (or approved) → the dashboard. Uploading the last file here moves them on.
  useEffect(() => {
    if (status === 'unauthenticated') router.replace('/login');
    else if (status === 'authenticated_no_partner') router.replace('/onboard');
    else if (partner && canUseDashboard(partner)) router.push(partnerHome(partner));
  }, [status, partner, router]);

  async function handleRefresh() {
    setRefreshing(true);
    await refreshSession();
    setTimeout(() => setRefreshing(false), 500);
  }

  if (!partner) return null;

  return (
    <div className="min-h-screen bg-[#f5f5f5] text-[#18181b] selection:bg-[#a1a1aa] selection:text-[#18181b]">
      {/* Header */}
      <header className="border-b border-[#e4e4e7] bg-white backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#18181b]">
              <Zap className="size-4 text-white fill-white" />
            </div>
            <div>
              <span className="text-sm font-bold text-[#18181b]">ApplyFields Partner Network</span>
              <p className="text-[10px] text-[#52525b]">KYC Verification Gate</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleRefresh}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#d4d4d8] bg-white px-3 py-1.5 text-xs font-semibold text-[#3f3f46] hover:text-[#18181b] transition"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              {refreshing ? 'Checking...' : 'Check Status'}
            </button>

            <button
              type="button"
              onClick={() => logout().then(() => router.push('/login'))}
              className="inline-flex items-center gap-1.5 text-xs text-[#52525b] hover:text-rose-600 transition"
            >
              <LogOut className="h-3.5 w-3.5" /> Sign Out
            </button>
          </div>
        </div>
      </header>

      {/* Main Holding Card */}
      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <div className="rounded-3xl border border-[#e4e4e7] bg-white p-6 sm:p-10 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_32px_-16px_rgba(0,0,0,0.18)] backdrop-blur-xl">
          {partner && <RejectedNotice partner={partner} />}
          <NotifyMeButton />
          {/* Status Badge */}
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-700 border border-amber-500/20">
              <Clock className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-bold text-[#18181b]">
                  {docsNeeded ? 'Finish your verification' : 'Application Under Review'}
                </h1>
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800 border border-amber-200">
                  {docsNeeded ? 'Documents needed' : 'Verification Pending'}
                </span>
              </div>
              <p className="text-xs text-[#52525b] mt-0.5">
                {docsNeeded
                  ? 'Upload the documents below. Your dashboard opens as soon as they are in; citizens see your centre after staff approve it.'
                  : 'ApplyFields staff verification officers are inspecting your registration credentials.'}
              </p>
            </div>
          </div>

          {/* Timeline tracker */}
          <div className="mt-8 rounded-2xl border border-[#e4e4e7] bg-[#f5f5f5] p-6">
            <h2 className="text-xs font-bold text-[#52525b] mb-4">
              Live Review Progress
            </h2>

            <div className="space-y-6">
              {/* Step 1 */}
              <div className="flex items-start gap-3.5">
                <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-[#18181b] text-white font-bold text-xs">
                  <CheckCircle2 className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-sm font-bold text-[#18181b]">Center Profile Submitted</div>
                  <p className="text-xs text-[#52525b] mt-0.5">
                    Basic details, center classification, and GPS coordinates successfully logged.
                  </p>
                </div>
              </div>

              {/* Step 2 */}
              <div className="flex items-start gap-3.5">
                <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-700 font-bold text-xs ring-2 ring-amber-500/40">
                  <Clock className="h-4 w-4 animate-spin" />
                </div>
                <div>
                  <div className="text-sm font-bold text-amber-800">
                    KYC & Trade License Document Audit
                  </div>
                  <p className="text-xs text-[#52525b] mt-0.5">
                    Verifying official center ID code and storefront exterior photo matching state records.
                  </p>
                </div>
              </div>

              {/* Step 3 */}
              <div className="flex items-start gap-3.5 opacity-60">
                <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-[#f4f4f5] text-[#52525b] font-bold text-xs">
                  3
                </div>
                <div>
                  <div className="text-sm font-bold text-[#3f3f46]">Geographic Desk Approval</div>
                  <p className="text-xs text-[#71717a] mt-0.5">
                    Admin regional desk in <span className="text-[#3f3f46]">{partner?.district || 'your district'}</span> checks proximity radius.
                  </p>
                </div>
              </div>

              {/* Step 4 */}
              <div className="flex items-start gap-3.5 opacity-60">
                <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-[#f4f4f5] text-[#52525b] font-bold text-xs">
                  4
                </div>
                <div>
                  <div className="text-sm font-bold text-[#3f3f46]">
                    Storefront Activated on Citizen Portal
                  </div>
                  <p className="text-xs text-[#71717a] mt-0.5">
                    Your center will be listed on <span className="font-mono text-[#18181b]">service.applyfields.com</span> for bookings.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Center Details Summary Card */}
          <div className="mt-6 rounded-2xl border border-[#e4e4e7] bg-[#fafafa] p-5 text-xs space-y-3">
            <div className="flex items-center justify-between font-bold text-[#18181b] border-b border-[#e4e4e7] pb-2.5">
              <span>Center Application Record</span>
              <span className="font-mono text-[#18181b]">ID: {partner?.id?.slice(0, 8) || 'REF-84920'}</span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <span className="text-[#52525b]">Center Name:</span>
                <div className="font-bold text-[#18181b] text-sm mt-0.5">
                  {partner?.business_name || 'Your Registered Center'}
                </div>
              </div>
              <div>
                <span className="text-[#52525b]">Type:</span>
                <div className="font-semibold text-[#18181b] mt-0.5">
                  {partner?.type || 'meeseva'}
                </div>
              </div>
              <div>
                <span className="text-[#52525b]">Contact Number:</span>
                <div className="text-[#18181b] mt-0.5">{partner?.phone || user?.phone || 'Not provided'}</div>
              </div>
              <div>
                <span className="text-[#52525b]">Location:</span>
                <div className="text-[#18181b] mt-0.5">
                  {partner?.city || 'Ameerpet'}, {partner?.state_code || 'TS'} ({partner?.pincode || '500016'})
                </div>
              </div>
            </div>

            {partner?.latitude && partner?.longitude && (
              <div className="flex items-center gap-2 pt-2 border-t border-[#e4e4e7] text-[#18181b] font-mono text-[11px]">
                <MapPin className="h-3.5 w-3.5" />
                LAT: {partner.latitude}, LNG: {partner.longitude}
              </div>
            )}
          </div>

          {partner && <KycDocuments partner={partner} onUploaded={refreshSession} />}

          <div className="mt-6">
            <TaxDetailsCard />
          </div>

          {/* Need help bar */}
          <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4 rounded-xl border border-[#e4e4e7] bg-white p-4 text-xs">
            <div className="flex items-center gap-2.5">
              <MessageSquare className="h-4 w-4 text-[#18181b]" />
              <span className="text-[#3f3f46]">Have questions about verification?</span>
            </div>
            <a
              href="mailto:partners@applyfields.com?subject=Centre%20verification%20status"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#18181b] hover:text-[#18181b]"
            >
              Email Partner Support <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

        </div>
      </main>
    </div>
  );
}
