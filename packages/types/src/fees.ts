/**
 * ApplyFields counter fee on every service booking (Likhith, 2026-11-29):
 * ₹5 when the services cost under ₹50, ₹10 from ₹50 up. Amounts are in paise.
 *
 * One rule for checkout, online payment (recorded as payments.platform_fee_paise),
 * the booking page and the order-summary PDF — change it here only.
 */
export const COUNTER_FEE_THRESHOLD_PAISE = 5000; // ₹50

export function counterFeePaise(servicesPaise: number): number {
  return servicesPaise < COUNTER_FEE_THRESHOLD_PAISE ? 500 : 1000;
}
