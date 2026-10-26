'use client';
/** P7 — Profile tab = stage 08: common details, this event's details, points, results per quest (no offers section since 27 Oct). Design: design/project/P7-Rewards.dc.html */
import Link from 'next/link';
import { useEffect } from 'react';
import type { ReactNode } from 'react';
import { Btn, Card, Chip, EB, H1, Hl, Icon, Main, NikeLogo, Phone, TabBar, ev } from '@/components/guest/ui';
import { distanceOf, freqOf, maskPhone, moveTypeOf, regOf, stageOn, stagesDone } from '@/data/event-screens';
import { GAMES, QUIZ, eventBySlug } from '@/data/sample';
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
  const e = eventBySlug(slug);
  const j = demo.joined[slug];
  const reg = regOf(demo, slug);
  const dist = distanceOf(reg.distance);
  const freq = freqOf(reg.freq);
  const done = stagesDone(demo, slug);
  const count = Object.values(done).filter(Boolean).length;
  const mt = moveTypeOf(demo, QUIZ);
  const pts = demo.points[slug] ?? 0;
  const galleryOnScreen = demo.history.some((h) => h.what.startsWith('06 Live Gallery'));
  const quizBits = QUIZ.map((q, i) => t(demo.quizAnswers[i] ?? q.a)).slice(0, 2).join(' · ');
  const notYet = t('ยังไม่ได้เล่น', 'Not played yet');
  const profileDone = !!demo.extra[`profileDone:${slug}`];
  useEffect(() => { if (j && !profileDone) act({ type: 'profile.open', slug }); }, [j, profileDone, act, slug]);

  if (!j) {
    return (
      <Phone>
        <header style={sx('padding: 52px 20px 0; display: flex; flex-direction: column; gap: 2px')}>
          <span style={sx(`${EB}; display: inline-flex; align-items: center; gap: 8px`)}><NikeLogo size={22} />{e.name}</span>
          <h1 style={sx(`${H1}; font-size: 28px`)}>{t('โปรไฟล์ของฉัน')}</h1>
        </header>
        <Main>
          <Card gap={12}>
            <b style={{ fontSize: 18, fontWeight: 600 }}>{t('ยังไม่ได้เข้าร่วมงานนี้', "You haven't joined this event yet")}</b>
            <span style={sx('font-size: 15px; color: var(--fg-2)')}>{t('เข้าร่วมแล้ว ผลทุก Quest จะรวมอยู่ที่นี่', 'Once you join, every quest result collects here')}</span>
            <Btn href={ev('/register', slug)} icon="arrow">Start your move</Btn>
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
          <span style={sx(`${EB}; display: inline-flex; align-items: center; gap: 8px`)}><NikeLogo size={22} />{e.name}</span>
          <h1 style={sx(`${H1}; font-size: 28px`)}>{t('โปรไฟล์ของฉัน')}</h1>
        </div>
        <Chip kind="accent">{mt.type} · {dist.label}</Chip>
      </header>
      <Main pad="14px 20px 16px" gap={12}>
        <Box title={t('ข้อมูลกลาง · CAPTURES ID')}
          right={<Link href="/id/me/edit" style={sx('display: inline-flex; align-items: center; gap: 4px; color: var(--fg-2); min-height: 44px; min-width: 44px; justify-content: flex-end')}>{t('แก้ไข')}<Icon name="chev" size={13} /></Link>}>
          <Line k={t('ชื่อเล่น')} v={demo.member.nickname} />
          <Line k={t('เบอร์มือถือ')} v={maskPhone(demo.member.phone)} />
          <span style={sx('font-size: 13px; color: var(--muted); padding-top: 6px')}>
            {j.shareWithBrand ? t('ใช้กับทุกงาน · Nike เห็นเพราะคุณยินยอมแชร์ (v3.0)') : t('ใช้กับทุกงาน · Nike ไม่เห็น เพราะคุณไม่ได้ยินยอมแชร์', 'Used at every event · Nike can’t see it because you didn’t agree to share')}
          </span>
        </Box>

        <Box title={t('ข้อมูลงานนี้')} right={<span style={sx('display: inline-flex; align-items: center; gap: 4px')}><Icon name="lock" size={13} />{t('แก้ไขไม่ได้')}</span>}>
          <Line k="Move Pass" v={j.passNo} />
          <Line k={t('ระยะที่วิ่ง')} v={reg.distance ? dist.label : '—'} />
          <Line k={t('วิ่งบ่อยแค่ไหน')} v={reg.freq ? t(freq.long, freq.longEn) : '—'} />
          <Line k={t('กลุ่ม · โซนปล่อยตัว')} v={reg.distance ? t(`${dist.group} · โซน ${dist.zone}`, `${dist.group} · Zone ${dist.zone}`) : '—'} />
          <div style={sx('padding: 8px 0 2px; border-top: 1px solid var(--line); display: flex; flex-direction: column; gap: 6px')}>
            <span style={sx('font-size: 14px; color: var(--muted)')}>{t('ความสนใจ')}</span>
            <div style={sx('display: flex; flex-wrap: wrap; gap: 6px')}>
              {reg.interests.length ? reg.interests.map((i) => <Chip key={i}>{i}</Chip>) : <span style={{ fontSize: 14 }}>—</span>}
            </div>
          </div>
          <span style={sx('font-size: 13px; color: var(--muted); padding-top: 6px')}>{t('ข้อมูลผิด? แจ้งทีมงานที่ Register Booth')}</span>
        </Box>

        <Link href={ev('/points', slug)} className="nike" style={sx('background: var(--bg); color: var(--fg); border-radius: 24px; padding: 14px 16px; display: flex; align-items: center; gap: 12px; text-decoration: none')}>
          <span style={sx('flex: 1; display: flex; flex-direction: column')}>
            <span style={sx('font-size: 13px; color: var(--muted)')}>{t('แต้มของงานนี้')}</span>
            <span style={sx('font-size: 26px; font-weight: 600; font-variant-numeric: tabular-nums')}>{pts} <span style={sx('font-size: 15px; font-weight: 500')}>{t('แต้ม')}</span></span>
          </span>
          <span style={sx('min-height: 44px; padding: 0 16px; border-radius: 999px; background: var(--cta-bg); color: var(--cta-fg); display: inline-flex; align-items: center; gap: 6px; font-size: 15px; font-weight: 500')}>{t('แลกคูปอง')}<Icon name="chev" size={14} /></span>
        </Link>

        <Box title={t('ผลจากแต่ละ Quest')} right={t('6 จาก 8 สเตจ').replace('6', String(count))} pad="12px 16px 6px">
          {stageOn(demo, slug, '03') && <Result code="03" name="Play" done={done.play}
            value={done.play ? <><Hl>{mt.type}</Hl> {mt.pct}%</> : notYet}
            detail={done.play ? t(`Touch Reaction 32 ครั้ง · Quiz 4 ข้อ: ${quizBits} …`, `Touch Reaction 32 taps · 4-question quiz: ${quizBits} …`) : t('Play Booth · Quiz 4 ข้อ')}
            link={done.play ? undefined : { href: ev('/play', slug), label: t('ไปเล่น →', 'Go play →') }} />}
          <Result code="04" name="Capture" done={done.capture}
            value={done.capture ? t('4 รูป + GIF') : notYet}
            detail={done.capture ? t('กรอบ Half 21K · พิมพ์ 1 ใบ · 14:15') : t('Captures booth B-04')}
            link={{ href: ev('/captures', slug), label: done.capture ? t('ดาวน์โหลดรูป →') : t('ไปที่ตู้ →', 'Go to the booth →') }} />
          {stageOn(demo, slug, '05') && <Result code="05" name="AI" done={done.ai}
            value={done.ai ? 'City Runner' : notYet}
            detail={done.ai ? t('รูป AI + วิดีโอ 6 วินาที · 14:20') : t('อัปโหลดรูป · AI ทำให้')}
            link={done.ai ? { href: ev('/ai/result', slug), label: t('ดาวน์โหลด →') } : { href: ev('/ai', slug), label: t('ทำรูป AI →', 'Make an AI image →') }} />}
          {stageOn(demo, slug, '06') && <Result code="06" name="Live Gallery" done={done.gallery}
            value={galleryOnScreen ? t('ขึ้นจอแล้ว') : demo.liveGallery.sent ? t('ส่งแล้ว · รอทีมงานเลือก') : notYet}
            detail={galleryOnScreen ? t('รูป 3 · ทีมงานเลือกขึ้นจอ 14:30') : demo.liveGallery.sent ? t(`รูป ${demo.liveGallery.photo ?? 3} · รอทีมงานเลือก`, `Photo ${demo.liveGallery.photo ?? 3} · waiting for staff`) : t('เลือกรูปในแท็บ Captures booth')}
            link={{ href: ev('/captures', slug), label: t('ดูในแท็บ Captures booth →') }} />}
          {stageOn(demo, slug, '07') && <Result code="07" name="Game" done={done.game}
            value={demo.games.tap ? `Tap challenge ${demo.games.tap}` : done.game ? Object.entries(demo.games)[0].join(' ') : notYet}
            detail={GAMES.map((g) => `${lang === 'en' ? g.typeEn : g.typeTh} ${g.key === 'spin' ? '' : demo.games[g.key] ?? '—'}`.trim()).join(' · ') + (lang === 'en' ? ' (no score)' : ' ไม่มีคะแนน')}
            link={{ href: ev(done.game ? '/games/results' : '/games', slug), label: done.game ? t('ดูผลเกม →') : t('ไปเล่นเกม →', 'Play a game →') }} />}
        </Box>

      </Main>
      <TabBar active="profile" slug={slug} />
    </Phone>
  );
}
