/**
 * Booking QR: the citizen's booking shows it next to the 4-digit start code; the partner app scans it to
 * start the work. It only carries what the citizen could read out anyway. The API still checks that the code
 * matches and that the booking belongs to the scanning centre.
 */
const QR = /^AFSTART:([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}):(\d{4})$/i;

export const bookingQr = (bookingId: string, startCode: string): string => `AFSTART:${bookingId}:${startCode}`;

export function parseBookingQr(text: string): { bookingId: string; startCode: string } | null {
  const m = QR.exec(text.trim());
  return m ? { bookingId: m[1].toLowerCase(), startCode: m[2] } : null;
}
