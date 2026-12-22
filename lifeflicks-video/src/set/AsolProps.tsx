import React from 'react';
import {INK, Spec} from '../characters/specs';
import {FONT, FONT_DISPLAY} from '../ui/fonts';
import {Person} from '../characters/Person';
import {clamp, lerp} from '../lib/anim';

// Props for আসল মেয়ে না: kitchen, Montu, the cat, the drawer of names, the shelf photo, the ledger page.
const SW = 5.5;
const FUR = '#c98b4a', FUR_D = '#8a5a2c', CREAM = '#f6e2bd';

/** Dog's head, origin = middle of the face. ears: 0 floppy, 1 up. */
export const DogHead: React.FC<{f: number; ears?: number; tongue?: boolean; proud?: boolean; look?: [number, number]; talk?: number}> = ({f, ears = 0, tongue = true, proud = false, look = [0, 0]}) => {
  const pant = Math.sin(f * 0.45) * 5;
  const blink = (f % 190) < 7 ? 0.1 : 1;
  return (
    <g>
      {[-1, 1].map((d) => (
        <g key={d} transform={`translate(${d * 78} -52) rotate(${d * lerp(0, -8, ears)}) scale(${d} ${lerp(1, -1.05, ears)})`}>
          <path d="M -26 -18 C 20 -34 62 6 58 66 C 54 104 22 104 8 70 C 0 46 -18 26 -26 -18 Z" fill={FUR_D} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
        </g>
      ))}
      <path d="M -100 -4 C -108 -92 -46 -112 0 -110 C 46 -112 108 -92 100 -4 C 98 60 52 92 0 92 C -52 92 -98 60 -100 -4 Z" fill={FUR} stroke={INK} strokeWidth={SW} />
      <path d="M -14 -104 C -18 -40 -26 0 -58 34 C -60 74 -30 88 0 88 C 30 88 60 74 58 34 C 26 0 18 -40 14 -104 Z" fill={CREAM} />
      {tongue && <path d={`M -20 52 L -20 ${84 + pant} Q 0 ${112 + pant} 20 ${84 + pant} L 20 52 Z`} fill="#f0788a" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />}
      <path d="M -44 40 Q -22 64 0 44 Q 22 64 44 40" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
      <path d="M -24 8 Q 0 -8 24 8 Q 18 32 0 34 Q -18 32 -24 8 Z" fill="#2b1d16" />
      <ellipse cx={-7} cy={9} rx={7} ry={4} fill="#fff" opacity={0.6} />
      {[-1, 1].map((d) => proud ? (
        <path key={d} d={`M ${d * 46 - 20} -18 Q ${d * 46} -36 ${d * 46 + 20} -18`} fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />
      ) : (
        <g key={d} transform={`translate(${d * 46} -24) scale(1 ${blink})`}>
          <ellipse rx={19} ry={23} fill="#fff" stroke={INK} strokeWidth={4} />
          <circle cx={look[0] * 7} cy={look[1] * 8} r={12} fill="#2b1d16" /><circle cx={look[0] * 7 - 4} cy={look[1] * 8 - 5} r={4} fill="#fff" />
        </g>
      ))}
      {[-1, 1].map((d) => <path key={d} d={`M ${d * 32} -62 Q ${d * 48} ${proud ? -78 : -72} ${d * 64} -60`} fill="none" stroke={FUR_D} strokeWidth={8} strokeLinecap="round" />)}
    </g>
  );
};

