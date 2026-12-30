import test from 'node:test';
import assert from 'node:assert/strict';
import { buildBookingCopyFields } from './booking-copy-fields.ts';

test('returns empty list when booking has no customer-provided details or only placeholder name', () => {
  assert.deepEqual(buildBookingCopyFields({ citizenName: 'Citizen', citizenPhone: '', notes: undefined }), []);
  assert.deepEqual(buildBookingCopyFields({ citizenName: 'Citizen Applicant', citizenPhone: '  ', notes: null }), []);
});

test('never injects fake identity fields for minimal walk-in or simple bookings', () => {
  const fields = buildBookingCopyFields({
    citizenName: 'Ravi Kumar',
    citizenPhone: '9000000103',
    notes: 'Applicant: Ravi Kumar; Contact: 9000000103; Service: PAN card application; Walk-in at counter, paid UPI',
  });

  assert.deepEqual(
    fields.map((f) => [f.label, f.value]),
    [
      ['Applicant Name', 'Ravi Kumar'],
      ['Contact Mobile', '9000000103'],
      ['Services Requested', 'PAN card application'],
      ['Customer Note', 'Walk-in at counter, paid UPI'],
    ],
  );
  const allValues = fields.map((f) => f.value).join(' ');
  assert.doesNotMatch(allValues, /Venkata Raman Kumar|1998-05-14|8492|Serilingampally/i);
});

test('extracts address, intake answers, and general instructions when provided and omits empty ones', () => {
  const fields = buildBookingCopyFields({
    citizenName: 'Priya Sharma',
    citizenPhone: '9876543210',
    notes:
      'Applicant: Priya Sharma; Contact: 9876543210; Address (Home): Madhapur, Hyderabad, Telangana, 500081; Services: 1x PAN Card Application; Intake: {"panData":{"fullName":"Priya Sharma","fatherName":"Srinivas Sharma","dateOfBirth":"2001-04-10","gender":"female","mobileNumber":"9876543210","email":"","identityProofType":"Aadhaar Card","addressProofType":"Voter ID","autofilledFromVault":true},"generalNotes":"Please call after 4 PM; urgent"}',
  });

  assert.deepEqual(
    fields.map((f) => [f.label, f.value]),
    [
      ['Applicant Name', 'Priya Sharma'],
      ['Contact Mobile', '9876543210'],
      ['Address (Home)', 'Madhapur, Hyderabad, Telangana, 500081'],
      ['Services Requested', '1x PAN Card Application'],
      ["Father's Name", 'Srinivas Sharma'],
      ['Date of Birth', '2001-04-10'],
      ['Gender', 'Female'],
      ['Identity Proof', 'Aadhaar Card'],
      ['Address Proof', 'Voter ID'],
      ['Special Instructions', 'Please call after 4 PM; urgent'],
    ],
  );
});

test('keeps different form applicant name and different Aadhaar-linked mobile', () => {
  const fields = buildBookingCopyFields({
    citizenName: 'Asha Devi',
    citizenPhone: '9876543210',
    notes:
      'Applicant: Asha Devi; Contact: 9876543210; Services: 1x Aadhaar Address Update; Intake: {"aadhaarData":{"applicantName":"Ramesh Babu","maskedUid":"XXXX-XXXX-1234","mobileLinked":"9123456789","serviceSubtype":"address_update_assistance"}}',
  });

  assert.deepEqual(
    fields.map((f) => [f.label, f.value]),
    [
      ['Applicant Name', 'Asha Devi'],
      ['Contact Mobile', '9876543210'],
      ['Services Requested', '1x Aadhaar Address Update'],
      ['Applicant Name (Aadhaar)', 'Ramesh Babu'],
      ['Masked Aadhaar (UID)', 'XXXX-XXXX-1234'],
      ['Aadhaar Linked Mobile', '9123456789'],
      ['Aadhaar Service', 'Address Update Assistance'],
    ],
  );
});

test('keeps freeform customer notes intact when not semicolon key-value formatted', () => {
  const fields = buildBookingCopyFields({
    citizenName: 'Citizen',
    citizenPhone: '',
    notes: 'Need help with TSPSC form; bringing 10th memo tomorrow',
  });

  assert.deepEqual(
    fields.map((f) => [f.label, f.value]),
    [['Customer Note', 'Need help with TSPSC form; bringing 10th memo tomorrow']],
  );
});

test('preserves truncated intake JSON cleanly and extracts trailing completion ack tag', () => {
  const fields = buildBookingCopyFields({
    citizenName: 'Kiran',
    citizenPhone: '9988776655',
    notes:
      'Applicant: Kiran; Contact: 9988776655; Intake: {"meesevaData":{"beneficiaryName":"Kiran","mandal":"Kukatpally" [Govt Ack #: MEESEVA-99]',
  });

  assert.deepEqual(
    fields.map((f) => [f.label, f.value]),
    [
      ['Applicant Name', 'Kiran'],
      ['Contact Mobile', '9988776655'],
      ['Submitted Form Data', '{"meesevaData":{"beneficiaryName":"Kiran","mandal":"Kukatpally"'],
      ['Submitted Govt Ack #', 'MEESEVA-99'],
    ],
  );
});
