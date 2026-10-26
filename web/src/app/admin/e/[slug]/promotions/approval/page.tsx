'use client';
/** M2 — Promotions approval: the brand approver checks offers before guests see them. Design: design/project/M2-PromotionApproval.dc.html */
import { useState } from 'react';
import { useParams } from 'next/navigation';
import { AdminShell, ae, Btn, Chip, Field, Note, PhonePreview, Section, Setting, Stats, Table, TitleBlock } from '@/components/admin/ui';
import { sx } from '@/lib/sx';

type St = 'waiting' | 'live' | 'changes';
type Offer = { id: string; title: string; short: string; where: string; who: string; at: string; status: St; shownTo: string; reach: string; link: string; slot: string; label: string; line: string; note: string };

const OFFERS: Offer[] = [
  { id: 'peg', title: 'Nike Pegasus 41 — try at Nike Store Siam', short: 'Nike Pegasus 41', where: 'Featured · Speed · Running', who: 'Mint W.', at: '14:05', status: 'waiting',
    shownTo: 'Move Type Speed · interest Running · marketing consent v2.1 only', reach: '≈ 610 guests', link: 'nike.com/th/pegasus', slot: 'featured slot',
    label: 'แนะนำสำหรับสาย Speed', line: 'ลองวิ่งได้ที่ Nike Store สยาม', note: 'Looks good — keep the store name in Thai' },
  { id: 'nrc', title: 'Nike Run Club — Thursday night run', short: 'Nike Run Club', where: 'Card · all groups', who: 'Mint W.', at: '12:40', status: 'live',
    shownTo: 'Interest Running · marketing consent v2.1 only', reach: '≈ 1,010 guests', link: 'nike.com/th/nrc', slot: 'card',
    label: 'สำหรับคนชอบวิ่ง', line: 'วิ่งกลุ่ม พฤ. 19:00 · สวนเบญจกิติ', note: '' },
  { id: 'store', title: 'Store 15% off until 30 Nov', short: 'Nike Store สยาม · 15%', where: 'Card · everyone in the event', who: 'Mint W.', at: '11:20', status: 'live',
    shownTo: 'Everyone in the event · marketing consent v2.1 only', reach: '≈ 1,624 guests', link: 'nike.com/th/store/siam', slot: 'card',
    label: 'สำหรับทุกคนในงาน', line: 'ลด 15% ถึง 30 พ.ย.', note: '' },
  { id: 'airmax', title: 'Air Max day pre-order', short: 'Air Max Day teaser', where: 'Card · Sneakers', who: 'Mint W.', at: '10:02', status: 'changes',
    shownTo: 'Interest Sneakers · marketing consent v2.1 only', reach: '≈ 780 guests', link: 'nike.com/th/air-max', slot: 'card',
    label: 'สำหรับคนรักสนีกเกอร์', line: 'ร่างข้อความ', note: 'Please add the pre-order date and the price' },
];
const CHIP: Record<St, ['ok' | 'warn', string]> = { waiting: ['warn', 'Waiting'], live: ['ok', 'Approved · live'], changes: ['warn', 'Changes asked'] };
const now = () => new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

