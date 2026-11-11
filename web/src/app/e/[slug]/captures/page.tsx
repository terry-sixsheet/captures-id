'use client';
/** P6 — Captures booth tab = stage 04 Capture: points, how the booth works, QR for the booth camera, frame, photos, the booth's AI image + video, Live Gallery.
 * Since 27 Oct (Krit): no step tracker and no demo buttons — just simple info. Design: design/project/P6-Moments.dc.html */
import Link from 'next/link';
import { useState, type CSSProperties } from 'react';
import { CapturesLogo, Chip, Icon, Main, NikeLogo, Phone, QR, TabBar, ev } from '@/components/guest/ui';
import { boothSessions, captureOn, captureRuleOf, distanceOf, frameOf, framesOf, regOf, type Frame } from '@/data/event-screens';
import { NotJoined } from '@/components/guest/NotJoined';
import { useDemo } from '@/lib/demo';
import { useLang } from '@/lib/i18n';
import { sx } from '@/lib/sx';
import { useSlug } from '../pass/_kit';


/** Frame preview tile (photo placeholder + the frame's band). */
function FrameArt({ f, small, style }: { f: Frame; small?: boolean; style?: CSSProperties }) {
  const fs = small ? 13 : 14;
  return (
    <span style={{ position: 'relative', display: 'block', aspectRatio: '3 / 4', borderRadius: 14, overflow: 'hidden', background: 'var(--media)', boxShadow: f.key === 'speed' ? 'inset 0 0 0 5px #111111' : f.key === 'move' ? 'inset 0 0 0 5px #FFFFFF' : undefined, ...style }}>
      <span style={sx('position: absolute; left: 50%; top: 32%; transform: translateX(-50%); color: var(--fg-2)')}><Icon name="users" size={small ? 18 : 22} /></span>
      {f.key === 'half' && <span style={sx(`position: absolute; left: 0; right: 0; bottom: 0; height: 26%; background: #DEFF4C; color: #111111; display: flex; align-items: center; justify-content: center; padding: 0 4px; font-size: ${fs}px; font-weight: 600; white-space: nowrap`)}>{f.label}</span>}
      {f.key === 'speed' && <span style={sx(`position: absolute; left: 5px; right: 5px; bottom: 5px; padding: 2px 0; background: #111111; color: #DEFF4C; text-align: center; font-size: ${fs}px; font-weight: 600`)}>{f.label}</span>}
      {f.key === 'move' && <span style={sx(`position: absolute; left: 0; right: 0; bottom: 0; height: 24%; background: #FFFFFF; color: #111111; display: flex; align-items: center; justify-content: center; font-size: ${fs}px; font-weight: 500; white-space: nowrap`)}>{f.label}</span>}
    </span>
  );
}

