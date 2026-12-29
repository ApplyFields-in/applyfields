// Self-check: node packages/types/src/service-kind.check.ts
import assert from 'node:assert/strict';
import { kindLabel, serviceKind } from './service-kind.ts';

const cases: Record<string, string | null> = {
  // the partner portal's starter services
  'Black & White Xerox / Printout': 'print',
  'Full Color Printout / Photostat': 'print',
  'Document Scanning & PDF Compression': 'print',
  'Spiral Binding & Document Lamination': 'print',
  'High-Quality Aadhaar PVC Smart Card': 'aadhaar',
  'Aadhaar Demographic Update Assistance': 'aadhaar',
  'Instant e-PAN Card Application': 'pan',
  'New Physical NSDL / UTI PAN Card': 'pan',
  'PAN Card Correction & Minor-to-Major Update': 'pan',
  'Caste / Community Certificate Filing': 'certificate',
  'Residence / Domicile / Nativity Certificate': 'certificate',
  'EWS (Economically Weaker Section) Certificate': 'certificate',
  'SSC Form Filing Assistance (CGL, CHSL, MTS, GD)': 'exam',
  'UPSC Civil Services / NDA / CDS Application Filing': 'exam',
  'Railway RRB (NTPC, Group D, ALP) Form Filing': 'exam',
  'State Police Constable & Sub-Inspector Filing': 'exam',
  // the partner sign-up form's list
  'Passport size photos': 'photo',
  'Xerox / photocopy': 'print',
  'Typing / DTP': 'print',
  'Online form filling': 'exam',
  // near misses
  'Company registration': null,
  'Income tax return': null,
  'Railway ticket booking': null,
  'Voter ID registration': null,
  'Police clearance certificate': 'certificate',
  'Xerox of Aadhaar card': 'print',
  'Adhar card update': 'aadhaar',
  PANCARD: 'pan',
  'పాన్ కార్డ్': 'pan',
  '': null,
};
for (const [name, kind] of Object.entries(cases)) assert.equal(serviceKind(name)?.id ?? null, kind, name);
assert.equal(serviceKind(null), null);
assert.equal(kindLabel(serviceKind('PAN card')!, 'te'), 'పాన్ కార్డ్');
assert.equal(kindLabel(serviceKind('PAN card')!, 'en'), 'PAN card');
assert.equal(kindLabel(serviceKind('PAN card')!, 'hi'), 'PAN card');
console.log('service-kind: all checks passed');