/** Montu sitting, seen from the front. Origin = ground between his paws; about 420 tall. */
export const Dog: React.FC<{f: number; s?: number; ears?: number; tongue?: boolean; proud?: boolean; look?: [number, number]; wag?: number; tilt?: number}> = ({f, s = 1, wag = 1, tilt = 0, ...head}) => (
  <g transform={`scale(${s})`}>
    <ellipse cx={0} cy={2} rx={130} ry={16} fill="#000" opacity={0.16} />
    <g transform={`translate(74 -40) rotate(${28 + Math.sin(f * 0.5) * 24 * wag})`}><path d="M -10 0 C 40 -30 60 -90 34 -120 C 78 -100 88 -20 18 26 Z" fill={FUR} stroke={INK} strokeWidth={SW} strokeLinejoin="round" /></g>
    <path d="M -104 -4 C -134 -110 -70 -236 0 -244 C 70 -236 134 -110 104 -4 Z" fill={FUR} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
    <path d="M -46 -30 C -66 -130 -36 -214 0 -222 C 36 -214 66 -130 46 -30 Z" fill={CREAM} />
    {[-1, 1].map((d) => (
      <g key={d}>
        <ellipse cx={d * 92} cy={-16} rx={42} ry={22} fill={FUR} stroke={INK} strokeWidth={SW} />
        <path d={`M ${d * 38 - 22} -120 L ${d * 38 - 24} -20 L ${d * 38 + 24} -20 L ${d * 38 + 22} -120`} fill={FUR} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
        <ellipse cx={d * 38} cy={-12} rx={33} ry={18} fill={CREAM} stroke={INK} strokeWidth={SW} />
      </g>
    ))}
    <path d="M -72 -214 Q 0 -178 72 -214 L 70 -236 Q 0 -204 -70 -236 Z" fill="#d9473d" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
    <circle cx={0} cy={-184} r={17} fill="#f6c638" stroke={INK} strokeWidth={4.5} />
    <g transform={`translate(0 -296) rotate(${tilt})`}><DogHead f={f} {...head} /></g>
  </g>
);

/** Montu running to the right, side view. */
export const DogRun: React.FC<{f: number; s?: number}> = ({f, s = 1}) => {
  const p = f * 0.55, hop = Math.abs(Math.sin(p)) * 34;
  const leg = (x: number, ph: number, c: string) => <g transform={`translate(${x} -110) rotate(${Math.sin(p + ph) * 48})`}><rect x={-17} y={-10} width={34} height={118} rx={16} fill={c} stroke={INK} strokeWidth={SW} /></g>;
  return (
    <g transform={`translate(0 ${-hop}) scale(${s})`}>
      <ellipse cx={0} cy={hop / s + 4} rx={170} ry={14} fill="#000" opacity={0.18} />
      {leg(-104, 1.2, FUR_D)}{leg(96, 2.6, FUR_D)}
      <path d={`M -140 -170 C -200 -200 -230 ${-250 + Math.sin(f * 0.6) * 24} -206 -276 C -186 -230 -160 -214 -120 -206 Z`} fill={FUR} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      <path d="M -150 -150 C -160 -226 -60 -226 30 -222 C 120 -222 158 -190 150 -132 C 144 -84 70 -88 0 -88 C -80 -84 -142 -90 -150 -150 Z" fill={FUR} stroke={INK} strokeWidth={SW} />
      {leg(-82, 0, FUR)}{leg(118, 1.6, FUR)}
      <path d="M 96 -214 L 160 -168" stroke="#d9473d" strokeWidth={26} strokeLinecap="round" />
      <g transform="translate(182 -254) rotate(8) scale(0.86)"><DogHead f={f} ears={1} look={[1, 0]} /></g>
    </g>
  );
};

