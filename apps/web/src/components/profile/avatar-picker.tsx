'use client';

import React, { useState } from 'react';
import { Camera, X, Check, AlertCircle } from 'lucide-react';
import type { UserProfile } from '@applyfields/types';
import { PixelAvatar, PIXEL_AVATARS } from '@/components/pixel-avatars';
import { apiPut } from '@/lib/api';
import { useProfileText } from '@/lib/i18n/profile-text';
import { showAppToast } from '@/components/toast-notification-provider';
import { ModalPortal } from '@/components/ui/modal-portal';

/** The photo at the top of the profile page; tapping it opens the picture chooser. */
export function AvatarPicker({
  profile,
  initials,
  onProfileUpdate,
}: {
  profile: UserProfile | null;
  initials: string;
  onProfileUpdate: (updated: UserProfile) => void;
}) {
  const tx = useProfileText();
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const avatar = profile?.avatar_url;

  const handleSelectAvatar = async (avatarId: string) => {
    setSaving(true);
    setError(null);
    const res = await apiPut<UserProfile>('/me/profile', { avatar_url: avatarId });
    setSaving(false);

    if (res.error || !res.data) {
      setError(res.error || tx('save_failed'));
    } else {
      onProfileUpdate(res.data);
      setShowModal(false);
      showAppToast({ message: tx('saved_toast'), type: 'success' });
      window.dispatchEvent(new Event('auth-changed'));
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setShowModal(true)}
        title={tx('photo_change')}
        aria-label={tx('photo_change')}
        className="group relative size-20 shrink-0 rounded-2xl focus-visible:ring-2 focus-visible:ring-[#0E7BF4] focus-visible:outline-none"
      >
        <span className="flex size-full items-center justify-center overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-50 shadow-xs">
          {avatar?.startsWith('pixel-') ? (
            <PixelAvatar avatarId={avatar} size={72} />
          ) : avatar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={avatar} alt="" className="size-full object-cover" />
          ) : (
            <span className="flex size-full items-center justify-center bg-[#082046] text-2xl font-black tracking-wider text-white">
              {initials}
            </span>
          )}
        </span>
        <span className="absolute -bottom-1.5 -right-1.5 flex size-7 items-center justify-center rounded-full border-2 border-white bg-[#082046] text-white shadow-md transition-colors group-hover:bg-[#0e7bf4]">
          <Camera className="size-3.5" />
        </span>
      </button>

      <ModalPortal open={showModal} onClose={() => setShowModal(false)}>
        <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 sm:p-7 shadow-xl my-auto max-h-[90vh] flex flex-col">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 shrink-0">
            <h3 className="text-base font-bold text-slate-900">{tx('photo_title')}</h3>
            <button
              type="button"
              onClick={() => setShowModal(false)}
              className="flex size-11 items-center justify-center rounded-xl text-slate-400 hover:text-slate-700"
              aria-label={tx('close')}
            >
              <X className="size-5" />
            </button>
          </div>

          {error && (
            <div role="alert" className="mt-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center gap-2">
              <AlertCircle className="size-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-3 overflow-y-auto p-1 flex-1">
            {PIXEL_AVATARS.map((av) => {
              const isSelected = avatar === av.id;
              return (
                <button
                  key={av.id}
                  type="button"
                  onClick={() => handleSelectAvatar(av.id)}
                  disabled={saving}
                  aria-pressed={isSelected}
                  className={`p-3 rounded-2xl border text-center transition-all flex flex-col items-center gap-2 ${
                    isSelected
                      ? 'border-[#0E7BF4] bg-blue-50/50 shadow-xs'
                      : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <PixelAvatar avatarId={av.id} size={56} />
                  <span className="text-xs font-bold text-slate-800 line-clamp-1">{av.name}</span>
                  {isSelected && (
                    <span className="text-[10px] font-bold text-[#0E7BF4] flex items-center gap-0.5">
                      <Check className="size-3" /> {tx('photo_active')}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </ModalPortal>
    </>
  );
}
