/**
 * Extract only the customer-provided fields from a booking for the partner Form Assistant.
 * Never invent defaults or placeholder values — missing fields are omitted completely.
 */

export interface BookingCopyField {
  key: string;
  label: string;
  value: string;
}

export interface BookingCopySource {
  citizenName?: string | null;
  citizenPhone?: string | null;
  notes?: string | null;
}

const PLACEHOLDER_NAMES = new Set(['citizen', 'citizen applicant']);

const INTAKE_VALUE_LABELS: Record<string, string> = {
  new_pan_citizen: 'New PAN (Citizen)',
  pan_correction_update: 'PAN Correction / Update',
  instant_epan: 'Instant e-PAN',
  reprint_lost_pan: 'Reprint Lost PAN',
  address_update_assistance: 'Address Update Assistance',
  pvc_card_order: 'PVC Card Order',
  name_correction_support: 'Name Correction Support',
  biometric_slot_guidance: 'Biometric Slot Guidance',
  mobile_linking_token: 'Mobile Linking Token',
  income_certificate: 'Income Certificate',
  caste_certificate: 'Caste Certificate',
  residence_domicile: 'Residence / Domicile Certificate',
  ews_certificate: 'EWS Certificate',
  obc_ncl: 'OBC-NCL Certificate',
  black_and_white: 'Black & White',
  color: 'Color',
  single_sided: 'Single-Sided',
  double_sided: 'Double-Sided',
  corner_staple: 'Corner Staple',
  spiral_binding: 'Spiral Binding',
  hard_cover_project_binding: 'Hard-Cover Project Binding',
  lamination: 'Lamination',
  store_visit_slot: 'Store Visit Slot',
  express_counter: 'Express Counter',
  male: 'Male',
  female: 'Female',
  other: 'Other',
};

const INTAKE_SECTION_FIELDS: Record<string, ReadonlyArray<readonly [string, string]>> = {
  panData: [
    ['fullName', 'Applicant Full Name (PAN)'],
    ['fatherName', "Father's Name"],
    ['dateOfBirth', 'Date of Birth'],
    ['gender', 'Gender'],
    ['mobileNumber', 'Mobile Number (PAN)'],
    ['email', 'Email'],
    ['applicationType', 'PAN Application Type'],
    ['identityProofType', 'Identity Proof'],
    ['addressProofType', 'Address Proof'],
  ],
  aadhaarData: [
    ['applicantName', 'Applicant Name (Aadhaar)'],
    ['maskedUid', 'Masked Aadhaar (UID)'],
    ['mobileLinked', 'Aadhaar Linked Mobile'],
    ['serviceSubtype', 'Aadhaar Service'],
    ['targetUpdateField', 'Field to Update'],
    ['supportingDocType', 'Supporting Document'],
  ],
  meesevaData: [
    ['beneficiaryName', 'Beneficiary Name'],
    ['certificateType', 'Certificate Type'],
    ['rationCardNumber', 'Ration Card Number'],
    ['mandal', 'Mandal'],
    ['villageWard', 'Village / Ward'],
    ['annualIncome', 'Annual Income'],
    ['casteCategory', 'Caste Category'],
  ],
  xeroxData: [
    ['printMode', 'Print Mode'],
    ['paperSize', 'Paper Size'],
    ['sides', 'Print Sides'],
    ['copies', 'Copies'],
    ['finishing', 'Finishing'],
    ['pickupMode', 'Pickup Mode'],
  ],
};

const SKIP_INTAKE_KEYS = new Set(['autofilledFromVault', 'estimatedCost']);

function cleanString(value: unknown): string {
  if (typeof value === 'string') return value.trim();
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  return '';
}

function formatIntakeValue(raw: string): string {
  return INTAKE_VALUE_LABELS[raw] ?? raw;
}

