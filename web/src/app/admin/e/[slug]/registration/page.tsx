'use client';
/** R1 — 02 Register: the 6 steps, common profile fields, question types, runner groups & start zones. Design: design/project/R1-FormBuilder.dc.html */
import Link from 'next/link';
import { useState, type ReactNode } from 'react';
import { sx } from '@/lib/sx';
import { AdminShell, ae, Btn, Chip, Icon, Note, PhonePreview, Section, Select, Stats, TitleBlock, Toggle, ToggleRow } from '@/components/admin/ui';
import { regTabs } from '@/data/admin-events';
import { HeadRow, useSlug } from '@/app/admin/events/_kit';

const GROUPS: [string, string, string, string, string][] = [
  ['Marathon 42K', 'Marathon', 'Zone A', 'Marathon 42K', '12%'], ['Half 21K', 'Half', 'Zone B', 'Half 21K', '38%'],
  ['10K', 'Fun run', 'Zone C', 'Fun run', '27%'], ['Fun run 5K', 'Fun run', 'Zone C', 'Fun run', '23%'],
];
const QTYPES: [string, string, string][] = [
  ['Short text', 'One line', 'Nickname'], ['Long text', 'A few lines', 'Comments'], ['Phone', 'Number pad · Thai mobile', 'Contact'],
  ['Email', 'Email keyboard', 'Contact (option)'], ['Number', 'Number pad', 'Age, bib'], ['Single choice', 'Pick one', 'Distance, how often'],
  ['Multiple choice', 'Pick any number', 'Interests'], ['Dropdown', 'Pick one from a long list', 'Province'], ['Date', 'Date picker', 'Birthday'],
  ['Consent checkbox', 'Tick to agree · versioned', 'Privacy, marketing'],
];
const FREQ = ['1–2 ครั้ง/สัปดาห์', '3–4 ครั้ง', '5+ ครั้ง'];
const QT = ({ t }: { t: string }) => <Chip kind="blue">Type: {t}</Chip>;

function Step({ n, title, what, children, extra }: { n: number; title: string; what: string; children: ReactNode; extra?: ReactNode }) {
  return (
    <div style={sx('padding: 12px 0; border-top: 1px solid #E4E1DA; display: flex; gap: 12px; align-items: flex-start')}>
      <span style={sx('color: #77726F; padding-top: 4px; cursor: grab')} aria-label="Drag to reorder"><Icon name="grip" size={16} sw={3} /></span>
      <span style={sx('width: 26px; height: 26px; background: #231F20; color: #FFFFFF; border-radius: 8px; display: inline-flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 600; flex: none')}>{n}</span>
      <div style={sx('flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 6px')}>
        <div style={sx('display: flex; justify-content: space-between; gap: 10px; align-items: center')}><b style={{ fontSize: 15, fontWeight: 600 }}>{title}</b><Btn icon="pencil">Edit</Btn></div>
        <span style={sx('font-size: 13px; color: #5A5654; line-height: 18px')}>{what}</span>
        <div style={sx('display: flex; flex-wrap: wrap; gap: 6px; align-items: center')}>{children}</div>
        {extra}
      </div>
    </div>
  );
}

