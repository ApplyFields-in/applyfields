/**
 * What a centre's service is about, read from its name ("New Physical NSDL / UTI PAN Card" → pan).
 * Partners type service names freely, so the picture, the Telugu words and "find by service" all
 * come from here. One list for the services portal, partner portal and the apps.
 *
 * ponytail: matches words in the name; when partners pick from a fixed list (partner_services.service_id),
 * use that service's category instead.
 */
export const SERVICE_KINDS = [
  { id: 'pan', label: 'PAN card', te: 'పాన్ కార్డ్', ion: 'card-outline' },
  { id: 'aadhaar', label: 'Aadhaar', te: 'ఆధార్', ion: 'finger-print-outline' },
  { id: 'certificate', label: 'Certificates', te: 'సర్టిఫికెట్లు', ion: 'ribbon-outline' },
  { id: 'print', label: 'Xerox & print', te: 'జిరాక్స్, ప్రింట్', ion: 'print-outline' },
  { id: 'exam', label: 'Job & exam forms', te: 'ఉద్యోగ, పరీక్ష ఫారాలు', ion: 'create-outline' },
  { id: 'photo', label: 'Photos', te: 'ఫోటోలు', ion: 'camera-outline' },
] as const;

export type ServiceKind = (typeof SERVICE_KINDS)[number]['id'];

// First match wins: "Xerox of Aadhaar card" is a xerox job, "Aadhaar card print" is an Aadhaar one,
// "Police clearance certificate" is a certificate, "Hall ticket printout" is a print.
const RULES: [ServiceKind, RegExp][] = [
  ['print', /xerox|photo ?cop|photostat|laminat|binding|జిరాక్స్/i],
  ['photo', /\bphotos?\b|\bphotographs?\b|ఫోటో/i],
  ['pan', /\bpan(\s?cards?)?\b|పాన్/i],
  ['aadhaar', /\ba+dh?aa?r\b|ఆధార్/i],
  [
    'certificate',
    /certificat|సర్టిఫికె|\b(caste|ews|obc|domicile|nativity)\b|\b(income|residence|birth|death)\b(?!\s+tax)/i,
  ],
  ['print', /\bprint|\bscan|\btyping\b|\bdtp\b|ప్రింట్/i],
  [
    'exam',
    /\b(exams?|ssc|upsc|appsc|tspsc|tgpsc|rrb|ibps|nda|cds|neet|jee|eamcet|eapcet|dsc|constable|recruitment|jobs?)\b|\bform[ -]?filling\b|పరీక్ష|ఉద్యోగ/i,
  ],
];

/** The kind's name in the reader's language: Telugu when they chose it, otherwise English. */
export const kindLabel = (kind: { label: string; te: string }, locale: string) => (locale === 'te' ? kind.te : kind.label);

export function serviceKind(name: string | null | undefined) {
  const id = name ? RULES.find(([, re]) => re.test(name))?.[0] : undefined;
  return SERVICE_KINDS.find((k) => k.id === id) ?? null;
}
