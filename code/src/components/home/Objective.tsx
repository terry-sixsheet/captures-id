'use client';
/**
 * Home page — objective & goal of CAPTURES ID (27 Oct 2026, Krit): what it is for, the Thai market around it, where it stands,
 * the competitors and the revenue goal. Numbers and sources: docs/market-positioning-draft.md (estimates marked ⚠️ there and here).
 * Since 11 Nov 2026 in two parts: ObjectiveIntro (Overview tab) and Market (its own tab).
 */
import { sx } from '@/lib/sx';

const INK = '#231F20';
const MUTED = 'var(--fg-2)';
const CARD = 'background: var(--surface); border-radius: 20px; padding: 16px 18px';

/** The journey of the data: booth → one ID → online + offline → first-party data → the brand. */
const FLOW: [string, string, string][] = [
  ['01', 'ตู้ CAPTURES', 'touchless booth ที่มีอยู่แล้ว · ทางเข้าหน้างาน'],
  ['02', 'CAPTURES ID', 'บัญชีเดียวใช้ได้ทุกงาน · ยินยอมแยกชั้น (PDPA)'],
  ['03', 'กิจกรรม online + offline', 'ตู้ถ่ายรูป + AI · Live Gallery · บูธเกม · มินิเกม'],
  ['04', 'First-party data', 'ผลการเล่น · รูป · แต้ม/คูปอง · แยกต่องาน'],
  ['05', 'ต่อยอดให้แบรนด์', 'รายงาน · export · CRM / LINE OA ของแบรนด์'],
];

/** Market tiles: the sizes differ ~250×, so they are numbers, not bars. */
const MARKET: { label: string; value: string; sub: string; est?: boolean; dark?: boolean }[] = [
  { label: 'ตลาดรวมในไทย (TAM)', value: '2,000–4,000', sub: 'ล้านบาท/ปี · ซอฟต์แวร์อีเวนต์ + ตู้ถ่ายรูป + CDP', est: true },
  { label: 'ตลาดที่เข้าถึงได้ (SAM)', value: '100–360', sub: 'ล้านบาท/ปี · งานแบรนด์ที่ใช้ตู้ / บูธ / เก็บ data', est: true },
  { label: 'CAPTURES วันนี้', value: '~15', sub: 'ล้านบาท/ปี · ≈ 4–15% ของ SAM · < 1% ของ TAM', dark: true },
];

/** Revenue goal as a waterfall: today + each lever stacked to the right. */
const GOAL: { label: string; add: number; how: string; today?: boolean }[] = [
  { label: 'วันนี้ — ตู้ CAPTURES', add: 15, how: 'ยอดขายปัจจุบัน', today: true },
  { label: 'แพ็กเกจ CAPTURES ID ในงานเดิม', add: 4.5, how: 'ราคาต่องาน +30%' },
  { label: 'Data / CRM รายเดือน', add: 3.6, how: '20 แบรนด์ × 15,000 บาท/เดือน' },
  { label: 'งานบนมือถือ (ไม่มีตู้)', add: 3, how: '100 งาน × 30,000 บาท' },
];
const GOAL_TOTAL = GOAL.reduce((s, g) => s + g.add, 0);

/** Competitor groups placed on the map: x = engagement at the event, y = data you can use again (0–100). */
const MAP: { name: string; who: string; x: number; y: number; us?: boolean }[] = [
  { name: 'Ticketing / ลงทะเบียน', who: 'Eventpop · Ticketmelon · Zipevent · Eventpass', x: 22, y: 30 },
  { name: 'เช่าตู้ / AI booth', who: 'Lovelove · 90’s Photobooth · รายเล็ก', x: 70, y: 16 },
  { name: 'เอเจนซี่ทำเกมเฉพาะงาน', who: 'ทำใหม่ทุกงาน', x: 80, y: 32 },
  { name: 'CRM / Loyalty บน LINE', who: 'Rocket · Buzzebees · Crescendo Lab', x: 18, y: 78 },
  { name: 'ซอฟต์แวร์ตู้ต่างประเทศ', who: 'Snappic · Simple Booth · FotoMaster', x: 58, y: 48 },
  { name: 'CAPTURES ID', who: 'ตู้ + เกม + AI + บัญชีเดียว + แต้ม/คูปอง', x: 84, y: 84, us: true },
];

