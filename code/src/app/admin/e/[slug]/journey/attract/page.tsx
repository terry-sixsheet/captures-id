'use client';
/** J2 — 01 Attract: the landing headline (saved to Event.journey — P1 follows), the pages to check, the event's direct link + QR to share. Design: design/project/J2-AttractSetup.dc.html */
import { useEffect, useState } from 'react';
import { sx } from '@/lib/sx';
import { AdminShell, Btn, Field, Note, Section, Setting, TitleBlock } from '@/components/admin/ui';
import { attractOf } from '@/data/stage-screens';
import { useDemo } from '@/lib/demo';
import type { AttractText } from '@/lib/state';
import { useAe } from '@/data/admin-journey';
import { useSlug } from '@/app/admin/events/_kit';

const INPUT = 'height: 40px; border: 1px solid #E4E1DA; border-radius: 12px; background: #FFFFFF; padding: 0 12px; font: inherit; font-size: 14px; width: 100%; box-sizing: border-box';

/** The landing page (P1) headline: the line, the word drawn with the accent, the line under it (Thai + English). */
function HeadlineEditor({ slug }: { slug: string }) {
  const { demo, act } = useDemo();
  const savedJson = JSON.stringify(attractOf(demo.journey[slug]));
  const [h, setH] = useState<AttractText>(JSON.parse(savedJson));
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  useEffect(() => { setH(JSON.parse(savedJson)); }, [savedJson]);
  const dirty = JSON.stringify(h) !== savedJson;
  const set = (k: keyof AttractText) => (e: React.ChangeEvent<HTMLInputElement>) => { setH({ ...h, [k]: e.target.value }); setMsg(null); };
  const save = async () => { const r = await act({ type: 'admin.attract.save', slug, attract: h }); setMsg(r.ok ? { ok: true, text: 'Saved — the landing page shows it now.' } : { ok: false, text: r.error ?? 'Could not save' }); };
  return (
    <Section title="Landing headline" num={1} sub="The big line on the landing page (P1).">
      <div style={sx('display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 10px')}>
        <label style={sx('display: flex; flex-direction: column; gap: 4px; font-size: 12px; color: #5A5654')}>Headline<input aria-label="Headline" value={h.title} maxLength={60} onChange={set('title')} style={sx(INPUT)} /></label>
        <label style={sx('display: flex; flex-direction: column; gap: 4px; font-size: 12px; color: #5A5654')}>Highlighted word (in the headline)<input aria-label="Highlighted word" value={h.highlight} maxLength={30} onChange={set('highlight')} style={sx(INPUT)} /></label>
        <label style={sx('display: flex; flex-direction: column; gap: 4px; font-size: 12px; color: #5A5654')}>Line under it (Thai)<input aria-label="Line under it (Thai)" value={h.sub} maxLength={120} onChange={set('sub')} style={sx(INPUT)} /></label>
        <label style={sx('display: flex; flex-direction: column; gap: 4px; font-size: 12px; color: #5A5654')}>Line under it (English)<input aria-label="Line under it (English)" value={h.subEn} maxLength={120} onChange={set('subEn')} style={sx(INPUT)} /></label>
      </div>
      <div style={sx('display: flex; gap: 8px; align-items: center; flex-wrap: wrap')}>
        <span style={{ opacity: dirty ? 1 : 0.45, pointerEvents: dirty ? 'auto' : 'none' }}><Btn kind="primary" icon="check" onClick={save}>Save headline</Btn></span>
        {dirty && <Btn onClick={() => { setH(JSON.parse(savedJson)); setMsg(null); }}>Undo</Btn>}
        {msg && <span role="status" style={{ fontSize: 13, color: msg.ok ? '#2F6B4F' : '#A3341F' }}>{msg.text}</span>}
      </div>
    </Section>
  );
}

export default function AttractSetup() {
  const a = useAe();
  const slug = useSlug();
  const [copied, setCopied] = useState(false);
  const [svg, setSvg] = useState('');
  const [origin, setOrigin] = useState('');
  const [apiLink, setApiLink] = useState('');
  useEffect(() => { setOrigin(window.location.origin); }, []);
  useEffect(() => {
    // the real QR of the landing link (same encoder as the staff phone), drawn by the server
    fetch(`/api/admin/link-qr?event=${slug}`).then((r) => r.json()).then((r) => { if (r.ok) { setSvg(r.svg); setApiLink(r.link); } }).catch(() => {});
  }, [slug]);
  const link = apiLink || `${origin || 'https://captures.id'}/e/${slug}`; // the server's link: a private event's carries its secret key
  const copy = () => { try { void navigator.clipboard?.writeText(link); } catch { /* ignore */ } setCopied(true); setTimeout(() => setCopied(false), 1500); };

  return (
    <AdminShell crumbs={['Landing page']} right={<Btn href={`/e/${slug}`} icon="eye">Preview as guest</Btn>}>
      <TitleBlock title="01 Attract — landing & link"
        sub="What guests see before they join, and the link to share. Colours and cover are set in Event settings." />
      <HeadlineEditor slug={slug} />
      <Section title="Pages to check" num={2}>
        {([['Landing (P1)', 'Cover · logo · headline · what’s on · join button', `/e/${slug}`], ['Pass (P3)', 'Logo · pass name · QR · the guest’s answers', `/e/${slug}/pass`], ['Captures booth (P6)', 'Booth event · frames · QR · photos', `/e/${slug}/captures`], ['Help (P8)', 'FAQ · find my pass', `/e/${slug}/help`]] as [string, string, string][]).map(([t, s, href]) => (
          <Setting key={t} label={t} sub={s}><Btn href={href} icon="ext">Open</Btn></Setting>
        ))}
        <Btn href={a('/settings')} icon="ext">Colours & cover — Event settings</Btn>
      </Section>
      <Section title="Share the landing" sub="The event’s direct link. Put the QR on posters and screens at the venue." num={3}>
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
