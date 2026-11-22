'use client';
/**
 * Mission tab (Krit, 18 Nov 2026) in the Quest layout (Krit, 22 Nov 2026): a progress ring with the next mission on top, then the
 * event's offline games as stops on a curvy track — each stop is the mission's picture (uploaded in Set up → Play missions), with its
 * name, where it is and the points; a played mission shows its result. Design reference: design/project/P4-Quests.dc.html
 */
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Btn, Card, Icon, Main, Phone, TabBar, ev } from '@/components/guest/ui';
import { eventBySlug, eventVars } from '@/data/sample';
import type { GuestMission } from '@/data/missions';
import { useDemo } from '@/lib/demo';
import { useLang } from '@/lib/i18n';
import { sx } from '@/lib/sx';
import { TabHeader, useSlug } from '../pass/_kit';
import { MissionPic, takePending } from './_kit';

const ROW = 96; // px between stops
const X = (i: number) => (i % 2 === 0 ? 46 : 94); // stop centre, alternating left / right
const Y = (i: number) => i * ROW + 36;
const seg = (i: number) => `M ${X(i)} ${Y(i)} C ${X(i)} ${Y(i) + 52} ${X(i + 1)} ${Y(i + 1) - 52} ${X(i + 1)} ${Y(i + 1)} `;
const top = (m: GuestMission) => Math.max(0, ...m.results.map((r) => r.points));

