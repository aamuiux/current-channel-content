import React from 'react';
import {INK} from '../characters/specs';
import {FONT, FONT_DISPLAY} from '../ui/fonts';
import {clamp, lerp, rnd, easeOut, pop} from '../lib/anim';

// ---------- path helpers (macro insert, screen coords) ----------
export type P = [number, number];
export type Path = {pts: P[]; cum: number[]; len: number};
export const mkPath = (pts: P[]): Path => {
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return {pts, cum, len: cum[cum.length - 1]};
};
/** point + heading (deg) at distance d along the path; a little sideways wiggle so the line looks alive */
export const at = (p: Path, d: number, wig = 0, seed = 0) => {
  const dd = clamp(d, 0, p.len);
  let i = 1;
  while (i < p.cum.length - 1 && p.cum[i] < dd) i++;
  const a = p.pts[i - 1], b = p.pts[i];
  const seg = p.cum[i] - p.cum[i - 1] || 1;
  const k = (dd - p.cum[i - 1]) / seg;
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const w = wig * Math.sin(dd * 0.05 + seed);
  return {x: lerp(a[0], b[0], k) - Math.sin(ang) * w, y: lerp(a[1], b[1], k) + Math.cos(ang) * w, deg: (ang * 180) / Math.PI};
};

// ---------- ant ----------
export const Ant: React.FC<{x: number; y: number; deg: number; f: number; s?: number; seed?: number; carry?: boolean}> = ({x, y, deg, f, s = 1, seed = 0, carry}) => {
  const w = Math.sin(f * 0.9 + seed) * 18;
  const leg = (side: 1 | -1, k: number, ph: number) => {
    const sw = side * (w * (k % 2 ? 1 : -1)) + ph;
    return <path d={`M ${-4 + k * 8} 0 l ${-6 + sw * 0.2} ${side * 14} l ${-4} ${side * 8}`} stroke="#1d120c" strokeWidth={3.2} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
  };
  return (
    <g transform={`translate(${x} ${y}) rotate(${deg}) scale(${s})`}>
      {[0, 1, 2].map((k) => <g key={k}>{leg(1, k, 0)}{leg(-1, k, 0)}</g>)}
      <ellipse cx={-17} cy={0} rx={11} ry={8} fill="#2a1a12" stroke="#120a06" strokeWidth={2} />
      <ellipse cx={0} cy={0} rx={6.5} ry={5} fill="#2a1a12" stroke="#120a06" strokeWidth={2} />
      <circle cx={12} cy={0} r={7} fill="#2a1a12" stroke="#120a06" strokeWidth={2} />
      <path d={`M 16 -3 q 8 ${-8 + Math.sin(f * 0.5 + seed) * 3} 16 -8 M 16 3 q 8 ${8 + Math.sin(f * 0.6 + seed) * 3} 16 8`} stroke="#1d120c" strokeWidth={2.6} fill="none" strokeLinecap="round" />
      <circle cx={-20} cy={-3} r={2.4} fill="#ffffff" opacity={0.35} />
      {carry && <rect x={8} y={-9} width={12} height={10} rx={2} fill="#ffffff" stroke="#bfb7a8" strokeWidth={1.5} transform="rotate(20 14 -4)" />}
    </g>
  );
};

/** A column of ants walking along a path. head = distance the first ant has travelled. */
export const AntColumn: React.FC<{path: Path; head: number; n: number; gap?: number; f: number; s?: number; wig?: number; carry?: boolean; seed?: number}> = ({path, head, n, gap = 46, f, s = 1, wig = 5, carry, seed = 0}) => (
  <g>
    {Array.from({length: n}).map((_, i) => {
      const d = head - i * gap;
      if (d < 0 || d > path.len) return null;
      const q = at(path, d, wig, i * 1.7 + seed);
      return <Ant key={i} x={q.x} y={q.y} deg={q.deg} f={f + i * 7} s={s} seed={i + seed} carry={carry && i % 3 === 0} />;
    })}
  </g>
);

/** Glowing scent trail: yellow dots laid along the path up to `upto`. cut = [d0, d1] gap that has been wiped. */
export const Trail: React.FC<{path: Path; upto: number; from?: number; f: number; cut?: [number, number] | null; fade?: number; color?: string}> = ({path, upto, from = 0, f, cut = null, fade = 1, color = '#ffe14a'}) => {
  const dots = [];
  for (let d = 0; d < Math.min(upto, path.len); d += 22) {
    if (d < from) continue;
    if (cut && d > cut[0] && d < cut[1]) continue;
    const q = at(path, d);
    const pulse = 0.65 + 0.35 * Math.sin(f * 0.15 - d * 0.03);
    dots.push(<circle key={d} cx={q.x} cy={q.y} r={7 * pulse} fill={color} opacity={0.9 * fade} />);
  }
  return (
    <g>
      <g filter="url(#glow)" opacity={0.75 * fade}>{dots}</g>
      {dots}
    </g>
  );
};

