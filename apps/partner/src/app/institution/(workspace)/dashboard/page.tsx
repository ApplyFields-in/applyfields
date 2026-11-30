'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Award,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Compass,
  FileCheck2,
  GraduationCap,
  HelpCircle,
  MessageSquare,
  Phone,
  ShieldCheck,
  TrendingUp,
  Users,
} from 'lucide-react';
import { getPartnerInstitutionDesk, listPartnerEnquiries } from '@/lib/api';
import type { InstitutionEnquiry, InstitutionPartnerProfile } from '@applyfields/types';

export default function InstitutionDashboardPage() {
  const [profile, setProfile] = useState<InstitutionPartnerProfile | null>(null);
  const [enquiries, setEnquiries] = useState<InstitutionEnquiry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const [deskRes, enqRes] = await Promise.all([
          getPartnerInstitutionDesk(),
          listPartnerEnquiries(),
        ]);
        if (deskRes.data) setProfile(deskRes.data);
        if (enqRes.data) setEnquiries(enqRes.data.items || []);
      } catch {
        // Network error: the cards show zeros, never made-up numbers.
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const totalLeads = enquiries.length;
  const newLeads = enquiries.filter((e) => e.status === 'new').length;
  const contactedLeads = enquiries.filter((e) => e.status === 'responded').length;
  const todayIso = new Date().toISOString().slice(0, 10);
  const leadsToday = enquiries.filter((e) => e.created_at.slice(0, 10) === todayIso).length;
  // Indian academic year starts in June: Nov 2026 -> "2026–27".
  const now = new Date();
  const sessionStart = now.getMonth() >= 5 ? now.getFullYear() : now.getFullYear() - 1;


  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl border border-blue-500/20 bg-gradient-to-r from-blue-50 via-white to-indigo-50 p-6 sm:p-8 backdrop-blur-xl">
        <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-blue-500/20 px-3 py-1 text-xs font-bold text-blue-700">
                Institutional Admissions CRM
              </span>
              <span className="text-xs text-slate-500">Academic Session {sessionStart}–{String(sessionStart + 1).slice(2)}</span>
            </div>
            <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold text-[#082046] tracking-tight">
              {profile?.name || 'Your college'}
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-slate-700 max-w-2xl">
              Direct student inquiries from ApplyFields Career Mode. Respond to qualified student leads without intermediary brokers.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/institution/inquiries"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-blue-500 shadow-lg shadow-blue-500/20 transition"
            >
              <Users className="h-4 w-4" />
              <span>Open Inquiries CRM ({newLeads} New)</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white/80 p-5 backdrop-blur-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Total Leads</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600">
              <Users className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 text-2xl font-black text-[#082046]">{totalLeads}</div>
          <div className="mt-1 text-[11px] text-blue-600 font-semibold">{leadsToday} today</div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white/80 p-5 backdrop-blur-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">New / Uncontacted</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600">
              <Clock className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 text-2xl font-black text-amber-700">{newLeads}</div>
          <div className="mt-1 text-[11px] text-amber-600 font-semibold">Requires officer attention</div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white/80 p-5 backdrop-blur-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">In Counselling</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-600">
              <Phone className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 text-2xl font-black text-[#082046]">{contactedLeads}</div>
          <div className="mt-1 text-[11px] text-slate-500">Call / WhatsApp logged</div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white/80 p-5 backdrop-blur-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Active Programs</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600">
              <GraduationCap className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 text-2xl font-black text-emerald-700">
            {profile?.courses_count ?? 0}
          </div>
          <div className="mt-1 text-[11px] text-emerald-600 font-semibold">Listed on your profile</div>
        </div>
      </div>

      {/* Two-Column Grid: Inquiries Stream & Quick Programs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Recent Student Inquiries */}
        <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white/80 p-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-200">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-blue-600" />
              <h2 className="text-sm font-bold text-[#082046]">Incoming Prospective Student Inquiries</h2>
            </div>
            <Link
              href="/institution/inquiries"
              className="text-xs font-semibold text-blue-600 hover:text-blue-700"
            >
              View All Inquiries →
            </Link>
          </div>

          <div className="mt-4 space-y-3">
            {enquiries.slice(0, 4).map((enq) => (
              <div
                key={enq.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl border border-slate-200/80 bg-[#F0F4F8]/60 hover:border-slate-300 transition"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-[#082046]">{enq.name || 'Anonymous Student'}</span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                        enq.status === 'new'
                          ? 'bg-amber-500/20 text-amber-700'
                          : enq.status === 'responded'
                          ? 'bg-blue-500/20 text-blue-700'
                          : 'bg-emerald-500/20 text-emerald-700'
                      }`}
                    >
                      {enq.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-700 mt-1 line-clamp-1">
                    &quot;{enq.message}&quot;
                  </p>
                  <div className="flex items-center gap-4 text-[11px] text-slate-500 mt-2">
                    <span className="flex items-center gap-1 font-mono text-slate-700">
                      <Phone className="h-3 w-3 text-emerald-600" /> {enq.phone || 'Phone not given'}
                    </span>
                    {enq.email && <span>{enq.email}</span>}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {enq.phone && (
                    <a
                      href={`https://wa.me/${enq.phone.replace(/[^0-9]/g, '')}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-500/20 transition"
                    >
                      <span>WhatsApp</span>
                    </a>
                  )}

                  <Link
                    href={`/institution/inquiries?id=${enq.id}`}
                    className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-500 transition"
                  >
                    Respond
                  </Link>
                </div>
              </div>
            ))}

            {enquiries.length === 0 && (
              <div className="p-8 text-center text-xs text-slate-500">
                No inquiries submitted yet. High-intent inquiries from Career Mode will appear here automatically.
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Quick Status & Accreditations */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white/80 p-6 space-y-4">
            <div className="flex items-center gap-2 text-sm font-bold text-[#082046]">
              <Award className="h-4 w-4 text-blue-600" />
              <h3>Campus Details</h3>
            </div>
            {/* Only what the college's own record says; empty = "Not added", never a guess. */}
            <div className="space-y-3 text-xs">
              {[
                ['Type', profile?.type],
                ['Ownership', profile?.ownership],
                ['Established', profile?.established_year ? String(profile.established_year) : null],
                ['Website', profile?.website?.replace(/^https?:\/\//, '')],
              ].map(([label, value], i, rows) => (
                <div
                  key={label}
                  className={`flex justify-between items-center gap-3 py-2 ${i < rows.length - 1 ? 'border-b border-slate-200' : ''}`}
                >
                  <span className="text-slate-500">{label}</span>
                  <span className={`truncate font-bold ${value ? 'text-[#082046]' : 'text-slate-500'}`}>
                    {value ? value.replace(/_/g, ' ') : 'Not added'}
                  </span>
                </div>
              ))}
            </div>

            <Link
              href="/institution/profile"
              className="block w-full text-center rounded-xl border border-slate-200 bg-slate-50 py-2 text-xs font-semibold text-slate-700 hover:text-[#082046] hover:bg-slate-100 transition"
            >
              Edit Campus Profile &amp; Cutoffs →
            </Link>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-blue-50 to-white p-6 text-xs text-slate-700 space-y-3">
            <div className="flex items-center gap-2 font-bold text-[#082046]">
              <ShieldCheck className="h-4 w-4 text-blue-600" />
              <span>ApplyFields Verification Guarantee</span>
            </div>
            <p className="leading-relaxed text-slate-500 text-[11px]">
              Enquiries come from students viewing your college on ApplyFields. Reply quickly: students usually ask several colleges at once.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
