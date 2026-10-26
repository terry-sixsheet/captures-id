'use client';
/** J2 — 01 Attract: the landing page (P1) and LED portal (K1) — what they show, the event's direct link + QR to share. Static content is code for Phase 1. Design: design/project/J2-AttractSetup.dc.html */
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { sx } from '@/lib/sx';
import { AdminShell, Btn, Caps, Chip, Field, MUTED, Note, PhonePreview, Section, Setting, TitleBlock, useEventHead } from '@/components/admin/ui';
import { useAe } from '@/data/admin-journey';
import { useSlug } from '@/app/admin/events/_kit';
import { SoftBtn } from '../_kit';

export default function AttractSetup() {
  const a = useAe();
  const slug = useSlug();
  const ev = useEventHead(slug);
  const [copied, setCopied] = useState(false);
  const [svg, setSvg] = useState('');
  const [origin, setOrigin] = useState('');
  useEffect(() => { setOrigin(window.location.origin); }, []);
  useEffect(() => {
    // the real QR of the landing link (same encoder as the staff phone), drawn by the server
    fetch(`/api/admin/link-qr?event=${slug}`).then((r) => r.json()).then((r) => { if (r.ok) setSvg(r.svg); }).catch(() => {});
  }, [slug]);
  const link = `${origin || 'https://captures.id'}/e/${slug}`;
  const copy = () => { try { void navigator.clipboard?.writeText(link); } catch { /* ignore */ } setCopied(true); setTimeout(() => setCopied(false), 1500); };

  return (
    <AdminShell crumbs={[['Journey', a('/journey')], 'Attract']} current="Journey" stage="01" right={<Btn href={`/e/${slug}`} icon="eye">Preview as guest</Btn>}
      aside={<>
        <PhonePreview label="Landing preview (P1)" href={`/e/${slug}`}>
          <div style={sx('background: #111111; color: #FFFFFF; border-radius: 18px; padding: 14px; display: flex; flex-direction: column; gap: 8px')}>
            <span style={{ fontSize: 10, color: '#BDBDBD' }}>{ev ? `${ev.name} · ${ev.dateEn} · ${ev.placeEn}` : '…'}</span>
            <span style={sx('font-size: 24px; font-weight: 600; line-height: 1.1')}>Unlock your <span style={sx('background: #CEFF00; color: #111111; padding: 0 4px')}>move</span></span>
            <span style={{ fontSize: 11, color: '#D4D4D4' }}>บัตรเดียว เล่นได้ทุกบูธ — ไม่ต้องกรอกซ้ำ</span>
          </div>
          <SoftBtn>Start your move</SoftBtn>
          <SoftBtn dark={false}>มี CAPTURES ID แล้ว? เข้าสู่ระบบ</SoftBtn>
        </PhonePreview>
        <div style={sx('display: flex; flex-direction: column; gap: 8px')}>
          <span style={{ display: 'flex', justifyContent: 'space-between' }}><Caps>LED preview (K1)</Caps><Link href="/booth/attract" style={{ fontSize: 12, color: MUTED }}>Open →</Link></span>
          <div style={sx('width: 200px; height: 300px; align-self: center; background: #111111; color: #FFFFFF; border: 6px solid #F2F8D9; border-radius: 14px; padding: 16px; display: flex; flex-direction: column; gap: 10px')}>
            <span style={sx('font-size: 26px; font-weight: 600; line-height: 1.05; margin-top: 30px')}>How do you move?</span>
            <span style={sx('margin-top: auto; display: flex; align-items: center; gap: 8px')}>
              {svg ? <span style={{ width: 56, height: 56, background: '#FFFFFF', borderRadius: 6, padding: 2 }} dangerouslySetInnerHTML={{ __html: svg }} /> : <span style={{ width: 56, height: 56, background: '#FFFFFF', borderRadius: 6 }} />}
              <span style={{ fontSize: 11, color: '#D4D4D4' }}>Scan to get your pass</span>
            </span>
          </div>
        </div>
      </>}>
      <TitleBlock title="01 Attract — landing & link"
        sub="The landing page and the LED portal are static: they hold content only — no rules, no data collected. The look (colours, cover) comes from Event look & link (E6); the words are built into the pages for Phase 1."
        right={<Chip kind="ink">Static</Chip>} />
      <Section title="Static pages in this event" num={1}>
        {([['Landing (P1)', 'Campaign line · how it works · join / sign-in buttons', `/e/${slug}`], ['LED portal (K1)', 'Headline · register QR', '/booth/attract'], ['Pass card (P3)', 'Logo · group · zone · QR', `/e/${slug}/pass`], ['Help (P8)', 'FAQ · recover my pass', `/e/${slug}/help`]] as [string, string, string][]).map(([t, s, href]) => (
          <Setting key={t} label={t} sub={s}><Btn href={href} icon="ext">Open</Btn></Setting>
        ))}
        <Btn href={a('/settings/look')} icon="ext">Event look & link (E6)</Btn>
      </Section>
      <Section title="Share the landing" sub="The event’s direct link. Put the QR on posters and the LED portal." num={2}>
        <div style={sx('display: flex; gap: 14px; align-items: center; flex-wrap: wrap')}>
          {svg ? <span style={{ width: 96, height: 96, background: '#FFFFFF', borderRadius: 12, padding: 4, flex: 'none' }} dangerouslySetInnerHTML={{ __html: svg }} /> : <span style={{ width: 96, height: 96, background: '#F5F4EF', borderRadius: 12 }} />}
          <div style={sx('display: flex; flex-direction: column; gap: 8px; flex: 1; min-width: 240px')}>
            <Field key={link} label="Direct link" value={link} mono />
            <div style={sx('display: flex; gap: 8px; flex-wrap: wrap')}>
              <Btn onClick={copy} icon={copied ? 'check' : 'link'}>{copied ? 'Link copied' : 'Copy link'}</Btn>
              {svg && <Btn href={`/api/admin/link-qr?event=${slug}&download=1`} icon="download">Download QR (SVG)</Btn>}
            </div>
          </div>
        </div>
        <Note>Guests who open this link land on P1 and join with their CAPTURES ID. The same link is what “List on the events hub” (E6) points to.</Note>
      </Section>
    </AdminShell>
  );
}
