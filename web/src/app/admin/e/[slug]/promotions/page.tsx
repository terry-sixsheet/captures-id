'use client';
/** M1 — Promotions: offers in the guest Profile tab (list + edit panel). Design: design/project/M1-Promotions.dc.html */
import { useState } from 'react';
import { useParams } from 'next/navigation';
import { AdminShell, ae, Btn, Icon, Note } from '@/components/admin/ui';
import { sx } from '@/lib/sx';

type Status = 'live' | 'paused' | 'scheduled' | 'draft';
type Promo = {
  id: string; title: string; line: string; label: string; when: string; image: string; placement: 'Featured' | 'Card'; link: string;
  who: string[]; views: string; taps: string; status: Status; aud: string[];
};

const PROMOS: Promo[] = [
  { id: 'p1', title: 'Nike Pegasus 41', line: 'ลองวิ่งได้ที่ Nike Store สยาม', label: 'แนะนำสำหรับสาย Speed', when: 'Today 11:00–21:00', image: 'pegasus-41.jpg', placement: 'Featured',
    link: 'nike.com/th/pegasus?utm_source=captures-id&utm_campaign=nmv', who: ['Move Type: Speed', 'Running'], views: '1,204', taps: '188', status: 'live', aud: ['speed', 'running'] },
  { id: 'p2', title: 'Nike Run Club', line: 'วิ่งกลุ่ม พฤ. 19:00 · สวนเบญจกิติ', label: 'สำหรับคนชอบวิ่ง', when: 'Until 30 Nov', image: 'nrc-thursday.jpg', placement: 'Card',
    link: 'nike.com/th/nrc?utm_source=captures-id&utm_campaign=nmv', who: ['Running'], views: '2,010', taps: '142', status: 'live', aud: ['running'] },
  { id: 'p3', title: 'Nike Store สยาม · 15%', line: 'ลด 15% ถึง 30 พ.ย. · ทุกคนในงาน', label: 'สำหรับทุกคนในงาน', when: 'Until 30 Nov', image: 'store-15.jpg', placement: 'Card',
    link: 'nike.com/th/store/siam?utm_source=captures-id&utm_campaign=nmv', who: ['Everyone'], views: '2,388', taps: '158', status: 'live', aud: [] },
  { id: 'p4', title: 'Nike Vomero 18', line: 'นุ่มสำหรับระยะไกล', label: 'แนะนำสำหรับสายมาราธอน', when: 'Starts 25 Oct 09:00', image: 'vomero-18.jpg', placement: 'Featured',
    link: 'nike.com/th/vomero?utm_source=captures-id&utm_campaign=nmv', who: ['Group: Marathon', 'Running'], views: '—', taps: '—', status: 'scheduled', aud: ['marathon', 'running'] },
  { id: 'p5', title: 'Nike Training Club app', line: 'โหลดฟรี · คลาสเทรนนิ่ง', label: 'สำหรับสายเทรนนิ่ง', when: 'Until 31 Oct', image: 'ntc-app.jpg', placement: 'Card',
    link: 'nike.com/th/ntc-app?utm_source=captures-id&utm_campaign=nmv', who: ['Training'], views: '640', taps: '22', status: 'paused', aud: ['training'] },
  { id: 'p6', title: 'Air Max Day teaser', line: 'ร่างข้อความ', label: 'สำหรับคนรักสนีกเกอร์', when: 'Not scheduled', image: '', placement: 'Card',
    link: 'nike.com/th/air-max?utm_source=captures-id&utm_campaign=nmv', who: ['Sneakers'], views: '—', taps: '—', status: 'draft', aud: ['sneakers'] },
];