/** Small drawing: a phone shows its QR to the booth camera. */
function BoothArt() {
  return (
    <svg viewBox="0 0 300 150" width="100%" style={{ display: 'block', maxHeight: 150 }} aria-hidden="true">
      <circle cx="58" cy="30" r="3" fill="#DEFF4C" /><circle cx="128" cy="22" r="2" fill="#231F20" opacity="0.25" /><circle cx="282" cy="132" r="2.5" fill="#DEFF4C" />
      <path d="M128 118l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#231F20" opacity="0.18" />
      {/* scan beam from the lens to the phone */}
      <path d="M210 44 L106 64 L106 118 Z" fill="#DEFF4C" opacity="0.6" />
      <path d="M210 44 L106 64 M210 44 L106 118" stroke="#231F20" strokeWidth="1.5" strokeDasharray="4 5" opacity="0.35" />
      {/* booth */}
      <rect x="184" y="12" width="88" height="128" rx="20" fill="#231F20" />
      <circle cx="228" cy="44" r="17" fill="#3A3536" /><circle cx="228" cy="44" r="10" fill="#111111" stroke="#DEFF4C" strokeWidth="3" /><circle cx="224" cy="40" r="2.5" fill="#FFFFFF" opacity="0.8" />
      <circle cx="256" cy="26" r="4" fill="#DEFF4C" />
      <rect x="200" y="72" width="56" height="40" rx="9" fill="#F5F4EF" />
      <circle cx="220" cy="88" r="2.4" fill="#231F20" /><circle cx="236" cy="88" r="2.4" fill="#231F20" /><path d="M218 96q10 8 20 0" stroke="#231F20" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <rect x="210" y="122" width="36" height="6" rx="3" fill="#5A5654" />
      {/* phone with QR */}
      <g transform="rotate(-8 76 92)">
        <rect x="48" y="44" width="58" height="96" rx="12" fill="#FFFFFF" stroke="#231F20" strokeWidth="3" />
        <rect x="60" y="66" width="34" height="34" rx="4" fill="#FFFFFF" stroke="#231F20" strokeWidth="2" />
        <g fill="#231F20"><rect x="63" y="69" width="9" height="9" rx="1.5" /><rect x="82" y="69" width="9" height="9" rx="1.5" /><rect x="63" y="88" width="9" height="9" rx="1.5" /><rect x="76" y="81" width="4" height="4" /><rect x="83" y="88" width="4" height="4" /><rect x="88" y="82" width="3" height="3" /><rect x="76" y="92" width="3" height="5" /></g>
        <rect x="66" y="112" width="22" height="5" rx="2.5" fill="#DEFF4C" />
      </g>
    </svg>
  );
}

