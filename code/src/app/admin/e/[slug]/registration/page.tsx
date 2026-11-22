'use client';
/** R1 — 02 Register: edit this event's own questions (add, change, reorder, remove; single / multiple choice / short text; required or not),
 * saved with admin.form.save — the guest form (P2), quick join (H5), Profile (P7), R4 and exports follow. Design: design/project/R1-FormBuilder.dc.html */
import { useEffect, useState } from 'react';
import { sx } from '@/lib/sx';
import { AdminShell, useLeaveGuard, Btn, Chip, Icon, Note, Section, Setting, Stats, TitleBlock, Toggle, ToggleRow } from '@/components/admin/ui';
import { DISTANCES } from '@/data/event-screens';
import { formOf, formProblem, PROFILE_FIELDS, profileAskOf, QUESTION_TYPES, type FormQuestion, type QuestionType } from '@/data/form';
import { HeadRow, useSlug } from '@/app/admin/events/_kit';
import { useDemo } from '@/lib/demo';
import type { Reports } from '@/server/admin';

const INPUT = 'height: 38px; border: 1px solid #E4E1DA; border-radius: 10px; background: #FFFFFF; padding: 0 10px; font: inherit; font-size: 14px; min-width: 0; width: 100%; box-sizing: border-box';
const LINK = 'background: none; border: 0; padding: 0 4px; font: inherit; font-size: 13px; color: #5A5654; cursor: pointer; min-height: 32px';
const n = (x: number) => x.toLocaleString('en-US');
const newKey = (p: string) => `${p}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;

function QuestionCard({ q, i, last, set, move, remove }: {
  q: FormQuestion; i: number; last: boolean; set: (q: FormQuestion) => void; move: (d: -1 | 1) => void; remove: () => void;
}) {
  const choice = q.type !== 'text';
  const setOpt = (k: number, patch: Partial<FormQuestion['options'][number]>) => set({ ...q, options: q.options.map((o, j) => (j === k ? { ...o, ...patch } : o)) });
  return (
    <div data-testid="question" style={sx('border: 1px solid #E4E1DA; border-radius: 16px; padding: 14px; display: flex; flex-direction: column; gap: 10px')}>
      <div style={sx('display: flex; align-items: center; gap: 8px; flex-wrap: wrap')}>
        <span style={sx('width: 26px; height: 26px; background: #231F20; color: #FFFFFF; border-radius: 8px; display: inline-flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 600; flex: none')}>{i + 1}</span>
        <select aria-label={`Question ${i + 1} type`} value={q.type} onChange={(e) => { const type = e.target.value as QuestionType; set({ ...q, type, options: type === 'text' ? [] : q.options.length ? q.options : [{ key: newKey('o'), th: '', en: '' }, { key: newKey('o'), th: '', en: '' }] }); }}
          style={sx(`${INPUT}; width: auto`)}>
          {QUESTION_TYPES.map((t) => <option key={t.type} value={t.type}>{t.label}</option>)}
        </select>
        <span style={sx('display: inline-flex; align-items: center; gap: 6px; font-size: 13px')}><Toggle on={q.required} onChange={(v) => set({ ...q, required: v })} label={`Question ${i + 1} required`} />{q.required ? 'Required' : 'Optional'}</span>
        {q.id === 'distance' && <Chip kind="volt">Sets the runner group</Chip>}
        <span style={sx('margin-left: auto; display: inline-flex; gap: 2px')}>
          <button type="button" onClick={() => move(-1)} disabled={i === 0} aria-label={`Move question ${i + 1} up`} style={sx(LINK)}>↑</button>
          <button type="button" onClick={() => move(1)} disabled={last} aria-label={`Move question ${i + 1} down`} style={sx(LINK)}>↓</button>
          <button type="button" onClick={remove} aria-label={`Remove question ${i + 1}`} style={sx(`${LINK}; color: #A3341F`)}>Remove</button>
        </span>
      </div>
      <div style={sx('display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 8px')}>
        <input aria-label={`Question ${i + 1} (Thai)`} placeholder="Question (Thai) *" value={q.th} onChange={(e) => set({ ...q, th: e.target.value })} style={sx(INPUT)} />
        <input aria-label={`Question ${i + 1} (English)`} placeholder="Question (English)" value={q.en} onChange={(e) => set({ ...q, en: e.target.value })} style={sx(INPUT)} />
      </div>
      {choice && (
        <div style={sx('display: flex; flex-direction: column; gap: 6px; padding-left: 34px')}>
          {q.options.map((o, k) => (
            <div key={o.key} style={sx('display: flex; gap: 6px; align-items: center')}>
              <span style={{ color: '#77726F', flex: 'none' }}><Icon name={q.type === 'multi' ? 'check' : 'chev'} size={14} /></span>
              <input aria-label={`Question ${i + 1} option ${k + 1} (Thai)`} placeholder="Option (Thai) *" value={o.th} onChange={(e) => setOpt(k, { th: e.target.value })} style={sx(INPUT)} />
              <input aria-label={`Question ${i + 1} option ${k + 1} (English)`} placeholder="Option (English)" value={o.en} onChange={(e) => setOpt(k, { en: e.target.value })} style={sx(INPUT)} />
              <button type="button" onClick={() => set({ ...q, options: q.options.filter((_, j) => j !== k) })} disabled={q.options.length <= 2} aria-label={`Remove option ${k + 1} of question ${i + 1}`} style={sx(LINK)}>✕</button>
            </div>
          ))}
          <button type="button" onClick={() => set({ ...q, options: [...q.options, { key: newKey('o'), th: '', en: '' }] })} style={sx(`${LINK}; align-self: flex-start; color: #231F20; text-decoration: underline`)}>+ Add option</button>
        </div>
      )}
    </div>
  );
}

