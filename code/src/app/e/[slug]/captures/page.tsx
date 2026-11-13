'use client';
/**
 * P6 — Captures booth tab = stage 04 Capture (Krit, 13 Nov 2026):
 *   top    — the event's name in the CAPTURES booth software, as linked in Capture setup (J4) — mock list until the booth API;
 *   1      — pick a frame (the linked booth event's frames that J4 left on, or no frame);
 *   2      — only then the QR is made: pass token + frame (no personal data) for the booth camera;
 *   photos — every finished booth session with its photos (from the booth API's media calls).
 * Design: design/project/P6-Moments.dc.html
 */
import Link from 'next/link';
import { useState, type CSSProperties } from 'react';
import { CapturesLogo, Icon, Main, Phone, TabBar, ev } from '@/components/guest/ui';
import { RealQR, boothQrValue } from '@/components/guest/RealQR';
import { eventBySlug, eventVars } from '@/data/sample';
import { EventMark } from '../../../id/_kit/ui';
import { boothEventFor, captureOn, captureRuleOf, frameOf, framesOf, type Frame } from '@/data/event-screens';
import { NotJoined } from '@/components/guest/NotJoined';
import { useDemo } from '@/lib/demo';
import { useLang } from '@/lib/i18n';
import { sx } from '@/lib/sx';
import { useSlug } from '../pass/_kit';

type Shot = { at: string; frame: string; booth: string; media: { kind: string; index: number; url: string }[] };

/** Frame preview: a photo placeholder with the frame's band in its own colours (from the booth event). */
function FrameArt({ f, small, style }: { f: Frame; small?: boolean; style?: CSSProperties }) {
  return (
    <span style={{ position: 'relative', display: 'block', aspectRatio: '3 / 4', borderRadius: 14, overflow: 'hidden', background: 'var(--media)', ...style }}>
      <span style={sx('position: absolute; left: 50%; top: 32%; transform: translateX(-50%); color: var(--fg-2)')}><Icon name="users" size={small ? 18 : 22} /></span>
      {f.bg && <span style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: '24%', background: f.bg, color: f.fg, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 4px', fontSize: small ? 12 : 13, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', boxShadow: 'inset 0 1px 0 rgba(0,0,0,0.06)' }}>{f.label}</span>}
    </span>
  );
}