/** The cat, sitting with its back to everyone. */
export const Cat: React.FC<{f: number; s?: number}> = ({f, s = 1}) => (
  <g transform={`scale(${s})`}>
    <ellipse cx={0} cy={2} rx={120} ry={15} fill="#000" opacity={0.2} />
    <path d={`M 70 -30 C 150 -20 ${170 + Math.sin(f * 0.12) * 18} -90 ${140 + Math.sin(f * 0.12) * 34} -150`} fill="none" stroke={INK} strokeWidth={40} strokeLinecap="round" />
    <path d={`M 70 -30 C 150 -20 ${170 + Math.sin(f * 0.12) * 18} -90 ${140 + Math.sin(f * 0.12) * 34} -150`} fill="none" stroke="#8f96a3" strokeWidth={28} strokeLinecap="round" />
    <path d="M -96 -2 C -120 -110 -70 -220 0 -224 C 70 -220 120 -110 96 -2 Z" fill="#8f96a3" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
    {[-70, -110, -150].map((y, i) => <path key={y} d={`M ${-44 + i * 8} ${y} Q 0 ${y - 20} ${44 - i * 8} ${y}`} fill="none" stroke="#6a717e" strokeWidth={11} strokeLinecap="round" />)}
    <g transform="translate(0 -268) rotate(-5)">
      <path d="M -72 -26 L -70 -104 L -18 -70 Q 0 -74 18 -70 L 70 -104 L 72 -26 C 92 30 50 70 0 70 C -50 70 -92 30 -72 -26 Z" fill="#8f96a3" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      {[-24, 0, 24].map((x) => <path key={x} d={`M ${x} -58 L ${x * 0.8} -16`} stroke="#6a717e" strokeWidth={10} strokeLinecap="round" />)}
      {[-1, 1].map((d) => <path key={d} d={`M ${d * 78} 14 l ${d * 40} -8 M ${d * 76} 28 l ${d * 40} 6`} stroke={INK} strokeWidth={3.5} strokeLinecap="round" />)}
    </g>
  </g>
);

const Flame: React.FC<{f: number}> = ({f}) => <g>{[-48, -24, 0, 24, 48].map((x, i) => <path key={x} d={`M ${x - 11} 0 Q ${x - 10} -14 ${x} ${-30 - Math.sin(f * 0.6 + i * 2) * 7} Q ${x + 10} -14 ${x + 11} 0 Z`} fill="#4aa3f0" stroke="#2d6fc0" strokeWidth={2.5} />)}</g>;

