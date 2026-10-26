'use client';
/** J5 — 05 AI: custom AI page per event (photo in, result out, failures). Design: design/project/J5-AISetup.dc.html */
import { useState } from 'react';
import { sx } from '@/lib/sx';
import { AdminShell, Btn, Chip, Field, Icon, Note, PhonePreview, Section, Select, Setting, Stats, TitleBlock, ToggleRow } from '@/components/admin/ui';
import { useAe } from '@/data/admin-journey';
import { SaveBar, SoftBtn } from '../_kit';

const INPUTS = [
  { k: 'in_cam', t: 'Take a photo now', sub: 'Phone camera, front or back', icon: 'camera', th: 'ถ่ายรูปตอนนี้' },
  { k: 'in_album', t: 'Pick from the album', sub: 'JPG, PNG or HEIC up to 10 MB', icon: 'up', th: 'เลือกจากอัลบั้ม' },
  { k: 'in_cap', t: 'Use a Captures booth photo', sub: 'From the guest’s Captures booth tab (04)', icon: 'pass', th: 'ใช้รูปจาก Captures booth' },
];

export default function AISetup() {
  const a = useAe();
  const [on, setOn] = useState<Record<string, boolean>>({ in_cam: true, in_album: true, in_cap: true, video: true, safety: true });
  const tg = (k: string) => (v: boolean) => setOn({ ...on, [k]: v });

  return (
    <AdminShell crumbs={[['Journey', a('/journey')], 'AI']} current="Journey" stage="05" right={<SaveBar preview="/e/nike-move-bkk/ai" />}
      aside={<>
        <PhonePreview label="Guest preview (T2a)" href="/e/nike-move-bkk/ai">
          <span style={{ fontSize: 11, color: '#5A5654' }}>05 AI · custom page</span>
          <b style={sx('font-size: 18px; font-weight: 500')}>Create your Nike world</b>
          <div style={sx('height: 96px; border-radius: 14px; background: #1F2A44; color: #FFFFFF; display: flex; flex-direction: column; justify-content: flex-end; padding: 10px')}>
            <b style={{ fontSize: 13 }}>City Runner</b><span style={{ fontSize: 10, color: '#D4D4D4' }}>ธีมของงานนี้</span>
          </div>
          {INPUTS.filter((i) => on[i.k]).map((i) => (
            <div key={i.k} style={sx('display: flex; align-items: center; gap: 8px; background: #FFFFFF; border-radius: 14px; padding: 8px 10px; font-size: 12px')}><Icon name={i.icon} size={14} />{i.th}</div>
          ))}
          {on.video && <span style={{ fontSize: 11, color: '#5A5654' }}>ได้ทั้งรูป AI และวิดีโอแนวตั้ง 6 วินาที</span>}
          <SoftBtn>สร้างรูป AI</SoftBtn>
        </PhonePreview>
        <Stats title="AI today" rows={[['Stage done (AI image saved)', '1,214'], ['Average wait', '7.8 s'], ['Made again at least once', '18%', 18], ['Captures booth photo', '52%', 52], ['Camera', '31%', 31], ['Album', '17%', 17]]} />
      </>}>
      <TitleBlock title="05 AI — custom AI page"
        sub="A full custom page made for each event by the CAPTURES team: guests upload a photo and the AI makes the result. The look and the AI style are made to order; here you set what goes in, what comes out and what happens if it fails."
        right={<Chip kind="ink">Custom per event</Chip>} />
      <Section title="The custom page" sub="Designed and built by CAPTURES for this event. Changes go through the CAPTURES team." num={1}>
        <div style={sx('display: flex; flex-wrap: wrap; gap: 10px')}><Field label="Page title (TH)" value="Create your Nike world" /><Field label="Link" value="nike.mv/ai" mono /></div>
        <Setting label="AI style for this event" sub="City Runner — Bangkok at night, Nike Volt light trails"><Chip kind="ink">Made to order</Chip></Setting>
        <Setting label="Status" sub="Version 2 approved by Nike on 20 Oct"><Chip kind="ok">Ready</Chip></Setting>
        <Btn href="/e/nike-move-bkk/ai" icon="ext">Preview the page</Btn>
      </Section>
      <Section title="Photo in" sub="Ways a guest can give the AI a photo. One photo per run." num={2}>
        {INPUTS.map((i) => <ToggleRow key={i.k} label={i.t} sub={i.sub} on={on[i.k]} onChange={tg(i.k)} />)}
        <Setting label="Photo check" sub="One clear face; blocks group photos and blank images"><Chip kind="ink">Before upload</Chip></Setting>
      </Section>
      <Section title="Result out" num={3}>
        <Setting label="AI image" sub="1080 × 1350 · download + kept in Profile"><Chip kind="muted">Always on</Chip></Setting>
        <ToggleRow label="6-second vertical video" sub="1080 × 1920 · made from the same image" on={on.video} onChange={tg('video')} />
        <div style={sx('display: flex; flex-wrap: wrap; gap: 10px; padding-top: 6px')}>
          <Select label="Label on AI media" value="Made with AI" options={['Made with AI', 'AI image', 'No label']} />
          <Select label="Keep the guest’s photo" value="Delete after 24 hours" options={['Delete after 24 hours', 'Delete after 7 days', 'Delete straight away']} />
        </div>
      </Section>
      <Section title="If it goes wrong" num={4}>
        <Setting label="Time-out" sub="Then one automatic retry"><Chip kind="ink">10 seconds</Chip></Setting>
        <Setting label="Make a new one" sub="Guests can try again"><Chip kind="ink">Free · any time</Chip></Setting>
        <ToggleRow label="Content check before showing" sub="Blocks unsafe results; the guest gets a free retry" on={on.safety} onChange={tg('safety')} />
        <Note>The stage counts as done when one AI image is saved. A failed run never uses anything up — there are no chances.</Note>
      </Section>
      <Section title="Where it runs" sub="Phone only — no AI booth at this event (Nike, 25 Oct)." num={5}>
        <div style={sx('display: flex; flex-wrap: wrap; gap: 10px')}><Select label="Runs on" value="Guest’s phone" /><Select label="AI provider" value="Not chosen yet — open decision" /></div>
      </Section>
    </AdminShell>
  );
}
