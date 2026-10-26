'use client';
/** E2 — Create event: three short steps (basics, look, review & publish) that make a real Event (admin.event.create). Design: design/project/E2-CreateEventWizard.dc.html */
import { useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { sx } from '@/lib/sx';
import { useDemo } from '@/lib/demo';
import type { EventCreate } from '@/lib/actions';
import { AdminShell, Btn, Chip, Note, Section, Setting, TitleBlock } from '@/components/admin/ui';

const STAFF = 'Krit C.'; // until team sign-in (A2) is on the database
const WIZ = ['Basics', 'Look', 'Review & publish'];
/** Three ready looks (the sample events' colours); a brand's own files come later. */
const LOOKS: { key: string; name: string; look: EventCreate['look'] }[] = [
  { key: 'volt', name: 'Black · Volt', look: { bg: '#111111', fg: '#FFFFFF', accent: '#CEFF00', mark: 'word', cover: '/covers/nike-move-bkk.svg' } },
  { key: 'night', name: 'Night blue · orange', look: { bg: '#1F2A44', fg: '#FFFFFF', accent: '#FF8A4C', mark: 'word', cover: '/covers/kinetic-night-run.svg' } },
  { key: 'forest', name: 'Forest · sand', look: { bg: '#2E3B2A', fg: '#F2EAD3', accent: '#E8D9B5', mark: 'word', cover: '/covers/trailhead-2026.svg' } },
];
const H2 = ({ children }: { children: ReactNode }) => <h2 style={sx('margin: 0; font-size: 20px; font-weight: 500')}>{children}</h2>;
const Row = ({ children }: { children: ReactNode }) => <div style={sx('display: flex; flex-wrap: wrap; gap: 10px')}>{children}</div>;
function Input({ label, value, onChange, hint, mono }: { label: string; value: string; onChange: (v: string) => void; hint?: string; mono?: boolean }) {
  return (
    <label style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: '1 1 200px', minWidth: 0 }}>
      <span style={{ fontSize: 12, color: '#5A5654' }}>{label}</span>
      <input type="text" value={value} onChange={(e) => onChange(e.target.value)} style={sx(`height: 42px; padding: 0 12px; border: 1px solid #E4E1DA; border-radius: 14px; background: #F5F4EF; font-size: 13px; min-width: 0${mono ? '; font-variant-numeric: tabular-nums' : ''}`)} />
      {hint && <span style={{ fontSize: 12, color: '#5A5654' }}>{hint}</span>}
    </label>
  );
}
const slugify = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);

