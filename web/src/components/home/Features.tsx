'use client';
/**
 * Home page → Features tab (Krit, 11 Nov 2026): the features by phase, each with mock pictures of its screens.
 * Data: src/data/features.ts. Mocks: web/public/mocks (scripts/make-mocks.py). A mock opens the real screen.
 */
import Link from 'next/link';
import { PHASES, type Feature, type Phase } from '@/data/features';
import { sx } from '@/lib/sx';
import { BY_CODE, ScreenChip } from './ScreenChip';

const INK = '#231F20';
const TONE: Record<Phase['key'], { bg: string; fg: string; chip: string; chipFg: string }> = {
  mvp: { bg: INK, fg: '#FFFFFF', chip: '#DEFF4C', chipFg: INK },
  phase2: { bg: 'var(--surface)', fg: 'var(--fg)', chip: 'var(--accent)', chipFg: 'var(--fg)' },
  later: { bg: 'var(--surface)', fg: 'var(--fg)', chip: 'var(--bg)', chipFg: 'var(--fg-2)' },
};
/** Admin boards are wide (1440), phone and booth boards are tall — known from the screen's group. */
const WIDE = new Set(['A1', 'A2', 'E1', 'E2', 'E3', 'E4', 'R1', 'R3', 'R4', 'J2', 'J3', 'J4', 'J6', 'B5', 'B6', 'W1', 'W2', 'W3', 'D1', 'D2', 'D3']);

