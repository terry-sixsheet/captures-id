/**
 * 03 Play — the staff phone (B7) shows a QR that carries the booth score. The QR is a link into the guest's event
 * (/e/<slug>/play/result?r=<token>); the token is signed here, lasts 2 minutes and can be used once.
 */
import { createHmac, randomBytes } from 'crypto';

const SECRET = process.env.PLAY_QR_SECRET ?? 'captures-id-dev-play-qr';
export const PLAY_QR_SECONDS = 120;
export type PlayQr = { e: string; g: 'touch' | 'movement'; s: number; x: number; n: string };

const sig = (body: string) => createHmac('sha256', SECRET).update(body).digest('base64url').slice(0, 16);

export function signPlayQr(slug: string, game: 'touch' | 'movement', score: number) {
  const payload: PlayQr = { e: slug, g: game, s: score, x: Date.now() + PLAY_QR_SECONDS * 1000, n: randomBytes(6).toString('base64url') };
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  return { token: `${body}.${sig(body)}`, nonce: payload.n, expiresAt: payload.x };
}

/** The payload when the token is genuine and not expired, else null. */
export function verifyPlayQr(token: string): PlayQr | null {
  const [body, s] = token.split('.');
  if (!body || !s || sig(body) !== s) return null;
  try {
    const p = JSON.parse(Buffer.from(body, 'base64url').toString()) as PlayQr;
    if (!p.e || !p.n || typeof p.s !== 'number' || p.x < Date.now()) return null;
    return p;
  } catch { return null; }
}
