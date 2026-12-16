import { StagePage } from '@/components/stage-page';
import { canonicalUrl } from '@/lib/urls';

export const metadata = { title: 'Your first job in each career', alternates: { canonical: canonicalUrl('/working') } };

export default function Page() {
  return <StagePage stage="working" />;
}
