'use client';
/** T2c — 05 AI: result (image / 6 s video), make again, download, done. Design: design/project/T2c-AI-Confirm.dc.html */
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { BackHeader, H1, Hl, Icon, Main, Phone, TabBar, ev } from '@/components/guest/ui';
import { clock, earn } from '@/data/stage-screens';
import { useDemo } from '@/lib/demo';
import { useLang } from '@/lib/i18n';
import { sx } from '@/lib/sx';

const TILE = 'min-height: 64px; border-radius: 16px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; text-decoration: none; font-size: 14px; font-weight: 600; cursor: pointer; width: 100%';

/** Placeholder file for the prototype download (the real one is the generated image / MP4). */
function downloadPlaceholder(video: boolean) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350"><rect width="1080" height="1350" fill="#111111"/><text x="540" y="640" fill="#CEFF00" font-family="sans-serif" font-size="88" font-weight="600" text-anchor="middle">City Runner</text><text x="540" y="740" fill="#FFFFFF" font-family="sans-serif" font-size="40" text-anchor="middle">Nike Move Bangkok · ${video ? 'video 0:06 (sample)' : 'AI image (sample)'}</text></svg>`;
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  const a = document.createElement('a');
  a.href = url; a.download = `nike-move-city-runner${video ? '-video' : ''}.svg`;
  document.body.appendChild(a); a.click(); a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function AiResult() {
  const { slug } = useParams<{ slug: string }>();
  const { t } = useLang();
  const { update } = useDemo();
  const [tab, setTab] = useState<'image' | 'video'>('image');
  const [saved, setSaved] = useState(false);
  const [at, setAt] = useState('');

  // The AI result exists once this page shows: mark 05 AI done (AI earns no points).
  // Deferred one tick so the demo store has loaded the saved state from the browser first.
  useEffect(() => {
    setAt(clock());
    const id = window.setTimeout(() => update((d) => (d.aiDone ? {} : { aiDone: true })), 0);
    return () => window.clearTimeout(id);
  }, [update, slug]);

  const tabBtn = (key: 'image' | 'video', label: string) => (
    <button type="button" role="tab" aria-selected={tab === key} onClick={() => setTab(key)}
      style={sx(`flex: 1; min-height: 44px; border: 0; border-radius: 999px; cursor: pointer; font-size: 14px; font-weight: 600; ${tab === key ? 'background: var(--fg); color: var(--bg)' : 'background: transparent; color: var(--muted)'}`)}>{label}</button>
  );

  return (
    <Phone>
      <BackHeader href={ev('/quests', slug)} eyebrow={`05 · AI${at ? ` · ${at}` : ''}`} />
      <Main pad="18px 20px 24px" gap={12}>
        <h1 style={sx(`${H1}; font-size: 28px; line-height: 1.2`)}>This is<br /><Hl>your move.</Hl></h1>
        <div style={sx('flex: 1; min-height: 280px; display: flex')}>
          <span role="img" aria-label={tab === 'image' ? t('รูป AI', 'AI image') : t('วิดีโอ 0:06', 'Video 0:06')}
            style={sx('background: var(--surface-2); color: var(--fg); overflow: hidden; display: flex; border-radius: 24px; flex-direction: column; align-items: center; justify-content: center; gap: 8px; flex: 1')}>
            <Icon name={tab === 'image' ? 'ai' : 'video'} size={40} sw={1.6} />
            <span style={sx('font-size: 17px; font-weight: 500')}>{tab === 'image' ? 'City Runner' : 'City Runner · 0:06'}</span>
          </span>
        </div>
        <div role="tablist" aria-label={t('มุมมอง')} style={sx('display: flex; border: 1px solid var(--line-2); border-radius: 999px; padding: 3px; gap: 3px')}>
          {tabBtn('image', t('รูป AI'))}{tabBtn('video', t('วิดีโอ 0:06'))}
        </div>
        <div style={sx('display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px')}>
          <Link href={ev('/ai', slug)} style={sx(`${TILE}; background: transparent; color: var(--fg); border: 1px solid var(--line-2)`)}><Icon name="refresh" size={18} />{t('สร้างใหม่')}</Link>
          <button type="button" onClick={() => { downloadPlaceholder(tab === 'video'); setSaved(true); }} style={sx(`${TILE}; background: transparent; color: var(--fg); border: 1px solid var(--line-2)`)}>
            <Icon name={saved ? 'check' : 'download'} size={18} />{saved ? t('ดาวน์โหลดแล้ว', 'Downloaded') : t('ดาวน์โหลด')}
          </button>
          <Link href={ev('/quests', slug)} style={sx(`${TILE}; background: var(--cta-bg); color: var(--cta-fg); border: 0`)}><Icon name="check" size={18} />{t('เสร็จแล้ว')}</Link>
        </div>
        <span style={sx('font-size: 14px; color: var(--muted); text-align: center')}>{t('ดาวน์โหลดได้ทั้งรูปและวิดีโอ · เก็บไว้ในโปรไฟล์ด้วย')}</span>
      </Main>
      <TabBar active="quests" slug={slug} />
    </Phone>
  );
}
