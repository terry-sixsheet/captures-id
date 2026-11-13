'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { CapturesLogo } from '@/components/guest/ui';
import { Features } from '@/components/home/Features';
import { Market, ObjectiveIntro } from '@/components/home/Objective';
import { ALL_SCREENS, ScreenChip } from '@/components/home/ScreenChip';
import { PHASES } from '@/data/features';
import { ADMIN_JOURNEY, CUSTOMER_ANYTIME, CUSTOMER_JOURNEY, DOCS } from '@/data/journeys';
import { GROUPS } from '@/data/screens';
import { useDemo } from '@/lib/demo';
import { useLang } from '@/lib/i18n';
import { sx } from '@/lib/sx';

const MUTED = 'color: var(--fg-2)';

/** /admin/project — the project overview (was the home page until 13 Nov 2026; / is now the CAPTURES ID events hub), in four parts (Krit, 11 Nov 2026): the summary, the features by phase with mocks, the market analysis, and the journeys with every screen. */
const TABS = [
  { id: 'overview', label: 'ภาพรวม' },
  { id: 'features', label: 'Features ตาม phase' },
  { id: 'market', label: 'Market analysis' },
  { id: 'journeys', label: 'Journeys & screens' },
] as const;
type TabId = (typeof TABS)[number]['id'];
const isTab = (x: string): x is TabId => TABS.some((t) => t.id === x);