// ---------- counter-top props (world coords, base sits on the counter) ----------
export const SugarJar: React.FC<{s?: number; wobble?: number; level?: number}> = ({s = 1, wobble = 0, level = 0.7}) => (
  <g transform={`scale(${s}) rotate(${wobble} 0 0)`}>
    <rect x={-46} y={-118} width={92} height={118} rx={20} fill="#e9f6f8" fillOpacity={0.6} stroke={INK} strokeWidth={5} />
    <rect x={-40} y={-112 * level} width={80} height={112 * level - 6} rx={14} fill="#fbfaf4" />
    {Array.from({length: 14}).map((_, i) => <circle key={i} cx={-30 + (i * 37) % 62} cy={-10 - ((i * 53) % Math.max(10, 100 * level))} r={2.2} fill="#d9d2c2" />)}
    <rect x={-52} y={-136} width={104} height={24} rx={8} fill="#2f7d5b" stroke={INK} strokeWidth={5} />
    <rect x={-32} y={-104} width={10} height={80} rx={5} fill="#fff" opacity={0.65} />
    <rect x={-30} y={-70} width={60} height={30} rx={6} fill="#f3e5c0" stroke={INK} strokeWidth={3} />
    <text x={0} y={-48} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={20} fill="#b8302c">চিনি</text>
  </g>
);

export const Note500: React.FC<{s?: number; rot?: number; sugar?: number}> = ({s = 1, rot = 0, sugar = 0}) => (
  <g transform={`rotate(${rot}) scale(${s})`}>
    <rect x={-62} y={-28} width={124} height={56} rx={5} fill="#b9d58c" stroke={INK} strokeWidth={4} />
    <rect x={-54} y={-20} width={108} height={40} rx={3} fill="none" stroke="#5f8a3c" strokeWidth={2.5} />
    <circle cx={22} cy={0} r={14} fill="#d7e8b4" stroke="#5f8a3c" strokeWidth={2.5} />
    <text x={-22} y={10} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={26} fill="#3d5f22">৫০০</text>
    {sugar > 0 && Array.from({length: 16}).map((_, i) => <rect key={i} x={-56 + ((i * 41) % 112)} y={-24 + ((i * 29) % 48)} width={4} height={4} fill="#ffffff" stroke="#c9c2b2" strokeWidth={0.8} opacity={sugar} transform={`rotate(${i * 23} ${-54 + ((i * 41) % 112)} ${-22 + ((i * 29) % 48)})`} />)}
  </g>
);

export const SugarGrains: React.FC<{x: number; y: number; n?: number; spread?: number; s?: number}> = ({x, y, n = 14, spread = 70, s = 1}) => (
  <g>
    {Array.from({length: n}).map((_, i) => (
      <rect key={i} x={x + rnd(i + 3) * spread} y={y + rnd(i + 40) * spread * 0.18} width={5 * s} height={5 * s} fill="#ffffff" stroke="#bdb5a4" strokeWidth={1} transform={`rotate(${i * 31} ${x + rnd(i + 3) * spread} ${y})`} />
    ))}
  </g>
);

export const Polythene: React.FC<{s?: number; rot?: number; spill?: number}> = ({s = 1, rot = 0, spill = 0}) => (
  <g transform={`rotate(${rot}) scale(${s})`}>
    <path d="M -46 -10 Q -60 -70 -30 -92 L -14 -110 L -4 -96 L 8 -112 L 18 -94 Q 58 -70 46 -10 Q 40 22 0 24 Q -40 22 -46 -10 Z" fill="#f4f6f7" fillOpacity={0.75} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
    <path d="M -38 -20 Q -36 10 0 14 Q 36 10 38 -20 Q 38 -54 0 -58 Q -38 -54 -38 -20 Z" fill="#ffffff" />
    {Array.from({length: 10}).map((_, i) => <circle key={i} cx={-26 + (i * 13) % 52} cy={-40 + ((i * 17) % 46)} r={2} fill="#d7d0c0" />)}
    <path d="M -30 -80 Q -24 -60 -32 -40" stroke="#ffffff" strokeWidth={6} opacity={0.8} fill="none" strokeLinecap="round" />
    <path d="M -14 -110 L -4 -96 L 8 -112" stroke="#d9473d" strokeWidth={5} fill="none" strokeLinecap="round" />
    {spill > 0 && <g opacity={spill}>{Array.from({length: 18}).map((_, i) => <rect key={i} x={30 + i * 7 * spill} y={10 + rnd(i) * 10} width={5} height={5} fill="#fff" stroke="#bdb5a4" strokeWidth={1} />)}</g>}
  </g>
);

