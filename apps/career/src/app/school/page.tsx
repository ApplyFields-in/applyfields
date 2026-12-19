import { StagePage } from '@/components/stage-page';
import { canonicalUrl } from '@/lib/urls';

export const metadata = { title: 'Careers you can start from school', alternates: { canonical: canonicalUrl('/school') } };

export default function Page() {
  return <StagePage stage="school" />;
}
