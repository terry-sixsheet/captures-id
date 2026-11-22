'use client';
/** Shared bits of the Mission tab: the in-page QR scanner and the card picture. */
import { useEffect, useRef, useState } from 'react';
import { Icon } from '@/components/guest/ui';
import { useLang } from '@/lib/i18n';
import { sx } from '@/lib/sx';

/** Where a guest keeps a scanned QR while they still have to sign in / join (the Mission tab picks it up afterwards). */
export const pendingKey = (slug: string) => `captures:pendingMission:${slug}`;
export const rememberPending = (slug: string, token: string) => { try { sessionStorage.setItem(pendingKey(slug), token); } catch { /* private mode */ } };
export const takePending = (slug: string) => { try { const t = sessionStorage.getItem(pendingKey(slug)); sessionStorage.removeItem(pendingKey(slug)); return t; } catch { return null; } };

export function MissionPic({ src, size = 56, radius = 16 }: { src: string; size?: number; radius?: number }) {
  if (src) return <img src={src} alt="" width={size} height={size} style={{ width: size, height: size, objectFit: 'cover', borderRadius: radius, flex: 'none' }} />;
  return <span style={{ width: size, height: size, borderRadius: radius, flex: 'none', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: 'var(--accent-soft, #EFF8C6)', color: '#231F20' }}><Icon name="flag" size={Math.round(size * 0.42)} /></span>;
}

type Detector = { detect: (v: HTMLVideoElement) => Promise<{ rawValue: string }[]> };

/**
 * Camera scanner inside the page (phones whose browser has BarcodeDetector, e.g. Android Chrome). Where it is missing (e.g. iPhone Safari),
 * the guest is told to scan with the phone's own camera app — the QR is a link to the same claim page, so it works either way.
 */
export function Scanner({ onToken, onClose }: { onToken: (token: string) => void; onClose: () => void }) {
  const { t } = useLang();
  const video = useRef<HTMLVideoElement>(null);
  const [state, setState] = useState<'start' | 'on' | 'none' | 'denied'>('start');
  useEffect(() => {
    const W = window as unknown as { BarcodeDetector?: new (o: { formats: string[] }) => Detector };
    if (!W.BarcodeDetector || !navigator.mediaDevices?.getUserMedia) { setState('none'); return; }
    let stream: MediaStream | null = null; let stop = false; let timer = 0;
    const det = new W.BarcodeDetector({ formats: ['qr_code'] });
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false }).then(async (s) => {
      if (stop) { s.getTracks().forEach((x) => x.stop()); return; }
      stream = s;
      if (video.current) { video.current.srcObject = s; await video.current.play().catch(() => {}); }
      setState('on');
      const tick = async () => {
        if (stop || !video.current) return;
        try {
          const found = await det.detect(video.current);
          const raw = found[0]?.rawValue ?? '';
          const m = raw.match(/[?&]c=([A-Za-z0-9_.-]+)/);
          if (m) { onToken(m[1]); return; }
        } catch { /* frame not ready */ }
        timer = window.setTimeout(tick, 250);
      };
      void tick();
    }).catch(() => setState('denied'));
    return () => { stop = true; window.clearTimeout(timer); stream?.getTracks().forEach((x) => x.stop()); };
  }, [onToken]);

  return (
    <div role="dialog" aria-modal="true" aria-label={t('สแกน QR รับผล', 'Scan the result QR')} style={sx('position: fixed; inset: 0; z-index: 50; background: rgba(17,17,17,0.92); color: #FFFFFF; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 16px; padding: 24px')}>
      <b style={sx('font-size: 20px; font-weight: 600; text-align: center')}>{t('สแกน QR ผลลัพธ์', 'Scan your result QR')}</b>
      {state === 'none' || state === 'denied' ? (
        <p style={sx('margin: 0; max-width: 320px; text-align: center; font-size: 15px; line-height: 1.5; color: #E8E6E1')}>
          {state === 'denied'
            ? t('เปิดกล้องไม่ได้ — อนุญาตกล้องในเบราว์เซอร์ หรือเปิดแอปกล้องของมือถือแล้วสแกน QR ได้เลย', 'The camera is blocked — allow it in your browser, or open your phone’s camera app and scan the QR')
            : t('มือถือนี้สแกนในหน้าเว็บไม่ได้ — เปิดแอปกล้องของมือถือแล้วสแกน QR ได้เลย ระบบจะพามาที่หน้ารับผล', 'This phone can’t scan inside the page — open your camera app and scan the QR; it brings you straight to your result')}
        </p>
      ) : (
        <div style={sx('position: relative; width: min(80vw, 320px); aspect-ratio: 1; border-radius: 24px; overflow: hidden; background: #000000')}>
          <video ref={video} muted playsInline style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          <span aria-hidden="true" style={sx('position: absolute; inset: 14%; border: 3px solid #DEFF4C; border-radius: 18px')} />
        </div>
      )}
      {state === 'on' && <span style={sx('font-size: 14px; color: #E8E6E1')}>{t('ส่อง QR ให้อยู่ในกรอบ', 'Hold the QR inside the frame')}</span>}
      <button type="button" onClick={onClose} style={sx('min-height: 52px; padding: 0 28px; border-radius: 999px; border: 1px solid #FFFFFF; background: transparent; color: #FFFFFF; font-size: 16px; cursor: pointer')}>{t('ปิด', 'Close')}</button>
    </div>
  );
}
