'use client';
/** P1 — 01 Attract: campaign landing (Nike hero, stage ring, how it works). Design: design/project/P1-Landing.dc.html */
import Link from 'next/link';
import { Btn, EB, H1, Hl, Icon, LangSwitch, NikeLogo, Phone, ev } from '@/components/guest/ui';
import { STAGES, eventBySlug } from '@/data/sample';
import { stageOn } from '@/data/event-screens';
import { attractOf } from '@/data/stage-screens';
import { useDemo } from '@/lib/demo';
import { useLang } from '@/lib/i18n';
import { sx } from '@/lib/sx';
import { useSlug } from './pass/_kit';

/** The stages as a dotted ring; 01 (you are here) in lime. */
function StageRing({ slug }: { slug: string }) {
  const { t } = useLang();
  const { demo } = useDemo();
  const list = STAGES.filter((s) => stageOn(demo, slug, s.code));
  const c = 95, r = 77;
  return (
    <svg width="190" height="190" viewBox="0 0 190 190" role="img" aria-label={t(`${list.length} สเตจ ด้วย Move Pass ใบเดียว`, `${list.length} stages with one Move Pass`)} style={{ flex: 'none' }}>
      <circle cx={c} cy={c} r={r} fill="none" stroke="#3A3A3A" strokeWidth="1.5" strokeDasharray="3 7" />
      {list.map((s, i) => {
        const a = (i * 2 * Math.PI) / list.length - Math.PI / 2;
        const x = +(c + r * Math.cos(a)).toFixed(1), y = +(c + r * Math.sin(a)).toFixed(1);
        const first = i === 0;
        return (
          <g key={i}>
            <circle cx={x} cy={y} r={first ? 15 : 11} fill={first ? '#CEFF00' : '#1E1E1E'} stroke={first ? '#CEFF00' : '#3A3A3A'} strokeWidth="1.5" />
            <text x={x} y={y + 4.5} textAnchor="middle" fontSize={first ? 12 : 11} fontWeight="600" fill={first ? '#111111' : '#BDBDBD'}>{s.code}</text>
          </g>
        );
      })}
      <text x={c} y="89" textAnchor="middle" fontSize="40" fontWeight="500" fill="#FFFFFF" style={{ fontFamily: 'var(--font-head)' }}>{list.length}</text>
      <text x={c} y="113" textAnchor="middle" fontSize="14" fill="#BDBDBD">stages · 1 pass</text>
    </svg>
  );
}

/** Rotated lime campaign stamp with circular text. */
function Stamp() {
  return (
    <span aria-hidden="true" style={sx('position: absolute; right: 0; top: 4px; width: 88px; height: 88px; border-radius: 999px; background: #CEFF00; box-shadow: var(--lift); transform: rotate(-12deg); display: flex; align-items: center; justify-content: center')}>
      <svg width="88" height="88" viewBox="0 0 88 88" style={{ position: 'absolute', inset: 0 }}>
        <defs><path id="p1StampPath" d="M 44.0,44.0 m -33.0,0 a 33.0,33.0 0 1,1 66.0,0 a 33.0,33.0 0 1,1 -66.0,0" /></defs>
        <text fontSize="11" fontWeight="600" fill="#111111" letterSpacing="1"><textPath href="#p1StampPath">Unlock your move · Bangkok · 24.10 · </textPath></text>
      </svg>
      <span style={{ position: 'relative' }}><NikeLogo size={29} color="#111111" /></span>
    </span>
  );
}

export default function Landing() {
  const { t, lang } = useLang();
  const slug = useSlug();
  const e = eventBySlug(slug);
  const { demo } = useDemo();
  const head = attractOf(demo.journey[slug]);   // the headline the event team set (J2)
  const steps: [string, string, string][] = [
    ['pass', t('รับ Move Pass'), t('ไม่ถึง 1 นาที')],
    ['camera', t('เล่น · ถ่าย · AI'), t('บูธในงาน + มือถือ')],
    ['users', t('โปรไฟล์ของคุณ'), t('สรุปที่เล่น + แต้ม')],
  ];
  return (
    <Phone noLang>
      <div className="nike" style={sx('background: var(--bg); color: var(--fg); border-radius: 0 0 32px 32px; padding: 52px 20px 26px; display: flex; flex-direction: column; gap: 14px; flex: none; position: relative; overflow: hidden')}>
        <header style={sx('display: flex; justify-content: space-between; align-items: center')}>
          <NikeLogo size={47} />
          <LangSwitch inline />
        </header>
        <div style={sx('position: relative; display: flex; justify-content: center; padding: 2px 0 0')}>
          <StageRing slug={slug} />
          <Stamp />
        </div>
        <div style={sx('display: flex; flex-direction: column; gap: 6px')}>
          <span style={sx(EB)}>{e.name} · {lang === 'en' ? `${e.dateEn} · ${e.placeEn}` : `${e.date} · ${e.place}`}</span>
          <h1 style={sx(`${H1}; font-size: 30px; font-weight: 600`)}>{head.highlight && head.title.includes(head.highlight) ? <>{head.title.slice(0, head.title.indexOf(head.highlight))}<Hl>{head.highlight}</Hl>{head.title.slice(head.title.indexOf(head.highlight) + head.highlight.length)}</> : head.title}</h1>
          <span style={sx('font-size: 15px; color: var(--fg-2)')}>{lang === 'en' ? head.subEn || t(head.sub) : head.sub}</span>
        </div>
      </div>
      <main style={sx('flex: 1; padding: 16px 20px 20px; display: flex; flex-direction: column; gap: 12px')}>
        <span style={sx(EB)}>{t('เล่นยังไง')}</span>
        <div style={sx('display: flex; gap: 8px')}>
          {steps.map(([icon, title, sub]) => (
            <div key={icon} style={sx('flex: 1; min-width: 0; background: var(--surface); border-radius: 20px; padding: 12px; display: flex; flex-direction: column; gap: 6px')}>
              <span style={sx('width: 34px; height: 34px; border-radius: 999px; background: var(--accent); display: flex; align-items: center; justify-content: center')}><Icon name={icon} size={17} sw={2.2} /></span>
              <span style={sx('font-size: 14px; font-weight: 600; line-height: 1.3')}>{title}</span>
              <span style={sx('font-size: 13px; color: var(--muted); line-height: 1.35')}>{sub}</span>
            </div>
          ))}
        </div>
        <div style={sx('margin-top: auto; display: flex; flex-direction: column; gap: 10px; padding-top: 12px')}>
          <Btn href={ev('/register', slug)} icon="arrow">Start your move</Btn>
          <Btn href={ev('/register', slug)} kind="secondary">{t('มี CAPTURES ID แล้ว? เข้าสู่ระบบ')}</Btn>
          <div style={sx('display: flex; justify-content: space-between; align-items: center; gap: 12px; font-size: 13px; color: var(--faint)')}>
            <Link href={ev('/privacy', slug)} style={sx('color: var(--muted); min-height: 44px; display: inline-flex; align-items: center')}>{t('นโยบายความเป็นส่วนตัว (PDPA)')}</Link>
            <span>Powered by CAPTURES ID</span>
          </div>
        </div>
      </main>
    </Phone>
  );
}
