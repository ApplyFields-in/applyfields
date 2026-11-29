import { readFileSync } from 'node:fs';
import { PDFDocument, StandardFonts, rgb, type PDFFont } from 'pdf-lib';
import type { BookingDetail, BookingRequestStatus } from '@applyfields/types';
import { latin, wrap } from '../partners/authorization-letter.js';
import { counterFeePaise } from '../payments/counter-fee.js';

/**
 * Downloadable order summary for a citizen's booking. Only what the booking already holds —
 * never the start code (it lets a centre start the work; PDFs get forwarded) or the intake JSON.
 */

const LOGO_PATH = new URL('../../../assets/logo.png', import.meta.url);
const NAVY = rgb(0.03, 0.13, 0.27);
const BLUE = rgb(0.05, 0.48, 0.96);
const GREY = rgb(0.33, 0.4, 0.5);
const M = 56;
const W = 595.28; // A4
const H = 841.89;

export const bookingToken = (id: string) => `AF-${id.slice(0, 8).toUpperCase()}`;

export const STATUS_LABEL: Record<BookingRequestStatus, string> = {
  new: 'Placed - waiting for the centre to accept',
  accepted: 'Accepted by the centre',
  in_progress: 'In progress at the centre',
  needs_fix: 'Action needed: fix your documents',
  completed: 'Completed',
  cancelled: 'Cancelled',
  rejected: 'Declined by the centre',
};

/** "Applicant: …; Contact: …; Services: …" — the format checkout writes into user_note. */
const noteField = (note: string | null, key: string) =>
  note?.match(new RegExp(`${key}:\\s*([^;\\n]+)`))?.[1]?.trim() ?? null;

const ist = (iso: string) =>
  new Date(iso).toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });

export async function buildBookingSummary(b: BookingDetail, trackUrl: string): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  const token = bookingToken(b.id);
  pdf.setTitle(`ApplyFields order summary ${token}`);
  pdf.setAuthor('ApplyFields');
  const page = pdf.addPage([W, H]);
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);

  let y = H - M;
  const text = (s: string, o: { size?: number; f?: PDFFont; color?: typeof NAVY; x?: number } = {}) =>
    page.drawText(latin(s), { x: o.x ?? M, y, size: o.size ?? 10, font: o.f ?? font, color: o.color ?? NAVY });

  // Header: logo left, token + date right
  const logo = await pdf.embedPng(readFileSync(LOGO_PATH));
  const logoW = 96;
  const logoH = (logo.height / logo.width) * logoW;
  page.drawImage(logo, { x: M, y: y - logoH + 8, width: logoW, height: logoH });
  text(`Order: ${token}`, { f: bold, x: W - M - 170 });
  y -= 14;
  text(`Placed: ${ist(b.created_at)}`, { x: W - M - 170, size: 9 });
  y -= logoH - 4;
  page.drawLine({ start: { x: M, y }, end: { x: W - M, y }, thickness: 1, color: BLUE });
  y -= 28;

  text('Order Summary', { size: 18, f: bold });
  y -= 18;
  text(`Status: ${STATUS_LABEL[b.status] ?? b.status}`, { color: BLUE, f: bold });
  y -= 26;

  const services =
    noteField(b.user_note, 'Services')?.split(',').map((s) => s.trim()).filter(Boolean) ??
    (b.service_name ? [b.service_name] : []);
  const paise = b.final_paise ?? b.quoted_paise;
  // "Rs." — the built-in fonts have no rupee sign
  const rs = (p: number) => `Rs. ${(p / 100).toFixed(2)}`;
  const fee = paise != null ? counterFeePaise(paise) : null;
  const rows: Array<[string, string | null]> = [
    ['Applicant', noteField(b.user_note, 'Applicant')],
    ['Centre', b.partner_business_name],
    ['Centre address', b.partner_address],
    ['Centre phone', b.partner_phone],
    ['Appointment', b.appointment_at ? ist(b.appointment_at) : 'To be confirmed by the centre'],
    ['Services', services.join('\n') || null],
    ['Services charge', paise != null ? rs(paise) : 'To be confirmed by the centre'],
    ['Counter fee', fee != null ? rs(fee) : null],
    ['Total', paise != null && fee != null ? rs(paise + fee) : null],
    ['Official application no.', b.official_app_number ?? null],
  ];
  for (const [k, v] of rows) {
    if (!v) continue;
    text(k, { f: bold, size: 9.5 });
    const lines = v.split('\n').flatMap((part) => wrap(part, font, 9.5, W - 2 * M - 150));
    lines.forEach((l, i) => {
      text(l, { size: 9.5, x: M + 150 });
      if (i < lines.length - 1) y -= 13;
    });
    y -= 18;
  }

  y -= 6;
  page.drawLine({ start: { x: M, y }, end: { x: W - M, y }, thickness: 0.5, color: GREY });
  y -= 20;
  text('Track this order', { f: bold, size: 10 });
  y -= 14;
  for (const l of wrap(trackUrl, font, 9, W - 2 * M)) {
    text(l, { size: 9, color: BLUE });
    y -= 12;
  }
  y -= 8;
  for (const l of wrap(
    `Show your token ${token} at the centre. Your 4-digit start code is only in the ApplyFields app - ` +
      `tell it to the centre in person; never share it in a message. This summary is not a government receipt.`,
    font,
    8.5,
    W - 2 * M,
  )) {
    text(l, { size: 8.5, color: GREY });
    y -= 11;
  }

  return pdf.save();
}