const COMPETITORS: [string, string, string][] = [
  ['Ticketing / ลงทะเบียน', 'ขายตั๋ว ลงทะเบียน เช็กอิน — Zipevent มี in-event engagement ด้วย (ใกล้เราที่สุด)', 'เราเก่งช่วงระหว่างงาน: ตู้ เกม AI + data ต่อแบรนด์'],
  ['เช่าตู้ / AI booth', 'เช่ารายชั่วโมง/วัน พร้อมทีมหน้างาน', 'ของเขา data ไม่เหลือให้แบรนด์ · ไม่มีบัญชีข้ามงาน'],
  ['ซอฟต์แวร์ตู้ต่างประเทศ', 'แอปตู้ + เก็บอีเมล/เบอร์ (บางเจ้าคิดเพิ่ม)', 'ไม่มี journey ทั้งงาน · ไม่รองรับ LINE / SMS ไทย / PDPA'],
  ['CRM / Loyalty บน LINE', 'แต้ม คูปอง segment หลังการขาย', 'เป็นพาร์ตเนอร์ได้ — เราส่ง data จากงานเข้าระบบเขา'],
  ['Cvent · Bizzabo · Eventbrite', 'งานประชุมองค์กรครบวงจร', 'แพง · ไม่ใช่ brand activation · ไม่มีตู้'],
];

function Est() {
  return <span title="ประเมินโดยทีม — ยังไม่ใช่ตัวเลขเผยแพร่" style={sx('font-size: 11px; font-weight: 600; color: var(--warn-fg); background: var(--warn-bg, #FFF4D6); border-radius: 999px; padding: 1px 7px; margin-left: 6px; white-space: nowrap')}>⚠️ ประเมิน</span>;
}

