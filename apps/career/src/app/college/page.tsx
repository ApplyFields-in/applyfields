import { StagePage } from '@/components/stage-page';
import { canonicalUrl } from '@/lib/urls';

export const metadata = { title: 'Careers to build in college', alternates: { canonical: canonicalUrl('/college') } };

export default function Page() {
  return <StagePage stage="college" />;
}
