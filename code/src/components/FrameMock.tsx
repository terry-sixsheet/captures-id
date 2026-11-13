/**
 * Mock artwork of a booth frame (13 Nov 2026): how the booth's output looks with that frame — photo strip, 3×3 grid,
 * album cover, check-in card, boarding pass, or no frame. Photos are illustrated stand-ins until real files come from the booth.
 * One SVG (300 × 450, 2:3) so it scales from a picker thumbnail to the result page. Text on the frame comes from its config.
 */
import { frameByKey, type BoothFrame } from '@/data/booth-events';

const W = 300, H = 450;
const SANS = "'Arial Black', 'Helvetica Neue', Arial, sans-serif";
const SERIF = "Georgia, 'Times New Roman', serif";
const MONO = "'Courier New', Consolas, monospace";

/** Stand-in photo colours: backdrop, top, skin, hair (varied per shot). */
const LOOKS = [
  ['#9FC7E6', '#F2EEE4', '#E9C2A6', '#2A211C'], ['#E7D3C5', '#2F3540', '#D8A98A', '#5A3B2A'],
  ['#C9DCC4', '#C94F3D', '#EBC8AE', '#1E1A18'], ['#E3C8D6', '#EDE7DA', '#C99474', '#3A2A22'],
  ['#D9D4CC', '#1F4E79', '#F0CDB5', '#B9884F'], ['#B9D3E8', '#111111', '#E2B697', '#2B2420'],
];

/** One illustrated photo: backdrop, shoulders, neck, head and hair, clipped to the slot. */
function Shot({ x, y, w, h, n, id, r = 4 }: { x: number; y: number; w: number; h: number; n: number; id: string; r?: number }) {
  const [bd, top, skin, hair] = LOOKS[n % LOOKS.length];
  const s = Math.min(w, h * 0.8);
  const cx = x + w / 2 + ((n % 3) - 1) * w * 0.07;
  const headR = s * 0.17, headY = y + h * 0.44;
  const clip = `${id}-c${n}`;
  return (
    <g>
      <defs><clipPath id={clip}><rect x={x} y={y} width={w} height={h} rx={r} /></clipPath></defs>
      <g clipPath={`url(#${clip})`}>
        <rect x={x} y={y} width={w} height={h} fill={bd} />
        <rect x={x} y={y} width={w} height={h * 0.62} fill="#FFFFFF" opacity="0.18" />
        <ellipse cx={cx} cy={y + h * 1.02} rx={s * 0.46} ry={h * 0.36} fill={top} />
        <rect x={cx - headR * 0.42} y={headY + headR * 0.6} width={headR * 0.84} height={headR * 1.1} fill={skin} />
        <ellipse cx={cx} cy={headY - headR * 0.08} rx={headR * 1.18} ry={headR * 1.22} fill={hair} />
        <ellipse cx={cx} cy={headY + headR * 0.08} rx={headR * 0.92} ry={headR * 1.05} fill={skin} />
        <path d={`M${cx - headR * 1.05} ${headY - headR * 0.2} Q${cx} ${headY - headR * 1.55} ${cx + headR * 1.05} ${headY - headR * 0.2} Q${cx + headR * 0.4} ${headY - headR * 0.75} ${cx - headR * 1.05} ${headY - headR * 0.2}Z`} fill={hair} />
        <circle cx={cx - headR * 0.33} cy={headY + headR * 0.1} r={headR * 0.07} fill="#2B2420" />
        <circle cx={cx + headR * 0.33} cy={headY + headR * 0.1} r={headR * 0.07} fill="#2B2420" />
        <path d={`M${cx - headR * 0.25} ${headY + headR * 0.5} Q${cx} ${headY + headR * 0.68} ${cx + headR * 0.25} ${headY + headR * 0.5}`} stroke="#9C5A4A" strokeWidth={Math.max(1, headR * 0.08)} fill="none" strokeLinecap="round" />
      </g>
    </g>
  );
}

export type FrameText = { name?: string; place?: string; no?: string; brand?: string };

