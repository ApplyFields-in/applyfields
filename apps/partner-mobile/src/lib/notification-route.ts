/**
 * Where a notification opens in the partner app (push tap and the Alerts list). Links are the
 * website URLs the notification engine stores. null = no matching screen (stay on Alerts).
 * Each workspace only has its own screens: chat/booking for centres, enquiry for colleges.
 */
export type NotificationRoute = { pathname: '/chat/[id]' | '/booking/[id]' | '/enquiry/[id]'; params: { id: string } };

export function notificationRoute(
  link: string | null | undefined,
  workspace: 'centre' | 'institution',
): NotificationRoute | null {
  if (!link) return null;
  if (workspace === 'institution') {
    // New student enquiry: partner website inbox link /institution/inquiries?enquiry=<id>.
    const enquiry = link.match(/\/institution\/inquiries\?(?:.*&)?enquiry=([0-9a-f-]{36})/i);
    return enquiry ? { pathname: '/enquiry/[id]', params: { id: enquiry[1] } } : null;
  }
  // A citizen wrote in a booking chat (partner inbox link: /messages?booking=<id>).
  const chat = link.match(/\/messages\?(?:.*&)?booking=([0-9a-f-]{36})/i);
  if (chat) return { pathname: '/chat/[id]', params: { id: chat[1] } };
  // New booking: partner bookings tab /bookings?booking=<id>. Booking updates: service site /bookings/<id>.
  const booking = link.match(/\/bookings(?:\/|\?(?:.*&)?booking=)([0-9a-f-]{36})/i);
  if (booking) return { pathname: '/booking/[id]', params: { id: booking[1] } };
  return null;
}
