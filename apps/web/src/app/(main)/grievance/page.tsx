import { LegalPage, legalMetadata } from '@/components/legal-page';

export const metadata = legalMetadata('grievance');

export default function Page() {
  return <LegalPage slug="grievance" />;
}
