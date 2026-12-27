import type { OpportunityDetail } from '@applyfields/types';

/**
 * The one official link for the phone bar. "Apply" only when the notice has an application link and
 * applications are open; otherwise the organisation's page, then the notice itself (null = no link at all).
 */
export function officialAction(
  links: Pick<OpportunityDetail['links'], 'apply_url' | 'official_page_url' | 'notification_pdf_url'>,
  open: boolean,
): { href: string; label: string; isApply: boolean } | null {
  if (links.apply_url && open) return { href: links.apply_url, label: 'Apply on official site', isApply: true };
  if (links.official_page_url) return { href: links.official_page_url, label: 'Official page', isApply: false };
  if (links.notification_pdf_url) return { href: links.notification_pdf_url, label: 'Official notice', isApply: false };
  return null;
}
