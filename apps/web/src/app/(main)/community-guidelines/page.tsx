import { LegalPage, legalMetadata } from '@/components/legal-page';

export const metadata = legalMetadata('community-guidelines');

export default function Page() {
  return <LegalPage slug="community-guidelines" />;
}
