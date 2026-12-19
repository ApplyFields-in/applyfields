import type { HomeSummary } from '@applyfields/types';
import { connection } from 'next/server';
import { HomeDoors, HomeIntro, TopJobs } from '@/components/home/home-blocks';
import { ApiOffline } from '@/components/opportunity';
import { apiGetAsUser } from '@/lib/server-api';
import { ClientAuthDashboardSwitch } from '@/components/dashboard/client-auth-dashboard-switch';

export const metadata = { alternates: { canonical: '/' } };

/** Home: signed out = three doors + top government jobs (real data only); signed in = personal dashboard. */
export default async function HomePage() {
  await connection();
  const home = await apiGetAsUser<HomeSummary>('/home');
  const live = home && !home.sample ? home : null;
  const openJobs = live?.stats.find((s) => s.key === 'open_jobs')?.value ?? 0;

  const publicDashboard = (
    <div className="space-y-10 pb-12 pt-12 sm:pt-16">
      <HomeIntro />
      <HomeDoors openJobs={openJobs} />
      {/* top_jobs may be missing while an older API is deployed */}
      {live ? <TopJobs items={live.top_jobs ?? []} /> : <ApiOffline />}
    </div>
  );

  return (
    <ClientAuthDashboardSwitch home={live} publicDashboard={publicDashboard} initialLoggedIn={Boolean(live?.personal)} />
  );
}
