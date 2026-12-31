/** PAN, GST and bank details. GET / PUT /partners/me/tax. Owner only; the account number comes back as its last 4 digits. */
import type { PartnerTaxInput, PartnerTaxResponse } from '@applyfields/types';
import { cleanPartnerTax, partnerTaxProblem } from '@applyfields/types/src/partner-tax';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';

import { TaxFields, EMPTY_TAX } from '@/components/tax-fields';
import { Button, Card, ErrorNote, Loading, Page } from '@/components/ui';
import { api } from '@/lib/api';
import { useApi } from '@/lib/use-api';
import { S } from '@/theme';

export default function TaxDetails() {
  const router = useRouter();
  const { data, loading, error: loadError } = useApi<PartnerTaxResponse>('/partners/me/tax');
  const [form, setForm] = useState<PartnerTaxInput>(EMPTY_TAX);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Prefill once; a later re-fetch (screen refocus) must not wipe what the partner is typing.
  const [filled, setFilled] = useState(false);
  useEffect(() => {
    const d = data?.details;
    if (!d || filled) return;
    setFilled(true);
    setForm({ ...EMPTY_TAX, pan: d.pan, gst_registered: d.gst_registered, gstin: d.gstin ?? '', account_holder: d.account_holder, ifsc: d.ifsc });
  }, [data, filled]);

  if (loading && !data) return <Loading />;
  if (!data) return <ErrorNote text={loadError ?? 'Could not load your tax and bank details.'} />;

  async function save() {
    const clean = cleanPartnerTax(form);
    const problem = partnerTaxProblem(clean, !!data?.details);
    if (problem) return setError(problem);
    setBusy(true);
    setError(null);
    const res = await api.put<PartnerTaxResponse>('/partners/me/tax', clean);
    setBusy(false);
    if (!res.data) return setError(res.error ?? 'Could not save.');
    router.back();
  }

  return (
    <Page>
      <Card style={{ padding: S.lg, gap: S.md }}>
        <TaxFields value={form} onChange={setForm} savedLast4={data.details?.bank_account_last4} />
      </Card>
      <ErrorNote text={error} />
      <Button label={busy ? 'Saving…' : 'Save details'} disabled={busy} onPress={save} />
    </Page>
  );
}
