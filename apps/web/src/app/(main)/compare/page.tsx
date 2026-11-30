import type { OpportunityDetail } from '@applyfields/types';
import { apiGetAsUser } from '@/lib/server-api';
import { CompareClient } from './compare-client';

/** Side-by-side compare — a shared /compare?a=…&b=… link is rendered on the server with both items. */
export default async function Page({ searchParams }: PageProps<'/compare'>) {
  const sp = await searchParams;
  const one = (v: string | string[] | undefined) => (typeof v === 'string' && v ? v : null);
  const a = one(sp.a);
  const b = one(sp.b);
  const get = (slug: string | null) =>
    slug ? apiGetAsUser<OpportunityDetail>(`/opportunities/${encodeURIComponent(slug)}`) : Promise.resolve(null);
  const [itemA, itemB] = await Promise.all([get(a), get(b)]);
  return <CompareClient initial={{ a, b, itemA, itemB }} />;
}