export default function FormBuilder() {
  const slug = useSlug();
  const [freq, setFreq] = useState(true);
  const [dist, setDist] = useState('Half 21K');
  const [often, setOften] = useState('3–4 ครั้ง');
  const [saved, setSaved] = useState(false);
  const g = GROUPS.find((x) => x[0] === dist) ?? GROUPS[1];

  return (
    <AdminShell crumbs={[['Registration', ae('/registration', slug)], 'Form & runner groups']} current="Registration" subtabs={regTabs()} currentTab={ae('/registration')}
      right={<><Btn href={`/e/${slug}/register`} icon="eye">Preview as guest</Btn><Btn kind="primary" icon="check" onClick={() => setSaved(true)}>{saved ? 'Saved' : 'Save'}</Btn></>}
      aside={<>
        <PhonePreview label="Guest preview (P2, step 4)" href={`/e/${slug}/register`}>
          <div style={sx('display: flex; justify-content: space-between; font-size: 11px; color: #5A5654')}><span>ขั้น 4 จาก 6</span><span>Nike</span></div>
          <b style={sx('font-size: 20px; font-weight: 500')}>What’s your distance?</b>
          <div style={sx('display: grid; grid-template-columns: 1fr 1fr; gap: 6px')}>
            {GROUPS.map(([d]) => (
              <button key={d} type="button" onClick={() => setDist(d)} aria-pressed={d === dist}
                style={{ borderRadius: 14, padding: 8, fontSize: 12, textAlign: 'left', cursor: 'pointer', border: d === dist ? '2px solid #231F20' : '1px solid #E4E1DA', background: d === dist ? '#F2F8D9' : '#FFFFFF' }}><b style={{ fontWeight: 600 }}>{d}</b></button>
            ))}
          </div>
          {freq && (
            <div style={sx('display: flex; flex-direction: column; gap: 4px')}>
              <span style={sx('font-size: 12px; font-weight: 500')}>วิ่งบ่อยแค่ไหน?</span>
              <div style={sx('display: flex; gap: 4px; flex-wrap: wrap')}>
                {FREQ.map((t) => (
                  <button key={t} type="button" onClick={() => setOften(t)} aria-pressed={t === often}
                    style={{ fontSize: 10, padding: '4px 8px', borderRadius: 999, cursor: 'pointer', ...(t === often ? { background: '#231F20', color: '#FFFFFF', border: '1px solid #231F20' } : { background: 'transparent', border: '1px solid #E4E1DA' }) }}>{t}</button>
                ))}
              </div>
            </div>
          )}
          <div style={sx('background: #FFFFFF; border-radius: 16px; padding: 10px 12px; display: flex; flex-direction: column; gap: 6px')}>
            <span style={{ fontSize: 10, color: '#5A5654' }}>บน Move Pass</span>
            <b style={sx('font-size: 14px; font-weight: 600')}>{g[1]} · โซนปล่อยตัว {g[2].slice(-1)}</b>
          </div>
          <span style={sx('height: 36px; border-radius: 999px; background: #231F20; color: #FFFFFF; display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 500')}>Next</span>
        </PhonePreview>
        <Stats title="Registration today" rows={[['Started', '2,690'], ['Got a Move Pass', '2,418 · 90%', 90], ['Phone as contact', '94%', 94], ['Email instead', '6%', 6],
          ['Half', '38%', 38], ['Fun run (10K + 5K)', '50%', 50], ['Marathon', '12%', 12], ['Picked at least one interest', '81%', 81]]} />
      </>}>
      <TitleBlock title="02 Register — form, question types & runner groups"
        sub="Six short steps: guests sign in with CAPTURES ID (common profile, asked once per person), then answer this event’s own questions. Every question has a type that sets how guests answer on the phone and how the answer is stored and filtered. Phone is the main contact (Move Pass by SMS). Distance becomes a runner group and a start zone." />

      <Section title="The 6 steps guests see" num={1}
        sub="Steps 2–3 belong to CAPTURES ID (common profile, same for every event). Steps 4–6 are this event’s own — drag to reorder 4–5. Event answers show read-only on the guest’s Profile page (08).">
        <Step n={1} title="Welcome" what="Shows the Move Pass they are about to get. No question."><Chip kind="muted">No question</Chip></Step>
        <Step n={2} title="Sign in with CAPTURES ID" what="Phone + 6-digit SMS code. A returning member is recognised here; a new phone creates a CAPTURES ID.">
          <QT t="Phone" /><Chip kind="ink">SMS code (OTP)</Chip><Chip kind="volt">Common · CAPTURES ID</Chip>
        </Step>
        <Step n={3} title="CAPTURES ID profile" what="Returning members see their common profile filled in and just confirm. New members give a nickname and accept the CAPTURES ID privacy notice once (table below).">
          <Chip kind="volt">Common · CAPTURES ID</Chip><Chip kind="muted">Not asked again in later events</Chip>
        </Step>
        <Step n={4} title="Distance + how often" what="Sets the runner group and start zone (table below)."
          extra={<ToggleRow label="Also ask how often they run (type: Single choice)" sub="1–2 times a week · 3–4 · 5+  (optional answer)" on={freq} onChange={setFreq} />}>
          <QT t="Single choice" />{GROUPS.map(([d]) => <Chip key={d}>{d}</Chip>)}<Chip kind="ink">required</Chip>
        </Step>
        <Step n={5} title="Interests" what="“What do you want to see?” Used for offers (M1), the dashboard and exports.">
          <QT t="Multiple choice" />{['Running', 'Sneakers', 'Football', 'Training', 'Nike events'].map((i) => <Chip key={i}>{i}</Chip>)}<Chip kind="muted">optional</Chip>
        </Step>
        <Step n={6} title="Event consents" what="Two separate, versioned consents for this brand. Wording and versions live in Consent & privacy.">
          <QT t="Consent checkbox" /><Chip kind="ink">Share with Nike v3.0 · required</Chip><Chip>Nike marketing v2.1 · optional</Chip>
          <Link href="/admin/settings/consent" style={{ fontSize: 12, fontWeight: 600, color: '#231F20' }}>Edit wording →</Link>
        </Step>
        <Btn icon="plus">Add an event question</Btn>
      </Section>

      <Section title="Common profile — from CAPTURES ID" num={2}
        sub="Asked once per person by CAPTURES ID, never by this form. Choose which common fields Nike receives when a guest agrees to share.">
        <div style={{ overflowX: 'auto' }}><div style={{ minWidth: 520 }}>
          <HeadRow cols="1.1fr 1fr 0.8fr 1.4fr" labels={['Field', 'Type', 'Asked', 'Nike receives it']} />
          {([['Nickname', 'Short text', 'Required', <Chip key="a" kind="ink">Always</Chip>], ['Phone', 'Phone + SMS code', 'Required', <Chip key="b" kind="ink">Always · masked for most roles</Chip>],
            ['Email', 'Email', 'Optional', <Toggle key="c" initial label="Share email with Nike" />], ['Birth year', 'Number', 'Optional', <Toggle key="d" initial label="Share birth year with Nike" />],
            ['Gender', 'Single choice', 'Optional', <Toggle key="e" initial={false} label="Share gender with Nike" />]] as [string, string, string, ReactNode][]).map(([f, t, req, share]) => (
            <div key={f} style={sx('display: grid; grid-template-columns: 1.1fr 1fr 0.8fr 1.4fr; gap: 10px; align-items: center; padding: 8px 0; border-top: 1px solid #E4E1DA')}>
              <b style={sx('font-size: 14px; font-weight: 600; display: flex; align-items: center; gap: 6px')}><span style={{ color: '#77726F' }}><Icon name="lock" size={13} /></span>{f}</b>
              <span><QT t={t} /></span>
              <span style={{ fontSize: 13, color: '#5A5654' }}>{req}</span>
              <span style={sx('display: flex; align-items: center; gap: 8px')}>{share}</span>
            </div>
          ))}
        </div></div>
        <Note>Guests edit common fields in My CAPTURES ID (H3); the change reaches every event they shared with. Event answers below stay fixed.</Note>
      </Section>

      <Section title="Question types you can use" num={3}
        sub="Pick a type when you add or edit a question. Choice types keep a fixed list of answers, so they can be counted and used for targeting.">
        <HeadRow cols="1fr 1.3fr 1.2fr" labels={['Type', 'Guest sees', 'Used here for']} />
        {QTYPES.map(([t, gs, u]) => (
          <div key={t} style={sx('display: grid; grid-template-columns: 1fr 1.3fr 1.2fr; gap: 10px; align-items: center; padding: 6px 0; border-top: 1px solid #E4E1DA')}>
            <span><Chip kind="blue">{t}</Chip></span><span style={{ fontSize: 13 }}>{gs}</span><span style={{ fontSize: 13, color: '#5A5654' }}>{u}</span>
          </div>
        ))}
      </Section>

      <Section title="Runner groups & start zones" num={4} sub="From the distance answer. Guests see their group and zone on the Move Pass (P3).">
        <div style={{ overflowX: 'auto' }}><div style={{ minWidth: 560 }}>
          <HeadRow cols="1.2fr 1fr 1fr 1.2fr 70px" labels={['Distance answer', 'Runner group', 'Start zone', 'Suggested frame (04)', <span key="g" style={{ display: 'block', textAlign: 'right' }}>Guests</span>]} style={{ paddingTop: 4, paddingBottom: 4 }} />
          {GROUPS.map(([d, gr, z, f, n]) => (
            <div key={d} style={sx('display: grid; grid-template-columns: 1.2fr 1fr 1fr 1.2fr 70px; gap: 10px; align-items: center; padding: 6px 0; border-top: 1px solid #E4E1DA')}>
              <b style={{ fontSize: 14, fontWeight: 600 }}>{d}</b>
              <Select label="" value={gr} options={['Marathon', 'Half', 'Fun run']} />
              <Select label="" value={z} options={['Zone A', 'Zone B', 'Zone C']} />
              <Select label="" value={f} options={['Marathon 42K', 'Half 21K', 'Fun run', 'Nike Move']} />
              <span style={sx('font-variant-numeric: tabular-nums; font-size: 13px; text-align: right')}>{n}</span>
            </div>
          ))}
        </div></div>
        <ToggleRow label="Guests can change their group later" sub="From the Move Pass page; the start zone follows the group" />
      </Section>
    </AdminShell>
  );
}
