'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  ChevronRight,
  GraduationCap,
  Phone,
  Users,
} from 'lucide-react';
import { getPartnerInstitutionDesk, listPartnerEnquiries } from '@/lib/api';
import type { InstitutionEnquiry, InstitutionPartnerProfile } from '@applyfields/types';

export default function InstitutionDashboardPage() {
  const [profile, setProfile] = useState<InstitutionPartnerProfile | null>(null);
  const [enquiries, setEnquiries] = useState<InstitutionEnquiry[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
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
        if (enqRes.data) {
          const list = enqRes.data.items || [];
          setEnquiries(list);
          if (list.length > 0) setSelectedId((prev) => prev ?? list[0].id);
        }
      } catch {
        // Keep empty state cleanly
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

  const selectedEnquiry = enquiries.find((e) => e.id === selectedId) ?? null;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900">
            Inquiries
          </h1>
          <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-md border border-zinc-200 bg-[#F5F5F5] px-2 text-sm font-semibold text-zinc-800 tabular-nums">
            {totalLeads}
          </span>
        </div>

        <Link
          href="/institution/inquiries"
          className="inline-flex items-center gap-2 rounded-lg bg-zinc-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-zinc-800 transition"
        >
          <Users className="h-3.5 w-3.5" />
          Open CRM ({newLeads} New)
        </Link>
      </div>

      {/* Flat Monochrome 4-Stat Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-zinc-200 rounded-xl border border-zinc-200 bg-white">
        <div className="p-4">
          <p className="text-[11px] font-medium text-zinc-500">Total Leads</p>
          <p className="mt-1.5 text-2xl font-bold text-zinc-900 tabular-nums">{totalLeads}</p>
          <p className="mt-0.5 text-[11px] text-zinc-400">{leadsToday} today</p>
        </div>
        <div className="p-4">
          <p className="text-[11px] font-medium text-zinc-500">Uncontacted</p>
          <p className="mt-1.5 text-2xl font-bold text-zinc-900 tabular-nums">{newLeads}</p>
          <p className="mt-0.5 text-[11px] text-zinc-400">Requires response</p>
        </div>
        <div className="p-4">
          <p className="text-[11px] font-medium text-zinc-500">In Counselling</p>
          <p className="mt-1.5 text-2xl font-bold text-zinc-900 tabular-nums">{contactedLeads}</p>
          <p className="mt-0.5 text-[11px] text-zinc-400">Call / WhatsApp logged</p>
        </div>
        <div className="p-4">
          <p className="text-[11px] font-medium text-zinc-500">Active Programs</p>
          <p className="mt-1.5 text-2xl font-bold text-zinc-900 tabular-nums">
            {profile?.courses_count ?? 0}
          </p>
          <p className="mt-0.5 text-[11px] text-zinc-400">Listed on profile</p>
        </div>
      </div>

      {/* 2-Pane Split: Inquiries List + Right Inspector */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.45fr_1fr] items-start">
        <div className="divide-y divide-zinc-200 border-t border-b border-zinc-200">
          {loading ? (
            <div className="py-10 text-center text-xs text-zinc-500">Loading inquiries…</div>
          ) : enquiries.length > 0 ? (
            enquiries.slice(0, 8).map((enq) => {
              const isSelected = enq.id === selectedId;
              return (
                <button
                  key={enq.id}
                  type="button"
                  onClick={() => setSelectedId(enq.id)}
                  className={`w-full flex items-center justify-between gap-3 px-3 py-3.5 text-left transition ${
                    isSelected ? 'bg-[#F5F5F5]' : 'bg-white hover:bg-[#FAFAFA]'
                  }`}
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2.5">
                      <span className="truncate text-sm font-medium text-zinc-900">
                        {enq.name || 'Student Inquiry'}
                      </span>
                      <span className="rounded bg-[#EFEFEF] px-1.5 py-0.5 text-[10px] font-semibold uppercase text-zinc-700">
                        {enq.status}
                      </span>
                    </div>
                    <p className="truncate text-xs text-zinc-500">{enq.message}</p>
                  </div>
                  <ChevronRight className="h-4 w-4 shrink-0 text-zinc-400" />
                </button>
              );
            })
          ) : (
            <div className="py-10 text-center space-y-2">
              <GraduationCap className="mx-auto h-6 w-6 text-zinc-300" />
              <p className="text-sm font-medium text-zinc-700">No student inquiries yet</p>
              <p className="text-xs text-zinc-500">
                Prospective student inquiries from Career Mode will appear here.
              </p>
            </div>
          )}
        </div>

        {/* Right Inspector Panel */}
        <div className="rounded-2xl border border-zinc-200 bg-[#F7F7F7] p-5 space-y-5">
          {selectedEnquiry ? (
            <>
              <div>
                <h2 className="text-base font-bold text-zinc-900">Inquiry:</h2>
                <div className="mt-3 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm font-medium text-zinc-900">
                  {selectedEnquiry.name || 'Student'}
                </div>
                <div className="mt-2 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-600 leading-relaxed">
                  {selectedEnquiry.message}
                </div>
              </div>
              <div className="space-y-2 text-xs border-t border-zinc-200 pt-4">
                <div className="flex items-center justify-between">
                  <span className="text-zinc-500 flex items-center gap-1">
                    <Phone className="h-3.5 w-3.5" /> Phone
                  </span>
                  <span className="font-mono text-zinc-900">{selectedEnquiry.phone || 'Not shared'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-zinc-500">Email</span>
                  <span className="text-zinc-900 truncate max-w-[180px]">{selectedEnquiry.email || '—'}</span>
                </div>
              </div>
            </>
          ) : (
            <div>
              <h2 className="text-base font-bold text-zinc-900">Campus:</h2>
              <p className="mt-1 text-xs text-zinc-500">{profile?.name || 'Your college'}</p>
            </div>
          )}

          <div className="space-y-2.5 border-t border-zinc-200 pt-4 text-xs">
            <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
              Campus Details
            </p>
            {[
              ['Type', profile?.type],
              ['Ownership', profile?.ownership],
              ['Established', profile?.established_year ? String(profile.established_year) : null],
              ['Website', profile?.website?.replace(/^https?:\/\//, '')],
            ].map(([label, value]) => (
              <div key={String(label)} className="flex items-center justify-between gap-3">
                <span className="text-zinc-500">{label}</span>
                <span className="truncate font-medium text-zinc-800">
                  {value ? String(value).replace(/_/g, ' ') : 'Not added'}
                </span>
              </div>
            ))}
          </div>

          <div className="flex items-center gap-2.5 pt-2 border-t border-zinc-200">
            <Link
              href="/institution/profile"
              className="flex-1 text-center rounded-lg border border-zinc-200 bg-white py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 transition"
            >
              Campus Profile
            </Link>
            <Link
              href="/institution/inquiries"
              className="flex-1 text-center rounded-lg bg-zinc-900 py-2 text-xs font-semibold text-white hover:bg-zinc-800 transition"
            >
              Respond
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