function humanizeKey(key: string): string {
  return key
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .replace(/^\w/, (c) => c.toUpperCase());
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function extractIntakeFields(
  intake: Record<string, unknown>,
  applicantName: string,
  applicantPhone: string,
  pushField: (key: string, label: string, value: string) => void,
) {
  const sameAs = (value: string, existing: string) =>
    Boolean(existing) && value.trim().toLowerCase() === existing.trim().toLowerCase();

  for (const [sectionKey, sectionFields] of Object.entries(INTAKE_SECTION_FIELDS)) {
    const section = intake[sectionKey];
    if (!isPlainObject(section)) continue;

    const handled = new Set<string>();
    for (const [fieldKey, label] of sectionFields) {
      handled.add(fieldKey);
      const raw = cleanString(section[fieldKey]);
      if (!raw) continue;
      if (
        (fieldKey === 'fullName' || fieldKey === 'applicantName' || fieldKey === 'beneficiaryName') &&
        sameAs(raw, applicantName)
      ) {
        continue;
      }
      if ((fieldKey === 'mobileNumber' || fieldKey === 'mobileLinked') && sameAs(raw, applicantPhone)) {
        continue;
      }
      pushField(`intake_${sectionKey}_${fieldKey}`, label, formatIntakeValue(raw));
    }

    if (sectionKey === 'xeroxData' && Array.isArray(section.files)) {
      handled.add('files');
      const fileNames = section.files
        .map((f) => (isPlainObject(f) ? cleanString(f.name) : ''))
        .filter(Boolean);
      if (fileNames.length > 0) {
        pushField('intake_xeroxData_files', 'Print Files', fileNames.join(', '));
      }
    }

    for (const [extraKey, extraVal] of Object.entries(section)) {
      if (handled.has(extraKey) || SKIP_INTAKE_KEYS.has(extraKey)) continue;
      const raw = cleanString(extraVal);
      if (raw) {
        pushField(`intake_${sectionKey}_${extraKey}`, humanizeKey(extraKey), formatIntakeValue(raw));
      }
    }
  }

  const generalNotes = cleanString(intake.generalNotes);
  if (generalNotes) {
    pushField('intake_generalNotes', 'Special Instructions', generalNotes);
  }

  for (const [key, val] of Object.entries(intake)) {
    if (key in INTAKE_SECTION_FIELDS || key === 'generalNotes' || SKIP_INTAKE_KEYS.has(key)) continue;
    const raw = cleanString(val);
    if (raw) {
      pushField(`intake_${key}`, humanizeKey(key), formatIntakeValue(raw));
    }
  }
}

export function buildBookingCopyFields(source: BookingCopySource): BookingCopyField[] {
  const fields: BookingCopyField[] = [];
  const usedKeys = new Set<string>();

  const pushField = (preferredKey: string, label: string, value: string) => {
    const trimmed = value.trim();
    if (!trimmed) return;
    let key = preferredKey;
    let suffix = 2;
    while (usedKeys.has(key)) {
      key = `${preferredKey}_${suffix++}`;
    }
    usedKeys.add(key);
    fields.push({ key, label, value: trimmed });
  };

  let remaining = source.notes?.trim() ?? '';
  let ackNumber = '';
  const ackMatch = remaining.match(/\s*\[Govt Ack #:\s*([^\]]+)\]\s*$/i);
  if (ackMatch) {
    ackNumber = ackMatch[1].trim();
    remaining = remaining.slice(0, ackMatch.index).trim();
  }

  let intakeRaw = '';
  const intakeMatch = remaining.match(/(?:^|;\s*)Intake:\s*([\s\S]+)$/i);
  if (intakeMatch && intakeMatch.index !== undefined) {
    intakeRaw = intakeMatch[1].trim();
    remaining = remaining.slice(0, intakeMatch.index).trim();
  }

  let extractedName = '';
  let extractedPhone = '';
  const miscSegments: string[] = [];

  if (remaining) {
    const hasStructuredKeys = /(?:^|;\s*)(?:Applicant|Name|Contact|Address(?:\s*\([^)]+\))?|Services?):/i.test(
      remaining,
    );

    if (!hasStructuredKeys) {
      miscSegments.push(remaining);
    } else {
      const segments = remaining
        .split(';')
        .map((s) => s.trim())
        .filter(Boolean);

      for (const seg of segments) {
        const nameMatch = seg.match(/^(?:Applicant|Name):\s*(.+)$/i);
        if (nameMatch) {
          const val = nameMatch[1].trim();
          if (val) {
            if (!extractedName) extractedName = val;
            pushField('name', 'Applicant Name', val);
          }
          continue;
        }

        const phoneMatch = seg.match(/^Contact:\s*(.+)$/i);
        if (phoneMatch) {
          const val = phoneMatch[1].trim();
          if (val) {
            if (!extractedPhone) extractedPhone = val;
            pushField('phone', 'Contact Mobile', val);
          }
          continue;
        }

        const addressMatch = seg.match(/^Address(?:\s*\(([^)]+)\))?:\s*(.+)$/i);
        if (addressMatch) {
          const tag = addressMatch[1]?.trim();
          const val = addressMatch[2]?.trim();
          if (val) {
            pushField('address', tag ? `Address (${tag})` : 'Address', val);
          }
          continue;
        }

        const servicesMatch = seg.match(/^Services?:\s*(.+)$/i);
        if (servicesMatch) {
          const val = servicesMatch[1].trim();
          if (val) {
            pushField('services', 'Services Requested', val);
          }
          continue;
        }

        miscSegments.push(seg);
      }
    }
  }

  const fallbackName = source.citizenName?.trim() ?? '';
  if (!extractedName && fallbackName && !PLACEHOLDER_NAMES.has(fallbackName.toLowerCase())) {
    extractedName = fallbackName;
    pushField('name', 'Applicant Name', fallbackName);
  }

  const fallbackPhone = source.citizenPhone?.trim() ?? '';
  if (!extractedPhone && fallbackPhone) {
    extractedPhone = fallbackPhone;
    pushField('phone', 'Contact Mobile', fallbackPhone);
  }

  if (miscSegments.length > 0) {
    pushField('notes', 'Customer Note', miscSegments.join('; '));
  }

  if (intakeRaw) {
    let parsed: unknown = null;
    try {
      parsed = JSON.parse(intakeRaw);
    } catch {
      parsed = null;
    }

    if (isPlainObject(parsed)) {
      extractIntakeFields(parsed, extractedName, extractedPhone, pushField);
    } else {
      pushField('intake_raw', 'Submitted Form Data', intakeRaw);
    }
  }

  if (ackNumber) {
    pushField('govt_ack', 'Submitted Govt Ack #', ackNumber);
  }

  return fields;
}