/** Pocket sewn on the chador, with the sugar bag bulging inside. Body-local coords. */
export const ChadorPocket: React.FC<{x: number; y: number; bulge?: number}> = ({x, y, bulge = 1}) => (
  <g transform={`translate(${x} ${y})`}>
    <path d={`M -44 -34 L 44 -34 L 40 ${30 + 10 * bulge} Q 0 ${46 + 14 * bulge} -40 ${30 + 10 * bulge} Z`} fill="#6a5a46" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
    {bulge > 0 && <path d="M -16 -34 Q -10 -56 0 -48 Q 10 -60 18 -34" fill="#f4f6f7" stroke={INK} strokeWidth={3.5} />}
    <line x1={-44} y1={-28} x2={44} y2={-28} stroke="#4c3f30" strokeWidth={3} strokeDasharray="7 5" />
  </g>
);

// ---------- macro: the counter top seen from above ----------
export const CRACK: P = [150, 560];
export const HANDS = [
  {who: 'KUDDUS', x: 175, sleeve: '#a8423b', accent: '#d99a35', skin: '#c08355'},
  {who: 'FAZLU', x: 420, sleeve: '#e9c23a', accent: '#c79c1c', skin: '#c98a5a'},
  {who: 'HABIB', x: 665, sleeve: '#8b8f86', accent: '#6d7068', skin: '#c4875b'},
  {who: 'RAHIM', x: 905, sleeve: '#e3d5b8', accent: '#c7b693', skin: '#c4875b'},
] as const;
export const HAND_Y = 1360;

export const Wood: React.FC<{dark?: number}> = ({dark = 0}) => (
  <g>
    <rect x={0} y={0} width={1080} height={1920} fill="#b98450" />
    {Array.from({length: 14}).map((_, i) => (
      <path key={i} d={`M -20 ${60 + i * 140} C 260 ${40 + i * 140 + rnd(i) * 30}, 700 ${90 + i * 140 + rnd(i + 9) * 30}, 1100 ${55 + i * 140}`} stroke="#9a6a3c" strokeWidth={5} fill="none" opacity={0.6} />
    ))}
    {Array.from({length: 7}).map((_, i) => <line key={`p${i}`} x1={0} y1={i * 300 + 250} x2={1080} y2={i * 300 + 250} stroke="#7d5330" strokeWidth={6} opacity={0.55} />)}
    <rect x={0} y={0} width={1080} height={330} fill="url(#mamaSide)" />
    <rect x={0} y={0} width={1080} height={1920} fill="#000" opacity={dark} />
  </g>
);

export const Crack: React.FC<{x?: number; y?: number}> = ({x = CRACK[0], y = CRACK[1]}) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M -70 -20 L -40 -34 L -12 -22 L 20 -40 L 52 -18 L 76 -26 L 60 8 L 30 22 L 0 14 L -30 30 L -62 14 Z" fill="#2a160c" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M 76 -26 L 120 -36 M -70 -20 L -110 -8" stroke="#5a3a20" strokeWidth={4} />
    <ellipse cx={0} cy={0} rx={38} ry={12} fill="#120804" />
  </g>
);

