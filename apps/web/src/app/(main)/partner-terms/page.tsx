import { LegalPage, legalMetadata } from '@/components/legal-page';

export const metadata = legalMetadata('partner-terms');

export default function Page() {
  return <LegalPage slug="partner-terms" />;
}
