'use client';
import Link from 'next/link';
import { CapturesLogo } from '@/components/guest/ui';
import { Objective } from '@/components/home/Objective';
import { ADMIN_JOURNEY, CUSTOMER_ANYTIME, CUSTOMER_JOURNEY, DOCS } from '@/data/journeys';
import { GROUPS } from '@/data/screens';
import { useDemo } from '@/lib/demo';
import { useLang } from '@/lib/i18n';
import { sx } from '@/lib/sx';

const ALL = GROUPS.flatMap((g) => g.screens);
const BY_CODE = Object.fromEntries(ALL.map((s) => [s.code, s]));
const MUTED = 'color: var(--fg-2)';
/** "03 Play — quiz" → "quiz": the stage is already in the row. */
const short = (t: string) => t.replace(/^\d\d [A-Za-z ]+ — /, '');

/** One screen as a small link: code + title. Dark = admin side. */
function ScreenChip({ code, dark }: { code: string; dark?: boolean }) {
  const s = BY_CODE[code];
  if (!s) return null;
  return (
    <Link href={s.route} title={s.title} style={sx(`display: inline-flex; align-items: baseline; gap: 6px; min-height: 36px; padding: 7px 10px; border-radius: 12px; text-decoration: none; font-size: 13px; line-height: 1.3; ${dark ? 'background: #231F20; color: #FFFFFF' : 'background: var(--bg); color: var(--fg); border: 1px solid var(--line)'}`)}>
      <b style={{ fontVariantNumeric: 'tabular-nums', color: dark ? '#DEFF4C' : 'var(--fg)' }}>{s.code}</b><span>{short(s.title)}</span>
    </Link>
  );
}

