import type { UpdateList } from '@applyfields/types';
import { ApiOffline } from '@/components/opportunity';
import { apiGetPublic } from '@/lib/server-api';
import { UpdatesClient } from './updates-client';

/** Results, admit cards, answer keys — rendered on the server so search engines see every update. */
export default async function Page() {
  const list = await apiGetPublic<UpdateList>('/updates', 300);
  if (!list) return <ApiOffline />;
  return <UpdatesClient updates={list.items} />;
}