function Mock({ code, dim }: { code: string; dim?: boolean }) {
  const s = BY_CODE[code];
  if (!s?.design) return null;
  const wide = WIDE.has(code);
  return (
    <Link href={s.route} title={`${s.code} · ${s.title}`} style={sx('display: flex; flex-direction: column; gap: 6px; text-decoration: none; color: var(--fg); flex: none')}>
      <span style={{ display: 'block', width: wide ? 300 : 132, height: wide ? 188 : 286, borderRadius: wide ? 12 : 18, overflow: 'hidden', border: '1px solid var(--line)', background: 'var(--bg)', opacity: dim ? 0.8 : 1 }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/mocks/${s.design}.webp`} alt={`Mock: ${s.title}`} loading="lazy" width={wide ? 300 : 132} height={wide ? 188 : 286} style={{ display: 'block', width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top' }} />
      </span>
      <span style={sx('font-size: 12px; color: var(--fg-2); max-width: 300px')}><b style={{ color: 'var(--fg)', fontVariantNumeric: 'tabular-nums' }}>{s.code}</b> {wide ? 'admin' : s.code.startsWith('K') ? 'booth' : s.code === 'B7' ? 'staff phone' : 'guest'}</span>
    </Link>
  );
}

function FeatureCard({ f, n, dim }: { f: Feature; n: number; dim?: boolean }) {
  return (
    <article className="feat" style={sx('background: var(--surface); border-radius: 20px; padding: 16px 18px; display: grid; gap: 14px 20px; align-items: start')}>
      <div style={sx('display: flex; flex-direction: column; gap: 8px; min-width: 0')}>
        <div style={sx('display: flex; gap: 10px; align-items: baseline')}>
          <span style={sx('font-size: 13px; font-weight: 600; color: var(--muted); font-variant-numeric: tabular-nums')}>{String(n).padStart(2, '0')}</span>
          <h4 style={sx('margin: 0; font-size: 18px; font-weight: 600; line-height: 1.3')}>{f.title}</h4>
        </div>
        <p style={sx('margin: 0; font-size: 14px; color: var(--fg-2); line-height: 1.55')}>{f.th}</p>
        {f.guest?.length ? (
          <div style={sx('display: flex; flex-direction: column; gap: 4px')}>
            <span style={sx('font-size: 12px; font-weight: 600; color: var(--muted)')}>แขกเห็น</span>
            <div style={sx('display: flex; flex-wrap: wrap; gap: 6px')}>{f.guest.map((c) => <ScreenChip key={c} code={c} />)}</div>
          </div>
        ) : null}
        {f.admin?.length ? (
          <div style={sx('display: flex; flex-direction: column; gap: 4px')}>
            <span style={sx('font-size: 12px; font-weight: 600; color: var(--muted)')}>Admin ตั้งค่า / ใช้งาน</span>
            <div style={sx('display: flex; flex-wrap: wrap; gap: 6px')}>{f.admin.map((c) => <ScreenChip key={c} code={c} dark />)}</div>
          </div>
        ) : null}
      </div>
      {f.mocks?.length ? (
        <div style={sx('display: flex; gap: 12px; overflow-x: auto; padding-bottom: 4px; align-items: flex-start')}>{f.mocks.map((c) => <Mock key={c} code={c} dim={dim} />)}</div>
      ) : (
        <div style={sx('border: 1px dashed var(--line); border-radius: 16px; padding: 18px; font-size: 13px; color: var(--fg-2); align-self: stretch; display: flex; align-items: center')}>{f.noMock}</div>
      )}
    </article>
  );
}

export function Features() {
  return (
    <section aria-labelledby="feat" style={sx('display: flex; flex-direction: column; gap: 28px')}>
      <div style={sx('display: flex; flex-direction: column; gap: 6px')}>
        <h2 id="feat" style={sx('margin: 0; font-size: 28px; line-height: 1.25')}>Features ตาม phase</h2>
        <p style={sx('margin: 0; color: var(--fg-2); max-width: 80ch')}>แต่ละ feature มี mock ของหน้าจอจริงจากงานออกแบบ — กดที่รูปเพื่อเปิดหน้านั้นในแอป · ชิปสีอ่อนคือฝั่งแขก ชิปสีเข้มคือฝั่ง admin</p>
        <nav aria-label="Phases" style={sx('display: flex; flex-wrap: wrap; gap: 8px; padding-top: 4px')}>
          {PHASES.map((p) => (
            <a key={p.key} href={`#phase-${p.key}`} style={sx(`height: 36px; padding: 0 14px; border-radius: 999px; display: inline-flex; align-items: center; gap: 8px; text-decoration: none; font-size: 14px; font-weight: 500; border: 1px solid var(--line); background: var(--surface); color: var(--fg)`)}>
              <b style={{ fontWeight: 600 }}>{p.label}</b>{p.name}<span style={{ color: 'var(--muted)' }}>{p.features.length || p.todo?.length}</span>
            </a>
          ))}
        </nav>
      </div>

      {PHASES.map((p) => {
        const t = TONE[p.key];
        return (
          <section key={p.key} id={`phase-${p.key}`} aria-labelledby={`ph-${p.key}`} style={sx('display: flex; flex-direction: column; gap: 10px; scroll-margin-top: 16px')}>
            <header style={sx(`background: ${t.bg}; color: ${t.fg}; border-radius: 24px; padding: 18px 20px; display: flex; flex-wrap: wrap; gap: 8px 16px; align-items: center; justify-content: space-between; ${p.key === 'mvp' ? '' : 'border: 1px solid var(--line)'}`)}>
              <div style={sx('display: flex; flex-direction: column; gap: 2px; min-width: 0')}>
                <span style={sx(`font-size: 13px; font-weight: 600; color: ${p.key === 'mvp' ? '#DEFF4C' : 'var(--muted)'}`)}>{p.label}</span>
                <h3 id={`ph-${p.key}`} style={sx('margin: 0; font-size: 26px; line-height: 1.2')}>{p.name}</h3>
                <span style={sx(`font-size: 14px; color: ${p.key === 'mvp' ? '#D4D4D4' : 'var(--fg-2)'}; max-width: 70ch`)}>{p.sub}</span>
              </div>
              <span style={sx(`font-size: 13px; font-weight: 600; background: ${t.chip}; color: ${t.chipFg}; padding: 6px 12px; border-radius: 999px; white-space: nowrap`)}>{p.status}</span>
            </header>
            {p.features.map((f, i) => <FeatureCard key={f.title} f={f} n={i + 1} dim={p.key !== 'mvp'} />)}
            {p.todo && (
              <ul style={sx('margin: 0; padding: 14px 18px 14px 38px; background: var(--surface); border-radius: 20px; display: flex; flex-direction: column; gap: 6px; font-size: 14px')}>
                {p.todo.map((x) => <li key={x}>{x}</li>)}
              </ul>
            )}
          </section>
        );
      })}
      <style>{'.feat { grid-template-columns: minmax(0, 1fr) minmax(0, 1.25fr); } @media (max-width: 860px) { .feat { grid-template-columns: 1fr; } }'}</style>
    </section>
  );
}