export default function Missions() {
  const { t, lang } = useLang();
  const slug = useSlug();
  const router = useRouter();
  const { demo, ready } = useDemo();
  const e = eventBySlug(slug);
  const joined = !!demo.joined[slug];
  const list = demo.missions?.[slug] ?? [];
  const done = list.filter((m) => m.claimed);
  const pts = done.reduce((a, m) => a + (m.claimed?.points ?? 0), 0); // from missions
  const balance = demo.points[slug] ?? 0; // every point of this event (booth photos + missions − coupons)
  const L = (th: string, en: string) => (lang === 'en' ? en || th : th || en);
  const cur = list.findIndex((m) => !m.claimed); // -1 = all played
  const next = cur === -1 ? null : list[cur];
  const doneUpTo = cur === -1 ? list.length - 1 : cur;
  const h = Math.max(0, (list.length - 1) * ROW + 72);
  const full = Array.from({ length: Math.max(0, list.length - 1) }, (_, i) => seg(i)).join('');
  const dark = Array.from({ length: Math.max(0, doneUpTo) }, (_, i) => seg(i)).join('');
  const circ = 2 * Math.PI * 32;
  useEffect(() => { // a QR scanned before joining: claim it now
    if (!ready || !joined) return;
    const tok = takePending(slug);
    if (tok) router.push(`${ev('/missions/claim', slug)}?c=${encodeURIComponent(tok)}`);
  }, [ready, joined, slug, router]);

  return (
    <Phone>
      <TabHeader e={e} title={t('ภารกิจ', 'Missions')} />
      <Main>
        {!joined && (
          <Card gap={10}>
            <b style={{ fontSize: 17, fontWeight: 600 }}>{t('เข้าร่วมงานก่อน แล้วค่อยรับผลจากภารกิจ', 'Join the event first to collect mission results')}</b>
            <Btn href={ev('/register', slug)} icon="arrow">{t('เข้าร่วมงาน', 'Join this event')}</Btn>
          </Card>
        )}
        {joined && (
          <Link href={ev('/points', slug)} data-testid="points-card" style={{ ...eventVars(e), ...sx('border-radius: 24px; padding: 14px 16px; display: flex; align-items: center; gap: 12px; text-decoration: none; flex: none') }}>
            <span style={sx('flex: 1; display: flex; flex-direction: column')}>
              <span style={sx('font-size: 13px; color: var(--muted)')}>{t('แต้มของงานนี้', 'Your points at this event')}</span>
              <span style={sx('font-size: 26px; font-weight: 600; font-variant-numeric: tabular-nums')}>{balance} <span style={sx('font-size: 15px; font-weight: 500')}>{t('แต้ม', 'points')}</span></span>
            </span>
            <span style={sx('min-height: 44px; padding: 0 16px; border-radius: 999px; background: var(--cta-bg); color: var(--cta-fg); display: inline-flex; align-items: center; gap: 6px; font-size: 15px; font-weight: 500')}>{t('แลกคูปอง', 'Redeem coupon')}<Icon name="chev" size={14} /></span>
          </Link>
        )}
        {list.length === 0 && (
          <Card><span style={sx('font-size: 15px; color: var(--fg-2)')}>{ready ? t('งานนี้ยังไม่มีภารกิจ', 'No missions at this event yet') : '…'}</span></Card>
        )}

        {list.length > 0 && (
          <Link href={next ? ev(`/missions/${next.id}`, slug) : ev('/points', slug)} data-testid="mission-next"
            style={{ ...eventVars(e), ...sx('background: var(--bg); color: var(--fg); border-radius: 24px; padding: 16px; display: flex; align-items: center; gap: 14px; text-decoration: none; flex: none') }}>
            <svg width="76" height="76" viewBox="0 0 76 76" role="img" aria-label={t(`เล่นแล้ว ${done.length} จาก ${list.length} ภารกิจ`, `${done.length} of ${list.length} missions played`)} style={{ flex: 'none' }}>
              <circle cx="38" cy="38" r="32" fill="none" stroke="var(--line)" strokeWidth="7" />
              <circle cx="38" cy="38" r="32" fill="none" stroke="var(--lime)" strokeWidth="7" strokeLinecap="round" strokeDasharray={`${(circ * done.length) / list.length} ${circ}`} transform="rotate(-90 38 38)" />
              <text x="38" y="44" textAnchor="middle" fontSize="19" fontWeight="600" fill="currentColor">{done.length}/{list.length}</text>
            </svg>
            <span style={sx('flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px')}>
              {next ? (
                <>
                  <span style={sx('font-size: 13px; color: var(--muted)')}>{t('ภารกิจถัดไป', 'Next mission')}{pts ? t(` · ได้แล้ว ${pts} แต้ม`, ` · ${pts} points so far`) : ''}</span>
                  <span style={sx('font-size: 22px; font-weight: 600; line-height: 1.2')}>{L(next.name, next.nameEn)}</span>
                  <span style={sx('font-size: 13px; color: var(--muted)')}>{(next.where || next.whereEn) ? `${L(next.where, next.whereEn)} · ` : ''}{t(`ได้สูงสุด +${top(next)} แต้ม`, `up to +${top(next)} points`)}</span>
                </>
              ) : (
                <>
                  <span style={sx('font-size: 13px; color: var(--muted)')}>{t('เล่นครบทุกภารกิจแล้ว', 'Every mission played')}</span>
                  <span style={sx('font-size: 22px; font-weight: 600; line-height: 1.2')}>{t(`ได้ ${pts} แต้ม`, `${pts} points earned`)}</span>
                  <span style={sx('font-size: 13px; color: var(--muted)')}>{t('ไปแลกคูปองได้เลย', 'Go and redeem a coupon')}</span>
                </>
              )}
            </span>
            <span style={sx('width: 52px; height: 52px; border-radius: 999px; background: var(--lime); color: var(--bg); display: flex; align-items: center; justify-content: center; flex: none')}><Icon name="arrow" size={22} /></span>
          </Link>
        )}

        {list.length > 0 && (
          <div style={{ position: 'relative', width: '100%', height: h, flex: 'none', marginTop: 4 }}>
            <svg width="140" height={h} viewBox={`0 0 140 ${h}`} aria-hidden="true" style={{ position: 'absolute', left: 0, top: 0 }}>
              {full && <path d={full} fill="none" stroke="var(--line)" strokeWidth="14" strokeLinecap="round" />}
              {full && <path d={full} fill="none" stroke="var(--surface)" strokeWidth="2" strokeDasharray="6 8" strokeLinecap="round" />}
              {dark && <path d={dark} fill="none" stroke="var(--fg)" strokeWidth="14" strokeLinecap="round" />}
            </svg>
            <ol aria-label={t('ภารกิจทั้งหมด', 'All missions')} style={{ position: 'absolute', inset: 0, listStyle: 'none', margin: 0, padding: 0 }}>
              {list.map((m, i) => {
                const got = m.claimed ? m.results.find((r) => r.id === m.claimed!.resultId) : null;
                const isCur = i === cur;
                const size = isCur ? 68 : 58;
                return (
                  <li key={m.id} style={{ position: 'absolute', left: 0, right: 0, top: i * ROW, height: 72 }}>
                    <Link href={ev(`/missions/${m.id}`, slug)} aria-label={`${L(m.name, m.nameEn)}${got ? ' · ' + t('เล่นแล้ว', 'played') : ''}`} style={sx('position: absolute; inset: 0; text-decoration: none; color: var(--fg)')}>
                      <span style={{ position: 'absolute', left: X(i) - size / 2, top: 36 - size / 2, width: size, height: size, borderRadius: 20, boxShadow: isCur ? '0 0 0 5px var(--lime)' : got ? '0 0 0 3px var(--fg)' : '0 0 0 1px var(--line)', background: 'var(--surface)' }}>
                        <MissionPic src={m.image} size={size} radius={20} />
                        {got && <span aria-hidden="true" style={sx('position: absolute; right: -6px; bottom: -6px; width: 24px; height: 24px; border-radius: 999px; background: var(--fg); color: var(--bg); display: flex; align-items: center; justify-content: center')}><Icon name="check" size={14} sw={2.6} /></span>}
                      </span>
                      <span style={sx('position: absolute; top: 8px; left: 140px; right: 0; display: flex; flex-direction: column; gap: 3px')}>
                        <span style={sx('font-size: 16px; font-weight: 600; line-height: 1.25')}>{L(m.name, m.nameEn)}</span>
                        {(m.where || m.whereEn) && <span style={sx('font-size: 13px; color: var(--muted); display: inline-flex; align-items: center; gap: 4px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis')}><Icon name="pin" size={13} />{L(m.where, m.whereEn)}</span>}
                        <span style={sx(`font-size: 13px; font-weight: 600; ${got ? '' : 'color: var(--fg-2)'}`)}>{got ? `${L(got.label, got.labelEn)} · +${m.claimed!.points} ${t('แต้ม', 'pts')}` : t(`ได้สูงสุด +${top(m)} แต้ม`, `Up to +${top(m)} points`)}</span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ol>
          </div>
        )}

        {demo.phase2 && (
          <Link href={ev('/quests', slug)} style={sx('display: flex; align-items: center; justify-content: space-between; gap: 8px; min-height: 52px; padding: 0 16px; border: 1px solid var(--line); border-radius: 999px; text-decoration: none; color: var(--fg); font-size: 15px; font-weight: 500')}>
            {t('เส้นทางทุกสเตจของงาน', 'Your journey — every stage')}<Icon name="chev" size={14} />
          </Link>
        )}
      </Main>
      <TabBar active="missions" slug={slug} />
    </Phone>
  );
}
