/**
 * API copy of counterFeePaise in @applyfields/types (fees.ts) — the API imports only types from that
 * package at runtime. counter-fee.spec.ts checks the two agree.
 *
 * ApplyFields counter fee on a booking: ₹5 when the services cost under ₹50, ₹10 from ₹50 up (paise).
 */
export function counterFeePaise(servicesPaise: number): number {
  return servicesPaise < 5000 ? 500 : 1000;
}