/** Home of the local app (27 Oct 2026): objective & goal, the customer journey with its admin mapping, the admin journey, maps & docs, and every screen. */
export default function Home() {
  const { reset } = useDemo();
  const { lang, setLang } = useLang();
  return (
    <main style={sx('max-width: 1180px; margin: 0 auto; padding: 40px 20px 64px; display: flex; flex-direction: column; gap: 32px')}>
      <header style={sx('display: flex; flex-direction: column; gap: 14px')}>
        <span style={{ alignSelf: 'flex-start' }}><CapturesLogo size={36} /></span>
        <h1 style={sx('margin: 0; font-size: 40px; line-height: 1.1')}>CAPTURES ID — local app</h1>
        <p style={sx(`margin: 0; ${MUTED}; max-width: 75ch`)}>
          Every designed screen, laid out as the two journeys. Light chips are what the guest sees; dark chips are what the admin sets up or runs.
          Sample data on a local database (PostgreSQL on this PC) — every click is saved for real; sign-in codes are not sent by SMS yet (test code 123456).
        </p>
        <div style={sx('display: flex; flex-wrap: wrap; gap: 10px')}>
          <Link href="/id" style={pill(true)}>Start as a guest (events hub)</Link>
          <Link href="/e/nike-move-bkk" style={pill(false)}>Nike event link</Link>
          <Link href="/admin/events" style={pill(false)}>Admin · events</Link>
          <Link href="/admin/e/nike-move-bkk" style={pill(false)}>Admin event overview</Link>
          <button type="button" onClick={() => reset()} style={pill(false)} title="Best, signed in, joined Nike Move Bangkok, 70 points">Reset demo (Best)</button>
          <button type="button" onClick={() => reset(true)} style={pill(false)} title="Signed out, nothing joined — click the journey from the start">Start fresh (new guest)</button>
          <button type="button" onClick={() => setLang(lang === 'th' ? 'en' : 'th')} style={pill(false)}>Guest language: {lang === 'th' ? 'ไทย' : 'EN'}</button>
        </div>
      </header>

      <Objective />

      <section aria-labelledby="cj" style={sx('display: flex; flex-direction: column; gap: 12px')}>
        <div style={sx('display: flex; flex-direction: column; gap: 4px')}>
          <h2 id="cj" style={sx('margin: 0; font-size: 26px')}>Customer journey</h2>
          <span style={sx(`font-size: 14px; ${MUTED}`)}>Nike Move Bangkok · one Move Pass, eight stages · each row: what the guest sees ↔ what the admin sets up, when the stage counts as done, and points (this event only)</span>
        </div>
        <div style={sx('display: flex; flex-direction: column; gap: 8px')}>
          {CUSTOMER_JOURNEY.map((s) => (
            <article key={s.code} className="jrow" style={sx('background: var(--surface); border-radius: 20px; padding: 14px 16px; display: grid; gap: 10px 16px; align-items: start')}>
              <div style={sx('display: flex; gap: 12px; align-items: flex-start')}>
                <span style={sx('width: 40px; height: 40px; border-radius: 999px; background: #231F20; color: #DEFF4C; display: flex; align-items: center; justify-content: center; font-weight: 600; font-size: 14px; flex: none; font-variant-numeric: tabular-nums')}>{s.code}</span>
                <span style={sx('display: flex; flex-direction: column; gap: 2px; min-width: 0')}>
                  <b style={sx('font-size: 17px; font-weight: 600')}>{s.name}</b>
                  <span style={sx(`font-size: 13px; ${MUTED}`)}>{s.nameTh}</span>
                  <span style={sx('font-size: 12px; color: var(--muted)')}>Done when: {s.done}</span>
                  {s.points && <span style={sx('align-self: flex-start; margin-top: 4px; font-size: 12px; font-weight: 600; background: var(--accent); padding: 2px 8px; border-radius: 999px')}>{s.points} points</span>}
                </span>
              </div>
              <div style={sx('display: flex; flex-direction: column; gap: 6px; min-width: 0')}>
                <span style={sx('font-size: 12px; font-weight: 600; color: var(--muted)')}>Guest sees</span>
                <div style={sx('display: flex; flex-wrap: wrap; gap: 6px')}>{s.guest.map((c) => <ScreenChip key={c} code={c} />)}</div>
              </div>
              <div style={sx('display: flex; flex-direction: column; gap: 6px; min-width: 0')}>
                <span style={sx('font-size: 12px; font-weight: 600; color: var(--muted)')}>Admin sets up / runs</span>
                <div style={sx('display: flex; flex-wrap: wrap; gap: 6px')}>{s.admin.map((c) => <ScreenChip key={c} code={c} dark />)}</div>
              </div>
            </article>
          ))}
        </div>
        <div style={sx('display: flex; flex-wrap: wrap; gap: 6px; align-items: center')}>
          <span style={sx(`font-size: 13px; ${MUTED}`)}>Any time:</span>
          {CUSTOMER_ANYTIME.map((c) => <ScreenChip key={c} code={c} />)}
        </div>
      </section>

      <section aria-labelledby="aj" style={sx('display: flex; flex-direction: column; gap: 12px')}>
        <div style={sx('display: flex; flex-direction: column; gap: 4px')}>
          <h2 id="aj" style={sx('margin: 0; font-size: 26px')}>Admin journey</h2>
          <span style={sx(`font-size: 14px; ${MUTED}`)}>In the order a team works: set up → run the day → results</span>
        </div>
        <ol style={sx('margin: 0; padding: 0; list-style: none; display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 320px), 1fr)); gap: 8px')}>
          {ADMIN_JOURNEY.map((s) => (
            <li key={s.n} style={sx('background: var(--surface); border-radius: 20px; padding: 14px 16px; display: flex; flex-direction: column; gap: 8px')}>
              <div style={sx('display: flex; gap: 10px; align-items: center')}>
                <span style={sx('width: 28px; height: 28px; border-radius: 999px; background: #231F20; color: #FFFFFF; display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 600; flex: none')}>{s.n}</span>
                <b style={sx('font-size: 16px; font-weight: 600')}>{s.title}</b>
              </div>
              <span style={sx(`font-size: 13px; ${MUTED}`)}>{s.sub}</span>
              <div style={sx('display: flex; flex-wrap: wrap; gap: 6px')}>{s.screens.map((c) => <ScreenChip key={c} code={c} dark />)}</div>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="dc" style={sx('display: flex; flex-direction: column; gap: 10px')}>
        <h2 id="dc" style={sx('margin: 0; font-size: 20px')}>Maps & design docs</h2>
        <div style={sx('display: flex; flex-wrap: wrap; gap: 6px')}>{DOCS.map((c) => <ScreenChip key={c} code={c} />)}</div>
      </section>

      <details style={sx('background: var(--surface); border-radius: 20px; padding: 14px 16px')}>
        <summary style={sx('cursor: pointer; font-weight: 600; min-height: 32px')}>All screens A–Z ({ALL.length})</summary>
        <div style={sx('display: flex; flex-direction: column; gap: 16px; padding-top: 12px')}>
          {GROUPS.map((g) => (
            <div key={g.name} style={sx('display: flex; flex-direction: column; gap: 6px')}>
              <span style={sx('font-size: 13px; font-weight: 600; color: var(--muted)')}>{g.name}</span>
              <div style={sx('display: flex; flex-wrap: wrap; gap: 6px')}>{g.screens.map((s) => <ScreenChip key={s.code} code={s.code} dark={g.side === 'admin'} />)}</div>
            </div>
          ))}
        </div>
      </details>
      <style>{'.jrow { grid-template-columns: 240px minmax(0, 1fr) minmax(0, 1fr); } @media (max-width: 860px) { .jrow { grid-template-columns: 1fr; } }'}</style>
    </main>
  );
}

function pill(primary: boolean) {
  return sx(`height: 44px; padding: 0 18px; border-radius: 999px; display: inline-flex; align-items: center; text-decoration: none; font-size: 15px; font-weight: 500; cursor: pointer; ${primary ? 'background: var(--cta-bg); color: var(--cta-fg); border: 0' : 'background: var(--surface); color: var(--fg); border: 1px solid var(--line)'}`);
}
