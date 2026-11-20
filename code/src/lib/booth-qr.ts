/**
 * The booth QR when the event is linked to the Captures Booth (Krit, 20 Nov 2026): the Captures Booth event ID, a customer ID and the
 * session ID we issued, plus the frame the guest picked. No personal data: the customer ID is the guest's id for this one event.
 *
 * TEMPORARY FORMAT until the Captures Booth API spec is agreed — change it here only (the guest page, tests and the server all use this):
 *   CAPID1|<boothEventId>|<customerId>|<sessionId>|<frame>
 */
export type BoothQrParts = { boothEventId: string; customerId: string; sessionId: string };

export const captureBoothQr = (q: BoothQrParts, frame: string) => ['CAPID1', q.boothEventId, q.customerId, q.sessionId, frame || 'none'].join('|');

/** Read one back (the pretend Captures Booth and the tests use it). */
export function parseBoothQr(text: string): (BoothQrParts & { frame: string }) | null {
  const p = text.split('|');
  if (p.length !== 5 || p[0] !== 'CAPID1' || p.slice(1).some((x) => !x)) return null;
  return { boothEventId: p[1], customerId: p[2], sessionId: p[3], frame: p[4] };
}
