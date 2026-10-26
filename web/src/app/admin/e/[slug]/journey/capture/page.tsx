'use client';
/** J4 — 04 Capture: the frames guests can pick (saved to Event.journey — P6 and the booth follow), the Live Gallery switch (06), what the booth reports. Design: design/project/J4-CaptureSetup.dc.html */
import { useEffect, useState } from 'react';
import { sx } from '@/lib/sx';
import { useDemo } from '@/lib/demo';
import { AdminShell, Btn, Chip, LINE, Note, PhonePreview, QR, Section, Setting, Stats, TitleBlock, Toggle, ToggleRow } from '@/components/admin/ui';
import { FRAMES, useAe } from '@/data/admin-journey';
import { useSlug } from '@/app/admin/events/_kit';
import { FrameArt } from '../_kit';
import type { Reports } from '@/server/admin';

const STAFF = 'Krit C.'; // until team sign-in (A2) is on the database
const n = (x: number) => x.toLocaleString('en-US');

export default function CaptureSetup() {
  const a = useAe();
  const slug = useSlug();
  const { demo, act } = useDemo();
  const j = demo.journey[slug] ?? {};
  const on = (k: string) => !j.frames || j.frames.includes(k);
  const lgOn = !(j.stagesOff ?? []).includes('06');
  const [msg, setMsg] = useState('');
  const [r, setR] = useState<Reports | null>(null);
  useEffect(() => { fetch(`/api/admin/reports?event=${slug}`).then((x) => x.json()).then((x) => { if (x.ok) setR(x); }).catch(() => {}); }, [slug]);
  const rule = (demo.pointRules[slug] ?? []).find((x) => x.stage === '04');

  const save = async (patch: Partial<typeof j>) => { const res = await act({ type: 'admin.journey.save', slug, journey: { ...j, ...patch }, by: STAFF }); setMsg(res.ok ? 'Saved — guests see it right away' : `Could not save: ${res.error}`); };
  const toggleFrame = (k: string, v: boolean) => { const cur = FRAMES.map((f) => f.key).filter(on); save({ frames: v ? [...cur, k] : cur.filter((x) => x !== k) }); };
  const toggleLg = (v: boolean) => save({ stagesOff: v ? (j.stagesOff ?? []).filter((c) => c !== '06') : [...(j.stagesOff ?? []), '06'] });

  return (
    <AdminShell crumbs={[['Journey', a('/journey')], 'Capture']} current="Journey" stage="04"
      right={<><Btn href={`/e/${slug}/captures`} icon="eye">Preview as guest</Btn>{msg && <span style={{ fontSize: 13, color: msg.startsWith('Could') ? '#9B3B2F' : '#2F6B4F', alignSelf: 'center' }}>{msg}</span>}</>}
      aside={<>
        <PhonePreview label="Guest preview (P6)" href={`/e/${slug}/captures`}>
          <b style={sx('font-size: 15px; font-weight: 600')}>เลือกกรอบรูป</b>
          <div style={sx('display: flex; flex-wrap: wrap; gap: 8px')}>
            {FRAMES.filter((f) => on(f.key)).map((f) => (
              <span key={f.key} style={sx('display: flex; width: 60px; flex-direction: column; gap: 4px')}><FrameArt kind={f.kind} bg={f.bg} fg={f.fg} label={f.label} /><span style={sx('font-size: 10px; text-align: center')}>{f.label}</span></span>
            ))}
          </div>
          <div style={sx('background: #231F20; color: #FFFFFF; border-radius: 16px; padding: 10px; display: flex; align-items: center; gap: 10px')}>
            <QR size={46} pad={3} label="Captures QR (sample)" />
            <span style={sx('display: flex; flex-direction: column; font-size: 11px')}><b>QR ของคุณ</b><span style={{ color: '#E4E1DA' }}>โชว์ให้ตู้ CAPTURES สแกน</span></span>
          </div>
          {lgOn && <div style={sx('background: #FFFFFF; border-radius: 14px; padding: 8px 10px; display: flex; flex-direction: column; gap: 2px')}><b style={sx('font-size: 11px; font-weight: 600')}>ส่งรูปขึ้น Live Gallery</b><span style={{ fontSize: 10, color: '#5A5654' }}>เลือกรูป · ติ๊กยินยอม · ทีมงานเลือกขึ้นจอ</span></div>}
        </PhonePreview>
        <Stats title="Capture so far" sub={r ? `${n(r.registered)} registered` : '…'} rows={r ? [['Stage done (first photo ready)', n(r.perStage['04'])], ['Booth sessions', n(r.sessions.done)], ['Photos', n(r.media.photos)], ['Waiting to be claimed by phone', n(r.sessions.held)], ['Sent to the Live Gallery', n(r.perStage['06'])]] : [['Stage done', '…']]} />
      </>}>
      <TitleBlock title="04 Capture — frames & Live Gallery"
        sub="Guests use the Captures booth tab: they show their QR, the CAPTURES booth scans it, takes the photos, and the photos come back to the phone. The same tab lets them send a photo to the Live Gallery (06)." />
      <Section title="Frames guests can pick" sub="Turn a frame off to hide it from guests; the booth gets the guest’s pick when it scans the QR. At least one frame stays on." num={1}>
        <div style={sx('display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 10px')}>
          {FRAMES.map((f) => (
            <div key={f.key} style={{ border: `1px solid ${LINE}`, borderRadius: 16, padding: 8, display: 'flex', gap: 10, alignItems: 'center', opacity: on(f.key) ? 1 : 0.45 }}>
              <FrameArt kind={f.kind} bg={f.bg} fg={f.fg} label={f.label} w={60} />
              <div style={sx('flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 8px; align-items: flex-start')}><b style={{ fontSize: 13, fontWeight: 600 }}>{f.label}</b><Toggle on={on(f.key)} onChange={(v) => toggleFrame(f.key, v)} label={`${f.label} frame`} /></div>
            </div>
          ))}
        </div>
        <Note>The suggested frame comes from the runner group (02 Register): Half → Half 21K, Marathon → Speed, otherwise Nike Move. Guests can always pick another one. Frame files for the booth are part of the booth software (Phase 1).</Note>
      </Section>
      <Section title="What the booth reports" sub="The CAPTURES booth software calls the booth API; each call carries the session ID, so a repeat never makes a second session." num={2}>
        <Setting label="1 · Identify" sub="Pass QR or a typed phone number → nickname + frame back to the booth"><Chip kind="ink">POST /api/booth/identify</Chip></Setting>
        <Setting label="2 · Photos" sub="Each photo / GIF with its index and file link"><Chip kind="ink">…/session/‹id›/media</Chip></Setting>
        <Setting label="3 · Done" sub={`First photo ready → 04 Capture done${rule ? ` · +${rule.points} points${rule.cap ? ` (max ${rule.cap} sessions)` : ''}` : ''}`}><Chip kind="ink">…/session/‹id›/done</Chip></Setting>
        <Setting label="Typed phone number" sub="Photos and points wait for that number until its owner claims them with an SMS code (H10); dropped after 7 days"><Chip kind="muted">Held 7 days</Chip></Setting>
        <Btn href={a('/booths/sessions')} icon="ext">Capture sessions (B5)</Btn>
      </Section>
      <Section title="Live Gallery from the same tab (06)" sub="Under the photos guests can pick one, tick display consent and send it. Staff then choose in Live Gallery review." num={3}>
        <ToggleRow label="Let guests send a photo to the Live Gallery" sub={lgOn ? 'On · stage 06 shows on the Quest map and the Captures booth tab' : 'Off · hidden from guests from now on'} on={lgOn} onChange={toggleLg} />
        <Btn href={a('/booths/live-gallery')} icon="ext">Open Live Gallery review (B6)</Btn>
      </Section>
    </AdminShell>
  );
}
