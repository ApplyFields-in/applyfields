'use client';

import React, { useState } from 'react';
import {
  Camera,
  X,
  Check,
  AlertCircle,
  BadgeCheck,
  AtSign,
  Mail,
  Phone,
  Sparkles,
} from 'lucide-react';
import type { UserProfile, UserSummary } from '@applyfields/types';
import { PixelAvatar, PIXEL_AVATARS } from '@/components/pixel-avatars';
import { apiPut } from '@/lib/api';
import { showAppToast } from '@/components/toast-notification-provider';
import { ModalPortal } from '@/components/ui/modal-portal';

interface PhotoAvatarSectionProps {
  profile: UserProfile | null;
  user?: UserSummary | null;
  onProfileUpdate: (updated: UserProfile) => void;
}

export function PhotoAvatarSection({
  profile,
  user,
  onProfileUpdate,
}: PhotoAvatarSectionProps) {
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const currentAvatar = profile?.avatar_url || 'pixel-scholar';
  const isPixelAvatar = currentAvatar.startsWith('pixel-');
  const activePersona = PIXEL_AVATARS.find((a) => a.id === currentAvatar);
  const displayName = profile?.full_name?.trim() || user?.email?.split('@')[0] || 'Candidate';
  const initials = displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('') || 'AF';

  const handleSelectAvatar = async (avatarId: string) => {
    setSaving(true);
    setError(null);

    const res = await apiPut<UserProfile>('/me/profile', {
      avatar_url: avatarId,
    });
    setSaving(false);

    if (res.error || !res.data) {
      setError(res.error || 'Failed to update avatar.');
    } else {
      onProfileUpdate(res.data);
      setShowModal(false);
      showAppToast({ message: 'Avatar updated successfully!', type: 'success' });
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('auth-changed'));
      }
    }
  };

  return (
    <section
      id="photo-avatar-section"
      className="rounded-3xl border border-[#c4d2e3] bg-gradient-to-br from-white via-[#F8FBFF] to-[#eef5fd] p-6 sm:p-7 shadow-xs"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="flex items-start sm:items-center gap-4">
          <div className="relative group shrink-0">
            <button
              type="button"
              onClick={() => setShowModal(true)}
              title="Change Persona Avatar"
              className="size-20 rounded-2xl bg-gradient-to-br from-[#082046] via-[#0e7bf4] to-indigo-600 p-1 flex items-center justify-center shadow-md overflow-hidden focus-visible:ring-2 focus-visible:ring-[#0E7BF4] focus-visible:outline-none"
            >
              {isPixelAvatar ? (
                <PixelAvatar avatarId={currentAvatar} size={72} />
              ) : currentAvatar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={currentAvatar}
                  alt={displayName}
                  className="size-full rounded-xl object-cover bg-white"
                />
              ) : (
                <span className="text-xl font-black text-white tracking-wider">{initials}</span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setShowModal(true)}
              className="absolute -bottom-1.5 -right-1.5 size-7 rounded-full bg-[#082046] text-white flex items-center justify-center shadow-md border-2 border-white hover:bg-[#0e7bf4] transition-colors"
              title="Change Avatar"
              aria-label="Change Avatar"
            >
              <Camera className="size-3.5" />
            </button>
          </div>

          <div className="min-w-0 space-y-1.5">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-base font-extrabold text-[#082046] tracking-tight">
                Profile Avatar &amp; Identification
              </h3>
              <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-blue-50 text-[#0E7BF4] border border-blue-200">
                <Sparkles className="size-3" />
                {activePersona ? activePersona.name : 'Candidate Identity'}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
              <span className="font-bold text-slate-900">{displayName}</span>
              {profile?.handle && (
                <span className="inline-flex items-center gap-0.5 font-mono text-[11px] font-semibold text-[#0E7BF4] bg-white px-2 py-0.5 rounded-md border border-slate-200">
                  <AtSign className="size-3" />
                  {profile.handle}
                </span>
              )}
              {(user?.email_verified || user?.phone_verified) && (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                  <BadgeCheck className="size-3.5" /> Verified ID
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-500">
              {user?.email && (
                <span className="inline-flex items-center gap-1 truncate">
                  <Mail className="size-3 text-slate-400 shrink-0" />
                  {user.email}
                </span>
              )}
              {user?.phone && (
                <span className="inline-flex items-center gap-1 font-mono">
                  <Phone className="size-3 text-slate-400 shrink-0" />
                  {user.phone}
                </span>
              )}
            </div>

            <p className="text-[11px] text-slate-500 max-w-lg">
              Displayed on your candidate portfolio card, application slips, and verification records.
            </p>
          </div>
        </div>

        <div className="shrink-0">
          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="inline-flex items-center min-h-[44px] gap-2 px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-[#082046] hover:border-[#0E7BF4] hover:text-[#0E7BF4] transition-colors shadow-2xs"
          >
            <Camera className="size-3.5 text-[#0E7BF4]" />
            <span>Change Avatar</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="mt-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center gap-2">
          <AlertCircle className="size-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Persona Selection Modal */}
      <ModalPortal open={showModal} onClose={() => setShowModal(false)}>
        <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 sm:p-7 shadow-xl my-auto max-h-[90vh] flex flex-col">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 shrink-0">
            <h3 className="text-base font-bold text-slate-900">
              Select Your Pixel Persona
            </h3>
            <button
              type="button"
              onClick={() => setShowModal(false)}
              className="p-1 rounded-xl text-slate-400 hover:text-slate-700"
              aria-label="Close persona modal"
            >
              <X className="size-5" />
            </button>
          </div>

          <p className="text-xs text-slate-500 mt-3 shrink-0">
            Choose an official ApplyFields scholar persona to represent your application profile.
          </p>

          <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-3 overflow-y-auto p-1 flex-1">
            {PIXEL_AVATARS.map((av) => {
              const isSelected = currentAvatar === av.id;
              return (
                <button
                  key={av.id}
                  type="button"
                  onClick={() => handleSelectAvatar(av.id)}
                  disabled={saving}
                  className={`p-3 rounded-2xl border text-center transition-all flex flex-col items-center gap-2 ${
                    isSelected
                      ? 'border-[#0E7BF4] bg-blue-50/50 shadow-xs'
                      : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <PixelAvatar avatarId={av.id} size={56} />
                  <span className="text-xs font-bold text-slate-800 line-clamp-1">
                    {av.name}
                  </span>
                  {isSelected && (
                    <span className="text-[10px] font-bold text-[#0E7BF4] flex items-center gap-0.5">
                      <Check className="size-3" /> Active
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-end shrink-0">
            <button
              type="button"
              onClick={() => setShowModal(false)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              Close
            </button>
          </div>
        </div>
      </ModalPortal>
    </section>
  );
}