/** Nusrat's kitchen, drawn 1:1 with the frame. `guests`: people with empty cups in the next room. */
export const Kitchen: React.FC<{f: number; guests?: React.ReactNode; boil?: number}> = ({f, guests, boil = 1}) => (
  <g>
    <rect x={-1200} y={-600} width={3500} height={1940} fill="#cfe6cf" />
    <rect x={-1200} y={1010} width={3500} height={330} fill="#8fbf9f" />
    <rect x={-1200} y={1000} width={3500} height={16} fill="#5f9474" stroke={INK} strokeWidth={4} />
    {/* window */}
    <g transform="translate(180 760)">
      <rect x={-130} y={-170} width={260} height={330} rx={8} fill="#fff4cf" stroke={INK} strokeWidth={SW + 6} />
      <rect x={-130} y={-170} width={260} height={330} rx={8} fill="none" stroke="#b07a45" strokeWidth={9} />
      <circle cx={50} cy={-80} r={40} fill="#ffd76a" opacity={0.8} />
      <path d="M -122 150 L -122 60 Q -70 10 -20 60 Q 40 20 122 80 L 122 150 Z" fill="#8cc06f" />
      {[-65, 0, 65].map((x) => <line key={x} x1={x} x2={x} y1={-166} y2={156} stroke="#7a4e2c" strokeWidth={9} />)}
    </g>
    {/* doorway into the front room */}
    <rect x={478} y={600} width={236} height={742} fill="#e9c892" stroke={INK} strokeWidth={SW + 8} />
    <rect x={478} y={1230} width={236} height={110} fill="#b0714a" />
    <g>{guests}</g>
    <rect x={478} y={600} width={236} height={742} fill="none" stroke="#9a6236" strokeWidth={11} />
    <path d="M 478 600 L 714 600 L 714 690 Q 690 640 655 690 Q 625 640 596 690 Q 566 640 536 690 Q 505 640 478 690 Z" fill="#d65f7a" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
    {/* plate rack */}
    <g transform="translate(900 690)">
      <rect x={-150} y={0} width={330} height={20} fill="#a7764b" stroke={INK} strokeWidth={4} />
      {[-110, -40, 30].map((x) => <g key={x}><circle cx={x} cy={-46} r={44} fill="#d7dde2" stroke={INK} strokeWidth={4.5} /><circle cx={x} cy={-46} r={27} fill="none" stroke="#a9b3ba" strokeWidth={4} /></g>)}
      {[96, 146].map((x, i) => <g key={x}><rect x={x - 21} y={-64} width={42} height={64} rx={7} fill={i ? '#d9473d' : '#f3b52f'} stroke={INK} strokeWidth={4} /><rect x={x - 23} y={-78} width={46} height={16} rx={5} fill="#5b3a24" stroke={INK} strokeWidth={4} /></g>)}
      {[-120, -70, -20].map((x, i) => <g key={x} transform={`translate(${x} 20)`}><line y2={26} stroke={INK} strokeWidth={4} /><rect x={-6} y={26} width={12} height={58} fill="#c9cfd4" stroke={INK} strokeWidth={3.5} /><ellipse cy={96} rx={19} ry={i === 1 ? 24 : 16} fill="#c9cfd4" stroke={INK} strokeWidth={4} /></g>)}
    </g>
    {/* floor */}
    <rect x={-1200} y={1336} width={3500} height={1400} fill="#c98a63" stroke={INK} strokeWidth={SW} />
    {[1440, 1570, 1730].map((y) => <line key={y} x1={-1200} x2={2300} y1={y} y2={y} stroke="#a86d49" strokeWidth={5} />)}
    {Array.from({length: 15}).map((_, i) => { const x = -800 + i * 190; return <line key={i} x1={540 + (x - 540) * 0.8} y1={1340} x2={540 + (x - 540) * 1.5} y2={2300} stroke="#a86d49" strokeWidth={5} />; })}
    {/* slab with the gas stove */}
    <rect x={-1200} y={1240} width={1470} height={420} fill="#e6dccb" stroke={INK} strokeWidth={SW} />
    {[1340, 1450, 1560].map((y) => <line key={y} x1={-1200} x2={270} y1={y} y2={y} stroke="#c9bca4" strokeWidth={4} />)}
    {[-60, 60, 180].map((x) => <line key={x} x1={x} x2={x} y1={1262} y2={1656} stroke="#c9bca4" strokeWidth={4} />)}
    <rect x={-1220} y={1208} width={1512} height={38} rx={8} fill="#8a8f94" stroke={INK} strokeWidth={SW} />
    <g transform="translate(140 1206)">
      <rect x={-124} y={-46} width={248} height={46} rx={9} fill="#c9473a" stroke={INK} strokeWidth={SW} />
      {[-76, 76].map((x) => <circle key={x} cx={x} cy={-22} r={12} fill="#f3e5c0" stroke={INK} strokeWidth={4} />)}
      <g transform="translate(0 -50)"><Flame f={f} /></g>
      <path d="M -86 -72 L 86 -72" stroke={INK} strokeWidth={9} strokeLinecap="round" />
      <path d="M -82 -176 L -74 -90 Q -72 -76 -58 -76 L 58 -76 Q 72 -76 74 -90 L 82 -176 Z" fill="#c3cad0" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      <path d="M 80 -152 L 168 -166" stroke={INK} strokeWidth={22} strokeLinecap="round" /><path d="M 82 -152 L 166 -165" stroke="#5b3a24" strokeWidth={12} strokeLinecap="round" />
      <ellipse cx={0} cy={-176} rx={84} ry={17} fill="#a8643a" stroke={INK} strokeWidth={SW} />
      {[-40, -8, 30, 52].map((x, i) => { const t = ((f * 0.03 * boil + i * 0.27) % 1); return <circle key={x} cx={x} cy={-178 - t * 9} r={4 + t * 8} fill="#d59a68" stroke={INK} strokeWidth={2} opacity={1 - t * 0.5} />; })}
      {[0, 1, 2].map((i) => { const t = ((f * 0.008 + i * 0.33) % 1); return <circle key={i} cx={-20 + i * 22 + Math.sin(t * 6 + i) * 14} cy={-200 - t * 170} r={13 + t * 26} fill="#fff" opacity={(1 - t) * 0.55} />; })}
    </g>
  </g>
);

