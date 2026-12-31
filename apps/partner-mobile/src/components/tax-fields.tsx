/** PAN, GST and bank inputs, used at sign-up and on the Tax & bank screen (web: components/tax-details.tsx). */
import type { PartnerTaxInput } from '@applyfields/types';
import { View } from 'react-native';

import { Chips, Field, Muted } from '@/components/ui';
import { S } from '@/theme';

export const EMPTY_TAX: PartnerTaxInput = {
  pan: '',
  gst_registered: false,
  gstin: '',
  account_holder: '',
  ifsc: '',
  bank_account: '',
};

const GST = [
  { value: 'no', label: 'Not registered' },
  { value: 'yes', label: 'Registered' },
] as const;

export function TaxFields({
  value: t,
  onChange,
  savedLast4,
}: {
  value: PartnerTaxInput;
  onChange: (next: PartnerTaxInput) => void;
  /** An account is already saved: leaving the number empty keeps it. */
  savedLast4?: string;
}) {
  const set = (patch: Partial<PartnerTaxInput>) => onChange({ ...t, ...patch });
  const code = { autoCapitalize: 'characters', autoCorrect: false, autoComplete: 'off' } as const;
  return (
    <>
      <Muted>Used to work out tax and pay you. Citizens never see this. Your account number is stored encrypted.</Muted>
      <Field label="PAN of the owner or business" value={t.pan} onChangeText={(pan) => set({ pan })} placeholder="ABCPE1234F" maxLength={10} {...code} />
      <Muted>Is the business registered for GST?</Muted>
      <View style={{ marginHorizontal: -S.lg }}>
        <Chips options={[...GST]} value={t.gst_registered ? 'yes' : 'no'} onChange={(v) => set({ gst_registered: v === 'yes' })} />
      </View>
      {t.gst_registered ? (
        <Field label="GSTIN" value={t.gstin ?? ''} onChangeText={(gstin) => set({ gstin })} placeholder="15 characters" maxLength={15} {...code} />
      ) : null}
      <Field
        label="Bank account holder name"
        value={t.account_holder}
        onChangeText={(account_holder) => set({ account_holder })}
        placeholder="As printed in the passbook"
        maxLength={120}
      />
      <Field
        label="Bank account number"
        value={t.bank_account ?? ''}
        onChangeText={(bank_account) => set({ bank_account })}
        placeholder={savedLast4 ? `Saved, ends in ${savedLast4}` : '9 to 18 digits'}
        hint={savedLast4 ? 'Leave empty to keep the saved account.' : undefined}
        keyboardType="number-pad"
        maxLength={24}
        autoComplete="off"
      />
      <Field label="IFSC code" value={t.ifsc} onChangeText={(ifsc) => set({ ifsc })} placeholder="SBIN0001234" maxLength={11} {...code} />
    </>
  );
}
