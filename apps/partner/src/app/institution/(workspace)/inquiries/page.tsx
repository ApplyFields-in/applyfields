'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  AlertCircle,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  GraduationCap,
  Kanban,
  List,
  Mail,
  MessageSquare,
  Phone,
  Search,
  Send,
  User,
  X,
} from 'lucide-react';
import { listPartnerEnquiries, respondToPartnerEnquiry } from '@/lib/api';
import type { InstitutionEnquiry, InstitutionEnquiryStatus } from '@applyfields/types';
import { Spinner } from '@applyfields/ui';


export default function InstitutionInquiriesPage() {
  const [enquiries, setEnquiries] = useState<InstitutionEnquiry[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'table' | 'kanban'>('kanban');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Active Inquiry Modal
  const [selectedEnquiry, setSelectedEnquiry] = useState<InstitutionEnquiry | null>(null);
  const [responseNotes, setResponseNotes] = useState('');
  const [targetStatus, setTargetStatus] = useState<InstitutionEnquiryStatus>('responded');
  const [savingResponse, setSavingResponse] = useState(false);

  useEffect(() => {
    async function fetchEnquiries() {
      setLoading(true);
      try {
        const res = await listPartnerEnquiries(statusFilter === 'all' ? undefined : statusFilter);
        // Real enquiries only; none = the empty state.
        setEnquiries(res.data?.items ?? []);
        setLoadError(res.data ? null : res.error || 'Could not load enquiries.');
      } catch {
        setEnquiries([]);
        setLoadError('Could not load enquiries. Check your internet and refresh.');
      } finally {
        setLoading(false);
      }
    }
    fetchEnquiries();
  }, [statusFilter]);

  // A new-enquiry alert links here with ?enquiry=<id>: open that one once the list has loaded.
  const openedFromLink = useRef(false);
  useEffect(() => {
    if (openedFromLink.current || loading) return;
    const id = new URLSearchParams(window.location.search).get('enquiry');
    const enq = id ? enquiries.find((e) => e.id === id) : undefined;
    openedFromLink.current = true;
    if (enq) handleOpenEnquiry(enq);
  }, [loading, enquiries]);

  function handleOpenEnquiry(enq: InstitutionEnquiry) {
    setSelectedEnquiry(enq);
    setResponseNotes(enq.response || '');
    setTargetStatus(enq.status);
  }

  async function handleSaveResponse(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedEnquiry) return;
    setSavingResponse(true);

    setSaveError(null);
    try {
      const res = await respondToPartnerEnquiry(selectedEnquiry.id, {
        status: targetStatus,
        response: responseNotes.trim() || 'Response logged by admissions coordinator.',
      });
      if (!res.data) {
        // Keep the dialog open so nothing typed is lost; the change did NOT save.
        setSaveError(res.error || 'Could not save. Please try again.');
        return;
      }
      const saved = res.data;
      setEnquiries((prev) => prev.map((item) => (item.id === saved.id ? { ...item, ...saved } : item)));
      setSelectedEnquiry(null);
    } catch {
      setSaveError('Could not reach the server. Please try again.');
    } finally {
      setSavingResponse(false);
    }
  }

  const filteredEnquiries = enquiries.filter((item) => {
    const nameStr = item.name || '';
    const phoneStr = item.phone || '';
    const courseStr = item.course_name || '';
    const messageStr = item.message || '';

    const matchesSearch =
      nameStr.toLowerCase().includes(searchQuery.toLowerCase()) ||
      phoneStr.includes(searchQuery) ||
      courseStr.toLowerCase().includes(searchQuery.toLowerCase()) ||
      messageStr.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const kanbanColumns: Array<{ id: InstitutionEnquiryStatus; label: string; tone: string }> = [
    { id: 'new', label: '1. New Enquiries', tone: 'border-amber-500/30 bg-amber-50/70' },
    { id: 'responded', label: '2. In Progress / Responded', tone: 'border-zinc-300 bg-[#F5F5F5]' },
    { id: 'closed', label: '3. Enrolled / Closed', tone: 'border-zinc-300 bg-[#F5F5F5]' },
  ];

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-zinc-900 tracking-tight">
            Admissions Enquiries Desk
          </h1>
          <p className="text-xs text-zinc-500 mt-0.5">
            Real-time pipeline of prospective students requesting fee details, counselling, and cutoff info.
          </p>
        </div>

        {/* View Switcher */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div className="inline-flex rounded-xl bg-white border border-zinc-200 p-1">
            <button
              type="button"
              onClick={() => setViewMode('kanban')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition ${
                viewMode === 'kanban'
                  ? 'bg-zinc-900 text-white shadow-xs'
                  : 'text-zinc-500 hover:text-zinc-900'
              }`}
            >
              <Kanban className="h-3.5 w-3.5" />
              <span>Kanban</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition ${
                viewMode === 'table'
                  ? 'bg-zinc-900 text-white shadow-xs'
                  : 'text-zinc-500 hover:text-zinc-900'
              }`}
            >
              <List className="h-3.5 w-3.5" />
              <span>Table</span>
            </button>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by student name, phone, course, or query keywords..."
            className="w-full rounded-xl border border-zinc-200 bg-white pl-10 pr-4 py-2.5 text-xs text-zinc-900 placeholder-zinc-400 focus:border-zinc-300 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
          {[
            { id: 'all', label: 'All Inquiries' },
            { id: 'new', label: 'New' },
            { id: 'responded', label: 'Responded' },
            { id: 'closed', label: 'Closed' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`whitespace-nowrap px-3 py-2 text-xs font-semibold rounded-xl border transition ${
                statusFilter === tab.id
                  ? 'border-zinc-300 bg-[#EAEAEA] text-zinc-900'
                  : 'border-zinc-200 bg-white text-zinc-500 hover:text-zinc-900 hover:border-zinc-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {loadError && !loading && (
        <div className="rounded-2xl border border-amber-500/40 bg-amber-50 p-4 text-xs text-amber-900">{loadError}</div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="flex items-center justify-center py-24 text-zinc-500 gap-2">
          <Spinner size={20} className="text-zinc-900" />
          <span className="text-xs">Loading inquiries from ApplyFields database...</span>
        </div>
      )}

      {/* VIEW: KANBAN BOARD */}
      {!loading && viewMode === 'kanban' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {kanbanColumns.map((col) => {
            const colItems = filteredEnquiries.filter((item) => item.status === col.id);
            return (
              <div
                key={col.id}
                className={`rounded-2xl border ${col.tone} p-4 flex flex-col min-h-[460px]`}
              >
                {/* Column Header */}
                <div className="flex items-center justify-between pb-3 border-b border-zinc-200 mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-zinc-900">{col.label}</span>
                  </div>
                  <span className="rounded-full bg-[#F5F5F5] px-2 py-0.5 text-[11px] font-mono font-bold text-zinc-700">
                    {colItems.length}
                  </span>
                </div>

                {/* Cards */}
                <div className="space-y-3 flex-1 overflow-y-auto pr-1">
                  {colItems.map((enq) => (
                    <div
                      key={enq.id}
                      onClick={() => handleOpenEnquiry(enq)}
                      className="group cursor-pointer rounded-xl border border-zinc-200 bg-white p-4 transition hover:border-zinc-300 hover:bg-[#F5F5F5] shadow-xs space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h4 className="text-xs font-bold text-zinc-900 group-hover:text-zinc-900 transition">
                            {enq.name || 'Prospective Candidate'}
                          </h4>
                          <p className="text-[10px] text-zinc-500">
                            {new Date(enq.created_at).toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </p>
                        </div>
                        <span className="rounded bg-[#F5F5F5] px-1.5 py-0.5 text-[9px] font-bold text-zinc-900 border border-zinc-300">
                          {enq.course_name ? enq.course_name.split(' ')[0] : 'General'}
                        </span>
                      </div>

                      {enq.course_name && (
                        <div className="text-[11px] font-medium text-zinc-900 truncate">
                          Program: {enq.course_name}
                        </div>
                      )}

                      <p className="text-xs text-zinc-700 line-clamp-2 leading-relaxed bg-[#F5F5F5] p-2 rounded-lg border border-zinc-200">
                        &quot;{enq.message}&quot;
                      </p>

                      {enq.response && (
                        <div className="text-[10px] text-zinc-900 bg-[#F5F5F5] p-2 rounded-lg border border-zinc-300 line-clamp-2">
                          Admissions Officer: {enq.response}
                        </div>
                      )}

                      <div className="flex items-center justify-between text-[11px] pt-1 border-t border-zinc-200">
                        <span className="font-mono text-zinc-500 flex items-center gap-1">
                          <Phone className="h-3 w-3 text-zinc-900" />
                          {enq.phone || 'N/A'}
                        </span>
                        {enq.phone && (
                          <a
                            href={`https://wa.me/${enq.phone.replace(/[^0-9]/g, '')}`}
                            onClick={(e) => e.stopPropagation()}
                            target="_blank"
                            rel="noreferrer"
                            className="text-zinc-900 font-bold hover:underline"
                          >
                            WhatsApp →
                          </a>
                        )}
                      </div>
                    </div>
                  ))}

                  {colItems.length === 0 && (
                    <div className="text-center py-12 text-[11px] text-zinc-400">
                      No leads in this stage
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* VIEW: TABLE */}
      {!loading && viewMode === 'table' && (
        <div className="rounded-2xl border border-zinc-200 bg-white overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F7F7F7] text-[11px] font-bold text-zinc-500 border-b border-zinc-200">
                <tr>
                  <th className="p-4">Student Name</th>
                  <th className="p-4">Phone / WhatsApp</th>
                  <th className="p-4">Course Enquired</th>
                  <th className="p-4">Inquiry Excerpt</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e4e4e7]">
                {filteredEnquiries.map((enq) => (
                  <tr key={enq.id} className="hover:bg-[#F5F5F5] transition">
                    <td className="p-4">
                      <div className="font-bold text-zinc-900">{enq.name || 'Anonymous Student'}</div>
                      <div className="text-[11px] text-zinc-400">
                        {new Date(enq.created_at).toLocaleString()}
                      </div>
                    </td>
                    <td className="p-4 font-mono text-zinc-700">
                      <div>{enq.phone || 'N/A'}</div>
                      {enq.email && <div className="text-[11px] text-zinc-400">{enq.email}</div>}
                    </td>
                    <td className="p-4 text-zinc-900 font-medium">
                      {enq.course_name || 'General Admission Enquiry'}
                    </td>
                    <td className="p-4 max-w-xs truncate text-zinc-700">{enq.message}</td>
                    <td className="p-4">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          enq.status === 'new'
                            ? 'bg-amber-100/80 text-amber-800'
                            : enq.status === 'responded'
                            ? 'bg-[#EAEAEA] text-zinc-900'
                            : 'bg-[#EAEAEA] text-zinc-900'
                        }`}
                      >
                        {enq.status}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {enq.phone && (
                          <a
                            href={`https://wa.me/${enq.phone.replace(/[^0-9]/g, '')}`}
                            target="_blank"
                            rel="noreferrer"
                            className="rounded-lg border border-zinc-300 bg-[#F5F5F5] px-2.5 py-1 text-[11px] font-bold text-zinc-900 hover:bg-[#EAEAEA] transition"
                          >
                            WhatsApp
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => handleOpenEnquiry(enq)}
                          className="rounded-lg bg-zinc-900 px-3 py-1 text-[11px] font-bold text-white hover:bg-zinc-800 transition"
                        >
                          Manage
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* INQUIRY DETAIL & RESPONSE DRAWER MODAL */}
      {selectedEnquiry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#F7F7F7] backdrop-blur-sm">
          <div className="relative w-full max-w-xl rounded-3xl border border-zinc-200 bg-white p-6 sm:p-8 shadow-xs space-y-6">
            <div className="flex items-start justify-between pb-4 border-b border-zinc-200">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-bold text-zinc-900">{selectedEnquiry.name || 'Prospective Candidate'}</h3>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#EAEAEA] text-zinc-900">
                    {selectedEnquiry.status}
                  </span>
                </div>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Inquiry submitted on {new Date(selectedEnquiry.created_at).toLocaleString()}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedEnquiry(null)}
                className="p-1 rounded-lg text-zinc-500 hover:bg-[#F5F5F5] hover:text-zinc-900"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Student Message */}
            <div className="rounded-xl border border-zinc-200 bg-[#F5F5F5] p-4 space-y-2">
              <div className="text-[11px] font-bold text-zinc-500">
                Student Query &amp; Program:
              </div>
              <div className="text-xs font-semibold text-zinc-900">
                {selectedEnquiry.course_name || 'General Admission Guidance'}
              </div>
              <p className="text-xs text-zinc-900 leading-relaxed italic">
                &quot;{selectedEnquiry.message}&quot;
              </p>
            </div>

            {/* Quick Contact Actions */}
            <div className="flex flex-wrap items-center gap-3">
              {selectedEnquiry.phone && (
                <>
                  <a
                    href={`tel:${selectedEnquiry.phone}`}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-[#F5F5F5] px-4 py-2 text-xs font-bold text-zinc-900 hover:bg-[#EAEAEA] transition"
                  >
                    <Phone className="h-3.5 w-3.5 text-zinc-900" />
                    Call {selectedEnquiry.phone}
                  </a>
                  <a
                    href={`https://wa.me/${selectedEnquiry.phone.replace(/[^0-9]/g, '')}?text=Hello%20${encodeURIComponent(
                      selectedEnquiry.name || 'Candidate'
                    )},%20this%20is%20from%20the%20Admissions%20Office%20regarding%20your%20inquiry%20on%20ApplyFields.`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 px-4 py-2 text-xs font-bold text-white hover:bg-zinc-800 transition"
                  >
                    Open Official WhatsApp Chat →
                  </a>
                </>
              )}
            </div>

            {/* Response Form */}
            <form onSubmit={handleSaveResponse} className="space-y-4 pt-2">
              <div>
                <label className="block text-xs font-semibold text-zinc-700">Update Lead CRM Status</label>
                <select
                  value={targetStatus}
                  onChange={(e) => setTargetStatus(e.target.value as InstitutionEnquiryStatus)}
                  className="mt-1 w-full rounded-xl border border-zinc-200 bg-[#F5F5F5] px-4 py-2.5 text-xs text-zinc-900 focus:border-zinc-300 focus:outline-none"
                >
                  <option value="new">New (Uncontacted)</option>
                  <option value="responded">In Progress / Responded</option>
                  <option value="closed">Closed / Enrolled</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700">
                  Officer Response / Internal Notes
                </label>
                <textarea
                  value={responseNotes}
                  onChange={(e) => setResponseNotes(e.target.value)}
                  rows={3}
                  placeholder="Record counselling notes or official reply sent to student..."
                  className="mt-1 w-full rounded-xl border border-zinc-200 bg-[#F5F5F5] px-4 py-2.5 text-xs text-zinc-900 placeholder-zinc-400 focus:border-zinc-300 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                {saveError && (
                  <p role="alert" className="mr-auto text-xs font-semibold text-red-600">
                    {saveError}
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => setSelectedEnquiry(null)}
                  className="rounded-xl border border-zinc-200 bg-[#F5F5F5] px-4 py-2 text-xs font-semibold text-zinc-700 hover:text-zinc-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingResponse}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 px-5 py-2 text-xs font-bold text-white hover:bg-zinc-800 transition disabled:opacity-50"
                >
                  {savingResponse ? <Spinner size={16} /> : 'Save & Update'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
