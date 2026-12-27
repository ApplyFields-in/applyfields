'use client';

import { AccountSettings } from '@/components/account-settings';

export default function InstitutionSettingsPage() {
  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-zinc-900 tracking-tight">Settings</h1>
        <p className="text-xs text-zinc-500 mt-1">
          How your admissions desk hears about new student enquiries, and where your account is signed in.
        </p>
      </div>
      <AccountSettings />
    </div>
  );
}