export const Finger: React.FC<{skin: string; rot?: number}> = ({skin, rot = -28}) => <rect x={-11} y={-84} width={22} height={74} rx={11} fill={skin} stroke={INK} strokeWidth={SW} transform={`rotate(${rot})`} />;
/** n raised fingers above a hand. */
export const CountHand: React.FC<{skin: string; n: number}> = ({skin, n}) => <g>{[-22, 0, 22].slice(0, n).map((a) => <rect key={a} x={-10} y={-82} width={20} height={72} rx={10} fill={skin} stroke={INK} strokeWidth={5} transform={`rotate(${a})`} />)}</g>;

export const RicePlate: React.FC<{f: number; s?: number}> = ({f, s = 1}) => (
  <g transform={`scale(${s})`}>
    <path d="M -84 -12 Q 0 -112 84 -12 Z" fill="#fffdf4" stroke={INK} strokeWidth={5} />
    {[-40, -14, 14, 40, 0].map((x, i) => <path key={i} d={`M ${x} ${-26 - (i % 3) * 14} l 9 -5`} stroke="#cfc8b4" strokeWidth={4} strokeLinecap="round" />)}
    <path d="M -108 -16 L 108 -16 Q 92 20 56 20 L -56 20 Q -92 20 -108 -16 Z" fill="#c9d1d7" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    {[0, 1].map((i) => { const t = ((f * 0.009 + i * 0.5) % 1); return <path key={i} d={`M ${-18 + i * 36} ${-84 - t * 60} q -12 -16 0 -32 q 12 -16 0 -32`} stroke="#fff" strokeWidth={8} fill="none" opacity={(1 - t) * 0.8} strokeLinecap="round" />; })}
  </g>
);

const Suitcase: React.FC = () => (
  <g>
    <path d="M -26 -124 L -26 -152 Q 0 -168 26 -152 L 26 -124" fill="none" stroke={INK} strokeWidth={12} />
    <rect x={-84} y={-126} width={168} height={126} rx={16} fill="#3d6fb5" stroke={INK} strokeWidth={7} />
    <path d="M -46 -124 L -46 -2 M 46 -124 L 46 -2" stroke="#f3b52f" strokeWidth={14} />
  </g>
);
/** The framed photo on Mama's shelf. Origin = bottom middle. Tiny in the stall, crisp when the camera goes in. */
export const ShelfPhoto: React.FC<{mama: Spec; girl: Spec; glare?: number}> = ({mama, girl, glare = 0}) => (
  <g>
    <defs><clipPath id="amPhoto"><rect x={-44} y={-106} width={88} height={96} /></clipPath></defs>
    <rect x={-52} y={-114} width={104} height={114} rx={4} fill="#c98f3e" stroke={INK} strokeWidth={4} />
    <rect x={-44} y={-106} width={88} height={96} fill="#bfe0ee" stroke={INK} strokeWidth={2} />
    <g clipPath="url(#amPhoto)">
      <rect x={-44} y={-34} width={88} height={40} fill="#9ccf86" />
      <rect x={-44} y={-74} width={88} height={40} fill="#d9a46a" /><rect x={-44} y={-78} width={88} height={6} fill="#8a5328" />
      <g transform="translate(-19 4) scale(0.118)"><Person spec={mama} x={0} y={0} frame={60} expr="happy" look={[0, 0]} lArm={[10, 10]} rArm={[14, 10]} seed={2} /></g>
      <g transform="translate(20 4) scale(0.118)"><Person spec={girl} x={0} y={0} frame={60} expr="happy" look={[0, 0]} lArm={[10, 10]} rArm={[10, 10]} seed={4} /></g>
      <g transform="translate(30 -9) scale(0.15)"><Suitcase /></g>
      {glare > 0 && <rect x={-46} y={-108} width={92} height={100} fill="#fff6dc" opacity={glare * 0.72} />}
      {glare > 0 && <path d="M -44 -30 L 20 -108 L 44 -108 L -44 -4 Z" fill="#fff" opacity={glare * 0.7} />}
    </g>
  </g>
);