const AUD_ROWS: [string, [string, string][]][] = [
  ['Move Type (from 03 Play)', [['speed', 'Speed'], ['power', 'Power'], ['energy', 'Energy']]],
  ['Interests (from 02 Register)', [['running', 'Running'], ['sneakers', 'Sneakers'], ['football', 'Football'], ['training', 'Training'], ['events', 'Nike events']]],
  ['Runner group (from 02 Register)', [['marathon', 'Marathon'], ['half', 'Half'], ['funrun', 'Fun run']]],
];
// Sample shares of the 1,624 guests with marketing consent (illustrative, same as the design).
const MT: Record<string, number> = { speed: 0.41, power: 0.33, energy: 0.26 };
const IN: Record<string, number> = { running: 0.62, sneakers: 0.48, football: 0.21, training: 0.29, events: 0.35 };
const GR: Record<string, number> = { marathon: 0.12, half: 0.38, funrun: 0.5 };
const share = (map: Record<string, number>, aud: string[]) => { const on = Object.keys(map).filter((k) => aud.includes(k)); return on.length ? Math.min(1, on.reduce((x, k) => x + map[k], 0)) : 1; };
const matches = (aud: string[]) => Math.round(1624 * share(MT, aud) * share(IN, aud) * share(GR, aud)).toLocaleString('en-US');

const PILL = 'display: inline-flex; align-items: center; gap: 6px; height: 28px; padding: 0 10px; border-radius: 12px; font-size: 11px; font-weight: 600; white-space: nowrap';
const PILLS: Record<Status, [string, string]> = {
  live: ['● Live', `${PILL}; background: #DEFF4C; color: #231F20; border: 1px solid #231F20`],
  paused: ['Paused', `${PILL}; background: #FFFFFF; color: #5A5654; border: 1px solid #E4E1DA`],
  scheduled: ['Scheduled', `${PILL}; background: #FFFFFF; color: #231F20; border: 1px solid #E4E1DA`],
  draft: ['Draft', `${PILL}; background: #FFFFFF; color: #231F20; border: 1px solid #E4E1DA`],
};
const TAG = 'display: inline-flex; align-items: center; height: 22px; padding: 0 7px; border-radius: 8px; font-size: 12px; font-weight: 600; white-space: nowrap';
const COLS = '44px minmax(0, 2.2fr) minmax(0, 1.1fr) 96px 84px';
const INPUT = 'height: 40px; padding: 0 10px; border: 1px solid #E4E1DA; border-radius: 12px; background: #FFFFFF; font-size: 13px; min-width: 0';