export default function CreateEvent() {
  const router = useRouter();
  const { act } = useDemo();
  const [step, setStep] = useState(1);
  const [f, setF] = useState({ name: '', brand: '', dateEn: '', dateTh: '', placeEn: '', placeTh: '', slug: '', passName: 'Pass', passPrefix: '' });
  const [lookKey, setLookKey] = useState('volt');
  const [word, setWord] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const set = (k: keyof typeof f) => (v: string) => setF((x) => ({ ...x, [k]: v }));
  const slug = f.slug.trim() ? slugify(f.slug) : slugify(f.name);
  const prefix = (f.passPrefix || f.name.replace(/[^A-Za-z0-9]/g, '').slice(0, 3)).toUpperCase();
  const basicsOk = f.name.trim().length > 1 && f.brand.trim().length > 0 && f.dateEn.trim().length > 0;
  const look = LOOKS.find((l) => l.key === lookKey)!.look;

  const create = async (status: 'draft' | 'open') => {
    if (!basicsOk || busy) return;
    setBusy(true); setErr('');
    const r = await act({ type: 'admin.event.create', by: STAFF, event: { ...f, slug, passPrefix: prefix, status, look: { ...look, word: (word || f.brand).toUpperCase().slice(0, 12) } } });
    setBusy(false);
    if (r.ok && r.slug) router.push(`/admin/e/${r.slug}`); else setErr(`Could not create: ${r.error ?? 'unknown'}`);
  };

  return (
    <AdminShell nav="org" rail="Events" crumbs={[['Events', '/admin/events'], 'Create event']}
      aside={<>
        <Section title="This event" sub={step === 3 ? 'Ready to create' : 'Not created yet'}>
          <Setting label={f.name.trim() || 'Event name'} sub={[f.dateEn, f.placeEn].filter(Boolean).join(' · ') || 'date · venue'} />
          <Setting label="Link" sub="Every event gets a link of its own"><span style={sx('font-variant-numeric: tabular-nums; font-size: 12px')}>captures.id/e/{slug || '…'}</span></Setting>
        </Section>
        <Section title="After creating">
          <Note>Turn stages on or off in Journey, set point rules and coupons, then publish from Event settings. Guests can register once the event is published.</Note>
        </Section>
      </>}>
      <TitleBlock title="Create event" sub="Three short steps. Everything can be changed later in Event settings; nothing is public until you publish." />
      <div style={sx('display: flex; flex-wrap: wrap; gap: 16px; align-items: flex-start')}>
        <nav aria-label="Wizard steps" style={sx('flex: 0 0 220px; background: #FFFFFF; border-radius: 20px; padding: 10px; display: flex; flex-direction: column; gap: 4px')}>
          {WIZ.map((t, i) => {
            const cur = step === i + 1;
            return (
              <button key={t} type="button" onClick={() => (i === 0 || basicsOk) && setStep(i + 1)} aria-current={cur ? 'step' : undefined}
                style={{ height: 44, padding: '0 10px', display: 'flex', alignItems: 'center', gap: 8, border: 0, borderRadius: 12, textAlign: 'left', fontSize: 14, fontWeight: cur ? 600 : 500, cursor: 'pointer', background: cur ? '#231F20' : 'transparent', color: cur ? '#FFFFFF' : '#231F20', opacity: i > 0 && !basicsOk ? 0.45 : 1 }}>
                <span style={{ fontVariantNumeric: 'tabular-nums', fontSize: 12, width: 18 }}>{i + 1}</span>{t}
              </button>
            );
          })}
        </nav>
        <section style={sx('flex: 1 1 420px; min-width: 0; background: #FFFFFF; border-radius: 24px; padding: 20px; display: flex; flex-direction: column; gap: 14px')}>
          {step === 1 && <>
            <H2>Basics</H2>
            <Row><Input label="Event name *" value={f.name} onChange={set('name')} /><Input label="Brand / organizer *" value={f.brand} onChange={set('brand')} hint="Shown in consent texts and on the events hub" /></Row>
            <Row><Input label="Date (English) *" value={f.dateEn} onChange={set('dateEn')} hint="e.g. Sat 28 Nov 2026" /><Input label="Date (Thai)" value={f.dateTh} onChange={set('dateTh')} hint="e.g. ส. 28 พ.ย. 2569" /></Row>
            <Row><Input label="Venue (English)" value={f.placeEn} onChange={set('placeEn')} /><Input label="Venue (Thai)" value={f.placeTh} onChange={set('placeTh')} /></Row>
            <Row><Input label="Pass name" value={f.passName} onChange={set('passName')} hint="What guests call their pass, e.g. Move Pass" /><Input label="Pass number prefix" value={f.passPrefix} onChange={set('passPrefix')} hint={`Guests get #${prefix || 'XXX'}-01234`} mono /><Input label="Link" value={f.slug} onChange={set('slug')} hint={`captures.id/e/${slug || '…'}`} mono /></Row>
          </>}
          {step === 2 && <>
            <H2>Look</H2>
            <span style={{ fontSize: 13, color: '#5A5654' }}>Colours and cover for the event’s own pages (landing, pass, key moments). Platform pages keep the CAPTURES look.</span>
            <div role="radiogroup" aria-label="Look" style={sx('display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 10px')}>
              {LOOKS.map((l) => (
                <button key={l.key} type="button" role="radio" aria-checked={lookKey === l.key} onClick={() => setLookKey(l.key)}
                  style={{ textAlign: 'left', border: lookKey === l.key ? '2px solid #231F20' : '1px solid #E4E1DA', borderRadius: 16, padding: lookKey === l.key ? 9 : 10, background: '#FFFFFF', cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <span style={{ height: 64, borderRadius: 12, background: `url(${l.look.cover}) center / cover, ${l.look.bg}`, display: 'flex', alignItems: 'flex-end', padding: 8 }}>
                    <span style={{ fontSize: 11, fontWeight: 700, color: l.look.accent, letterSpacing: '0.06em' }}>{(word || f.brand || 'BRAND').toUpperCase().slice(0, 12)}</span>
                  </span>
                  <b style={{ fontSize: 13, fontWeight: 600, color: '#231F20' }}>{l.name}</b>
                </button>
              ))}
            </div>
            <Row><Input label="Word mark" value={word} onChange={setWord} hint="Short brand word on covers and the pass (defaults to the brand name)" /></Row>
          </>}
          {step === 3 && <>
            <H2>Review & publish</H2>
            {([['Basics', `${f.name.trim()} · ${f.dateEn}${f.placeEn ? ` · ${f.placeEn}` : ''}`, basicsOk ? 'Done' : 'Missing', basicsOk ? 'ok' : 'warn'],
              ['Pass', `${f.passName || 'Pass'} · #${prefix || 'XXX'}-·····`, 'Done', 'ok'], ['Look', LOOKS.find((l) => l.key === lookKey)!.name, 'Done', 'ok'],
              ['Journey', '8 stages on · change in Journey after creating', 'Default', 'ok'], ['Points & coupons', 'Off until you add earn rules (W1)', 'Off', 'warn']] as [string, string, string, 'ok' | 'warn'][]).map(([a, b, c, k]) => (
              <Setting key={a} label={a} sub={b}><Chip kind={k}>{c}</Chip></Setting>
            ))}
            {err && <span style={{ fontSize: 13, color: '#9B3B2F' }}>{err}</span>}
            <div style={sx('display: flex; flex-wrap: wrap; gap: 10px')}>
              <Btn kind="primary" icon="check" onClick={() => create('open')} style={busy || !basicsOk ? { opacity: 0.45 } : undefined}>Create & publish — open registration</Btn>
              <Btn onClick={() => create('draft')} style={busy || !basicsOk ? { opacity: 0.45 } : undefined}>Create as draft</Btn>
            </div>
          </>}
          <div style={sx('display: flex; justify-content: space-between; padding-top: 8px; border-top: 1px solid #E4E1DA')}>
            <Btn onClick={() => setStep(Math.max(1, step - 1))} style={step === 1 ? { opacity: 0.45 } : undefined}>Back</Btn>
            {step < 3 && <Btn kind="primary" icon="arrow" onClick={() => basicsOk && setStep(step + 1)} style={!basicsOk ? { opacity: 0.45 } : undefined}>Next</Btn>}
          </div>
        </section>
      </div>
    </AdminShell>
  );
}