const CARDS: [string, string, number, number][] = [['সুমন', '#a9def4', 280, -3], ['রুবি', '#ffd0d6', 450, 2], ['নুসরাত', '#bfe6b4', 624, -1], ['মন্টু', '#f3cf9a', 800, 3]];
/** Names crammed in one drawer. `lift` 0..1 pulls মন্টু out; `shake` jostles the pack. */
export const NameCards: React.FC<{f: number; lift: number; shake: number; hideMontu?: boolean}> = ({f, lift, shake, hideMontu}) => (
  <g>
    <path d="M 214 640 L 866 640 L 890 960 L 190 960 Z" fill="#4a2c1c" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    {[['নানি', 350, 4], ['বাবা', 530, -4], ['খালা', 715, 3]].map(([t, x, r]) => (
      <g key={t as string} transform={`translate(${x} 660) rotate(${r})`}><rect x={-82} y={-70} width={164} height={300} rx={14} fill="#e9dcc0" stroke={INK} strokeWidth={6} /><text y={-14} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={50} fill="#8a7a62">{t}</text></g>
    ))}
    {CARDS.map(([t, c, x, r], i) => {
      const montu = i === 3;
      if (montu && hideMontu) return null;
      return (
        <g key={t} transform={`translate(${x} ${752 - (montu ? lift * 170 : 0) + Math.sin(f * 0.8 + i * 2) * 5 * shake}) rotate(${r + Math.sin(f * 0.7 + i) * 2.5 * shake})`}>
          <rect x={-87} y={-74} width={174} height={300} rx={16} fill={c} stroke={INK} strokeWidth={7} />
          <text y={8} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={t.length > 5 ? 50 : 62} fill="#2b1d16">{t}</text>
          {montu && <g transform="translate(0 86) scale(0.6)"><DogHead f={f} tongue /></g>}
        </g>
      );
    })}
  </g>
);
export const DrawerFront: React.FC = () => (
  <g>
    <rect x={150} y={900} width={780} height={236} rx={22} fill="#a8703f" stroke={INK} strokeWidth={10} />
    <rect x={176} y={926} width={728} height={184} rx={14} fill="none" stroke="#8a5328" strokeWidth={7} />
    <rect x={320} y={944} width={440} height={96} rx={10} fill="#fff7e2" stroke={INK} strokeWidth={6} />
    <text x={540} y={1014} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={800} fontSize={66} fill="#b8302c">আপন মানুষ</text>
    <path d="M 480 1068 Q 540 1112 600 1068" fill="none" stroke={INK} strokeWidth={24} strokeLinecap="round" /><path d="M 480 1068 Q 540 1112 600 1068" fill="none" stroke="#e8b84a" strokeWidth={13} strokeLinecap="round" />
  </g>
);

const BN = '০১২৩৪৫৬৭৮৯';
const bn = (n: number) => String(n).replace(/\d/g, (d) => BN[+d]);
const ITEMS: [string, number][] = [['চা', 10], ['চা, বিস্কুট', 20], ['চা', 10], ['চা ২টা', 20], ['কলা, চা', 18], ['চা', 10], ['বিস্কুট', 10], ['চা ৩টা', 30], ['চা', 10], ['চা, পাউরুটি', 25], ['চা', 10]];
/** One page of the credit ledger. Origin = top middle, 900 x 1080. */
export const LedgerPage: React.FC = () => (
  <g>
    <rect x={-478} y={-24} width={956} height={1130} rx={18} fill="#b8302c" stroke={INK} strokeWidth={9} />
    <rect x={-450} y={0} width={900} height={1080} rx={8} fill="#f8f1de" stroke={INK} strokeWidth={6} />
    <text x={0} y={76} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={800} fontSize={64} fill="#b8302c">বাকির খাতা</text>
    <line x1={-430} x2={430} y1={104} y2={104} stroke="#b8302c" strokeWidth={5} />
    {[-120, 250].map((x) => <line key={x} x1={x} x2={x} y1={104} y2={1076} stroke="#e39a90" strokeWidth={4} />)}
    {ITEMS.map(([t, p], i) => (
      <g key={i} transform={`translate(0 ${176 + i * 86})`} fontFamily={FONT} fontWeight={700} fill="#27408f">
        <line x1={-440} x2={440} y1={20} y2={20} stroke="#b9cbe0" strokeWidth={3} />
        <text x={-410 + (i * 7) % 16} y={4} fontSize={62} transform={`rotate(${((i * 5) % 3) - 1.5} -400 0)`}>ফজলু</text>
        <text x={-92} y={2} fontSize={48}>{t}</text>
        <text x={420} y={2} fontSize={50} textAnchor="end">{bn(p)}/-</text>
      </g>
    ))}
  </g>
);

