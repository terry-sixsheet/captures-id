'use client';
/** A real, scannable QR for a value (the `qrcode` package, drawn as SVG in the browser) — used for the pass and the booth QR (13 Nov 2026). */
import { useEffect, useState } from 'react';
import { toString as qrSvg } from 'qrcode';

export function RealQR({ value, size = 200, label }: { value: string; size?: number; label: string }) {
  const [svg, setSvg] = useState('');
  useEffect(() => {
    let live = true;
    qrSvg(value, { type: 'svg', margin: 1, errorCorrectionLevel: 'M', color: { dark: '#231F20', light: '#FFFFFF' } })
      .then((s) => { if (live) setSvg(s); })
      .catch(() => { if (live) setSvg(''); });
    return () => { live = false; };
  }, [value]);
  return (
    <span role="img" aria-label={label} data-qr={value}
      style={{ width: size, height: size, display: 'inline-flex', flex: 'none', background: '#FFFFFF', borderRadius: 12, overflow: 'hidden' }}
      dangerouslySetInnerHTML={{ __html: svg.replace('<svg ', `<svg width="${size}" height="${size}" `) }} />
  );
}

/** What the booth camera reads: the pass token (no personal data) and the frame the guest picked. */
export const boothQrValue = (passToken: string, frame: string) => `CID:${passToken}${frame ? `:${frame}` : ''}`;
