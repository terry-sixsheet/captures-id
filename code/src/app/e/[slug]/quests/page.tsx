'use client';
/** P4 — Quest: the stages on a curvy track; each stop opens its stage. Design: design/project/P4-Quests.dc.html */
import Link from 'next/link';
import { EB, H1, Icon, NikeLogo, Phone, TabBar, ev } from '@/components/guest/ui';
import { NEXT_INFO, TRACK, stageOn, stagesDone } from '@/data/event-screens';
import { STAGES, eventBySlug } from '@/data/sample';
import { useDemo } from '@/lib/demo';
import { useLang } from '@/lib/i18n';
import { sx } from '@/lib/sx';
import { useSlug } from '../pass/_kit';

const ROW = 56; // px between stops
const X = (i: number) => (i % 2 === 0 ? 30 : 76); // stop centre, alternating left / right
const Y = (i: number) => i * ROW + 26;

/** S-curve between stop i and i+1. */
const seg = (i: number) => `M ${X(i)} ${Y(i)} C ${X(i)} ${Y(i) + 34} ${X(i + 1)} ${Y(i + 1) - 34} ${X(i + 1)} ${Y(i + 1)} `;

export default function Quests() {
  const { t } = useLang();
  const slug = useSlug();
  const { demo } = useDemo();
  const e = eventBySlug(slug);
  const done = stagesDone(demo, slug);
  const TRACK_ON = TRACK.filter((s) => stageOn(demo, slug, s.code === '01–02' ? '02' : s.code)); // stages the organizer turned off (J1) are not on the map
  const count = Object.entries(done).filter(([k, v]) => v && (k === 'attract' || k === 'register' || TRACK_ON.some((s) => s.stage === k))).length;
  const total = TRACK_ON.length + 1; // 01 and 02 share the first stop
  const cur = TRACK_ON.findIndex((s) => !done[s.stage]); // -1 = all done
  const doneUpTo = cur === -1 ? TRACK_ON.length - 1 : cur; // dark path reaches the current stop
  const next = cur === -1 ? null : TRACK_ON[cur];
  const h = TRACK_ON.length * ROW - 4;
  const full = Array.from({ length: TRACK_ON.length - 1 }, (_, i) => seg(i)).join('');
  const dark = Array.from({ length: doneUpTo }, (_, i) => seg(i)).join('');
  const circ = 2 * Math.PI * 32;

  return (
    <Phone>
      <header style={sx('padding: 52px 20px 0; display: flex; flex-direction: column; gap: 2px')}>
        <span style={sx(`${EB}; display: inline-flex; align-items: center; gap: 8px`)}><NikeLogo size={22} />{e.name}</span>
        <h1 style={sx(`${H1}; font-size: 28px`)}>Your journey</h1>
      </header>
      <Link href={next ? ev(next.path === '/pass' ? '/register' : next.path, slug) : ev('/profile', slug)} className="nike"
        style={sx('margin: 14px 20px 0; background: var(--bg); color: var(--fg); border-radius: 24px; padding: 16px; display: flex; align-items: center; gap: 14px; text-decoration: none; flex: none')}>
        <svg width="76" height="76" viewBox="0 0 76 76" role="img" aria-label={t(`สำเร็จ ${count} จาก ${total} สเตจ`, `${count} of ${total} stages done`)} style={{ flex: 'none' }}>
          <circle cx="38" cy="38" r="32" fill="none" stroke="var(--track)" strokeWidth="7" />
          <circle cx="38" cy="38" r="32" fill="none" stroke="var(--lime)" strokeWidth="7" strokeLinecap="round" strokeDasharray={`${(circ * count) / total} ${circ}`} transform="rotate(-90 38 38)" />
          <text x="38" y="44" textAnchor="middle" fontSize="19" fontWeight="600" fill="#FFFFFF">{count}/{total}</text>
        </svg>
        <span style={sx('flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px')}>
          {next ? (
            <>
              <span style={sx('font-size: 13px; color: var(--muted)')}>{t('ถัดไป', 'Next')} · {next.code} {STAGES.find((x) => x.key === next.stage)?.name}</span>
              <span style={sx('font-size: 22px; font-weight: 600; line-height: 1.2')}>{next.name}</span>
              <span style={sx('font-size: 13px; color: var(--muted)')}>{t(NEXT_INFO[next.stage].th, NEXT_INFO[next.stage].en)}</span>
            </>
          ) : (
            <>
              <span style={sx('font-size: 13px; color: var(--muted)')}>{t('ครบทุกสเตจแล้ว', 'All stages done')}</span>
              <span style={sx('font-size: 22px; font-weight: 600; line-height: 1.2')}>Your Nike profile</span>
              <span style={sx('font-size: 13px; color: var(--muted)')}>{t('ดูผลทุก Quest และแต้มในโปรไฟล์', 'See every quest result and your points in your profile')}</span>
            </>
          )}
        </span>
        <span style={sx('width: 52px; height: 52px; border-radius: 999px; background: var(--lime); color: #111111; display: flex; align-items: center; justify-content: center; flex: none')}><Icon name="arrow" size={22} /></span>
      </Link>
      <main style={sx('flex: 1; padding: 12px 20px 16px; display: flex; flex-direction: column')}>
        <div style={{ position: 'relative', width: '100%', height: h, flex: 'none' }}>
          <svg width="112" height={h} viewBox={`0 0 112 ${h}`} aria-hidden="true" style={{ position: 'absolute', left: 0, top: 0 }}>
            <path d={full} fill="none" stroke="var(--line)" strokeWidth="14" strokeLinecap="round" />
            <path d={full} fill="none" stroke="var(--surface)" strokeWidth="2" strokeDasharray="6 8" strokeLinecap="round" />
            {dark && <path d={dark} fill="none" stroke="var(--fg)" strokeWidth="14" strokeLinecap="round" />}
          </svg>
          <ol style={{ position: 'absolute', inset: 0, listStyle: 'none', margin: 0, padding: 0 }}>
          {TRACK_ON.map((s, i) => {
            const isDone = done[s.stage];
            const isCur = i === cur;
            const size = isCur ? 52 : 40;
            const href = s.stage === 'register' && !isDone ? ev('/register', slug) : ev(s.path, slug);
            const sub = s.stage === 'register' && !isDone ? t('ยังไม่ได้ลงทะเบียน', 'not registered yet') : t(s.sub, s.subEn);
            return (
              <li key={s.code} style={{ position: 'absolute', left: 0, right: 0, top: i * ROW, height: 52 }}>
                <Link href={href} aria-label={`${s.code} ${s.name}${isDone ? ' · ' + t('เสร็จแล้ว', 'done') : ''}`} style={sx('position: absolute; inset: 0; text-decoration: none; color: var(--fg)')}>
                  <span style={{
                    position: 'absolute', left: X(i) - size / 2, top: 26 - size / 2, width: size, height: size, borderRadius: 999, display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box',
                    ...(isCur ? { background: 'var(--lime)', color: 'var(--fg)', boxShadow: '0 0 0 6px var(--accent)' } : isDone ? { background: 'var(--fg)', color: '#FFFFFF' } : { background: 'var(--surface)', color: 'var(--fg)', border: '1px solid var(--line)' }),
                  }}>
                    <Icon name={isDone ? 'check' : s.icon} size={isCur ? 20 : 18} />
                  </span>
                  <span style={sx('position: absolute; top: 4px; left: 112px; right: 0; display: flex; flex-direction: column')}>
                    <span style={sx('font-size: 15px; font-weight: 600')}>{s.name}</span>
                    <span style={sx('font-size: 13px; color: var(--muted); line-height: 1.35; white-space: nowrap; overflow: hidden; text-overflow: ellipsis')}>{s.code} · {sub}</span>
                  </span>
                </Link>
              </li>
            );
          })}
          </ol>
        </div>
      </main>
      <TabBar active="missions" slug={slug} />
    </Phone>
  );
}
