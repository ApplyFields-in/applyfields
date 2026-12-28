// Run: node --test src/lib/aadhaar-upload.test.ts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  computeTargetDimensions,
  isPdfFile,
  MAX_AADHAAR_IMAGE_SIDE,
  MAX_AADHAAR_PDF_SIDE,
  PdfPasswordRequiredError,
} from './aadhaar-upload.ts';

test('downscales large 12MP phone photos cleanly to <= 2200px longest side preserving aspect ratio', () => {
  assert.deepEqual(
    computeTargetDimensions(4032, 3024, MAX_AADHAAR_IMAGE_SIDE),
    { width: 2200, height: 1650 },
  );
  assert.deepEqual(
    computeTargetDimensions(3024, 4032, MAX_AADHAAR_IMAGE_SIDE),
    { width: 1650, height: 2200 },
  );
});

test('keeps small images at native resolution and scales A4 PDF pages within 2600px', () => {
  assert.deepEqual(
    computeTargetDimensions(1200, 900, MAX_AADHAAR_IMAGE_SIDE),
    { width: 1200, height: 900 },
  );
  assert.deepEqual(
    computeTargetDimensions(595, 842, MAX_AADHAAR_PDF_SIDE),
    { width: 595, height: 842 },
  );
  assert.deepEqual(
    computeTargetDimensions(2480, 3508, MAX_AADHAAR_PDF_SIDE),
    { width: 1838, height: 2600 },
  );
});

test('detects PDF files by MIME type or extension and tags PdfPasswordRequiredError cleanly', () => {
  assert.equal(isPdfFile({ type: 'application/pdf', name: 'eAadhaar.bin' }), true);
  assert.equal(isPdfFile({ type: '', name: 'eAadhaar.PDF' }), true);
  assert.equal(isPdfFile({ type: 'image/jpeg', name: 'card.jpg' }), false);

  const err = new PdfPasswordRequiredError('Need password', true);
  assert.equal(err.name, 'PdfPasswordRequiredError');
  assert.equal(err.invalidPassword, true);
});
