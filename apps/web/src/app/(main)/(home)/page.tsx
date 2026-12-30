import type { HomeSummary } from '@applyfields/types';
import { Skeleton } from '@applyfields/ui';
import { cookies } from 'next/headers';
import { Suspense } from 'react';
import { HomeDoors, HomeIntro, TopJobs } from '@/components/home/home-blocks';
import { QuickEligibility } from '@/components/home/quick-eligibility';
import { ApiOffline } from '@/components/opportunity';
import { apiGetAsUser } from '@/lib/server-api';
import { ClientAuthDashboardSwitch } from '@/components/dashboard/client-auth-dashboard-switch';
import { HomeSkeleton } from './skeleton';

export const metadata = {
  title: { absolute: 'ApplyFields — Government Jobs, Exams & Scholarships in India' },
  description:
    'Find government jobs, exams, scholarships, admissions and government services in India. Check your eligibility and get the official apply link.',
  alternates: { canonical: '/' },
};

type Home = Promise<HomeSummary | null>;

/**
 * Home: signed out = eligibility quick check, doors, top government jobs (real data only); signed in = personal dashboard.
 * Signed out, the page goes out at once and only the parts that need the API arrive later.
 */
export default async function HomePage() {
  const signedIn = (await cookies()).has('accessToken');
  const home: Home = apiGetAsUser<HomeSummary>('/home').then((h) => (h && !h.sample ? h : null));

  if (signedIn) {
    return (
      <Suspense fallback={<HomeSkeleton />}>
        <SignedInHome home={home} />
      </Suspense>
    );
  }
  return <ClientAuthDashboardSwitch home={null} publicDashboard={<PublicHome home={home} />} />;
}

async function SignedInHome({ home }: { home: Home }) {
  const live = await home;
  return (
    <ClientAuthDashboardSwitch
      home={live}
      publicDashboard={<PublicHome home={home} />}
      initialLoggedIn={Boolean(live?.personal)}
    />
  );
}

function PublicHome({ home }: { home: Home }) {
  return (
    <div className="space-y-10 pb-12 pt-12 sm:pt-16">
      <HomeIntro />
      <QuickEligibility />
      <Suspense fallback={<HomeDoors openJobs={null} />}>
        <Doors home={home} />
      </Suspense>
      <Suspense fallback={<Skeleton className="h-[560px] rounded-2xl" />}>
        <Jobs home={home} />
      </Suspense>
    </div>
  );
}

async function Doors({ home }: { home: Home }) {
  return <HomeDoors openJobs={(await home)?.stats.find((s) => s.key === 'open_jobs')?.value ?? 0} />;
}

async function Jobs({ home }: { home: Home }) {
  const live = await home;
  // top_jobs may be missing while an older API is deployed
  return live ? <TopJobs items={live.top_jobs ?? []} /> : <ApiOffline />;
}
