import { Camera, CreditCard, FilePen, FileText, Fingerprint, Printer, ScrollText, type LucideIcon } from 'lucide-react';

// Keys are the ids in @applyfields/types/src/service-kind.
const ICONS: Record<string, LucideIcon> = {
  pan: CreditCard,
  aadhaar: Fingerprint,
  certificate: ScrollText,
  print: Printer,
  exam: FilePen,
  photo: Camera,
};

/** The picture for a kind of centre service; a plain page when the kind isn't known. Always show words next to it. */
export function ServiceIcon({ kind, className }: { kind: string | null | undefined; className?: string }) {
  const Icon = (kind && ICONS[kind]) || FileText;
  return <Icon className={className} aria-hidden="true" />;
}