export default function PromotionApproval() {
  const { slug } = useParams<{ slug: string }>();
  const [offers, setOffers] = useState<Offer[]>(OFFERS);
  const [sel, setSel] = useState('peg');
  const [note, setNote] = useState(OFFERS[0].note);
  const [done, setDone] = useState<string | null>(null);
  const o = offers.find((x) => x.id === sel) ?? offers[0];
  const count = (s: St) => offers.filter((x) => x.status === s).length;

  const decide = (status: St) => {
    const t = now();
    setOffers((os) => os.map((x) => (x.id === o.id ? { ...x, status, at: t, note } : x)));
    setDone(status === 'live' ? `${o.short} is approved and live for guests. Mint W. gets an email.` : `${o.short} went back to Mint W. with your note.`);
  };
  const pick = (id: string) => { setSel(id); setDone(null); setNote(offers.find((x) => x.id === id)?.note ?? ''); };

  return (
    <AdminShell crumbs={[['Promotions', ae('/promotions', slug)], 'Approval']} current="Promotions"
      aside={<>
        <PhonePreview label="Guest preview (P7)" href={`/e/${slug}/profile`}>
          <b style={{ fontSize: 12, color: '#5A5654' }}>Preview · P7 Profile</b>
          <div style={sx('background: #111111; color: #FFFFFF; border-radius: 16px; padding: 12px; display: flex; flex-direction: column; gap: 4px')}>
            <span style={{ fontSize: 10, color: '#BDBDBD' }}>{o.label}</span>
            <b style={{ fontSize: 16 }}>{o.short}</b>
            <span style={{ fontSize: 10, color: '#D4D4D4' }}>{o.line}</span>
          </div>
        </PhonePreview>
        <Stats title="Offers today" rows={[['Live', String(count('live'))], ['Waiting', String(count('waiting'))], ['Changes asked', String(count('changes'))], ['Views', '3,120'], ['Taps', '412 · 13%', 13]]} />
      </>}>
      <TitleBlock title="Promotions — approval"
        sub="Every offer is checked by the brand’s approver before guests see it. Editors (M1) send it here; approvers approve or ask for changes. CAPTURES staff can pause any offer at any time."
        right={<Btn href={ae('/promotions', slug)}>Back to promotions (M1)</Btn>} />
      <Section title="Waiting and recent" sub={`${count('waiting')} waiting · ${offers.length - count('waiting')} decided today · pick one to review`} num={1}>
        <Table cols="minmax(0, 2fr) 1.2fr 0.8fr 0.6fr 1fr" head={['Offer', 'Where', 'Sent by', 'Time', 'Status']} highlight={offers.findIndex((x) => x.id === sel)}
          rows={offers.map((x) => [
            <button key="t" type="button" onClick={() => pick(x.id)} aria-pressed={x.id === sel} style={{ all: 'unset', cursor: 'pointer', fontWeight: 600, fontSize: 14, minHeight: 40, display: 'flex', alignItems: 'center' }}>{x.title}</button>,
            <span key="w" style={{ color: '#5A5654' }}>{x.where}</span>,
            x.who,
            <span key="a" style={{ color: '#5A5654', fontVariantNumeric: 'tabular-nums', fontSize: 12 }}>{x.at}</span>,
            <Chip key="s" kind={CHIP[x.status][0]}>{CHIP[x.status][1]}</Chip>,
          ])} />
      </Section>
      <Section key={o.id} title={`Review: ${o.short}`} sub={`Sent by ${o.who} at ${o.at} · ${o.slot}`} num={2}>
        <Setting label="Shown to" sub={o.shownTo}><Chip kind="ink">{o.reach}</Chip></Setting>
        <Setting label="Runs" sub="Now until the event data is deleted (24 Jan 2027)"><Chip kind="ink">Until 24 Jan 2027</Chip></Setting>
        <Setting label="Link" sub={`${o.link} · opens outside CAPTURES ID`}><Chip kind="ok">Checked</Chip></Setting>
        <div style={{ display: 'flex', gap: 10 }}><Field label="Note to the editor (optional)" value={note} onChange={setNote} /></div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          {o.status !== 'live' && <Btn kind="primary" icon="check" onClick={() => decide('live')}>Approve and go live</Btn>}
          {o.status !== 'changes' && <Btn icon="pencil" onClick={() => decide('changes')}>Ask for changes</Btn>}
          {o.status === 'live' && <Btn onClick={() => decide('waiting')}>Pause and send back to waiting</Btn>}
        </div>
        {done && <Note icon="check">{done} The decision is logged.</Note>}
      </Section>
      <Section title="Rules" num={3}>
        <Setting label="Who approves" sub="Promotions Approver of the brand (S1); Event Admin can stand in"><Chip kind="ink">Nok P.</Chip></Setting>
        <Setting label="After an edit" sub="A live offer that is edited goes back to waiting"><Chip kind="ink">Re-approve</Chip></Setting>
        <Setting label="Report to the brand" sub="Views and taps per offer, every day at 09:00 by email"><Chip kind="ink">Daily</Chip></Setting>
      </Section>
    </AdminShell>
  );
}