export const Hand: React.FC<{x: number; y: number; sleeve: string; accent: string; skin: string; drop?: number; finger?: number; stripes?: boolean}> = ({x, y, sleeve, accent, skin, drop = 1, finger = 0, stripes}) => {
  const lift = (1 - drop) * 260;
  return (
    <g transform={`translate(${x} ${y - lift})`}>
      {/* sleeve from the bottom edge */}
      <path d="M -64 70 L -54 640 L 54 640 L 64 70 Z" fill={sleeve} stroke={INK} strokeWidth={6} />
      {stripes && [120, 220, 320, 420, 520].map((yy) => <rect key={yy} x={-58} y={yy} width={116} height={28} fill={accent} />)}
      <rect x={-68} y={60} width={136} height={34} rx={10} fill={accent} stroke={INK} strokeWidth={5} />
      {/* palm, back of the hand up */}
      <path d="M -52 70 Q -62 -10 -40 -40 L 40 -40 Q 62 -10 52 70 Z" fill={skin} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {[-34, -12, 12, 34].map((fx, i) => {
        const ext = i === 1 ? finger : 0;
        return <rect key={i} x={fx - 11} y={-104 - 40 * ext + (i === 0 || i === 3 ? 12 : 0) - (i === 1 ? 0 : 0)} width={22} height={74 + 40 * ext} rx={11} fill={skin} stroke={INK} strokeWidth={5.5} />;
      })}
      <path d="M -50 30 Q -90 -10 -84 -46" stroke={INK} strokeWidth={30} fill="none" strokeLinecap="round" />
      <path d="M -50 30 Q -90 -10 -84 -46" stroke={skin} strokeWidth={19} fill="none" strokeLinecap="round" />
      <path d="M -20 10 q 20 8 40 0" stroke="#8a5a36" strokeWidth={3} fill="none" opacity={0.5} />
    </g>
  );
};

/** Kuddus's chador corner draped over the counter edge (bottom-left of the macro), with its pocket. */
export const ChadorCorner: React.FC<{bulge?: number}> = ({bulge = 1}) => (
  <g>
    <path d="M -20 1540 Q 180 1490 330 1600 L 300 1940 L -20 1940 Z" fill="#7a6a54" stroke={INK} strokeWidth={6} />
    {[1600, 1680, 1760, 1840].map((y) => <path key={y} d={`M -20 ${y} Q 150 ${y - 40} 310 ${y + 30}`} stroke="#5f523f" strokeWidth={5} fill="none" opacity={0.7} />)}
    <g transform="translate(205 1700)">
      <path d={`M -70 -40 L 70 -40 L 64 ${50 + 12 * bulge} Q 0 ${76 + 16 * bulge} -64 ${50 + 12 * bulge} Z`} fill="#6a5a46" stroke={INK} strokeWidth={6} />
      <line x1={-70} y1={-30} x2={70} y2={-30} stroke="#4c3f30" strokeWidth={4} strokeDasharray="10 7" />
      {bulge > 0 && <path d="M -26 -40 Q -16 -76 0 -62 Q 16 -82 28 -40" fill="#f4f6f7" stroke={INK} strokeWidth={4.5} />}
      {bulge > 0 && <g>{[0, 1, 2, 3, 4].map((i) => <rect key={i} x={-14 + i * 7} y={-50 - (i % 2) * 6} width={5} height={5} fill="#fff" stroke="#bdb5a4" strokeWidth={1} />)}</g>}
    </g>
  </g>
);

export const GiantAntHead: React.FC<{f: number}> = ({f}) => {
  const wl = Math.sin(f * 0.18) * 14, wr = Math.sin(f * 0.21 + 1) * 14;
  return (
    <g transform="translate(540 1080)">
      <ellipse cx={0} cy={330} rx={250} ry={190} fill="#2a1a12" stroke="#0e0703" strokeWidth={10} />
      <ellipse cx={0} cy={40} rx={260} ry={230} fill="#33211a" stroke="#0e0703" strokeWidth={10} />
      <ellipse cx={-110} cy={10} rx={70} ry={82} fill="#ffffff" stroke="#0e0703" strokeWidth={8} />
      <ellipse cx={110} cy={10} rx={70} ry={82} fill="#ffffff" stroke="#0e0703" strokeWidth={8} />
      <circle cx={-98} cy={22} r={34} fill="#0e0703" />
      <circle cx={122} cy={22} r={34} fill="#0e0703" />
      <circle cx={-88} cy={8} r={10} fill="#fff" />
      <circle cx={132} cy={8} r={10} fill="#fff" />
      <path d="M -60 150 Q 0 190 60 150" stroke="#0e0703" strokeWidth={10} fill="none" strokeLinecap="round" />
      <path d={`M -120 -170 Q ${-180 + wl} -420 ${-330 + wl * 2} -520`} stroke="#0e0703" strokeWidth={30} fill="none" strokeLinecap="round" />
      <path d={`M 120 -170 Q ${180 + wr} -420 ${330 + wr * 2} -520`} stroke="#0e0703" strokeWidth={30} fill="none" strokeLinecap="round" />
      <circle cx={-330 + wl * 2} cy={-520} r={26} fill="#33211a" stroke="#0e0703" strokeWidth={8} />
      <circle cx={330 + wr * 2} cy={-520} r={26} fill="#33211a" stroke="#0e0703" strokeWidth={8} />
      {/* scent wisps being sniffed in */}
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const t = ((f * 0.9 + i * 22) % 120) / 120;
        const side = i % 2 ? 1 : -1;
        return <circle key={i} cx={side * (330 + 160 * (1 - t))} cy={-520 - 120 * (1 - t) + Math.sin(t * 9 + i) * 20} r={10 + 8 * (1 - t)} fill="#ffe14a" opacity={t * 0.9} />;
      })}
    </g>
  );
};

