import type { PublicProfileResponse } from '@applyfields/types';
import { apiGetAsUser } from '@/lib/server-api';
import { ProfileClient } from './profile-client';

/** Public candidate profile — rendered on the server so shared links show the full profile. */
export default async function Page({ params }: PageProps<'/u/[handle]'>) {
  const { handle } = await params;
  const profile = await apiGetAsUser<PublicProfileResponse>(`/users/public/${encodeURIComponent(handle)}`);
  return <ProfileClient key={handle} handle={handle} profile={profile} />;
}