export default function CapturesBooth() {
  const { t, lang } = useLang();
  const slug = useSlug();
  const e = eventBySlug(slug); // logo and colours from Event settings
  const { demo, act } = useDemo();
  const frames = framesOf(demo, slug);
  const frame = frameOf(demo, slug); // null = not picked yet
  const booth = boothEventFor(demo, slug);
  const lg = demo.liveGallery;
  const pts = demo.points[slug] ?? 0;
  const rule = captureRuleOf(demo, slug); // W1: points per session + max sessions
  const shots = (demo.extra[`shots:${slug}`] as Shot[] | undefined) ?? [];
  const [saved, setSaved] = useState<string[]>([]);
  const frameByKey = (k: string): Frame => frames.find((f) => f.key === k) ?? { key: k, label: k, labelEn: k, bg: '', fg: '' };
  const name = (f: Frame) => (lang === 'en' ? f.labelEn : f.label);

  const pickFrame = (k: string) => act({ type: 'pref.set', slug, key: 'frame', value: k });
  const pickPhoto = (i: number) => !lg.sent && act({ type: 'gallery.pick', slug, photo: i });
  const toggleConsent = () => act({ type: 'consent.set', slug, kind: 'display', on: !lg.consent });
  const send = () => act({ type: 'gallery.send', slug });
  const galleryOn = captureOn(demo, slug, 'gallery');

  if (!demo.joined[slug]) return <NotJoined slug={slug} tab="captures" title="Captures booth" sub={t('เข้าร่วมก่อน แล้ว QR สำหรับตู้ถ่ายรูปจะขึ้นที่หน้านี้', 'Join first — your QR for the photo booth shows here')} />;
  const j = demo.joined[slug];
  const step = (n: number, label: string) => (
    <span style={sx('display: inline-flex; align-items: center; gap: 8px; font-size: 17px; font-weight: 600')}>
      <span style={sx('width: 26px; height: 26px; border-radius: 999px; background: var(--fg); color: var(--bg); display: inline-flex; align-items: center; justify-content: center; font-size: 13px')}>{n}</span>{label}
    </span>
  );

  return (
    <Phone>
      <header style={sx('padding: 52px 20px 0; display: flex; flex-direction: column; gap: 8px')}>
        <div style={sx('display: flex; justify-content: space-between; align-items: center')}>
          <CapturesLogo size={32} />
          <span style={sx('font-size: 14px; color: var(--muted); font-weight: 500; display: inline-flex; align-items: center; gap: 6px')}>× <EventMark e={e} size={25} color="var(--fg)" /></span>
        </div>
        <h1 style={sx('margin: 0; font-weight: 500; font-size: 26px')}>Captures booth</h1>
        <span data-testid="booth-event" style={sx('display: inline-flex; align-items: center; gap: 8px; font-size: 14px; color: var(--fg-2); flex-wrap: wrap')}>
          <Icon name="camera" size={16} />
          {booth ? <>{t('งานในตู้:', 'Booth event:')} <b style={{ fontWeight: 600, color: 'var(--fg)' }}>{booth.name}</b></> : t('ยังไม่ได้ผูกงานในตู้ CAPTURES', 'Not linked to a CAPTURES booth event yet')}
        </span>
      </header>
      <Main pad="12px 20px 14px" gap={14}>
        <Link href={ev('/points', slug)} style={{ ...eventVars(e), ...sx('border-radius: 24px; padding: 14px 16px; display: flex; align-items: center; gap: 12px; text-decoration: none') }}>
          <span style={sx('width: 44px; height: 44px; border-radius: 999px; background: var(--lime); color: var(--bg); display: flex; align-items: center; justify-content: center; flex: none')}><Icon name="star" size={20} /></span>
          <span style={sx('flex: 1; display: flex; flex-direction: column')}>
            <span style={sx('font-size: 13px; color: var(--muted)')}>{t('แต้มของงานนี้', 'Your points at this event')}</span>
            <span style={sx('font-size: 26px; font-weight: 600; font-variant-numeric: tabular-nums; line-height: 1.15')}>{pts} <span style={sx('font-size: 15px; font-weight: 500')}>{t('แต้ม')}</span></span>
            <span style={sx('font-size: 13px; color: var(--fg-2)')}>{t(`ถ่ายแล้ว ${Math.min(shots.length, rule.max)}/${rule.max} รอบ`, `${Math.min(shots.length, rule.max)}/${rule.max} sessions`)}</span>
          </span>
          <Icon name="chev" size={16} />
        </Link>

        {step(1, t('เลือกกรอบรูป'))}
        <div role="radiogroup" aria-label={t('เลือกกรอบรูป')} style={sx('display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px')}>
          {frames.map((f) => {
            const on = frame?.key === f.key;
            return (
              <button key={f.key} type="button" role="radio" aria-checked={on} onClick={() => pickFrame(f.key)}
                style={sx('background: none; border: 0; padding: 4px 2px 0; display: flex; flex-direction: column; gap: 6px; cursor: pointer; color: var(--fg); min-width: 0')}>
                <FrameArt f={f} style={on ? { outline: '3px solid var(--fg)', outlineOffset: 2 } : undefined} />
                <span style={{ fontSize: 14, fontWeight: on ? 600 : 500, textAlign: 'center', alignSelf: 'stretch' }}>{name(f)}</span>
              </button>
            );
          })}
        </div>

        {step(2, t('ยื่น QR ให้กล้องตู้สแกน', 'Show your QR to the booth camera'))}
        {frame ? (
          <section aria-label={t('QR สำหรับตู้ถ่ายรูป', 'QR for the photo booth')} style={sx('background: var(--surface); border-radius: 24px; padding: 18px; display: flex; flex-direction: column; align-items: center; gap: 10px')}>
            <RealQR value={boothQrValue(j.passToken, frame.key)} size={200} label={t('QR สำหรับตู้ถ่ายรูป', 'QR for the photo booth')} />
            <span style={sx('font-size: 14px; color: var(--fg-2)')}>{frame.key === 'none' ? t('ไม่มีกรอบ', 'No frame') : t(`กรอบ ${name(frame)}`, `${name(frame)} frame`)} · {j.passNo}</span>
          </section>
        ) : (
          <div style={sx('border: 1px dashed var(--line); border-radius: 24px; padding: 22px 16px; text-align: center; font-size: 14px; color: var(--muted)')}>
            {t('เลือกกรอบก่อน แล้ว QR จะขึ้นที่นี่', 'Pick a frame first — your QR shows up here')}
          </div>
        )}

        <section aria-label={t('รูปของฉัน', 'My photos')} style={sx('background: var(--surface); border-radius: 24px; padding: 14px 16px; display: flex; flex-direction: column; gap: 12px')}>
          <b style={sx('font-size: 17px; font-weight: 600')}>{t('รูปของฉัน', 'My photos')}{shots.length ? ` · ${shots.reduce((a, x) => a + x.media.length, 0)}` : ''}</b>
          {shots.length === 0 && <span style={sx('font-size: 14px; color: var(--muted)')}>{t('ยังไม่มีรูป — ถ่ายที่ตู้เสร็จ รูปจะขึ้นที่นี่', 'No photos yet — after the booth, they show up here')}</span>}
          {[...shots].reverse().map((x, n) => {
            const f = frameByKey(x.frame);
            return (
              <div key={`${x.at}-${n}`} style={sx('display: flex; flex-direction: column; gap: 8px; padding-top: 10px; border-top: 1px solid var(--line)')}>
                <span style={sx('font-size: 13px; color: var(--muted)')}>{t(`รอบที่ ${shots.length - n} · ${x.at} · ${x.booth}`, `Session ${shots.length - n} · ${x.at} · ${x.booth}`)}{x.frame && x.frame !== 'none' ? ` · ${name(f)}` : ''}</span>
                <div style={sx('display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px')}>
                  {x.media.map((m) => {
                    const id = `${x.at}-${m.kind}-${m.index}`;
                    const picked = galleryOn && m.kind === 'photo' && lg.photo === m.index;
                    return (
                      <div key={id} style={sx('display: flex; flex-direction: column; gap: 4px; min-width: 0')}>
                        {m.url ? (
                          <a href={m.url} target="_blank" rel="noreferrer" style={{ display: 'block', borderRadius: 14, overflow: 'hidden', aspectRatio: '3 / 4', background: `center / cover no-repeat url(${m.url}), var(--media)` }} aria-label={t(`เปิดรูป ${m.index}`, `Open photo ${m.index}`)} />
                        ) : m.kind === 'photo' ? (
                          <button type="button" disabled={!galleryOn} aria-pressed={picked} onClick={() => pickPhoto(m.index)} style={sx('padding: 0; border: 0; background: none; border-radius: 14px; display: block; cursor: default')}>
                            <FrameArt f={f} small style={picked ? { outline: '3px solid var(--fg)', outlineOffset: -3 } : undefined} />
                          </button>
                        ) : (
                          <span style={sx('aspect-ratio: 3 / 4; border-radius: 14px; background: var(--surface-2); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px')}>
                            <Icon name={m.kind === 'video' ? 'video' : 'ai'} size={20} /><span style={sx('font-size: 13px; font-weight: 500')}>{m.kind === 'gif' ? 'GIF' : m.kind === 'ai' ? t('รูป AI') : m.kind === 'video' ? t('วิดีโอ', 'Video') : m.kind}</span>
                          </span>
                        )}
                        <button type="button" onClick={() => { setSaved((sv) => (sv.includes(id) ? sv : [...sv, id])); if (m.url) window.open(m.url, '_blank'); }}
                          style={sx('font-size: 12px; text-align: center; color: var(--fg-2); min-height: 40px; display: flex; align-items: center; justify-content: center; gap: 4px; background: none; border: 0; cursor: pointer; text-decoration: underline')}>
                          <Icon name={saved.includes(id) ? 'check' : 'download'} size={13} />{saved.includes(id) ? t('โหลดแล้ว', 'Saved') : t('โหลด')}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </section>

        {captureOn(demo, slug, 'gallery') && <section aria-labelledby="lg-title" style={sx('background: var(--surface); border-radius: 24px; padding: 14px 16px; display: flex; flex-direction: column; gap: 10px')}>
          <b id="lg-title" style={sx('font-size: 16px; font-weight: 600')}>{t('ส่งขึ้นจอ Live Gallery')}</b>
          {!lg.sent ? (
            <div style={sx('display: flex; flex-direction: column; gap: 10px')}>
              <span style={sx('font-size: 14px; color: var(--muted)')}>
                {lg.photo ? t('แตะรูปที่อยากให้ขึ้นจอในงาน (เลือกแล้ว: รูป 3) ทีมงานจะเลือกรูปขึ้นจออีกที').replace('3', String(lg.photo))
                  : t('แตะรูปที่อยากให้ขึ้นจอในงาน ทีมงานจะเลือกรูปขึ้นจออีกที', "Tap the photo you'd like on the event screen. Staff make the final pick")}
              </span>
              <button type="button" role="checkbox" aria-checked={lg.consent} onClick={toggleConsent}
                style={sx('background: var(--bg); border-radius: 16px; padding: 12px; display: flex; gap: 10px; align-items: flex-start; text-align: left; color: var(--fg); cursor: pointer; width: 100%', { border: `1px solid ${lg.consent ? 'var(--fg)' : 'var(--line)'}` })}>
                <span style={{ width: 22, height: 22, borderRadius: 7, flex: 'none', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box', ...(lg.consent ? { background: 'var(--prog)', color: 'var(--on-prog)' } : { border: '1.5px solid var(--fg-2)' }) }}>
                  {lg.consent && <Icon name="check" size={13} sw={2.6} />}
                </span>
                <span style={sx('display: flex; flex-direction: column; gap: 2px')}>
                  <b style={sx('font-size: 14px; font-weight: 600')}>{t('ยินยอมให้แสดงรูปนี้บนจอ Live Gallery')}</b>
                  <span style={sx('font-size: 13px; color: var(--muted)')}>{t('คนในงานจะเห็นรูปนี้ · ไม่แสดงชื่อเต็มหรือเบอร์ · ถอนได้ทุกเมื่อ · v1.0')}</span>
                </span>
              </button>
              {lg.consent && lg.photo ? (
                <button type="button" onClick={send} style={sx('min-height: 48px; width: 100%; background: var(--cta-bg); color: var(--cta-fg); border: 0; border-radius: 999px; font-size: 15px; font-weight: 500; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 8px')}>
                  <Icon name="screen" size={16} />{t('ส่งรูป 3 ขึ้น Live Gallery').replace('3', String(lg.photo))}
                </button>
              ) : (
                <span style={sx('font-size: 13px; color: var(--muted)')}>
                  {!lg.photo ? t('แตะเลือกรูปก่อน แล้วติ๊กยินยอม ถึงจะส่งได้', 'Pick a photo and tick the consent to send') : t('ติ๊กยินยอมก่อน ถึงจะส่งได้')}
                </span>
              )}
            </div>
          ) : (
            <div role="status" style={sx('display: flex; align-items: center; gap: 10px; font-size: 14px')}>
              <span aria-hidden="true" style={sx('width: 8px; height: 8px; border-radius: 999px; background: var(--warn-fg); flex: none')} />
              <span>
                <b>{t('ส่งแล้ว · รอทีมงานเลือก')}</b><br />
                <span style={{ color: 'var(--muted)' }}>{t('ถ้าได้ขึ้นจอ เราจะแจ้งในหน้านี้ ·')} <Link href={ev('/privacy', slug)} style={{ color: 'var(--fg-2)' }}>{t('ถอนความยินยอม')}</Link></span>
              </span>
            </div>
          )}
        </section>}
      </Main>
      <TabBar active="captures" slug={slug} />
    </Phone>
  );
}
