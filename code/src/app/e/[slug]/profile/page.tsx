'use client';
/** P7 — Profile tab = stage 06: common details, this event's details, points, "สำหรับคุณ" promotions (back 17 Nov 2026, only with marketing consent), results per quest. Design: design/project/P7-Rewards.dc.html */
import { answerText, formOf, type Answers } from '@/data/form';
import Link from 'next/link';
import { useEffect } from 'react';
import type { ReactNode } from 'react';
import { Btn, Card, Chip, EB, H1, Hl, Icon, Main, Phone, TabBar, ev } from '@/components/guest/ui';
import { captureOn, distanceOf, maskPhone, moveTypeOf, regOf, stageOn, stagesDone } from '@/data/event-screens';
import { GAMES, STAGES, eventBySlug, eventVars, passNameOf } from '@/data/sample';
import { EventMark } from '../../../id/_kit/ui';
import { actionsOf } from '@/data/actions';
import { ActionBadge } from '@/components/ActionBadge';
import { PromoCards } from '@/components/PromoCards';
import { quizOf } from '@/data/stage-screens';
import { useDemo } from '@/lib/demo';
import { useLang } from '@/lib/i18n';
import { sx } from '@/lib/sx';
import { useSlug } from '../pass/_kit';

function Box({ title, right, children, pad = '12px 16px 12px' }: { title: string; right?: ReactNode; children: ReactNode; pad?: string }) {
  return (
    <section style={sx(`background: var(--surface); border-radius: 24px; padding: ${pad}; display: flex; flex-direction: column`)}>
      <div style={sx('display: flex; justify-content: space-between; align-items: center; gap: 8px; padding-bottom: 4px; min-height: 44px')}>
        <span style={sx('font-size: 16px; font-weight: 600')}>{title}</span>
        <span style={sx('font-size: 14px; color: var(--muted)')}>{right}</span>
      </div>
      {children}
    </section>
  );
}

const Line = ({ k, v }: { k: ReactNode; v: ReactNode }) => (
  <div style={sx('display: flex; justify-content: space-between; gap: 12px; padding: 7px 0; border-top: 1px solid var(--line); font-size: 14px')}>
    <span style={{ color: 'var(--muted)' }}>{k}</span><b style={{ fontWeight: 600, textAlign: 'right' }}>{v}</b>
  </div>
);