export default function Promotions() {
  const { slug } = useParams<{ slug: string }>();
  const [promos, setPromos] = useState<Promo[]>(PROMOS);
  const [sel, setSel] = useState('p1');
  const [saved, setSaved] = useState(false);
  const p = promos.find((x) => x.id === sel) ?? promos[0];
  const set = (patch: Partial<Promo>) => { setSaved(false); setPromos((ps) => ps.map((x) => (x.id === p.id ? { ...x, ...patch } : x))); };
  const toggleLive = (id: string) => setPromos((ps) => ps.map((x) => (x.id === id && (x.status === 'live' || x.status === 'paused') ? { ...x, status: x.status === 'live' ? 'paused' : 'live' } : x)));
  const liveCount = promos.filter((x) => x.status === 'live').length;

  // Guest preview: what Best (Speed · Running) would see — the selected promotion in its slot, then the live ones.
  const featured = p.placement === 'Featured' ? p : promos.find((x) => x.placement === 'Featured' && x.status === 'live') ?? p;
  const cards = (p.placement === 'Card' ? [p, ...promos.filter((x) => x.placement === 'Card' && x.status === 'live' && x.id !== p.id)] : promos.filter((x) => x.placement === 'Card' && x.status === 'live')).slice(0, 2);

  const editor = (
    <section aria-label="Edit promotion" style={sx('background: #FFFFFF; border: 1px solid #231F20; border-radius: 24px; display: flex; flex-direction: column; overflow: hidden')}>
      <div style={sx('padding: 16px 20px; border-bottom: 1px solid #E4E1DA; display: flex; justify-content: space-between; align-items: center; gap: 8px')}>
        <div style={sx('display: flex; flex-direction: column; gap: 2px; min-width: 0')}>
          <span style={sx('font-size: 11px; font-weight: 600; color: #5A5654')}>Edit · {p.placement}</span>
          <b style={{ fontSize: 18 }}>{p.title || 'Untitled'}</b>
        </div>
        <span style={sx(PILLS[p.status][1])}>{PILLS[p.status][0]}</span>
      </div>
      <div key={p.id} style={sx('padding: 16px 20px; display: flex; flex-direction: column; gap: 12px; border-bottom: 1px solid #E4E1DA')}>
        {([['Title', 'title'], ['Line (Thai)', 'line'], ['Small label', 'label']] as const).map(([l, k]) => (
          <label key={k} style={sx('display: flex; flex-direction: column; gap: 4px')}>
            <span style={{ fontSize: 12, color: '#5A5654' }}>{l}</span>
            <input type="text" value={p[k]} onChange={(e) => set({ [k]: e.target.value })} style={sx(INPUT)} />
          </label>
        ))}
        <div style={{ display: 'flex', gap: 8 }}>
          <div style={sx('flex: 1; display: flex; flex-direction: column; gap: 4px; min-width: 0')}>
            <span style={{ fontSize: 12, color: '#5A5654' }}>Image</span>
            <button type="button" onClick={() => set({ image: p.image || `${p.id}-image.jpg` })} style={sx('height: 40px; border: 1px dashed #C9C5BD; border-radius: 12px; background: #FFFFFF; display: flex; align-items: center; justify-content: center; gap: 6px; font-size: 12px; font-weight: 600; cursor: pointer; overflow: hidden; white-space: nowrap')}>
              <Icon name="upload" size={14} />{p.image || 'Upload image'}
            </button>
          </div>
          <div style={sx('flex: 1; display: flex; flex-direction: column; gap: 4px; min-width: 0')}>
            <span style={{ fontSize: 12, color: '#5A5654' }}>Placement</span>
            <div role="radiogroup" aria-label="Placement" style={sx('display: flex; border: 1px solid #E4E1DA; border-radius: 12px; overflow: hidden')}>
              {(['Featured', 'Card'] as const).map((pl) => (
                <button key={pl} type="button" role="radio" aria-checked={p.placement === pl} onClick={() => set({ placement: pl })}
                  style={{ flex: 1, height: 38, border: 0, background: p.placement === pl ? '#231F20' : '#FFFFFF', color: p.placement === pl ? '#FFFFFF' : '#231F20', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>{pl}</button>
              ))}
            </div>
          </div>
        </div>
        <label style={sx('display: flex; flex-direction: column; gap: 4px')}>
          <span style={{ fontSize: 12, color: '#5A5654' }}>Link</span>
          <input type="text" value={p.link} onChange={(e) => set({ link: e.target.value })} style={sx(INPUT)} />
        </label>
      </div>
      <div style={sx('padding: 16px 20px; display: flex; flex-direction: column; gap: 10px; border-bottom: 1px solid #E4E1DA')}>
        <span style={sx('font-size: 11px; font-weight: 600; color: #5A5654')}>Who sees it</span>
        {AUD_ROWS.map(([title, chips]) => (
          <div key={title} style={sx('display: flex; flex-direction: column; gap: 6px')}>
            <span style={{ fontSize: 12, color: '#5A5654' }}>{title}</span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {chips.map(([k, l]) => {
                const on = p.aud.includes(k);
                return (
                  <button key={k} type="button" aria-pressed={on} onClick={() => set({ aud: on ? p.aud.filter((a) => a !== k) : [...p.aud, k] })}
                    style={{ height: 36, padding: '0 12px', background: on ? '#231F20' : '#FFFFFF', color: on ? '#FFFFFF' : '#231F20', border: `1px solid ${on ? '#231F20' : '#E4E1DA'}`, borderRadius: 12, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>{l}</button>
                );
              })}
            </div>
          </div>
        ))}
        <div style={sx('display: flex; justify-content: space-between; align-items: baseline; padding-top: 10px; border-top: 1px solid #E4E1DA')}>
          <span style={{ fontSize: 13, color: '#5A5654' }}>Matches</span>
          <span><b style={{ fontSize: 20, fontVariantNumeric: 'tabular-nums' }}>{matches(p.aud)}</b> <span style={{ fontSize: 12, color: '#5A5654' }}>guests with consent</span></span>
        </div>
        <span style={{ fontSize: 12, color: '#5A5654' }}>No chip picked in a row = everyone in that row.</span>
      </div>
      <div style={sx('padding: 16px 20px; display: flex; flex-direction: column; gap: 10px')}>
        <span style={sx('font-size: 11px; font-weight: 600; color: #5A5654')}>Guest preview</span>
        <div style={sx('background: #F5F4EF; border-radius: 18px; padding: 12px; display: flex; flex-direction: column; gap: 8px')}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}><b style={{ fontWeight: 600 }}>สำหรับคุณ</b><span style={{ color: '#5A5654' }}>จาก Nike</span></div>
          <div style={sx('background: #111111; color: #FFFFFF; border-radius: 14px; padding: 12px; display: flex; gap: 10px; align-items: center')}>
            <span style={sx('width: 36px; height: 36px; border-radius: 10px; background: #DEFF4C; color: #111111; display: flex; align-items: center; justify-content: center; flex: none')}><Icon name="bag" size={18} /></span>
            <span style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
              <span style={{ fontSize: 10, color: '#BDBDBD' }}>{featured.label}</span><b style={{ fontSize: 14, fontWeight: 600 }}>{featured.title}</b><span style={{ fontSize: 10 }}>{featured.line}</span>
            </span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
            {cards.map((c) => (
              <span key={c.id} style={sx('background: #FFFFFF; border-radius: 12px; padding: 8px; display: flex; flex-direction: column; gap: 2px; min-width: 0')}>
                <b style={{ fontSize: 11, fontWeight: 600 }}>{c.title}</b><span style={{ fontSize: 10, color: '#5A5654', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.line}</span>
              </span>
            ))}
          </div>
          <span style={{ fontSize: 10, color: '#5A5654' }}>ตัวอย่างที่ Best (Speed · Running) เห็น</span>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <Btn kind="primary" style={{ flex: 1 }} onClick={() => setSaved(true)}>{saved ? 'Saved' : 'Save changes'}</Btn>
          {(p.status === 'live' || p.status === 'paused') && <Btn onClick={() => toggleLive(p.id)}>{p.status === 'live' ? 'Pause' : 'Go live'}</Btn>}
          {(p.status === 'draft' || p.status === 'scheduled') && <Btn href={ae('/promotions/approval', slug)}>Send for approval</Btn>}
        </div>
        {saved && <Note icon="check">Saved — the change is logged. A live offer goes back to the approver (M2) before guests see it.</Note>}
      </div>
    </section>
  );

  return (
    <AdminShell crumbs={['Promotions']} current="Promotions" aside={editor}
      right={<span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#5A5654' }}><Icon name="lock" size={14} />Shown only with marketing consent v2.1 · changes are logged</span>}>
      <div style={sx('display: flex; flex-direction: column; gap: 6px')}>
        <h1 style={sx('margin: 0; font-size: 28px; line-height: 32px; font-weight: 500')}>Promotions</h1>
        <div style={sx('font-size: 14px; color: #5A5654; line-height: 20px; max-width: 600px')}>What guests see under <b style={{ color: '#231F20' }}>สำหรับคุณ</b> in their Profile tab. No prizes or points — offers and ads matched to what each guest played and picked.</div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
        <Btn kind="primary" icon="plus" onClick={() => {
          const id = `n${promos.length + 1}`;
          setPromos((ps) => [...ps, { id, title: 'New promotion', line: '', label: '', when: 'Not scheduled', image: '', placement: 'Card', link: 'nike.com/th', who: ['Everyone'], views: '—', taps: '—', status: 'draft', aud: [] }]);
          setSel(id);
        }}>New promotion</Btn>
        <Btn href={ae('/promotions/approval', slug)}>Approval (M2) · 1 waiting</Btn>
      </div>
      <div style={sx('display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 1px; background: #E4E1DA; border: 1px solid #E4E1DA; border-radius: 20px; overflow: hidden')}>
        {[['Can see promotions', '1,624', 'of 2,418 · marketing consent'], ['Live now', String(liveCount), '1 featured + cards'], ['Views today', '6,242', 'Profile tab opens 2,911'], ['Taps', '510', '8.2% of views']].map(([l, v, s]) => (
          <div key={l} style={sx('background: #FFFFFF; padding: 12px 14px; display: flex; flex-direction: column; gap: 2px')}>
            <span style={{ fontSize: 11, fontWeight: 600, color: '#5A5654' }}>{l}</span>
            <span style={{ fontSize: 24, fontWeight: 600, letterSpacing: '-0.02em', fontVariantNumeric: 'tabular-nums' }}>{v}</span>
            <span style={{ fontSize: 12, color: '#5A5654' }}>{s}</span>
          </div>
        ))}
      </div>
      <Note icon="star"><>Each guest sees at most <b style={{ color: '#231F20' }}>1 featured</b> and <b style={{ color: '#231F20' }}>2 cards</b>. When several match, the higher one in this list wins — drag to reorder.</></Note>
      <div style={{ overflowX: 'auto' }}>
        <div style={{ minWidth: 600, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ display: 'grid', gridTemplateColumns: COLS, gap: 14, padding: '0 16px', fontSize: 11, fontWeight: 600, color: '#5A5654' }}>
            <span /><span>Promotion</span><span>Who sees it</span><span>Today</span><span style={{ textAlign: 'right' }}>Status</span>
          </div>
          {promos.map((x) => {
            const cur = x.id === sel;
            const canToggle = x.status === 'live' || x.status === 'paused';
            return (
              <div key={x.id} role="row" onClick={() => { setSel(x.id); setSaved(false); }}
                style={{ background: '#FFFFFF', border: `2px solid ${cur ? '#231F20' : 'transparent'}`, borderRadius: 20, padding: '12px 14px', display: 'grid', gridTemplateColumns: COLS, gap: 14, alignItems: 'center', cursor: 'pointer' }}>
                <span style={{ width: 44, height: 44, borderRadius: 12, background: x.placement === 'Featured' ? '#231F20' : '#F2F8D9', color: x.placement === 'Featured' ? '#DEFF4C' : '#9DB33A', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Icon name={x.placement === 'Featured' || x.title.includes('Store') || x.title.includes('Air') ? 'bag' : 'users'} size={20} />
                </span>
                <button type="button" aria-pressed={cur} onClick={(e) => { e.stopPropagation(); setSel(x.id); setSaved(false); }} style={{ all: 'unset', cursor: 'pointer', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 3 }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                    <b style={{ fontSize: 14, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{x.title}</b>
                    <span style={sx(`${TAG}; background: #F5F4EF; color: #5A5654`)}>{x.placement}</span>
                  </span>
                  <span style={{ fontSize: 12, color: '#5A5654', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{x.line} · {x.when}</span>
                </button>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>{x.who.map((w) => <span key={w} style={sx(`${TAG}; border: 1px solid #E4E1DA; color: #231F20`)}>{w}</span>)}</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 1, fontSize: 12, color: '#5A5654' }}>
                  <span><b style={{ color: '#231F20', fontVariantNumeric: 'tabular-nums', fontSize: 13 }}>{x.views}</b> views</span>
                  <span><b style={{ color: '#231F20', fontVariantNumeric: 'tabular-nums', fontSize: 13 }}>{x.taps}</b> taps</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  {canToggle
                    ? <button type="button" role="switch" aria-checked={x.status === 'live'} aria-label={`${x.title} live`} onClick={(e) => { e.stopPropagation(); toggleLive(x.id); }} style={sx(`${PILLS[x.status][1]}; cursor: pointer`)}>{PILLS[x.status][0]}</button>
                    : <span style={sx(PILLS[x.status][1])}>{PILLS[x.status][0]}</span>}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <span style={{ fontSize: 12, color: '#5A5654', lineHeight: '17px' }}>Guests without marketing consent see their play summary only — never an ad. Withdrawing consent hides promotions at once. Taps open the brand’s link with campaign tags; we count views and taps per promotion, not per person.</span>
    </AdminShell>
  );
}