/** Home of the local app: quick links, then one tab at a time. The tab is kept in the address (#features) so a link opens the right part. */
export default function ProjectOverview() {
  const { demo, reset } = useDemo();
  const { lang, setLang } = useLang();
  const [tab, setTab] = useState<TabId>('overview');
  useEffect(() => {
    const read = () => {
      const h = window.location.hash.replace('#', '');
      if (isTab(h)) setTab(h);
    };
    read();
    window.addEventListener('hashchange', read);
    return () => window.removeEventListener('hashchange', read);
  }, []);
  const go = (id: TabId) => {
    setTab(id);
    window.history.replaceState(null, '', `#${id}`);
    window.scrollTo({ top: 0 });
  };

  return (
    <main style={sx('max-width: 1180px; margin: 0 auto; padding: 40px 20px 64px; display: flex; flex-direction: column; gap: 24px')}>
      <header style={sx('display: flex; flex-direction: column; gap: 14px')}>
        <span style={{ alignSelf: 'flex-start' }}><CapturesLogo size={36} /></span>
        <h1 style={sx('margin: 0; font-size: 40px; line-height: 1.1')}>CAPTURES ID — local app</h1>
        <p style={sx(`margin: 0; ${MUTED}; max-width: 75ch`)}>
          Sample data on a local database (PostgreSQL on this PC) — every click is saved for real; sign-in codes are not sent by SMS yet (test code 123456).
          {demo.phase2 ? ' Phase 2 is switched ON.' : ' Running as the MVP — phase 2 is switched off.'}
        </p>
        <div style={sx('display: flex; flex-wrap: wrap; gap: 10px')}>
          <Link href="/id" style={pill(true)}>Start as a guest (events hub)</Link>
          <Link href="/e/nike-move-bkk" style={pill(false)}>Nike event link</Link>
          <Link href="/admin/events" style={pill(false)}>Admin · event hub</Link>
          <Link href="/admin/e/nike-move-bkk" style={pill(false)}>Admin event overview</Link>
          <button type="button" onClick={() => reset()} style={pill(false)} title="Best, signed in, joined Nike Move Bangkok">Reset demo (Best)</button>
          <button type="button" onClick={() => reset(true)} style={pill(false)} title="Signed out, nothing joined — click the journey from the start">Start fresh (new guest)</button>
          <button type="button" onClick={() => setLang(lang === 'th' ? 'en' : 'th')} style={pill(false)}>Guest language: {lang === 'th' ? 'ไทย' : 'EN'}</button>
        </div>
      </header>

      <div role="tablist" aria-label="Home sections" style={sx('display: flex; gap: 4px; flex-wrap: wrap; border-bottom: 1px solid var(--line); position: sticky; top: 0; background: var(--bg); z-index: 5; padding-top: 6px')}>
        {TABS.map((t) => {
          const on = t.id === tab;
          return (
            <button key={t.id} type="button" role="tab" id={`tab-${t.id}`} aria-selected={on} aria-controls={`panel-${t.id}`} onClick={() => go(t.id)}
              style={sx(`min-height: 44px; padding: 0 16px; border: 0; background: transparent; font: inherit; font-size: 15px; font-weight: ${on ? 600 : 500}; color: ${on ? 'var(--fg)' : 'var(--fg-2)'}; border-bottom: 3px solid ${on ? '#231F20' : 'transparent'}; margin-bottom: -1px; cursor: pointer; white-space: nowrap`)}>
              {t.label}
            </button>
          );
        })}
      </div>

      <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`} style={sx('display: flex; flex-direction: column; gap: 32px')}>
        {tab === 'overview' && (
          <>
            <ObjectiveIntro />
            <section aria-labelledby="ph" style={sx('display: flex; flex-direction: column; gap: 10px')}>
              <h2 id="ph" style={sx('margin: 0; font-size: 22px')}>แผนตาม phase</h2>
              <div style={sx('display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr)); gap: 8px')}>
                {PHASES.map((p) => (
                  <button key={p.key} type="button" onClick={() => { go('features'); setTimeout(() => document.getElementById(`phase-${p.key}`)?.scrollIntoView(), 60); }}
                    style={sx(`text-align: left; font: inherit; cursor: pointer; border-radius: 20px; padding: 16px 18px; display: flex; flex-direction: column; gap: 6px; ${p.key === 'mvp' ? 'background: #231F20; color: #FFFFFF; border: 0' : 'background: var(--surface); color: var(--fg); border: 1px solid var(--line)'}`)}>
                    <span style={sx(`font-size: 13px; font-weight: 600; color: ${p.key === 'mvp' ? '#DEFF4C' : 'var(--muted)'}`)}>{p.label} · {p.status}</span>
                    <b style={sx('font-size: 20px; font-weight: 600')}>{p.name}</b>
                    <span style={sx(`font-size: 13px; line-height: 1.5; color: ${p.key === 'mvp' ? '#D4D4D4' : 'var(--fg-2)'}`)}>
                      {p.features.length ? p.features.map((f) => f.title.replace(/^Admin — /, '').split(' — ')[0]).join(' · ') : p.todo?.slice(0, 4).join(' · ')}
                    </span>
                    <span style={sx('font-size: 13px; font-weight: 600; padding-top: 4px')}>{p.features.length ? 'ดู features และ mock →' : 'ดูรายการ →'}</span>
                  </button>
                ))}
              </div>
            </section>
            <section aria-labelledby="more" style={sx('display: flex; flex-direction: column; gap: 10px')}>
              <h2 id="more" style={sx('margin: 0; font-size: 22px')}>ดูต่อ</h2>
              <div style={sx('display: flex; flex-wrap: wrap; gap: 8px')}>
                <button type="button" onClick={() => go('market')} style={pill(false)}>Market analysis — ตลาด เป้ารายได้ คู่แข่ง</button>
                <button type="button" onClick={() => go('journeys')} style={pill(false)}>Journeys & screens — ทุกหน้าจอ ({ALL_SCREENS.length})</button>
              </div>
            </section>
          </>
        )}

        {tab === 'features' && <Features />}

        {tab === 'market' && <Market />}

        {tab === 'journeys' && (
          <>
            <section aria-labelledby="cj" style={sx('display: flex; flex-direction: column; gap: 12px')}>
              <div style={sx('display: flex; flex-direction: column; gap: 4px')}>
                <h2 id="cj" style={sx('margin: 0; font-size: 26px')}>Customer journey</h2>
                <span style={sx(`font-size: 14px; ${MUTED}`)}>Nike Move Bangkok · one Move Pass · each row: what the guest sees ↔ what the admin sets up, when the stage counts as done, and points (this event only). Light chips = guest, dark chips = admin.</span>
              </div>
              <div style={sx('display: flex; flex-direction: column; gap: 8px')}>
                {CUSTOMER_JOURNEY.map((s) => (
                  <article key={s.code} className="jrow" style={sx(`background: var(--surface); border-radius: 20px; padding: 14px 16px; display: grid; gap: 10px 16px; align-items: start; ${s.phase2 ? 'opacity: .8' : ''}`)}>
                    <div style={sx('display: flex; gap: 12px; align-items: flex-start')}>
                      <span style={sx(`width: 40px; height: 40px; border-radius: 999px; background: ${s.phase2 ? 'var(--bg)' : '#231F20'}; color: ${s.phase2 ? 'var(--fg-2)' : '#DEFF4C'}; border: ${s.phase2 ? '1px solid var(--line)' : '0'}; display: flex; align-items: center; justify-content: center; font-weight: 600; font-size: 14px; flex: none; font-variant-numeric: tabular-nums`)}>{s.code}</span>
                      <span style={sx('display: flex; flex-direction: column; gap: 2px; min-width: 0')}>
                        <b style={sx('font-size: 17px; font-weight: 600')}>{s.name}</b>
                        <span style={sx(`font-size: 13px; ${MUTED}`)}>{s.nameTh}</span>
                        <span style={sx('font-size: 12px; color: var(--muted)')}>Done when: {s.done}</span>
                        <span style={sx('display: flex; flex-wrap: wrap; gap: 6px; margin-top: 4px')}>
                          {s.phase2 && <span style={sx('font-size: 12px; font-weight: 600; background: var(--bg); border: 1px solid var(--line); color: var(--fg-2); padding: 2px 8px; border-radius: 999px')}>Phase 2 · coming soon</span>}
                          {s.points && <span style={sx('font-size: 12px; font-weight: 600; background: var(--accent); padding: 2px 8px; border-radius: 999px')}>{s.points} points</span>}
                        </span>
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

            <details open style={sx('background: var(--surface); border-radius: 20px; padding: 14px 16px')}>
              <summary style={sx('cursor: pointer; font-weight: 600; min-height: 32px')}>All screens A–Z ({ALL_SCREENS.length})</summary>
              <div style={sx('display: flex; flex-direction: column; gap: 16px; padding-top: 12px')}>
                {GROUPS.map((g) => (
                  <div key={g.name} style={sx('display: flex; flex-direction: column; gap: 6px')}>
                    <span style={sx('font-size: 13px; font-weight: 600; color: var(--muted)')}>{g.name}</span>
                    <div style={sx('display: flex; flex-wrap: wrap; gap: 6px')}>{g.screens.map((s) => <ScreenChip key={s.code} code={s.code} dark={g.side === 'admin'} />)}</div>
                  </div>
                ))}
              </div>
            </details>
          </>
        )}
      </div>
      <style>{'.jrow { grid-template-columns: 240px minmax(0, 1fr) minmax(0, 1fr); } @media (max-width: 860px) { .jrow { grid-template-columns: 1fr; } }'}</style>
    </main>
  );
}

function pill(primary: boolean) {
  return sx(`min-height: 44px; padding: 0 18px; border-radius: 999px; display: inline-flex; align-items: center; text-decoration: none; font: inherit; font-size: 15px; font-weight: 500; cursor: pointer; ${primary ? 'background: var(--cta-bg); color: var(--cta-fg); border: 0' : 'background: var(--surface); color: var(--fg); border: 1px solid var(--line)'}`);
}
