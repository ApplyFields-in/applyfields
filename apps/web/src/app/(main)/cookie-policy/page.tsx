import { buttonClass } from '@applyfields/ui';
import { CookiePreferencesTrigger } from '@/components/cookie-banner';
import { LegalPage, legalMetadata } from '@/components/legal-page';

export const metadata = legalMetadata('cookie-policy');

export default function Page() {
  return (
    <LegalPage slug="cookie-policy">
      <CookiePreferencesTrigger className={buttonClass({ variant: 'primary', size: 'sm', className: 'mt-4' })}>
        Cookie preferences
      </CookiePreferencesTrigger>
    </LegalPage>
  );
}