export default function FormBuilder() {
  const slug = useSlug();
  const { demo, act } = useDemo();
  const saved = formOf(demo.journey[slug]);
  const [form, setForm] = useState<FormQuestion[]>(saved);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [r, setR] = useState<Reports | null>(null);
  const savedJson = JSON.stringify(saved);
  useEffect(() => { setForm(JSON.parse(savedJson)); }, [savedJson]);
  useEffect(() => { fetch(`/api/admin/reports?event=${slug}`).then((x) => x.json()).then((x) => { if (x.ok) setR(x); }).catch(() => {}); }, [slug]);
  const dirty = JSON.stringify(form) !== savedJson;
  useLeaveGuard(dirty);
  const problem = formProblem(form);
  const brand = demo.events.find((e) => e.slug === slug)?.brand ?? 'the brand';

  const setAt = (i: number, q: FormQuestion) => { setForm(form.map((x, j) => (j === i ? q : x))); setMsg(null); };
  const move = (i: number, d: -1 | 1) => { const f = [...form]; [f[i], f[i + d]] = [f[i + d], f[i]]; setForm(f); setMsg(null); };
  const add = () => { setForm([...form, { id: newKey('q'), th: '', en: '', type: 'single', required: false, options: [{ key: newKey('o'), th: '', en: '' }, { key: newKey('o'), th: '', en: '' }] }]); setMsg(null); };
  const save = async () => {
    const res = await act({ type: 'admin.form.save', slug, form });
    setMsg(res.ok ? { ok: true, text: 'Saved — the guest form asks these questions now.' } : { ok: false, text: res.error ?? 'Could not save' });
  };
  // Standard profile fields (CAPTURES ID): nickname + phone always; email, birth year and gender when this event asks
  const ask = profileAskOf(demo.journey[slug]);
  const [askMsg, setAskMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const setAsk = async (key: string, on: boolean) => {
    const fields = on ? [...ask, key] : ask.filter((k) => k !== key);
    const res = await act({ type: 'admin.profileAsk.save', slug, fields });
    setAskMsg(res.ok ? { ok: true, text: 'Saved — guests who join from now are asked.' } : { ok: false, text: res.error ?? 'Could not save' });
  };
  const answers = (r as (Reports & { answers?: { id: string; q: string; rows: { label: string; n: number; pct: number }[] }[] }) | null)?.answers ?? [];

  return (
    <AdminShell crumbs={['Registration']}
      aside={<>
        <Stats title="How guests answered" sub={r ? `${n(r.registered)} registered` : '…'} rows={r ? [
          ...answers.flatMap((a) => a.rows.slice(0, 6).map((x) => [`${a.q} · ${x.label}`, `${n(x.n)} · ${x.pct}%`, x.pct] as const)),
          ['Marketing consent', `${r.marketingPct}%`, r.marketingPct] as const,
        ] : [['Registered', '…']]} />
      </>}>
      <TitleBlock title="02 Register — the form"
        sub={`Guests sign in with CAPTURES ID (phone + SMS code, common profile asked once per person), answer this event’s questions below — one question per screen — then give the two ${brand} consents.`} />

      <Section title="This event’s questions" num={1} sub="Add, change, reorder or remove questions, then Save. Guests who already joined keep their answers; a removed question is no longer asked.">
        {form.length === 0 && <Note>No questions — guests go straight from their CAPTURES ID profile to the consents.</Note>}
        {form.map((q, i) => <QuestionCard key={q.id} q={q} i={i} last={i === form.length - 1} set={(x) => setAt(i, x)} move={(d) => move(i, d)} remove={() => { setForm(form.filter((_, j) => j !== i)); setMsg(null); }} />)}
        <div style={sx('display: flex; flex-wrap: wrap; gap: 8px; align-items: center')}>
          <Btn icon="plus" onClick={add}>Add a question</Btn>
          <span style={{ flex: 1 }} />
          {dirty && <Btn onClick={() => { setForm(JSON.parse(savedJson)); setMsg(null); }}>Undo changes</Btn>}
          <span style={{ opacity: dirty && !problem ? 1 : 0.45, pointerEvents: dirty && !problem ? 'auto' : 'none' }}><Btn kind="primary" icon="check" onClick={save}>Save form</Btn></span>
        </div>
        {dirty && problem && <span role="alert" style={{ fontSize: 13, color: '#A3341F' }}>{problem}</span>}
        {msg && <span role="status" style={{ fontSize: 13, color: msg.ok ? '#2F6B4F' : '#A3341F' }}>{msg.text}</span>}
      </Section>

      <Section title="Standard profile — CAPTURES ID" num={2} sub={`The guest’s common profile: filled once per person and reused at every event. Nickname and phone are always there. Switch on what ${brand} also needs — a guest whose CAPTURES ID already has it is not asked again; ${brand} receives it only when the guest agrees to share.`}>
        <Setting label="Nickname" sub="Always asked when the CAPTURES ID is created"><Chip kind="ink">Always</Chip></Setting>
        <Setting label="Phone" sub="Always — it is the sign-in (SMS code)"><Chip kind="ink">Always</Chip></Setting>
        {PROFILE_FIELDS.map((f) => (
          <ToggleRow key={f.key} label={`Ask for ${f.en.toLowerCase()}`} sub={ask.includes(f.key) ? `On · ${f.rule}` : 'Off · optional on the CAPTURES ID, not asked by this event'} on={ask.includes(f.key)} onChange={(v) => setAsk(f.key, v)} />
        ))}
        {askMsg && <span role="status" style={{ fontSize: 13, color: askMsg.ok ? '#2F6B4F' : '#A3341F' }}>{askMsg.text}</span>}
        <Note>These answers live on the CAPTURES ID, not in this event’s questions — add an event question above only for something that belongs to this event alone. Guests who joined before a switch was turned on are not asked again.</Note>
      </Section>

      {form.some((q) => q.id === 'distance') && (
        <Section title="Runner groups & start zones" num={3} sub="From the distance answer. Guests see their group and zone on the pass (P3); the Captures booth suggests the matching frame.">
          <div style={{ overflowX: 'auto' }}><div style={{ minWidth: 420 }}>
            <HeadRow cols="1.2fr 1fr 1fr 70px" labels={['Distance answer', 'Runner group', 'Start zone', <span key="g" style={{ display: 'block', textAlign: 'right' }}>Guests</span>]} />
            {DISTANCES.map((d) => {
              const g = r?.groups.find((x) => x.name === d.name);
              return (
                <div key={d.key} style={sx('display: grid; grid-template-columns: 1.2fr 1fr 1fr 70px; gap: 10px; align-items: center; padding: 8px 0; border-top: 1px solid #E4E1DA; font-size: 13px')}>
                  <b style={{ fontSize: 14, fontWeight: 600 }}>{d.label}</b><span>{d.group}</span><span>Zone {d.zone}</span>
                  <span style={sx('font-variant-numeric: tabular-nums; text-align: right')}>{g ? n(g.n) : '…'}</span>
                </div>
              );
            })}
          </div></div>
        </Section>
      )}
    </AdminShell>
  );
}