export default function CapturesBooth() {
  const { t, lang } = useLang();
  const slug = useSlug();
  const { demo, act } = useDemo();
  const frame = frameOf(demo, slug);
  const group = distanceOf(regOf(demo, slug).distance).group;
  const lg = demo.liveGallery;
  const pts = demo.points[slug] ?? 0;
  const rule = captureRuleOf(demo, slug); // W1: points per session + max sessions
  const sessions = Math.min(rule.max, boothSessions(demo));
  const hasPhotos = sessions > 0 || demo.captureStep === 5;
  const aiOn = captureOn(demo, slug, 'ai');
  const aiReady = aiOn && demo.aiDone; // the booth sent an AI image (J4 can switch AI off)
  const files = aiReady ? [1, 2, 3, 4, 5, 6] : [1, 2, 3, 4]; // 5 = AI image, 6 = video
  const [saved, setSaved] = useState<number[]>([]);
  const allSaved = files.every((i) => saved.includes(i));
  const frameLine = frame.key === 'none' ? t('ไม่มีกรอบ · Captures booth B-04', 'No frame · Captures booth B-04') : t('กรอบ Half 21K · Captures booth B-04').replace('Half 21K', frame.label);

  const pickFrame = (k: string) => act({ type: 'pref.set', slug, key: 'frame', value: k });
  const pickPhoto = (i: number) => !lg.sent && act({ type: 'gallery.pick', slug, photo: i });
  const toggleConsent = () => act({ type: 'consent.set', slug, kind: 'display', on: !lg.consent });
  const send = () => act({ type: 'gallery.send', slug });

  // No pass for this event yet: there is no QR to show the booth — offer the way in.
  if (!demo.joined[slug]) return <NotJoined slug={slug} tab="captures" title="Captures booth" sub={t('เข้าร่วมก่อน แล้ว QR สำหรับตู้ถ่ายรูปจะขึ้นที่หน้านี้', 'Join first — your QR for the photo booth shows here')} />;


  return (
    <Phone>
      <header style={sx('padding: 52px 20px 0; display: flex; flex-direction: column; gap: 8px')}>
        <div style={sx('display: flex; justify-content: space-between; align-items: center')}>
          <CapturesLogo size={32} />
          <span style={sx('font-size: 14px; color: var(--muted); font-weight: 500; display: inline-flex; align-items: center; gap: 6px')}>× <NikeLogo size={25} /></span>
        </div>
        <h1 style={sx('margin: 0; font-weight: 500; font-size: 26px')}>Captures booth</h1>
      </header>
      <Main pad="12px 20px 14px" gap={12}>
        <Link href={ev('/points', slug)} className="nike" style={sx('background: var(--bg); color: var(--fg); border-radius: 24px; padding: 14px 16px; display: flex; align-items: center; gap: 12px; text-decoration: none')}>
          <span style={sx('width: 44px; height: 44px; border-radius: 999px; background: var(--lime); color: #111111; display: flex; align-items: center; justify-content: center; flex: none')}><Icon name="star" size={20} /></span>
          <span style={sx('flex: 1; display: flex; flex-direction: column')}>
            <span style={sx('font-size: 13px; color: var(--muted)')}>{t('แต้มของงานนี้', 'Your points at this event')}</span>
            <span style={sx('font-size: 26px; font-weight: 600; font-variant-numeric: tabular-nums; line-height: 1.15')}>{pts} <span style={sx('font-size: 15px; font-weight: 500')}>{t('แต้ม')}</span></span>
            <span style={sx('font-size: 13px; color: var(--fg-2)')}>{t(`+${rule.points} แต้มทุกรอบที่ถ่าย · ถ่ายแล้ว ${sessions} จาก ${rule.max} รอบ`, `+${rule.points} points every session · ${sessions} of ${rule.max} sessions done`)}</span>
          </span>
          <Icon name="chev" size={16} />
        </Link>

        <section aria-label={t('ใช้ตู้ยังไง', 'How the booth works')} style={sx('background: var(--surface); border-radius: 24px; padding: 16px; display: flex; flex-direction: column; gap: 12px')}>
          <BoothArt />
          <b style={sx('font-size: 18px; font-weight: 600; text-align: center')}>{t('ยื่น QR ให้กล้องตู้สแกน', 'Show your QR to the booth camera')}</b>
          <span style={sx('font-size: 14px; color: var(--fg-2); text-align: center')}>{t('ตู้จำคุณได้เอง ถ่ายเสร็จ รูปส่งมาที่หน้านี้ ไม่ต้องกรอกอะไร', 'The booth knows it’s you. Your photos land on this page — nothing to type')}</span>
          <div style={sx('display: flex; align-items: center; gap: 14px; background: var(--bg); border-radius: 20px; padding: 12px')}>
            <QR size={96} pad={4} label={t('QR สำหรับตู้ถ่ายรูป (ตัวอย่าง)')} />
            <span style={sx('display: flex; flex-direction: column; gap: 4px; min-width: 0')}>
              <b style={sx('font-size: 15px; font-weight: 600')}>{t('QR ของคุณ', 'Your QR')}</b>
              <span style={sx('font-size: 13px; color: var(--muted)')}>{frameLine}</span>
            </span>
          </div>
        </section>

        <div style={sx('display: flex; justify-content: space-between; align-items: center; gap: 8px')}>
          <span style={sx('font-size: 17px; font-weight: 600')}>{t('เลือกกรอบรูป')}</span>
          <Chip kind="accent">{t('แนะนำจากกลุ่ม Half').replace('Half', group)}</Chip>
        </div>
        <div role="radiogroup" aria-label={t('เลือกกรอบรูป')} style={sx('display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px')}>
          {framesOf(demo, slug).map((f) => {
            const on = frame.key === f.key;
            return (
              <button key={f.key} type="button" role="radio" aria-checked={on} onClick={() => pickFrame(f.key)}
                style={sx('background: none; border: 0; padding: 4px 2px 0; display: flex; flex-direction: column; gap: 6px; cursor: pointer; color: var(--fg); min-width: 0')}>
                <FrameArt f={f} style={on ? { outline: '3px solid var(--fg)', outlineOffset: 2 } : undefined} />
                <span style={{ fontSize: 14, fontWeight: on ? 600 : 500, textAlign: 'center', alignSelf: 'stretch' }}>{lang === 'en' ? f.labelEn : f.label}</span>
              </button>
            );
          })}
        </div>

        {!hasPhotos && (
          <div style={sx('border: 1px dashed var(--line); border-radius: 20px; padding: 16px; text-align: center; font-size: 14px; color: var(--muted)')}>
            {aiOn ? t('ยังไม่มีรูป · ถ่ายที่ตู้เสร็จ รูปและรูป AI จะมาที่นี่เอง', 'No photos yet · after the booth, your photos and AI image show up here') : t('ยังไม่มีรูป · ถ่ายที่ตู้เสร็จ รูปจะมาที่นี่เอง', 'No photos yet · after the booth, they show up here')}
          </div>
        )}

        {hasPhotos && (
          <div style={sx('display: flex; flex-direction: column; gap: 10px')}>
            <div style={sx('display: flex; justify-content: space-between; align-items: center')}>
              <span style={sx('font-size: 17px; font-weight: 600')}>{t('รูปของคุณ · 14:15')}</span>
              <button type="button" onClick={() => setSaved(files)} style={sx('font-size: 14px; font-weight: 500; min-height: 44px; display: inline-flex; align-items: center; gap: 6px; background: none; border: 0; color: var(--fg); cursor: pointer; text-decoration: underline')}>
                <Icon name={allSaved ? 'check' : 'download'} size={16} />{allSaved ? t('โหลดแล้ว', 'Saved') : t('โหลดทั้งหมด')}
              </button>
            </div>
            <div style={sx('display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px')}>
              {[1, 2, 3, 4].map((i) => {
                const gif = i === 4;
                const picked = lg.photo === i;
                return (
                  <div key={i} style={sx('display: flex; flex-direction: column; gap: 4px; min-width: 0')}>
                    {gif ? (
                      <span style={sx('aspect-ratio: 3 / 4; border-radius: 14px; background: var(--surface-2); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px')}>
                        <Icon name="ai" size={22} /><span style={sx('font-size: 14px; font-weight: 500')}>GIF</span>
                      </span>
                    ) : (
                      <button type="button" aria-pressed={picked} aria-label={t(`เลือกรูป ${i} ขึ้น Live Gallery`, `Pick photo ${i} for Live Gallery`)} onClick={() => pickPhoto(i)}
                        style={sx('padding: 0; border: 0; background: none; cursor: pointer; border-radius: 14px; display: block')}>
                        <FrameArt f={frame} small style={picked ? { outline: '3px solid var(--fg)', outlineOffset: -3 } : undefined} />
                      </button>
                    )}
                    <button type="button" onClick={() => setSaved((s) => (s.includes(i) ? s : [...s, i]))}
                      style={sx('font-size: 12px; text-align: center; color: var(--fg-2); min-height: 44px; display: flex; align-items: center; justify-content: center; gap: 4px; background: none; border: 0; cursor: pointer; text-decoration: underline')}>
                      <Icon name={saved.includes(i) ? 'check' : 'download'} size={13} />{saved.includes(i) ? t('โหลดแล้ว', 'Saved') : t('โหลด')}
                    </button>
                  </div>
                );
              })}
            </div>

            {aiReady && (
              <div aria-label={t('รูป AI จากตู้', 'AI photos from the booth')} style={sx('display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px')}>
                {([[5, 'ai', t('รูป AI')], [6, 'video', t('วิดีโอ 0:06')]] as const).map(([i, icon, label]) => (
                  <div key={i} style={sx('display: flex; flex-direction: column; gap: 4px; min-width: 0')}>
                    <span style={sx('aspect-ratio: 4 / 3; border-radius: 14px; background: var(--surface-2); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px')}>
                      <Icon name={icon} size={24} sw={1.6} /><span style={sx('font-size: 14px; font-weight: 500')}>{label}</span>
                    </span>
                    <button type="button" onClick={() => setSaved((s) => (s.includes(i) ? s : [...s, i]))}
                      style={sx('font-size: 12px; text-align: center; color: var(--fg-2); min-height: 44px; display: flex; align-items: center; justify-content: center; gap: 4px; background: none; border: 0; cursor: pointer; text-decoration: underline')}>
                      <Icon name={saved.includes(i) ? 'check' : 'download'} size={13} />{saved.includes(i) ? t('โหลดแล้ว', 'Saved') : t('โหลด')}
                    </button>
                  </div>
                ))}
              </div>
            )}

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
          </div>
        )}

      </Main>
      <TabBar active="captures" slug={slug} />
    </Phone>
  );
}