export const CallScreen: React.FC<{f: number; children?: React.ReactNode}> = ({f, children}) => {
  const p = (f % 40) / 40;
  return (
    <g transform={`rotate(${Math.sin(f * 1.6) * 2.2})`}>
      <rect x={-300} y={-600} width={600} height={1200} rx={76} fill="#1a1a1f" stroke={INK} strokeWidth={10} />
      <rect x={-268} y={-562} width={536} height={1124} rx={50} fill="#2f4a3e" />
      <defs><clipPath id="amCall"><circle cy={-190} r={170} /></clipPath></defs>
      <circle cy={-190} r={170 + p * 70} fill="none" stroke="#fff" strokeWidth={6} opacity={0.6 * (1 - p)} />
      <circle cy={-190} r={176} fill="#f3e5c0" />
      <g clipPath="url(#amCall)">{children}</g>
      <text y={96} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={800} fontSize={130} fill="#fff">মা</text>
      <text y={166} textAnchor="middle" fontFamily={FONT} fontWeight={600} fontSize={42} fill="#cfe6d8">কল আসছে</text>
      {[[-130, '#e2483c', 135], [130, '#3fae63', 0]].map(([x, c, r]) => (
        <g key={x} transform={`translate(${x} 380)`}><circle r={74} fill={c as string} /><path d="M -30 -34 Q -40 20 34 32 L 40 8 L 16 -2 L 4 10 Q -12 0 -16 -14 L -4 -24 L -12 -44 Z" fill="#fff" transform={`rotate(${r})`} /></g>
      ))}
    </g>
  );
};
export const SmallPhone: React.FC<{s?: number; rot?: number}> = ({s = 1, rot = 0}) => <g transform={`scale(${s}) rotate(${rot})`}><rect x={-34} y={-66} width={68} height={128} rx={12} fill="#2b2b30" stroke={INK} strokeWidth={5} /><circle cx={-14} cy={-46} r={7} fill="#5a6472" /></g>;
export const Bag: React.FC = () => <g><path d="M -26 -8 Q 0 -300 60 -330" fill="none" stroke={INK} strokeWidth={18} /><path d="M -26 -8 Q 0 -300 60 -330" fill="none" stroke="#7a4e2c" strokeWidth={9} /><rect x={-62} y={-20} width={124} height={130} rx={18} fill="#b5774a" stroke={INK} strokeWidth={SW} /><path d="M -62 24 L 62 24" stroke="#7a4e2c" strokeWidth={7} /></g>;
/** Tea leaving a mouth. k 0..1 */
export const TeaSpray: React.FC<{k: number; dir: 1 | -1}> = ({k, dir}) => k <= 0 || k >= 1 ? null : (
  <g>{Array.from({length: 26}).map((_, i) => {
    const a = -0.5 + ((i * 37) % 26) / 26 * 1.0, v = 200 + ((i * 53) % 26) * 13;
    const x = dir * Math.cos(a) * v * k, y = Math.sin(a) * v * k + 330 * k * k;
    return <circle key={i} cx={x} cy={y} r={clamp(13 - (i % 5) * 2, 4, 13) * (1 - k * 0.4)} fill={i % 3 ? '#b8672c' : '#e0a066'} stroke={INK} strokeWidth={2.5} opacity={clamp((1 - k) * 3, 0, 1)} />;
  })}</g>
);
