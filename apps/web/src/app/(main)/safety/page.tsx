import { LegalPage, legalMetadata } from '@/components/legal-page';

export const metadata = legalMetadata('safety');

export default function Page() {
  return <LegalPage slug="safety" />;
}