export function FrameMock({ f, width = 150, text = {}, shot = 0, style }: { f: BoothFrame; width?: number; text?: FrameText; shot?: number; style?: React.CSSProperties }) {
  const id = `fm-${f.key}-${width}-${shot}`;
  const name = text.name || 'Your name', place = text.place || 'Captures booth', no = text.no || '#0000', brand = text.brand || 'CAPTURES';
  const k = shot; // shifts which stand-in photos are used (e.g. GIF frames)
  let body: React.ReactNode;
  switch (f.layout) {
    case 'strip': // title on top, 2 × 2 photos, brand band at the bottom
      body = <>
        <rect width={W} height={H} fill={f.bg} />
        <text x={W / 2} y={46} textAnchor="middle" fontFamily={SANS} fontSize="34" fontWeight="900" fill={f.fg} letterSpacing="1">{f.title}</text>
        {[0, 1, 2, 3].map((i) => <Shot key={i} id={id} n={i + k} x={18 + (i % 2) * 136} y={66 + Math.floor(i / 2) * 160} w={128} h={152} />)}
        <rect y={H - 64} width={W} height={64} fill={f.fg} />
        <text x={20} y={H - 26} fontFamily={SANS} fontSize="15" fontWeight="900" fill={f.bg} letterSpacing="2">{brand.toUpperCase()}</text>
        <text x={W - 20} y={H - 26} textAnchor="end" fontFamily={MONO} fontSize="12" fill={f.bg}>{no}</text>
      </>;
      break;
    case 'grid9': // 3 × 3 photos and a heavy title band
      body = <>
        <rect width={W} height={H} fill={f.bg} />
        {Array.from({ length: 9 }, (_, i) => <Shot key={i} id={id} n={i + k} x={16 + (i % 3) * 90} y={16 + Math.floor(i / 3) * 118} w={88} h={116} r={0} />)}
        <rect x={16} y={374} width={268} height={60} fill={f.accent} />
        <text x={W / 2} y={414} textAnchor="middle" fontFamily={SANS} fontSize="27" fontWeight="900" fill={f.fg} letterSpacing="3" stroke={f.fg} strokeWidth="0.6" strokeDasharray="2 1.4">{f.title}</text>
      </>;
      break;
    case 'album': // big cover photo + vinyl, a line of text, 2 × 2 photos
      body = <>
        <rect width={W} height={H} fill={f.bg} />
        <circle cx={226} cy={110} r={70} fill={f.accent} opacity="0.9" />
        <circle cx={226} cy={110} r={70} fill="none" stroke="#000" strokeOpacity="0.15" strokeWidth="18" strokeDasharray="1 5" />
        <circle cx={226} cy={110} r={18} fill={f.bg} /><circle cx={226} cy={110} r={3} fill={f.accent} />
        <Shot id={id} n={k} x={18} y={22} w={150} h={176} r={2} />
        <text x={24} y={44} fontFamily={MONO} fontSize="13" fontWeight="700" fill="#FFFFFF" letterSpacing="1">LIMITED</text>
        <text x={24} y={59} fontFamily={MONO} fontSize="13" fontWeight="700" fill="#FFFFFF" letterSpacing="1">EDITION</text>
        <text x={18} y={222} fontFamily={SERIF} fontSize="15" fontStyle="italic" fill={f.fg}>{f.title.toLowerCase()}</text>
        <text x={18} y={238} fontFamily={SERIF} fontSize="9" fill={f.fg} opacity="0.75">it is not just about the songs — it is the feeling that stays</text>
        {[0, 1, 2, 3].map((i) => <Shot key={i} id={id} n={i + 1 + k} x={18 + (i % 2) * 136} y={252 + Math.floor(i / 2) * 96} w={128} h={90} r={2} />)}
        <text x={W - 16} y={H - 6} textAnchor="end" fontFamily={SANS} fontSize="9" fill={f.fg} opacity="0.7">{brand}</text>
      </>;
      break;
    case 'idcard': // a check-in card (name, place, no., stamp) over a sheet of 4 photos
      body = <>
        <rect width={W} height={H} fill="#E9858F" />
        <rect x={10} y={10} width={280} height={168} rx={10} fill={f.bg} />
        <text x={24} y={40} fontFamily={SANS} fontSize="15" fontWeight="900" fill={f.fg}>{f.title}</text>
        <rect x={24} y={52} width={46} height={11} fill="#FFF3A6" /><text x={26} y={61} fontFamily={MONO} fontSize="9" fill="#2F7DB8">Guest name</text>
        <text x={30} y={86} fontFamily={SERIF} fontSize="20" fontStyle="italic" fill={f.fg}>{name}</text>
        <line x1={24} y1={96} x2={184} y2={96} stroke={f.fg} strokeOpacity="0.4" />
        <rect x={24} y={104} width={60} height={11} fill="#FFF3A6" /><text x={26} y={113} fontFamily={MONO} fontSize="9" fill="#2F7DB8">Place of issue</text>
        <text x={30} y={134} fontFamily={MONO} fontSize="11" fill={f.fg}>{place.length > 13 ? `${place.slice(0, 12)}…` : place}</text>
        <text x={136} y={113} fontFamily={MONO} fontSize="9" fill="#2F7DB8">No.</text>
        <text x={136} y={134} fontFamily={MONO} fontSize="10" fill={f.fg}>{no}</text>
        <text x={30} y={166} fontFamily={SERIF} fontSize="18" fontStyle="italic" fill={f.fg}>{name.slice(0, 3)}</text>
        <text x={84} y={170} fontFamily={SANS} fontSize="17" fontWeight="900" fill="none" stroke={f.accent} strokeWidth="1.2" transform="rotate(-6 84 170)">APPROVED</text>
        <Shot id={id} n={k} x={196} y={22} w={84} h={124} r={4} />
        <text x={238} y={164} textAnchor="middle" fontFamily={MONO} fontSize="8" fill={f.fg}>Guest frontal view</text>
        <rect x={10} y={190} width={280} height={250} rx={6} fill="#C8D65A" />
        {[0, 1, 2, 3].map((i) => <Shot key={i} id={id} n={i + 1 + k} x={18 + (i % 2) * 104} y={198 + Math.floor(i / 2) * 118} w={100} h={114} r={2} />)}
        <text x={268} y={210} fontFamily={MONO} fontSize="11" fill={f.fg} transform="rotate(90 268 210)">NEW ARRIVAL · {brand.toUpperCase()}</text>
      </>;
      break;
    case 'pass': // boarding-pass identity sheet
      body = <>
        <rect width={W} height={H} fill="#FFFFFF" />
        <text x={16} y={30} fontFamily={MONO} fontSize="10" fill={f.fg}>#{brand.replace(/\s+/g, '')}</text>
        <text x={16} y={62} fontFamily={SERIF} fontSize="22" fontWeight="700" fill={f.fg}>{f.title.split(' ')[0]}</text>
        <text x={16} y={84} fontFamily={SERIF} fontSize="15" fill={f.fg}>{f.title.split(' ').slice(1).join(' ') || 'IDENTITY'}</text>
        {[0, 1, 2].map((i) => <Shot key={i} id={id} n={i + 1 + k} x={170 + i * 40} y={14} w={37} h={58} r={2} />)}
        <Shot id={id} n={k} x={16} y={96} w={120} h={140} r={2} />
        <text x={16} y={258} fontFamily={SERIF} fontSize="14" fontWeight="700" fill={f.fg}>{name.toUpperCase()}</text>
        {['NAME', 'EVENT', 'GROUP', 'PASS'].map((l, i) => <text key={l} x={16} y={276 + i * 15} fontFamily={MONO} fontSize="9" fill={f.fg}>{l}: {[name, place, '—', no][i]}</text>)}
        <rect x={146} y={96} width={140} height={236} fill="#EFE6D6" />
        <Shot id={id} n={4 + k} x={150} y={100} w={132} h={228} r={2} />
        <rect y={344} width={W} height={106} fill={f.accent} />
        <text x={16} y={362} fontFamily={MONO} fontSize="8" fill="#FFFFFF">BOARDING PASS · {brand.toUpperCase()}</text>
        <text x={18} y={404} fontFamily={SERIF} fontSize="30" fontStyle="italic" fill="#FFFFFF">First Class</text>
        <text x={60} y={430} fontFamily={SERIF} fontSize="18" fill="#FFFFFF" opacity="0.9">Explorer</text>
        <Shot id={id} n={5 + k} x={222} y={356} w={64} h={82} r={2} />
      </>;
      break;
    default: // no frame: just the photo
      body = <Shot id={id} n={k} x={0} y={0} w={W} h={H} r={0} />;
  }
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={width} height={(width * H) / W} role="img" aria-label={f.labelEn} style={{ display: 'block', borderRadius: 8, ...style }}>
      {body}
    </svg>
  );
}

/** Admin media thumbnail: a photo or GIF in the frame the guest used (the same design guests see), with a small label. */
export function FrameThumb({ frameKey, index, kind, label }: { frameKey: string; index: number; kind: string; label: string }) {
  const drawn = kind === 'photo' || kind === 'gif';
  return (
    <span style={{ position: 'relative', display: 'block', borderRadius: 10, overflow: 'hidden', background: '#1F2A44', aspectRatio: '2 / 3' }}>
      {drawn && <FrameMock f={frameByKey(frameKey)} width={300} shot={index + (kind === 'gif' ? 2 : 0)} style={{ width: '100%', height: '100%', borderRadius: 0 }} />}
      <span style={{ position: 'absolute', left: 6, top: 6, fontSize: 10, fontWeight: 600, background: '#FFFFFF', color: '#231F20', padding: '2px 6px', borderRadius: 6 }}>{label}</span>
    </span>
  );
}