// ---------- screen overlays (HTML) ----------
const outline = (w: number): React.CSSProperties => ({fontFamily: FONT_DISPLAY, fontWeight: 800, WebkitTextStroke: `${w}px ${INK}`, paintOrder: 'stroke fill', textAlign: 'center', filter: 'drop-shadow(0 8px 0 rgba(43,29,22,0.35))'});

export const SoundWord: React.FC<{f: number; x: number; y: number; text: string; color?: string; size?: number; rot?: number; life?: number}> = ({f, x, y, text, color = '#f6efe0', size = 96, rot = 0, life = 40}) => {
  if (f < 0 || f > life) return null;
  const k = pop(f, 0, 8);
  const o = clamp((life - f) / 10, 0, 1);
  return (
    <div style={{position: 'absolute', left: x - 300, top: y, width: 600, transform: `scale(${k}) rotate(${rot}deg)`, opacity: o, ...outline(10), fontSize: size, color}}>{text}</div>
  );
};

export const NameTag: React.FC<{f: number; n: string; name: string; color: string}> = ({f, n, name, color}) => {
  const k = pop(f, 4, 12);
  return (
    <div style={{position: 'absolute', left: 60, top: 1560, transform: `scale(${k}) rotate(-3deg)`, transformOrigin: '0% 50%', display: 'flex', alignItems: 'center', gap: 18}}>
      <div style={{background: '#1d1714', border: `6px solid ${INK}`, borderRadius: 18, padding: '6px 22px 12px', fontFamily: FONT, fontWeight: 700, fontSize: 44, color: '#f6c638'}}>সন্দেহভাজন {n}</div>
      <div style={{background: color, border: `6px solid ${INK}`, borderRadius: 18, padding: '6px 26px 12px', fontFamily: FONT, fontWeight: 700, fontSize: 56, color: '#fff7e2', boxShadow: '0 8px 0 rgba(0,0,0,0.35)'}}>{name}</div>
    </div>
  );
};

export const Label: React.FC<{f: number; x: number; y: number; text: string; bg?: string; size?: number; rot?: number}> = ({f, x, y, text, bg = '#f6c638', size = 52, rot = -4}) => {
  const k = pop(f, 0, 12);
  if (f < 0) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, 0) scale(${k}) rotate(${rot}deg)`, background: bg, border: `6px solid ${INK}`, borderRadius: 20, padding: '6px 26px 12px', fontFamily: FONT, fontWeight: 700, fontSize: size, color: '#2b1d16', whiteSpace: 'nowrap', boxShadow: '0 8px 0 rgba(0,0,0,0.3)'}}>{text}</div>
  );
};

export const BigTitle: React.FC<{f: number; a: string; b: string; top?: number; out?: number}> = ({f, a, b, top = 150, out = 1}) => {
  const k1 = pop(f, 0, 10), k2 = pop(f, 6, 12);
  return (
    <div style={{position: 'absolute', top, left: 0, width: 1080, opacity: out}}>
      <div style={{...outline(14), fontSize: 100, color: '#ffffff', transform: `scale(${k1})`, lineHeight: 1.05}}>{a}</div>
      <div style={{...outline(14), fontSize: 132, color: '#f6c638', transform: `scale(${k2})`, lineHeight: 1.05}}>{b}</div>
    </div>
  );
};

export const MapPin: React.FC<{x: number; y: number; k: number}> = ({x, y, k}) => (
  <g transform={`translate(${x} ${y - 40 * easeOut(k)}) scale(${k})`}>
    <path d="M 0 0 C -60 -70 -60 -150 0 -150 C 60 -150 60 -70 0 0 Z" fill="#e2483c" stroke={INK} strokeWidth={7} />
    <circle cx={0} cy={-100} r={24} fill="#fff7e2" stroke={INK} strokeWidth={5} />
  </g>
);
