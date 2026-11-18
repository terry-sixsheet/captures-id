/**
 * The key that signs Play QR codes (staff-phone QR and the printed mission QR). Set PLAY_QR_SECRET in code/.env — a long random text.
 * Without it, a built-in test key is used only where DEMO_TOOLS=on (local testing); a real server refuses to make or read QR codes.
 */
export function playQrSecret(): string {
  const s = process.env.PLAY_QR_SECRET;
  if (s && s.length >= 16) return s;
  if (process.env.DEMO_TOOLS === 'on') return 'captures-id-dev-play-qr';
  throw new Error('PLAY_QR_SECRET is not set');
}