function Result({ code, name, value, detail, link, done }: { code: string; name: string; value: ReactNode; detail: ReactNode; link?: { href: string; label: string }; done: boolean }) {
  return (
    <div style={sx('display: flex; gap: 12px; padding: 10px 0; border-top: 1px solid var(--line)')}>
      <span style={{ width: 30, height: 30, borderRadius: 999, background: done ? 'var(--prog)' : 'var(--surface)', color: done ? 'var(--on-prog)' : 'var(--fg-2)', border: done ? undefined : '1px dashed var(--fg-2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 600, flex: 'none', boxSizing: 'border-box' }}>{code}</span>
      <div style={sx('flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px')}>
        <div style={sx('display: flex; justify-content: space-between; gap: 8px; align-items: baseline')}>
          <span style={sx('font-size: 14px; color: var(--fg-2)')}>{name}</span>
          <b style={{ fontSize: 15, fontWeight: 600, textAlign: 'right', color: done ? 'var(--fg)' : 'var(--muted)' }}>{value}</b>
        </div>
        <span style={sx('font-size: 13px; color: var(--muted); line-height: 1.4')}>{detail}</span>
        {link && <Link href={link.href} style={sx('font-size: 13px; color: var(--fg-2); min-height: 44px; align-self: flex-start; display: inline-flex; align-items: center; gap: 4px')}>{link.label}</Link>}
      </div>
    </div>
  );
}

export default function Profile() {
  const { t, lang } = useLang();
  const slug = useSlug();
  const { demo, act } = useDemo();
  const acts = actionsOf(demo.journey[slug]); // Set up → Guest actions
  const tapped = (demo.extra[`actions:${slug}`] as string[] | undefined) ?? [];
  const promos = demo.promos?.[slug] ?? []; // picked by the server for this guest (marketing consent + registration answers)
  const promoIds = promos.map((x) => x.id).join(',');
  const e = eventBySlug(slug);
  const j = demo.joined[slug];
  const reg = regOf(demo, slug);
  const dist = distanceOf(reg.distance);
  const form = formOf(demo.journey[slug], slug);
  const answers = (demo.extra[`reg:${slug}`] as Answers | undefined) ?? {};
  const done = stagesDone(demo, slug);
  const onStages = STAGES.filter((st) => stageOn(demo, slug, st.code)); // the MVP has 4 stages on
  const count = onStages.filter((st) => (done as Record<string, boolean>)[st.key]).length;
  const quiz = quizOf(demo.journey[slug]);
  const mt = moveTypeOf(demo, quiz);
  const pts = demo.points[slug] ?? 0;
  const aiReady = captureOn(demo, slug, 'ai') && demo.aiDone;
  const galleryLine = !captureOn(demo, slug, 'gallery') ? '' : demo.liveGallery.onScreen ? t('ขึ้นจอแล้ว') : demo.liveGallery.sent ? t('ส่งแล้ว · รอทีมงานเลือก') : ''; // Live Gallery is part of 04 Capture
  const quizBits = quiz.map((_, i) => demo.quizAnswers[i]).filter(Boolean).slice(0, 2).map((a) => t(a)).join(' · ');
  const notYet = t('ยังไม่ได้เล่น', 'Not played yet');
  const profileDone = !!demo.extra[`profileDone:${slug}`];
  useEffect(() => { if (j && !profileDone) act({ type: 'profile.open', slug }); }, [j, profileDone, act, slug]);
  useEffect(() => { if (promoIds) act({ type: 'promo.seen', slug, ids: promoIds.split(',') }); }, [promoIds, act, slug]); // one view per promotion shown

  if (!j) {
    return (
      <Phone>
        <header style={sx('padding: 52px 20px 0; display: flex; flex-direction: column; gap: 2px')}>
          <span style={sx(`${EB}; display: inline-flex; align-items: center; gap: 8px`)}><EventMark e={e} size={22} color="var(--fg)" />{e.name}</span>
          <h1 style={sx(`${H1}; font-size: 28px`)}>{t('โปรไฟล์ของฉัน')}</h1>
        </header>
        <Main>
          <Card gap={12}>
            <b style={{ fontSize: 18, fontWeight: 600 }}>{t('ยังไม่ได้เข้าร่วมงานนี้', "You haven't joined this event yet")}</b>
            <span style={sx('font-size: 15px; color: var(--fg-2)')}>{t('เข้าร่วมแล้ว ผลทุก Quest จะรวมอยู่ที่นี่', 'Once you join, every quest result collects here')}</span>
            <Btn href={ev('/register', slug)} icon="arrow">{t('เข้าร่วมงาน', 'Join this event')}</Btn>
          </Card>
        </Main>
        <TabBar active="profile" slug={slug} />
      </Phone>
    );
  }

  return (
    <Phone>
      <header style={sx('padding: 52px 20px 0; display: flex; justify-content: space-between; align-items: flex-end; gap: 12px; flex-wrap: wrap')}>
        <div style={sx('display: flex; flex-direction: column; gap: 2px')}>
          <span style={sx(`${EB}; display: inline-flex; align-items: center; gap: 8px`)}><EventMark e={e} size={22} color="var(--fg)" />{e.name}</span>
          <h1 style={sx(`${H1}; font-size: 28px`)}>{t('โปรไฟล์ของฉัน')}</h1>
        </div>
        {(stageOn(demo, slug, '03') || reg.distance) && <Chip kind="accent">{[stageOn(demo, slug, '03') && mt.type, reg.distance && dist.label].filter(Boolean).join(' · ')}</Chip>}
      </header>
      <Main pad="14px 20px 16px" gap={12}>
        <Box title={t('ข้อมูลกลาง · CAPTURES ID')}
          right={<Link href="/id/me/edit" style={sx('display: inline-flex; align-items: center; gap: 4px; color: var(--fg-2); min-height: 44px; min-width: 44px; justify-content: flex-end')}>{t('แก้ไข')}<Icon name="chev" size={13} /></Link>}>
          <Line k={t('ชื่อเล่น')} v={demo.member.nickname} />
          <Line k={t('เบอร์มือถือ')} v={maskPhone(demo.member.phone)} />
        </Box>

        <Box title={t('ข้อมูลงานนี้')} right={<span style={sx('display: inline-flex; align-items: center; gap: 4px')}><Icon name="lock" size={13} />{t('แก้ไขไม่ได้')}</span>}>
          <Line k={passNameOf(e)} v={j.passNo} />
          {form.map((q) => <Line key={q.id} k={lang === 'en' ? q.en || q.th : q.th} v={answerText(q, answers[q.id], lang === 'en')} />)}
          {reg.distance && <Line k={t('กลุ่ม · โซนปล่อยตัว')} v={t(`${dist.group} · โซน ${dist.zone}`, `${dist.group} · Zone ${dist.zone}`)} />}
        </Box>

        <Link href={ev('/points', slug)} style={{ ...eventVars(e), ...sx('border-radius: 24px; padding: 14px 16px; display: flex; align-items: center; gap: 12px; text-decoration: none') }}>
          <span style={sx('flex: 1; display: flex; flex-direction: column')}>
            <span style={sx('font-size: 13px; color: var(--muted)')}>{t('แต้มของงานนี้')}</span>
            <span style={sx('font-size: 26px; font-weight: 600; font-variant-numeric: tabular-nums')}>{pts} <span style={sx('font-size: 15px; font-weight: 500')}>{t('แต้ม')}</span></span>
          </span>
          <span style={sx('min-height: 44px; padding: 0 16px; border-radius: 999px; background: var(--cta-bg); color: var(--cta-fg); display: inline-flex; align-items: center; gap: 6px; font-size: 15px; font-weight: 500')}>{t('แลกคูปอง')}<Icon name="chev" size={14} /></span>
        </Link>

        {promos.length > 0 && (
          <Box title={t('สำหรับคุณ', 'For you')} right={t(`จาก ${e.brand}`, `From ${e.brand}`)} pad="12px 16px 16px">
            <PromoCards from={t('คุณเห็นข้อเสนอนี้เพราะยินยอมรับข่าวสารจากแบรนด์ · เปลี่ยนได้ที่ความเป็นส่วนตัว', 'You see these because you agreed to news from the brand · change it in Privacy')}
              items={promos.map((x) => ({ id: x.id, placement: x.placement, title: lang === 'en' ? x.titleEn || x.title : x.title, line: lang === 'en' ? x.lineEn || x.line : x.line, label: lang === 'en' ? x.labelEn || x.label : x.label, image: x.image, url: x.url }))}
              onOpen={(id) => act({ type: 'promo.tap', slug, id })} />
          </Box>
        )}

        {acts.length > 0 && (
          <Box title={t(`ติดตาม ${e.brand}`, `Follow ${e.brand}`)}>
            {acts.map((x) => {
              const done = tapped.includes(x.id);
              return (
                <a key={x.id} href={x.url} target="_blank" rel="noopener noreferrer" onClick={() => { if (!done) act({ type: 'action.tap', slug, id: x.id }); }}
                  style={sx('display: flex; align-items: center; gap: 12px; min-height: 56px; padding: 8px 0; border-top: 1px solid var(--line); text-decoration: none; color: var(--fg)')}>
                  <ActionBadge kind={x.kind} size={36} />
                  <span style={sx('flex: 1; min-width: 0; font-size: 15px; font-weight: 500')}>{lang === 'en' ? x.en || x.th : x.th || x.en}</span>
                  {done ? <span style={sx('display: inline-flex; align-items: center; gap: 4px; font-size: 13px; color: var(--muted)')}><Icon name="check" size={15} sw={2.4} />{t('กดแล้ว', 'Done')}</span> : <Icon name="ext" size={16} />}
                </a>
              );
            })}
          </Box>
        )}

        {demo.phase2 && ( /* results per quest: phase 2 only — not in the MVP (Krit, 13 Nov 2026) */
        <Box title={t('ผลจากแต่ละ Quest')} right={t(`${count} จาก ${onStages.length} สเตจ`, `${count} of ${onStages.length} stages`)} pad="12px 16px 6px">
          {stageOn(demo, slug, '03') && <Result code="03" name="Play" done={done.play}
            value={done.play ? <><Hl>{mt.type}</Hl> {mt.pct}%</> : notYet}
            detail={done.play ? t(`Touch Reaction 32 ครั้ง · Quiz 4 ข้อ: ${quizBits} …`, `Touch Reaction 32 taps · 4-question quiz: ${quizBits} …`) : t('Play Booth · Quiz 4 ข้อ')}
            link={done.play ? undefined : { href: ev('/play', slug), label: t('ไปเล่น →', 'Go play →') }} />}
          <Result code="04" name="Capture" done={done.capture}
            value={done.capture ? `${t('4 รูป + GIF')}${aiReady ? t(' + รูป AI', ' + AI image') : ''}` : notYet}
            detail={done.capture ? [t('กรอบ Half 21K · พิมพ์ 1 ใบ · 14:15'), galleryLine && `Live Gallery: ${galleryLine}`].filter(Boolean).join(' · ') : t('Captures booth B-04')}
            link={{ href: ev('/captures', slug), label: done.capture ? t('ดาวน์โหลดรูป →') : t('ไปที่ตู้ →', 'Go to the booth →') }} />
          {stageOn(demo, slug, '05') && <Result code="05" name="Game" done={done.game}
            value={demo.games.tap ? `Tap challenge ${demo.games.tap}` : done.game ? Object.entries(demo.games)[0].join(' ') : notYet}
            detail={GAMES.map((g) => `${lang === 'en' ? g.typeEn : g.typeTh} ${g.key === 'spin' ? '' : demo.games[g.key] ?? '—'}`.trim()).join(' · ') + (lang === 'en' ? ' (no score)' : ' ไม่มีคะแนน')}
            link={{ href: ev(done.game ? '/games/results' : '/games', slug), label: done.game ? t('ดูผลเกม →') : t('ไปเล่นเกม →', 'Play a game →') }} />}
        </Box>
        )}

      </Main>
      <TabBar active="profile" slug={slug} />
    </Phone>
  );
}
