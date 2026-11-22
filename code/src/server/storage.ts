/**
 * File storage (15 Nov 2026) — event cover pictures and logos now; booth photos later through the same door.
 * One small interface so the place can change without touching the callers:
 *   STORAGE_DRIVER=local (default) → files under code/uploads/, served by GET /api/files/<key>
 *   (a cloud bucket — S3 / GCS — is a second driver with the same two functions, added when hosting is chosen)
 * Only images are accepted: PNG, JPEG, WebP (checked by their first bytes, not by the name), up to 5 MB. No SVG: it can carry scripts.
 */
import { randomBytes } from 'crypto';
import { existsSync } from 'fs';
import { mkdir, readFile, writeFile } from 'fs/promises';
import path from 'path';

export const MAX_BYTES = 5 * 1024 * 1024;
/** The app folder (code/): the server may be started from the project root (`next start code`) or from code/ itself. */
const APP_DIR = existsSync(path.join(process.cwd(), 'next.config.mjs')) ? process.cwd() : path.join(process.cwd(), 'code');
const ROOT = path.resolve(APP_DIR, process.env.UPLOAD_DIR || 'uploads'); // UPLOAD_DIR: relative to code/, or an absolute path
const TYPES: { ext: string; mime: string; magic: (b: Buffer) => boolean }[] = [
  { ext: 'png', mime: 'image/png', magic: (b) => b.length > 8 && b.readUInt32BE(0) === 0x89504e47 },
  { ext: 'jpg', mime: 'image/jpeg', magic: (b) => b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  { ext: 'webp', mime: 'image/webp', magic: (b) => b.length > 12 && b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP' },
];

/** What kind of image the bytes are, or null when it is not one we accept. */
export const sniff = (b: Buffer) => TYPES.find((t) => t.magic(b)) ?? null;

/** Store an image; returns the address pages use (/api/files/…). `folder` groups files, e.g. the event slug. */
export async function saveImage(folder: string, bytes: Buffer): Promise<{ ok: true; url: string } | { ok: false; error: string }> {
  if (bytes.length === 0) return { ok: false, error: 'empty file' };
  if (bytes.length > MAX_BYTES) return { ok: false, error: 'too big (max 5 MB)' };
  const t = sniff(bytes);
  if (!t) return { ok: false, error: 'PNG, JPEG or WebP only' };
  const safeFolder = folder.toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 60) || 'misc';
  const name = `${Date.now().toString(36)}-${randomBytes(6).toString('hex')}.${t.ext}`;
  await mkdir(path.join(ROOT, safeFolder), { recursive: true });
  await writeFile(path.join(ROOT, safeFolder, name), bytes);
  return { ok: true, url: `/api/files/${safeFolder}/${name}` };
}

/** Read a stored file back by its key (folder/name); null when the key is not a valid stored image. */
export async function readStored(key: string[]): Promise<{ bytes: Buffer; mime: string } | null> {
  if (key.length !== 2 || !/^[a-z0-9-]{1,60}$/.test(key[0]) || !/^[a-z0-9]+-[a-f0-9]{12}\.(png|jpg|webp)$/.test(key[1])) return null; // no paths outside the store
  try {
    const bytes = await readFile(path.join(ROOT, key[0], key[1]));
    const t = sniff(bytes);
    return t ? { bytes, mime: t.mime } : null;
  } catch { return null; }
}

/** A picture address an event may use: one of ours (stored upload or a built-in cover), or none. */
export const allowedImageUrl = (u: unknown) => u === '' || (typeof u === 'string' && (/^\/api\/files\/[a-z0-9-]{1,60}\/[a-z0-9]+-[a-f0-9]{12}\.(png|jpg|webp)$/.test(u) || /^\/covers\/[a-z0-9-]+\.svg$/.test(u) || /^\/missions\/[a-z0-9-]+\.svg$/.test(u))); // sample art in public/ (covers, mission pictures)
