'use client';
/**
 * Result of one booth session (Krit, 13 Nov 2026 — in the style of the SIXSHEET download page): the framed output,
 * Image / Live photo / GIF, Download, and a QR to open this page on another phone.
 * MOCK until the booth uploads real files: the preview is the frame's mock artwork; Download opens the file when the booth sent one.
 */
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { CapturesMark, Icon, ev } from '@/components/guest/ui';
import { FrameMock } from '@/components/FrameMock';
import { RealQR } from '@/components/guest/RealQR';
import { frameByKey } from '@/data/booth-events';
import { eventBySlug } from '@/data/sample';
import { useDemo } from '@/lib/demo';
import { useLang } from '@/lib/i18n';
import { sx } from '@/lib/sx';

type Shot = { at: string; frame: string; booth: string; media: { kind: string; index: number; url: string }[] };
type Mode = 'image' | 'live' | 'gif';
const LIME = '#A6E31B';

export default function SessionResult() {
  const { t } = useLang();
  const params = useParams<{ slug: string; n: string }>();
  const slug = String(params?.slug ?? '');
  const n = Number(params?.n ?? 1);
  const { demo, ready } = useDemo();
  const e = eventBySlug(slug);
  const shots = (demo.extra[`shots:${slug}`] as Shot[] | undefined) ?? [];
  const x = shots[n - 1];
  const [mode, setMode] = useState<Mode>('image');
  const [tick, setTick] = useState(0);
  const [qr, setQr] = useState(false);
  const [msg, setMsg] = useState('');
  const [url, setUrl] = useState('');
  useEffect(() => { setUrl(window.location.href); }, []);
  useEffect(() => { // GIF: step through the shots; Live photo: a slow breathe
    if (mode !== 'gif') return;
    const id = window.setInterval(() => setTick((v) => v + 1), 450);
    return () => window.clearInterval(id);
  }, [mode]);

  const f = frameByKey(x?.frame ?? 'none');
  const text = { name: demo.member.nickname, place: e.name, no: demo.joined[slug]?.passNo, brand: e.brand };
  const file = x?.media.find((m) => (mode === 'gif' ? m.kind === 'gif' : m.kind === 'photo') && m.url)?.url ?? '';
  const safe = /^https:\/\//i.test(file) || file.startsWith('/api/files/');
  const download = () => { if (file && safe) window.open(file, '_blank', 'noopener'); else setMsg(t('ไฟล์จริงจะมาเมื่อตู้ส่งรูปขึ้นระบบ (ยังเป็นตัวอย่าง)', 'The real file arrives once the booth uploads it (sample for now)')); };

  const pill = (m: Mode, label: string) => {
    const on = mode === m;
    return (
      <button key={m} type="button" aria-pressed={on} onClick={() => { setMode(m); setMsg(''); }}
        style={sx(`min-height: 40px; padding: 0 18px; border-radius: 999px; border: 0; cursor: pointer; font-size: 13px; font-weight: 700; letter-spacing: 0.04em; ${on ? `background: ${LIME}; color: #111111` : 'background: #FFFFFF; color: #111111'}`)}>{label}</button>
    );
  };

  return (
    <div style={sx('min-height: 100vh; background: #151515; color: #FFFFFF; display: flex; justify-content: center')}>
      <main style={sx('width: 100%; max-width: 430px; padding: 20px 20px 28px; display: flex; flex-direction: column; align-items: center; gap: 18px; box-sizing: border-box')}>
        <div style={sx('align-self: stretch; display: flex; justify-content: space-between; align-items: center')}>
          <Link href={ev('/captures', slug)} aria-label={t('กลับ', 'Back')} style={sx('width: 44px; height: 44px; border-radius: 999px; background: #262626; color: #FFFFFF; display: inline-flex; align-items: center; justify-content: center')}><Icon name="back" size={20} /></Link>
          <CapturesMark size={34} />
          <span style={{ width: 44 }} />
        </div>
        <h1 style={sx('margin: 0; font-size: 22px; font-weight: 600; text-align: center')}>{t('ดาวน์โหลดไฟล์ของคุณ', 'Download your files')}</h1>
        {!x ? (
          <p style={sx('margin: 0; color: #BDBDBD; text-align: center')}>{ready ? t('ไม่พบรอบถ่ายนี้', 'This session was not found') : '…'}</p>
        ) : (
          <>
            <span style={sx('font-size: 13px; color: #BDBDBD')}>{t(`รอบที่ ${n}`, `Session ${n}`)} · {x.at} · {x.booth} · {t(f.label, f.labelEn)}</span>
            <div style={{ width: '100%', maxWidth: 340, animation: mode === 'live' ? 'resultBreathe 2.6s ease-in-out infinite' : undefined }}>
              <FrameMock f={f} width={300} text={text} shot={mode === 'gif' ? tick % 6 : 0} style={{ width: '100%', height: 'auto', borderRadius: 4, boxShadow: '0 18px 40px rgba(0,0,0,0.45)' }} />
            </div>
            <style>{'@keyframes resultBreathe { 0%, 100% { transform: scale(1) } 50% { transform: scale(1.025) } }'}</style>
            <div role="group" aria-label={t('แบบไฟล์', 'File type')} style={sx('display: flex; gap: 8px; flex-wrap: wrap; justify-content: center')}>
              {pill('image', 'IMAGE')}{pill('live', 'LIVE PHOTO')}{pill('gif', 'GIF')}
            </div>
            <button type="button" onClick={download}
              style={sx(`min-height: 52px; padding: 0 28px; border: 0; border-radius: 6px; background: ${LIME}; color: #111111; font-size: 16px; font-weight: 800; letter-spacing: 0.06em; display: inline-flex; align-items: center; gap: 10px; cursor: pointer`)}>
              DOWNLOAD <Icon name="arrow" size={18} sw={2.4} />
            </button>
            {msg && <span role="status" style={sx('font-size: 13px; color: #BDBDBD; text-align: center')}>{msg}</span>}
            <button type="button" onClick={() => setQr(!qr)} aria-expanded={qr}
              style={sx('background: none; border: 0; color: #FFFFFF; font-size: 14px; font-weight: 600; display: inline-flex; align-items: center; gap: 8px; cursor: pointer; min-height: 44px')}>
              <Icon name="scan" size={18} />{qr ? t('ซ่อน QR', 'Hide QR') : t('แสดง QR', 'Show QR')}
            </button>
            {qr && url && (
              <div style={sx('display: flex; flex-direction: column; align-items: center; gap: 8px')}>
                <RealQR value={url} size={180} label={t('QR เปิดหน้านี้บนมือถืออีกเครื่อง', 'QR to open this page on another phone')} />
                <span style={sx('font-size: 12px; color: #BDBDBD')}>{t('สแกนเพื่อเปิดหน้านี้บนมือถืออีกเครื่อง', 'Scan to open this page on another phone')}</span>
              </div>
            )}
          </>
        )}
        <span style={sx('margin-top: auto; padding-top: 24px; font-size: 11px; color: #5A5A5A; letter-spacing: 0.08em')}>POWERED BY CAPTURES ID</span>
      </main>
    </div>
  );
}
