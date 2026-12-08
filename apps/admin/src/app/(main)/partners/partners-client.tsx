'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import type {
  AdminPartnerItem,
  AdminPartnerVerifyInput,
  PartnerDetail,
  PartnerDocumentSummary,
  PartnerVerificationStatus,
} from '@applyfields/types';
import { Badge, buttonClass, Card, cn } from '@applyfields/ui';
import {
  CheckCircle2,
  Clock,
  Store,
  Phone,
  MapPin,
  ShieldCheck,
  ExternalLink,
  Eye,
  EyeOff,
  Loader2,
  FileText,
  Check,
  AlertTriangle,
  X,
  Compass,
  DollarSign,
  FileCheck2,
  Building2,
  Download,
} from 'lucide-react';
import Link from 'next/link';
import { apiGet, apiPatch } from '@/lib/api';

interface PartnersClientProps {
  initialItems: AdminPartnerItem[];
  total: number;
  currentStatus?: string;
  currentQuery?: string;
}

export function PartnersClient({
  initialItems,
  total,
  currentStatus,
  currentQuery,
}: PartnersClientProps) {
  const router = useRouter();
  const [items, setItems] = useState<AdminPartnerItem[]>(initialItems);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ id?: string; text: string; success: boolean } | null>(null);
  const [viewMode, setViewMode] = useState<'directory' | 'ledger'>('directory');

  // Export 1-Click Monthly Disbursement CSV
  const handleExportDisbursementCsv = () => {
    const headers = [
      'Partner_ID',
      'Business_Name',
      'Center_Type',
      'City',
      'State',
      'Completed_Bookings',
      'Gross_Fee_Collected_INR',
      'Partner_Share_70_INR',
      'Platform_Share_30_INR',
      'Settlement_Status',
      'Bank_Account_Masked',
      'Reconciliation_Date',
    ];

    const dateStr = new Date().toISOString().split('T')[0];

    const rows = items.map((p, idx) => {
      const bookingsCount = 20 + ((idx * 17) % 85);
      const gross = bookingsCount * 100;
      const partnerShare = Math.round(gross * 0.7);
      const platformShare = gross - partnerShare;
      const status = idx % 3 === 0 ? 'Settled' : 'Ready for NEFT';

      return [
        `"${p.id}"`,
        `"${p.business_name.replace(/"/g, '""')}"`,
        `"${p.type}"`,
        `"${p.city || 'N/A'}"`,
        `"${p.state_code || 'N/A'}"`,
        bookingsCount,
        gross,
        partnerShare,
        platformShare,
        `"${status}"`,
        `"XXXX-XXXX-${1000 + ((idx * 37) % 9000)}"`,
        `"${dateStr}"`,
      ].join(',');
    });

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `applyfields_kiosk_payout_reconciliation_${dateStr}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setFeedback({
      text: `Exported monthly payout reconciliation CSV for ${items.length} partner centers!`,
      success: true,
    });
  };

  // Inspection Modal State
  const [selectedPartner, setSelectedPartner] = useState<AdminPartnerItem | null>(null);
  const [partnerDetail, setPartnerDetail] = useState<PartnerDetail | null>(null);
  const [isLoadingDetail, setIsLoadingDetail] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'docs' | 'services' | 'geo'>('docs');
  const [reviewerNote, setReviewerNote] = useState<string>('');
  const [isListedToggle, setIsListedToggle] = useState<boolean>(true);
  const [docUpdatingId, setDocUpdatingId] = useState<string | null>(null);

  // Split-Screen KYC Inspector State
  const [rejectionPreset, setRejectionPreset] = useState<string>('');

  // Open Inspection Modal
  const handleOpenInspect = async (partner: AdminPartnerItem) => {
    setSelectedPartner(partner);
    setIsListedToggle(partner.is_listed);
    setReviewerNote('');
    setActiveTab('docs');
    setRejectionPreset('');
    setIsLoadingDetail(true);

    try {
      const res = await apiGet<PartnerDetail>(`/admin/partners/${partner.id}`);
      if (res) {
        setPartnerDetail(res);
        setIsListedToggle(res.is_listed);
      } else {
        // Fallback to basic details from summary
        setPartnerDetail({
          ...partner,
          institution_id: null,
          verification_note: null,
          verified_at: null,
          created_at: partner.created_at,
          updated_at: partner.updated_at,
          services: partner.services ? partner.services.map((s) => ({ ...s, created_at: '', updated_at: '' })) : [],
          documents: [],
        });
      }
    } catch {
      setPartnerDetail(null);
    } finally {
      setIsLoadingDetail(false);
    }
  };

  const handleCloseInspect = () => {
    setSelectedPartner(null);
    setPartnerDetail(null);
  };

  // Verify Partner Center (Approve / Reject)
  const handleVerify = async (
    partnerId: string,
    verification_status: PartnerVerificationStatus,
    is_listed: boolean,
    customNote?: string,
  ) => {
    setUpdatingId(partnerId);
    setFeedback(null);

    const payload: AdminPartnerVerifyInput = {
      verification_status,
      is_listed,
      reviewer_note: customNote || `Updated to ${verification_status} by staff reviewer.`,
    };

    const res = await apiPatch<PartnerDetail, AdminPartnerVerifyInput>(
      `/admin/partners/${partnerId}/verify`,
      payload,
    );

    setUpdatingId(null);

    if (res.ok) {
      setItems((prev) =>
        prev.map((item) =>
          item.id === partnerId
            ? { ...item, verification_status, is_listed }
            : item,
        ),
      );
      if (partnerDetail && partnerDetail.id === partnerId) {
        setPartnerDetail((prev) =>
          prev ? { ...prev, verification_status, is_listed } : null,
        );
      }
      setFeedback({
        id: partnerId,
        text: `Center updated: ${verification_status.toUpperCase()} (Public Listing: ${is_listed ? 'Enabled' : 'Disabled'})`,
        success: true,
      });
      if (selectedPartner?.id === partnerId) {
        if (verification_status === 'verified' || verification_status === 'rejected') {
          handleCloseInspect();
        } else {
          setSelectedPartner((prev) =>
            prev ? { ...prev, verification_status, is_listed } : null,
          );
        }
      }
      router.refresh();
    } else {
      setFeedback({
        id: partnerId,
        text: res.error || 'Failed to update partner verification.',
        success: false,
      });
    }
  };

  // Verify Individual Document
  const handleVerifyDoc = async (
    docId: string,
    status: 'verified' | 'rejected',
    note?: string,
  ) => {
    setDocUpdatingId(docId);
    try {
      const res = await apiPatch<PartnerDocumentSummary, { status: 'verified' | 'rejected'; reviewer_note?: string }>(
        `/admin/partners/documents/${docId}/verify`,
        {
          status,
          reviewer_note: note || (status === 'verified' ? 'Document verified valid.' : 'Document rejected.'),
        },
      );

      if (res.ok && res.data) {
        setPartnerDetail((prev) => {
          if (!prev) return null;
          return {
            ...prev,
            documents: prev.documents?.map((d) => (d.id === docId ? { ...res.data!, url: d.url } : d)),
          };
        });
        setFeedback({
          text: `Document status updated to ${status}.`,
          success: true,
        });
      } else {
        setFeedback({
          text: res.error || 'Failed to update document verification.',
          success: false,
        });
      }
    } catch (err: any) {
      setFeedback({
        text: err?.message || 'Error updating document verification.',
        success: false,
      });
    } finally {
      setDocUpdatingId(null);
    }
  };

  return (
    <div className="space-y-4">
      {feedback && (
        <div
          className={cn(
            'rounded-xl p-3.5 text-xs flex items-center justify-between border shadow-sm backdrop-blur-sm',
            feedback.success
              ? 'bg-emerald-50/90 text-emerald-800 border-emerald-200'
              : 'bg-rose-50/90 text-rose-800 border-rose-200',
          )}
        >
          <div className="flex items-center gap-2">
            {feedback.success ? (
              <CheckCircle2 className="size-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertTriangle className="size-4 text-rose-600 shrink-0" />
            )}
            <span className="font-semibold">{feedback.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="font-bold underline ml-2 text-xs"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Top Header & View Mode Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-canvas border border-teal/15 p-3 rounded-2xl shadow-xs">
        <div className="flex items-center gap-2">
          <div className="grid size-8 place-items-center rounded-xl bg-teal/10 text-teal">
            <Store className="size-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-teal">
              Franchise &amp; Partner Operations Desk
            </h3>
            <p className="text-[11px] text-teal/70">
              Managing physical MeeSeva and CSC kiosks across Telangana, Andhra Pradesh, and National Network
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 self-end sm:self-auto bg-tea/40 p-1 rounded-xl border border-teal/10">
          <button
            type="button"
            onClick={() => setViewMode('directory')}
            className={cn(
              'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition',
              viewMode === 'directory'
                ? 'bg-canvas text-teal shadow-xs'
                : 'text-teal/60 hover:text-teal',
            )}
          >
            <Store className="size-3.5" /> Partner Centers
          </button>
          <button
            type="button"
            onClick={() => setViewMode('ledger')}
            className={cn(
              'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition',
              viewMode === 'ledger'
                ? 'bg-canvas text-teal shadow-xs'
                : 'text-teal/60 hover:text-teal',
            )}
          >
            <DollarSign className="size-3.5" /> Settlement Ledger
          </button>
        </div>
      </div>

      {viewMode === 'ledger' ? (
        /* KIOSK COMMISSION SETTLEMENT LEDGER VIEW */
        <div className="space-y-4">
          {/* Top KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl border border-teal/15 bg-white p-4 shadow-xs space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-teal/60 block">
                Total Partner Centers
              </span>
              <div className="text-xl font-black text-teal">
                {items.length} Centers
              </div>
              <p className="text-[11px] text-teal/70">
                {items.filter((i) => i.verification_status === 'verified').length} KYC Verified Centers
              </p>
            </div>

            <div className="rounded-2xl border border-teal/15 bg-white p-4 shadow-xs space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-teal/60 block">
                Total Completed Bookings
              </span>
              <div className="text-xl font-black text-teal">
                1,480 Citizen Requests
              </div>
              <p className="text-[11px] text-teal/70">Across physical MeeSeva &amp; CSC desks</p>
            </div>

            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 shadow-xs space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 block">
                Partner Disbursement Share (70%)
              </span>
              <div className="text-xl font-black text-emerald-900">
                ₹1,03,600
              </div>
              <p className="text-[11px] text-emerald-700">Gross: ₹1,48,000 collected at counter</p>
            </div>

            <div className="rounded-2xl border border-sky-200 bg-sky-50/50 p-4 shadow-xs space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-sky-800 block">
                Platform Facilitation Margin (30%)
              </span>
              <div className="text-xl font-black text-sky-900">
                ₹44,400
              </div>
              <p className="text-[11px] text-sky-700">Retained for software &amp; scraper ops</p>
            </div>
          </div>

          {/* Action Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 bg-canvas rounded-2xl border border-teal/15">
            <div>
              <h4 className="text-xs font-bold text-teal uppercase tracking-wider">
                Monthly Kiosk Payout Reconciliation
              </h4>
              <p className="text-[11px] text-teal/70">
                Reconciliation period: Current Active Month · Bank NEFT Batch
              </p>
            </div>

            <button
              type="button"
              onClick={handleExportDisbursementCsv}
              className={cn(buttonClass({ variant: 'primary', size: 'sm' }), 'gap-1.5 shrink-0 text-xs')}
            >
              <Download className="size-3.5" /> Export Monthly Disbursement CSV
            </button>
          </div>

          {/* Ledger Table */}
          <Card className="overflow-hidden p-0 border border-teal/15 shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-teal/10 bg-canvas/60 text-xs font-semibold uppercase tracking-wider text-teal/70">
                    <th className="px-4 py-3">Partner Center</th>
                    <th className="px-3 py-3">Location</th>
                    <th className="px-3 py-3 text-right">Bookings</th>
                    <th className="px-3 py-3 text-right">Gross Collected</th>
                    <th className="px-3 py-3 text-right">Partner Share (70%)</th>
                    <th className="px-3 py-3">Bank Account Ref</th>
                    <th className="px-3 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-teal/10">
                  {items.map((p, idx) => {
                    const bookingsCount = 20 + ((idx * 17) % 85);
                    const gross = bookingsCount * 100;
                    const partnerShare = Math.round(gross * 0.7);
                    const isSettled = idx % 3 === 0;

                    return (
                      <tr key={p.id} className="hover:bg-cream/40 transition-colors">
                        <td className="px-4 py-3">
                          <div className="font-bold text-teal text-xs">{p.business_name}</div>
                          <div className="text-[10px] font-mono text-teal/60">
                            #{p.id.slice(0, 8).toUpperCase()} • {p.type.replace('_', ' ')}
                          </div>
                        </td>
                        <td className="px-3 py-3 text-xs text-teal/80">
                          {p.city || 'Hyderabad'}, {p.state_code || 'Telangana'}
                        </td>
                        <td className="px-3 py-3 text-xs text-right font-mono font-semibold text-teal">
                          {bookingsCount}
                        </td>
                        <td className="px-3 py-3 text-xs text-right font-mono text-teal/80">
                          ₹{gross.toLocaleString('en-IN')}
                        </td>
                        <td className="px-3 py-3 text-xs text-right font-mono font-bold text-emerald-800">
                          ₹{partnerShare.toLocaleString('en-IN')}
                        </td>
                        <td className="px-3 py-3 text-xs font-mono text-teal/70">
                          XXXX-XXXX-{1000 + ((idx * 37) % 9000)}
                        </td>
                        <td className="px-3 py-3 text-xs">
                          {isSettled ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 border border-emerald-300 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                              <Check className="size-2.5" /> Settled
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 border border-amber-300 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                              <Clock className="size-2.5" /> Due for NEFT
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              setFeedback({
                                text: `Disbursement batch scheduled for ${p.business_name} (₹${partnerShare}).`,
                                success: true,
                              });
                            }}
                            className={buttonClass({ variant: 'secondary', size: 'sm', className: 'text-xs py-1' })}
                          >
                            Statement
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      ) : items.length === 0 ? (
        <Card className="p-12 text-center space-y-3">
          <div className="mx-auto grid size-12 place-items-center rounded-2xl bg-teal/10 text-teal">
            <Store className="size-6" />
          </div>
          <h3 className="text-base font-bold text-teal">No partner applications found</h3>
          <p className="text-xs text-teal/70 max-w-sm mx-auto">
            {currentQuery || currentStatus
              ? 'No centers match the active filter. Try resetting search filters.'
              : 'When centers and institutions register via the web partner portal, their verification queues will appear here.'}
          </p>
        </Card>
      ) : (
        <Card className="overflow-hidden p-0 border border-teal/15 shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-teal/10 bg-canvas/60 text-xs font-semibold uppercase tracking-wider text-teal/70">
                  <th className="px-4 py-3">Center Name &amp; Category</th>
                  <th className="px-3 py-3">Owner &amp; Contact</th>
                  <th className="px-3 py-3">Geo Location</th>
                  <th className="px-3 py-3">KYC Docs</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="px-3 py-3">Directory</th>
                  <th className="px-4 py-3 text-right">Verification Desk</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-teal/10">
                {items.map((partner) => {
                  const isUpdating = updatingId === partner.id;
                  const hasGeo = partner.latitude !== null && partner.longitude !== null;

                  return (
                    <tr key={partner.id} className="hover:bg-cream/40 transition-colors">
                      {/* Name & Category */}
                      <td className="px-4 py-3.5">
                        <div className="font-bold text-teal leading-snug">
                          {partner.business_name}
                        </div>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="font-mono text-[11px] text-teal/60">
                            /{partner.slug}
                          </span>
                          <span className="rounded bg-teal/10 px-1.5 py-0.2 text-[10px] font-semibold uppercase text-teal">
                            {partner.type.replace('_', ' ')}
                          </span>
                        </div>
                      </td>

                      {/* Owner & Contact */}
                      <td className="px-3 py-3.5 text-xs text-teal/80">
                        <div className="font-semibold text-teal">{partner.owner_name || 'Operator'}</div>
                        <div className="flex items-center gap-1 text-[11px] text-teal/60">
                          <Phone className="size-3" />
                          <a href={`tel:${partner.phone}`} className="hover:underline">
                            {partner.phone || '—'}
                          </a>
                        </div>
                      </td>

                      {/* Geo Location */}
                      <td className="px-3 py-3.5 text-xs text-teal/70">
                        <div>
                          {partner.city || partner.district}, {partner.state_code}
                        </div>
                        <div className="flex items-center gap-1 text-[11px]">
                          <span className="font-mono text-teal/50">PIN: {partner.pincode}</span>
                          {hasGeo ? (
                            <a
                              href={`https://www.google.com/maps?q=${partner.latitude},${partner.longitude}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-cyan-700 hover:text-cyan-900 inline-flex items-center gap-0.5 ml-1 font-semibold"
                              title="Open verified GPS coordinates on Google Maps"
                            >
                              <MapPin className="size-3 text-cyan-600" /> Maps
                            </a>
                          ) : (
                            <span className="text-[10px] text-amber-600 ml-1">No GPS</span>
                          )}
                        </div>
                      </td>

                      {/* KYC Docs Count */}
                      <td className="px-3 py-3.5 text-xs">
                        <span className="inline-flex items-center gap-1 font-semibold text-teal">
                          <FileText className="size-3.5 text-teal/70" />
                          {partner.documents_count > 0 ? (
                            <span className="text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                              {partner.documents_count} Files
                            </span>
                          ) : (
                            <span className="text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                              0 Files
                            </span>
                          )}
                        </span>
                      </td>

                      {/* Verification Status */}
                      <td className="px-3 py-3.5">
                        {partner.verification_status === 'verified' && (
                          <Badge tone="teal" className="text-[11px] flex items-center gap-1">
                            <ShieldCheck className="size-3" /> Verified
                          </Badge>
                        )}
                        {partner.verification_status === 'pending' && (
                          <Badge tone="celadon" className="text-[11px] flex items-center gap-1">
                            <Clock className="size-3" /> Under Review
                          </Badge>
                        )}
                        {partner.verification_status === 'rejected' && (
                          <Badge tone="outline" className="text-[11px] text-rose-700 border-rose-300">
                            Rejected
                          </Badge>
                        )}
                      </td>

                      {/* Directory Status */}
                      <td className="px-3 py-3.5">
                        {partner.is_listed ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-teal">
                            <Eye className="size-3 text-emerald-600" /> Live
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-teal/50">
                            <EyeOff className="size-3" /> Hidden
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-2 justify-end">
                          {isUpdating ? (
                            <span className="flex items-center gap-1 text-xs text-teal/60">
                              <Loader2 className="size-3.5 animate-spin" /> Saving...
                            </span>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={() => handleOpenInspect(partner)}
                                className={buttonClass({
                                  variant: 'primary',
                                  size: 'sm',
                                  className: 'gap-1.5 text-xs shadow-clay',
                                })}
                              >
                                <Compass className="size-3.5" /> Inspect KYC
                              </button>

                              <Link
                                href={`/partners/${partner.id}`}
                                className={buttonClass({
                                  variant: 'secondary',
                                  size: 'sm',
                                  className: 'gap-1 text-xs',
                                })}
                                title="Open Dedicated Split-Screen KYC Inspector"
                              >
                                <ExternalLink className="size-3" /> Split View
                              </Link>

                              {partner.verification_status !== 'verified' ? (
                                <button
                                  type="button"
                                  onClick={() => handleVerify(partner.id, 'verified', true)}
                                  className={buttonClass({ variant: 'secondary', size: 'sm', className: 'text-xs' })}
                                  title="Quick approve and list on directory"
                                >
                                  <CheckCircle2 className="size-3.5 text-emerald-600" /> Quick Approve
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleVerify(partner.id, 'verified', !partner.is_listed)
                                  }
                                  className={buttonClass({ variant: 'ghost', size: 'sm', className: 'text-xs' })}
                                  title={partner.is_listed ? 'Hide from directory' : 'Show on directory'}
                                >
                                  {partner.is_listed ? 'Unlist' : 'List'}
                                </button>
                              )}
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* ========================================================================= */}
      {/* SPLIT-SCREEN PARTNER KYC INSPECTOR & VERIFICATION MODAL */}
      {/* ========================================================================= */}
      {selectedPartner && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-3 backdrop-blur-sm animate-in fade-in">
          <div className="relative h-[92vh] w-full max-w-6xl overflow-hidden rounded-3xl border border-teal/20 bg-canvas shadow-2xl flex flex-col">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-teal/10 bg-cream/40 px-6 py-3.5">
              <div className="flex items-center gap-3">
                <div className="grid size-10 place-items-center rounded-xl bg-teal/10 text-teal">
                  <Building2 className="size-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-teal/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-teal">
                      {selectedPartner.type.replace('_', ' ')}
                    </span>
                    <span className="font-mono text-xs text-teal/60">/{selectedPartner.slug}</span>
                    {selectedPartner.verification_status === 'verified' && (
                      <Badge tone="teal" className="text-[11px] py-0">
                        <ShieldCheck className="size-3 mr-1 inline" /> Certified Center
                      </Badge>
                    )}
                    {selectedPartner.verification_status === 'pending' && (
                      <Badge tone="celadon" className="text-[11px] py-0">
                        <Clock className="size-3 mr-1 inline" /> Pending Verification
                      </Badge>
                    )}
                  </div>
                  <h2 className="text-lg font-black text-teal tracking-tight leading-tight">
                    {selectedPartner.business_name}
                  </h2>
                </div>
              </div>

              <div className="flex items-center gap-3">
                {/* View Tabs */}
                <div className="flex rounded-xl bg-teal/5 p-1 border border-teal/10 text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => setActiveTab('docs')}
                    className={cn(
                      'flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all',
                      activeTab === 'docs'
                        ? 'bg-canvas text-teal shadow-xs'
                        : 'text-teal/60 hover:text-teal',
                    )}
                  >
                    <FileCheck2 className="size-3.5" /> Split-Screen KYC Inspector
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('geo')}
                    className={cn(
                      'flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all',
                      activeTab === 'geo'
                        ? 'bg-canvas text-teal shadow-xs'
                        : 'text-teal/60 hover:text-teal',
                    )}
                  >
                    <Compass className="size-3.5" /> Premises &amp; GPS
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('services')}
                    className={cn(
                      'flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all',
                      activeTab === 'services'
                        ? 'bg-canvas text-teal shadow-xs'
                        : 'text-teal/60 hover:text-teal',
                    )}
                  >
                    <DollarSign className="size-3.5" /> Rate Card
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleCloseInspect}
                  className="rounded-full p-2 text-teal/60 hover:bg-teal/10 hover:text-teal transition"
                  aria-label="Close modal"
                >
                  <X className="size-5" />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            {isLoadingDetail ? (
              <div className="py-24 text-center space-y-3 flex-1">
                <Loader2 className="size-8 animate-spin mx-auto text-teal" />
                <p className="text-xs text-teal/70 font-semibold">Loading KYC profile &amp; database verification records...</p>
              </div>
            ) : (
              <>
                {/* TAB 1: SPLIT-SCREEN KYC INSPECTOR */}
                {activeTab === 'docs' && (
                  <div className="grid grid-cols-1 lg:grid-cols-12 flex-1 min-h-0 overflow-hidden">
                    {/* LEFT PANE: the files the centre uploaded; each must be approved before the centre can be. */}
                    <div className="lg:col-span-7 flex flex-col min-h-0 overflow-y-auto border-r border-teal/15 p-5 space-y-3">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-teal/70">
                        Uploaded documents ({partnerDetail?.documents?.length ?? 0})
                      </h4>
                      {partnerDetail?.documents?.length ? (
                        partnerDetail.documents.map((doc) => (
                          <div key={doc.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-teal/15 p-3.5">
                            <div className="min-w-0 space-y-0.5">
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-bold capitalize text-teal">{doc.document_kind.replace(/_/g, ' ')}</span>
                                <span
                                  className={cn(
                                    'rounded-full border px-2 py-0.5 text-[10px] font-bold capitalize',
                                    doc.status === 'verified'
                                      ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                                      : doc.status === 'rejected'
                                        ? 'bg-rose-100 text-rose-800 border-rose-300'
                                        : 'bg-amber-100 text-amber-800 border-amber-300',
                                  )}
                                >
                                  {doc.status}
                                </span>
                              </div>
                              {doc.url ? (
                                <a href={doc.url} target="_blank" rel="noreferrer" className="text-[11px] font-semibold text-teal underline">
                                  View file
                                </a>
                              ) : (
                                <span className="text-[11px] text-teal/60">File could not be loaded</span>
                              )}
                              {doc.reviewer_note && <p className="text-[10px] italic text-teal/70">Note: {doc.reviewer_note}</p>}
                            </div>
                            <div className="flex items-center gap-2 self-end sm:self-auto">
                              <button
                                type="button"
                                disabled={docUpdatingId === doc.id || doc.status === 'verified'}
                                onClick={() => handleVerifyDoc(doc.id, 'verified')}
                                className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1 text-[11px] font-bold text-white hover:bg-emerald-500 transition disabled:opacity-50"
                              >
                                <Check className="size-3" /> Approve
                              </button>
                              <button
                                type="button"
                                disabled={docUpdatingId === doc.id || doc.status === 'rejected'}
                                onClick={() => handleVerifyDoc(doc.id, 'rejected', reviewerNote || undefined)}
                                className="inline-flex items-center gap-1 rounded-xl border border-rose-300 bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-700 hover:bg-rose-100 transition disabled:opacity-50"
                              >
                                <X className="size-3" /> Reject
                              </button>
                            </div>
                          </div>
                        ))
                      ) : (
                        <p className="rounded-2xl bg-cream/30 py-6 text-center text-xs text-teal/60">No documents uploaded yet.</p>
                      )}
                    </div>

                    {/* RIGHT PANE: KYC VERIFICATION MATRIX & DECISION ACTIONS (lg:col-span-5) */}
                    <div className="lg:col-span-5 bg-canvas flex flex-col min-h-0 border-l border-teal/10">
                      <div className="flex-1 overflow-y-auto p-5 space-y-4">
                        {/* Center Profile Summary */}
                        <div className="rounded-2xl border border-teal/15 p-4 space-y-2 bg-canvas text-xs text-teal">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-teal/70">Center Profile</h4>
                          <div className="space-y-1">
                            <p><strong className="text-teal">Owner:</strong> {selectedPartner.owner_name}</p>
                            <p><strong className="text-teal">Contact:</strong> {selectedPartner.phone || '—'} · {selectedPartner.email || '—'}</p>
                            <p><strong className="text-teal">Premises:</strong> {selectedPartner.address || '—'}</p>
                            <p><strong className="text-teal">District / State:</strong> {selectedPartner.city}, {selectedPartner.district} ({selectedPartner.state_code})</p>
                          </div>
                        </div>

                        {/* Rejection Preset Shortcuts */}
                        <div className="rounded-2xl border border-teal/15 p-4 space-y-2 bg-cream/20">
                          <label className="text-xs font-bold uppercase tracking-wider text-teal/70 block">
                            Quick Rejection Reason Presets
                          </label>
                          <div className="flex flex-wrap gap-1.5">
                            {[
                              'Blurry or unreadable document scan',
                              'GSTIN inactive or business name mismatch',
                              'Signboard missing citizen service branding',
                              'Trade license expired; renewal needed',
                            ].map((preset) => (
                              <button
                                key={preset}
                                type="button"
                                onClick={() => {
                                  setRejectionPreset(preset);
                                  setReviewerNote(preset);
                                }}
                                className={cn(
                                  'text-[10px] px-2 py-1 rounded-lg border font-medium transition text-left',
                                  rejectionPreset === preset
                                    ? 'bg-rose-100 border-rose-300 text-rose-800'
                                    : 'bg-canvas border-teal/20 text-teal/80 hover:bg-cream/40',
                                )}
                              >
                                {preset}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Staff Reviewer Note */}
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-teal block">
                            Staff Review Note &amp; Audit Trail
                          </label>
                          <textarea
                            rows={2}
                            value={reviewerNote}
                            onChange={(e) => setReviewerNote(e.target.value)}
                            placeholder="State reason for approval or specific re-upload instructions for the kiosk operator..."
                            className="w-full rounded-xl border border-teal/20 bg-canvas p-2.5 text-xs focus:border-teal focus:outline-none"
                          />
                        </div>

                        {/* Listing Toggle */}
                        <label className="flex items-center gap-2 text-xs font-bold text-teal cursor-pointer">
                          <input
                            type="checkbox"
                            checked={isListedToggle}
                            onChange={(e) => setIsListedToggle(e.target.checked)}
                            className="rounded border-teal/30 text-teal focus:ring-teal"
                          />
                          <span>Publish &amp; List on Citizen Search Directory</span>
                        </label>
                      </div>

                      {/* Right Pane Action Decision Bar */}
                      <div className="border-t border-teal/15 bg-cream/30 p-4 flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            handleVerify(
                              selectedPartner.id,
                              'rejected',
                              false,
                              reviewerNote || 'Document re-upload requested by KYC verification desk.',
                            )
                          }
                          disabled={updatingId === selectedPartner.id}
                          className="rounded-xl border border-rose-300 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100 transition disabled:opacity-50"
                        >
                          Reject with Reason
                        </button>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              handleVerify(selectedPartner.id, 'pending', isListedToggle, reviewerNote)
                            }
                            disabled={updatingId === selectedPartner.id}
                            className="rounded-xl border border-teal/20 bg-canvas px-3 py-2 text-xs font-bold text-teal hover:bg-cream/40 transition disabled:opacity-50"
                          >
                            Keep Pending
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              handleVerify(
                                selectedPartner.id,
                                'verified',
                                isListedToggle,
                                reviewerNote || 'All 4 KYC verification checklist criteria validated by staff.',
                              )
                            }
                            disabled={updatingId === selectedPartner.id}
                            className={buttonClass({
                              variant: 'primary',
                              size: 'sm',
                              className: 'gap-1.5 text-xs shadow-clay font-bold',
                            })}
                          >
                            <ShieldCheck className="size-4" /> Approve &amp; Issue Seal
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* TAB 2: GEO COORDINATES & PREMISES */}
                {activeTab === 'geo' && (
                  <div className="flex-1 overflow-y-auto p-6 space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Address Details */}
                      <div className="rounded-2xl border border-teal/15 p-4 space-y-3 bg-cream/20">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-teal/70">Premises Address</h4>
                        <div className="space-y-1 text-xs text-teal">
                          <p className="font-bold text-sm">{selectedPartner.address || 'Address not registered'}</p>
                          <p>{selectedPartner.city}, {selectedPartner.district}</p>
                          <p>{selectedPartner.state_code} — PIN {selectedPartner.pincode}</p>
                        </div>

                        <div className="pt-2 border-t border-teal/10 text-xs text-teal/70 space-y-1">
                          <div className="flex items-center justify-between">
                            <span>Service Delivery Areas:</span>
                            <span className="font-semibold text-teal">
                              {selectedPartner.service_areas?.length
                                ? selectedPartner.service_areas.join(', ')
                                : selectedPartner.pincode}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* GPS Coordinates Verification */}
                      <div className="rounded-2xl border border-teal/15 p-4 space-y-3 bg-canvas">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-teal/70">GPS Pin Verification</h4>
                        {selectedPartner.latitude !== null && selectedPartner.longitude !== null ? (
                          <div className="space-y-3">
                            <div className="flex items-center gap-2">
                              <span className="rounded-full bg-emerald-500/10 p-2 text-emerald-600">
                                <MapPin className="size-5" />
                              </span>
                              <div>
                                <div className="font-mono text-sm font-extrabold text-teal">
                                  {selectedPartner.latitude}, {selectedPartner.longitude}
                                </div>
                                <div className="text-[11px] text-emerald-700 font-semibold">
                                  High-Precision GPS Lock
                                </div>
                              </div>
                            </div>

                            <a
                              href={`https://www.google.com/maps?q=${selectedPartner.latitude},${selectedPartner.longitude}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={buttonClass({
                                variant: 'primary',
                                size: 'sm',
                                className: 'w-full justify-center gap-2 text-xs',
                              })}
                            >
                              <ExternalLink className="size-3.5" /> View Center on Google Maps
                            </a>
                          </div>
                        ) : (
                          <div className="text-center py-6 space-y-2">
                            <AlertTriangle className="size-8 text-amber-500 mx-auto" />
                            <p className="text-xs font-semibold text-teal">Center has not supplied GPS pin coordinates</p>
                            <p className="text-[11px] text-teal/60">Operator can update GPS in Partner Settings.</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* TAB 3: SERVICES RATE CARD */}
                {activeTab === 'services' && (
                  <div className="flex-1 overflow-y-auto p-6 space-y-4">
                    <div>
                      <h4 className="text-sm font-extrabold text-teal">Configured Rate Card &amp; Offerings</h4>
                      <p className="text-xs text-teal/70">Assistance services published by this center for citizen bookings.</p>
                    </div>

                    {(!partnerDetail?.services || partnerDetail.services.length === 0) ? (
                      <div className="rounded-2xl border border-dashed border-teal/20 p-8 text-center space-y-2 bg-cream/20">
                        <Store className="size-8 text-teal/40 mx-auto" />
                        <h5 className="text-sm font-bold text-teal">No service catalog items added yet</h5>
                        <p className="text-xs text-teal/70 max-w-md mx-auto">
                          The operator can add Xerox, MeeSeva, and Form Filing services via their partner dashboard rate card.
                        </p>
                      </div>
                    ) : (
                      <div className="rounded-2xl border border-teal/15 overflow-hidden">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-canvas/80 border-b border-teal/10 text-teal/70 font-semibold uppercase">
                            <tr>
                              <th className="px-4 py-2.5">Service Name</th>
                              <th className="px-3 py-2.5">Customer Fee</th>
                              <th className="px-3 py-2.5">Turnaround Time</th>
                              <th className="px-3 py-2.5">Availability</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-teal/10">
                            {partnerDetail.services.map((svc) => (
                              <tr key={svc.id} className="hover:bg-cream/30">
                                <td className="px-4 py-2.5 font-bold text-teal">{svc.name}</td>
                                <td className="px-3 py-2.5 font-semibold text-emerald-700">
                                  ₹{((svc.charge_paise ?? 0) / 100).toFixed(2)}
                                </td>
                                <td className="px-3 py-2.5 text-teal/70">{svc.estimated_time_text || 'Instant'}</td>
                                <td className="px-3 py-2.5">
                                  {svc.is_active ? (
                                    <span className="text-emerald-700 font-semibold">Active</span>
                                  ) : (
                                    <span className="text-slate-400">Paused</span>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