/** Overview tab: what CAPTURES ID is for, and the path of the data. */
export function ObjectiveIntro() {
  return (
    <section aria-labelledby="obj" style={sx('display: flex; flex-direction: column; gap: 14px')}>
      <div style={sx('display: flex; flex-direction: column; gap: 6px')}>
        <span style={sx('font-size: 13px; font-weight: 600; color: var(--muted)')}>Objective & goal</span>
        <h2 id="obj" style={sx('margin: 0; font-size: 28px; line-height: 1.25')}>เปลี่ยนทุกงานอีเวนต์ของแบรนด์ ให้เป็น first-party data ที่ใช้ต่อได้</h2>
        <p style={sx(`margin: 0; ${MUTED}; max-width: 80ch`)}>
          CAPTURES ID คือตัวต่อยอดซอฟต์แวร์ตู้ CAPTURES ให้เป็น <b>Event Management + Engagement + Data platform</b> — เริ่มจากตู้ที่มีอยู่แล้ว
          ต่อด้วยกิจกรรมทั้ง online และ offline บนบัญชีเดียว แล้วส่ง data ที่ถูกต้องตาม PDPA ให้แบรนด์ใช้ต่อหลังจบงาน
        </p>
      </div>

      {/* 1 · flow */}
      <ol aria-label="CAPTURES ID ทำงานยังไง" className="obj-flow" style={sx('margin: 0; padding: 0; list-style: none; display: grid; gap: 8px')}>
        {FLOW.map(([n, title, sub], i) => (
          <li key={n} style={sx(`${CARD}; position: relative; display: flex; flex-direction: column; gap: 4px; ${i === 1 ? `background: ${INK}; color: #FFFFFF` : ''}`)}>
            <span style={sx(`font-size: 12px; font-weight: 700; font-variant-numeric: tabular-nums; color: ${i === 1 ? '#DEFF4C' : 'var(--muted)'}`)}>{n}</span>
            <b style={sx('font-size: 16px; font-weight: 600')}>{title}</b>
            <span style={sx(`font-size: 13px; color: ${i === 1 ? '#D4D4D4' : 'var(--fg-2)'}`)}>{sub}</span>
            {i < FLOW.length - 1 && <span aria-hidden="true" className="obj-arrow">→</span>}
          </li>
        ))}
      </ol>
      <ObjStyle />
    </section>
  );
}

/** Market analysis tab: the Thai market, the revenue goal, where CAPTURES ID stands and who it competes with. */
export function Market() {
  return (
    <section aria-labelledby="mkt" style={sx('display: flex; flex-direction: column; gap: 14px')}>
      <div style={sx('display: flex; flex-direction: column; gap: 6px')}>
        <h2 id="mkt" style={sx('margin: 0; font-size: 28px; line-height: 1.25')}>Market analysis</h2>
        <p style={sx(`margin: 0; ${MUTED}; max-width: 80ch`)}>ขนาดตลาดในไทย เป้ารายได้ ตำแหน่งของ CAPTURES ID และคู่แข่ง — ตัวเลขที่มีป้าย ⚠️ เป็นการประเมินของทีม ยังไม่ใช่ตัวเลขเผยแพร่</p>
      </div>

      {/* 1 · market */}
      <div style={sx('display: flex; flex-direction: column; gap: 8px')}>
        <h3 style={sx('margin: 0; font-size: 18px')}>ตลาดในไทย</h3>
        <div style={sx('display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 240px), 1fr)); gap: 8px')}>
          {MARKET.map((m) => (
            <div key={m.label} style={sx(`${CARD}; display: flex; flex-direction: column; gap: 4px; ${m.dark ? `background: ${INK}; color: #FFFFFF` : ''}`)}>
              <span style={sx(`font-size: 13px; color: ${m.dark ? '#D4D4D4' : 'var(--fg-2)'}`)}>{m.label}{m.est && <Est />}</span>
              <span style={sx('font-size: 34px; font-weight: 600; line-height: 1.1; font-variant-numeric: tabular-nums')}>{m.value}</span>
              <span style={sx(`font-size: 13px; color: ${m.dark ? '#D4D4D4' : 'var(--fg-2)'}`)}>{m.sub}</span>
            </div>
          ))}
        </div>
        <span style={sx('font-size: 12px; color: var(--muted)')}>
          อ้างอิงในไทย: MICE ปี 2567 รายได้ 148,341 ล้านบาท (TCEB) · งบโฆษณาปี 2569 ~114,854 ล้านบาท (MAAT) · ผู้ใช้ LINE ~54–56 ล้านคน ·
          TAM = ตลาดโลก × สัดส่วน GDP ไทย ⚠️ · วิธีคิดและแหล่งที่มา: docs/market-positioning-draft.md
        </span>
      </div>

      {/* 3 · goal */}
      <div style={sx(`${CARD}; display: flex; flex-direction: column; gap: 10px`)}>
        <div style={sx('display: flex; justify-content: space-between; align-items: baseline; gap: 10px; flex-wrap: wrap')}>
          <h3 style={sx('margin: 0; font-size: 18px')}>เป้าหมาย: 15 → ~{Math.round(GOAL_TOTAL)} ล้านบาท/ปี <span style={sx('font-size: 14px; font-weight: 500; color: var(--fg-2)')}>(≈ {(GOAL_TOTAL / 15).toFixed(1)} เท่า)</span><Est /></h3>
          <span style={sx('font-size: 13px; color: var(--fg-2)')}>
            <span aria-hidden="true" style={sx(`display: inline-block; width: 10px; height: 10px; border-radius: 3px; background: ${INK}; margin-right: 4px`)} />วันนี้
            <span aria-hidden="true" style={sx('display: inline-block; width: 10px; height: 10px; border-radius: 3px; background: #CEFF00; margin: 0 4px 0 12px')} />รายได้ใหม่จาก CAPTURES ID
          </span>
        </div>
        <div role="table" aria-label="เป้าหมายรายได้" style={sx('display: flex; flex-direction: column; gap: 6px')}>
          {GOAL.map((g, i) => {
            const before = GOAL.slice(0, i).reduce((s, x) => s + x.add, 0);
            return (
              <div role="row" key={g.label} className="obj-goal" title={`${g.label}: +${g.add} ล้านบาท (${g.how})`} style={sx('display: grid; gap: 4px 12px; align-items: center')}>
                <span role="cell" style={sx('font-size: 13px; display: flex; flex-direction: column')}><b style={{ fontWeight: 600 }}>{g.label}</b><span style={{ color: 'var(--muted)' }}>{g.how}</span></span>
                <span role="cell" aria-hidden="true" style={sx('position: relative; height: 22px; background: var(--bg); border-radius: 6px')}>
                  <span style={{ position: 'absolute', top: 0, bottom: 0, left: `${(before / GOAL_TOTAL) * 100}%`, width: `calc(${(g.add / GOAL_TOTAL) * 100}% - 2px)`, background: g.today ? INK : '#CEFF00', borderRadius: 4 }} />
                </span>
                <b role="cell" style={sx('font-size: 14px; font-weight: 600; font-variant-numeric: tabular-nums; text-align: right; white-space: nowrap')}>{g.today ? `${g.add}` : `+${g.add}`} ล้าน</b>
              </div>
            );
          })}
          <div role="row" className="obj-goal" style={sx('display: grid; gap: 4px 12px; align-items: center; border-top: 1px solid var(--line); padding-top: 6px')}>
            <b role="cell" style={sx('font-size: 14px; font-weight: 600')}>รวม</b><span role="cell" />
            <b role="cell" style={sx('font-size: 16px; font-weight: 600; font-variant-numeric: tabular-nums; text-align: right')}>~{GOAL_TOTAL.toFixed(1)} ล้าน</b>
          </div>
        </div>
      </div>

      {/* 4 · position + competitors */}
      <div className="obj-two" style={sx('display: grid; gap: 8px')}>
        <figure style={sx(`${CARD}; margin: 0; display: flex; flex-direction: column; gap: 8px`)}>
          <figcaption style={sx('display: flex; flex-direction: column; gap: 2px')}>
            <b style={sx('font-size: 18px; font-weight: 600')}>Position: “Event-first ERM”</b>
            <span style={sx('font-size: 13px; color: var(--fg-2)')}>ไม่ใช่แค่ขายตั๋ว ไม่ใช่แค่เช่าตู้ ไม่ใช่ CRM ทั่วไป — เก็บ engagement + data จากหน้างานจริง แล้วส่งต่อให้แบรนด์</span>
          </figcaption>
          <div role="img" aria-label="แผนที่ตำแหน่ง: แกนนอน engagement หน้างาน, แกนตั้ง data ใช้ต่อได้ข้ามงาน — CAPTURES ID อยู่มุมขวาบน" style={sx('position: relative; height: 320px; margin: 4px 0 18px 18px; border-left: 1.5px solid var(--line); border-bottom: 1.5px solid var(--line)')}>
            <span aria-hidden="true" style={sx('position: absolute; left: 50%; top: 0; bottom: 0; border-left: 1px dashed var(--line)')} />
            <span aria-hidden="true" style={sx('position: absolute; top: 50%; left: 0; right: 0; border-top: 1px dashed var(--line)')} />
            {MAP.map((m) => (
              <span key={m.name} title={m.who} className="obj-pt" style={{ position: 'absolute', left: `${m.x}%`, bottom: `${m.y}%`, transform: 'translate(-50%, 50%)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, textAlign: 'center', width: 130 }}>
                <span style={sx(`width: ${m.us ? 18 : 10}px; height: ${m.us ? 18 : 10}px; border-radius: 999px; background: ${m.us ? '#CEFF00' : INK}; box-shadow: 0 0 0 2px var(--surface)${m.us ? `, 0 0 0 4px ${INK}` : ''}`)} />
                <b style={sx(`font-size: ${m.us ? 14 : 12}px; font-weight: ${m.us ? 700 : 600}; line-height: 1.2`)}>{m.name}</b>
                <span className="obj-who" style={sx('font-size: 11px; color: var(--muted); line-height: 1.2')}>{m.who}</span>
              </span>
            ))}
            <span style={sx('position: absolute; bottom: -20px; right: 0; font-size: 12px; color: var(--muted)')}>engagement หน้างาน →</span>
            <span style={sx('position: absolute; top: 0; left: -18px; font-size: 12px; color: var(--muted); writing-mode: vertical-rl; transform: rotate(180deg)')}>data ใช้ต่อได้ข้ามงาน →</span>
          </div>
        </figure>
        <div style={sx(`${CARD}; display: flex; flex-direction: column; gap: 6px`)}>
          <b style={sx('font-size: 18px; font-weight: 600')}>คู่แข่งในไทย</b>
          {COMPETITORS.map(([g, they, us]) => (
            <div key={g} style={sx('display: flex; flex-direction: column; gap: 2px; padding: 8px 0; border-top: 1px solid var(--line); font-size: 13px')}>
              <b style={sx('font-size: 14px; font-weight: 600')}>{g}</b>
              <span style={{ color: 'var(--fg-2)' }}>{they}</span>
              <span>→ {us}</span>
            </div>
          ))}
        </div>
      </div>

      <div style={sx(`${CARD}; display: flex; flex-direction: column; gap: 6px`)}>
        <b style={sx('font-size: 16px; font-weight: 600')}>จุดต่างที่ต้องรักษา</b>
        <ul style={sx('margin: 0; padding-left: 20px; display: flex; flex-direction: column; gap: 4px; font-size: 14px')}>
          <li>มี <b>ตู้ CAPTURES ของตัวเอง</b> เป็นทางเข้าหน้างาน — คู่แข่งฝั่งซอฟต์แวร์ไม่มี, ฝั่งเช่าตู้ไม่มี data platform</li>
          <li><b>บัญชีเดียวข้ามงาน</b> แต่ data แต่ละงานแยกกัน + ยินยอมแยกชั้น → first-party data ถูก PDPA</li>
          <li><b>Online + offline ใน journey เดียว</b> · ประเภทเกม/สเตจใช้ซ้ำได้ ไม่ต้องจ้างทำใหม่ทุกงาน</li>
          <li>ต่อเข้า <b>CRM / LINE OA ของแบรนด์</b> — เป็นพาร์ตเนอร์กับระบบที่แบรนด์มีอยู่แล้ว ไม่ต้องให้ย้ายมา</li>
        </ul>
      </div>

      <ObjStyle />
    </section>
  );
}

function ObjStyle() {
  return (
      <style>{`
        .obj-flow { grid-template-columns: repeat(5, minmax(0, 1fr)); }
        .obj-arrow { position: absolute; right: -11px; top: 50%; transform: translateY(-50%); z-index: 1; width: 22px; height: 22px; border-radius: 999px; background: var(--bg); color: var(--fg); display: flex; align-items: center; justify-content: center; font-size: 13px; }
        .obj-goal { grid-template-columns: 220px minmax(0, 1fr) 80px; }
        .obj-two { grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr); }
        @media (max-width: 860px) {
          .obj-flow { grid-template-columns: 1fr; }
          .obj-arrow { right: 50%; top: auto; bottom: -15px; transform: translateX(50%) rotate(90deg); }
          .obj-goal { grid-template-columns: 1fr 70px; }
          .obj-goal > :nth-child(2) { grid-column: 1 / -1; grid-row: 2; }
          .obj-two { grid-template-columns: 1fr; }
          .obj-pt { width: 88px !important; }
          .obj-pt b { font-size: 11px !important; }
          .obj-who { display: none; }
        }
      `}</style>
  );
}
