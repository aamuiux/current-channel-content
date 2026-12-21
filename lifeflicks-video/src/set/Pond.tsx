import React from 'react';
import {INK} from '../characters/specs';
import {rnd, lerp, clamp} from '../lib/anim';

// পুকুরঘাট: a winter-morning village pond, same flat style as the stall (thick brown outline, flat fills).
// World coords match the stall set: 1080 x 1920, camera moves over it.
const SW = 5;

export const GHAT = {farY: 1110, nearY: 1480, farHalf: 210, nearHalf: 350, cx: 620};
export const SHORE_Y = 1160;
export const PILLARS = [GHAT.cx - 232, GHAT.cx + 232];

export const PondDefs: React.FC = () => (
  <defs>
    <linearGradient id="pondSky" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stopColor="#b9cbd6" />
      <stop offset="1" stopColor="#e9eee9" />
    </linearGradient>
    <linearGradient id="pondWater" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stopColor="#a9c2c6" />
      <stop offset="0.5" stopColor="#7fa3ab" />
      <stop offset="1" stopColor="#5f8790" />
    </linearGradient>
    <linearGradient id="pondBank" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stopColor="#a29069" />
      <stop offset="1" stopColor="#7d6a48" />
    </linearGradient>
    <linearGradient id="fogBand" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
      <stop offset="0.5" stopColor="#ffffff" stopOpacity="0.55" />
      <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
    </linearGradient>
  </defs>
);

const Tree: React.FC<{x: number; y: number; s: number; c: string}> = ({x, y, s, c}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-9} y={-70} width={18} height={70} fill="#6b5a46" />
    <circle cx={0} cy={-110} r={62} fill={c} />
    <circle cx={-44} cy={-86} r={44} fill={c} />
    <circle cx={46} cy={-84} r={46} fill={c} />
  </g>
);

const Palm: React.FC<{x: number; y: number; s: number; lean?: number}> = ({x, y, s, lean = 6}) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${lean})`} opacity={0.85}>
    <path d="M -6 0 Q 4 -120 0 -240 L 10 -240 Q 16 -120 8 0 Z" fill="#7a6a54" />
    {[-150, -110, -70, -30, 10].map((a, i) => (
      <path key={i} d="M 5 -240 q 60 -20 110 20 q -60 -6 -110 -12 z" fill="#5d7b5a" transform={`rotate(${a} 5 -240)`} />
    ))}
  </g>
);

/** Sky, faint sun, far bank with a tree line and a tin-roof hut, all softened by fog. */
export const PondBack: React.FC<{f: number}> = ({f}) => (
  <g>
    <rect x={-2500} y={-1200} width={6000} height={1900} fill="url(#pondSky)" />
    <circle cx={790} cy={300} r={66} fill="#fbf3dc" opacity={0.85} />
    <circle cx={790} cy={300} r={120} fill="#fbf3dc" opacity={0.25} />
    {/* far tree line */}
    <g opacity={0.55}>
      {Array.from({length: 22}).map((_, i) => (
        <Tree key={i} x={-600 + i * 110 + rnd(i) * 30} y={640} s={0.75 + 0.25 * Math.abs(rnd(i + 9))} c={i % 3 ? '#7f9a7c' : '#6f8c70'} />
      ))}
      <Palm x={160} y={640} s={0.9} />
      <Palm x={930} y={640} s={1.05} lean={-5} />
      {/* hut */}
      <g transform="translate(470 640)">
        <rect x={-70} y={-80} width={140} height={80} fill="#b79a72" />
        <path d="M -90 -78 L 0 -130 L 90 -78 Z" fill="#9aa4aa" />
        <rect x={-14} y={-50} width={28} height={50} fill="#6b5a46" />
      </g>
    </g>
    <rect x={-2500} y={600} width={6000} height={60} fill="#e6ece8" opacity={0.7} />
  </g>
);

/** Pond water with drifting fog bands and soft shimmer lines. */
export const Water: React.FC<{f: number}> = ({f}) => (
  <g>
    <rect x={-2500} y={640} width={6000} height={1100} fill="url(#pondWater)" />
    {Array.from({length: 14}).map((_, i) => {
      const y = 700 + i * 34 + (i % 2) * 8;
      const x = -300 + ((i * 173 + f * (0.4 + (i % 3) * 0.2)) % 1500);
      return <path key={i} d={`M ${x} ${y} q 40 -6 80 0`} stroke="#d6e6e8" strokeWidth={4} opacity={0.5} fill="none" strokeLinecap="round" />;
    })}
  </g>
);

/** Low fog drifting over the water (drawn over the ghat's far end). */
export const Fog: React.FC<{f: number; amt?: number}> = ({f, amt = 1}) => (
  <g opacity={amt} style={{pointerEvents: 'none'}}>
    {[0, 1, 2, 3].map((i) => {
      const x = -900 + ((f * (0.5 + i * 0.15) + i * 520) % 2200);
      return <ellipse key={i} cx={x} cy={760 + i * 120} rx={700} ry={60} fill="url(#fogBand)" opacity={0.75} />;
    })}
  </g>
);

const brickRows = (x0: number, x1: number, y0: number, y1: number, h = 22, key = 'b') => {
  const out: React.ReactNode[] = [];
  let r = 0;
  for (let y = y0 + h; y < y1; y += h, r++) {
    out.push(<line key={`${key}h${r}`} x1={x0} y1={y} x2={x1} y2={y} stroke="#7d3b26" strokeWidth={2.5} opacity={0.55} />);
    for (let x = x0 + (r % 2 ? 24 : 0); x < x1; x += 48) out.push(<line key={`${key}v${r}-${x}`} x1={x} y1={y - h} x2={x} y2={y} stroke="#7d3b26" strokeWidth={2.5} opacity={0.45} />);
  }
  return out;
};

/** Front bank (mud + grass), the brick ghat with its steps running down to the water, two pillars at the water end. */
export const Ghat: React.FC<{mug?: {x: number; y: number; rot: number; o: number}}> = ({mug}) => {
  const {farY, nearY, farHalf, nearHalf, cx} = GHAT;
  const N = 8;
  const steps = Array.from({length: N}).map((_, i) => {
    const t0 = i / N, t1 = (i + 1) / N;
    const y0 = lerp(farY, nearY, t0), y1 = lerp(farY, nearY, t1);
    const h0 = lerp(farHalf, nearHalf, t0), h1 = lerp(farHalf, nearHalf, t1);
    const ym = lerp(y0, y1, 0.62), hm = lerp(h0, h1, 0.62);
    return (
      <g key={i}>
        <path d={`M ${cx - h0} ${y0} L ${cx + h0} ${y0} L ${cx + hm} ${ym} L ${cx - hm} ${ym} Z`} fill="#c9845e" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
        <path d={`M ${cx - hm} ${ym} L ${cx + hm} ${ym} L ${cx + h1} ${y1} L ${cx - h1} ${y1} Z`} fill="#a65b3e" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      </g>
    );
  });
  return (
    <g>
      {/* bank */}
      <path d={`M -2500 ${SHORE_Y} Q 200 ${SHORE_Y - 26} 540 ${SHORE_Y - 10} Q 900 ${SHORE_Y + 8} 3500 ${SHORE_Y - 20} L 3500 3200 L -2500 3200 Z`} fill="url(#pondBank)" stroke={INK} strokeWidth={SW} />
      <path d={`M -2500 ${SHORE_Y + 14} Q 200 ${SHORE_Y - 10} 540 ${SHORE_Y + 6} Q 900 ${SHORE_Y + 22} 3500 ${SHORE_Y - 4}`} stroke="#5e5034" strokeWidth={10} opacity={0.35} fill="none" />
      {Array.from({length: 40}).map((_, i) => {
        const x = -200 + i * 40 + rnd(i) * 18, y = SHORE_Y + 60 + Math.abs(rnd(i + 3)) * 900;
        return <path key={i} d={`M ${x} ${y} l -8 -26 M ${x} ${y} l 2 -32 M ${x} ${y} l 10 -24`} stroke="#5f7a3e" strokeWidth={5} strokeLinecap="round" />;
      })}
      {/* ghat: side walls, steps */}
      <path d={`M ${cx - farHalf - 26} ${farY - 6} L ${cx - nearHalf - 46} ${nearY + 6} L ${cx + nearHalf + 46} ${nearY + 6} L ${cx + farHalf + 26} ${farY - 6} Z`} fill="#b0664a" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      {steps}
      {/* water lapping over the last step */}
      <path d={`M ${cx - farHalf - 20} ${farY + 2} Q ${cx} ${farY - 10} ${cx + farHalf + 20} ${farY + 2}`} stroke="#d6e6e8" strokeWidth={6} fill="none" opacity={0.8} />
      {/* mug left by Kuddus, half hidden behind the right pillar */}
      {mug && mug.o > 0 && <g transform={`translate(${mug.x} ${mug.y}) rotate(${mug.rot})`} opacity={mug.o}><Mug s={0.62} /></g>}
      {/* pillars at the water end */}
      {PILLARS.map((px, i) => (
        <g key={i} transform={`translate(${px} ${farY + 18})`}>
          <rect x={-34} y={-190} width={68} height={190} fill="#b9694b" stroke={INK} strokeWidth={SW} />
          <g>{brickRows(-34, 34, -190, 0, 22, `p${i}`)}</g>
          <rect x={-44} y={-212} width={88} height={26} rx={4} fill="#d39a78" stroke={INK} strokeWidth={SW} />
          <path d="M -30 -212 Q 0 -246 30 -212 Z" fill="#c9845e" stroke={INK} strokeWidth={4} />
        </g>
      ))}
    </g>
  );
};

/** Plastic bathing mug (origin at its base). */
export const Mug: React.FC<{s?: number}> = ({s = 1}) => (
  <g transform={`scale(${s})`}>
    <path d="M -42 -96 L 42 -96 L 36 0 L -36 0 Z" fill="#3d9be0" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M 40 -80 Q 84 -78 80 -48 Q 76 -24 38 -24" stroke={INK} strokeWidth={16} fill="none" strokeLinecap="round" />
    <path d="M 40 -80 Q 84 -78 80 -48 Q 76 -24 38 -24" stroke="#3d9be0" strokeWidth={8} fill="none" strokeLinecap="round" />
    <ellipse cx={0} cy={-96} rx={42} ry={10} fill="#2f7ab5" stroke={INK} strokeWidth={4} />
    <rect x={-28} y={-86} width={8} height={70} rx={4} fill="#fff" opacity={0.4} />
  </g>
);

/** Bushes beside the ghat (where the brick lands); `rustle` 0..1 shakes them. */
export const Bush: React.FC<{x: number; y: number; s?: number; rustle?: number; f: number}> = ({x, y, s = 1, rustle = 0, f}) => {
  const r = rustle * Math.sin(f * 1.3) * 6;
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${r} 0 0)`}>
      {[[-70, -40, 60], [0, -70, 78], [72, -38, 58], [-30, -16, 54], [40, -14, 52]].map(([cx, cy, rr], i) => (
        <circle key={i} cx={cx} cy={cy} r={rr} fill={i % 2 ? '#4f7a43' : '#5f8a4c'} stroke={INK} strokeWidth={SW} />
      ))}
      {[[-40, -70], [30, -96], [70, -50], [-80, -30]].map(([lx, ly], i) => <path key={i} d={`M ${lx} ${ly} q 10 -10 20 0`} stroke="#86b06a" strokeWidth={5} fill="none" strokeLinecap="round" />)}
    </g>
  );
};

/** Banana tree, origin at the base of the trunk. */
export const Banana: React.FC<{x: number; y: number; s?: number; f: number}> = ({x, y, s = 1, f}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -22 0 L -16 -360 L 16 -360 L 22 0 Z" fill="#8aa05a" stroke={INK} strokeWidth={SW} />
    <path d="M -8 -40 L -6 -330 M 8 -60 L 6 -300" stroke="#6e8444" strokeWidth={4} />
    {[[-150, -24], [-110, 10], [-60, -8], [-20, 14], [20, -10], [60, 6]].map(([a, d], i) => {
      const sway = Math.sin(f * 0.03 + i) * 3;
      return (
        <g key={i} transform={`translate(0 -350) rotate(${a + sway})`}>
          <path d={`M 0 0 Q 120 ${-40 + d} 260 ${10 + d} Q 130 ${30 + d} 0 8 Z`} fill={i % 2 ? '#6fa24e' : '#82b55c'} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          <path d={`M 0 4 Q 130 ${-6 + d} 258 ${10 + d}`} stroke="#4f7a36" strokeWidth={3} fill="none" />
        </g>
      );
    })}
  </g>
);

/** Two ducks; `flee` 0..1 sends them flapping off to the upper right. */
export const Ducks: React.FC<{f: number; flee?: number}> = ({f, flee = 0}) => (
  <g>
    {[[840, 760, 0], [930, 792, 1]].map(([x, y, i]) => {
      const bob = Math.sin(f * 0.07 + i * 2) * 3;
      const fx = x + flee * (420 + i * 80), fy = y + bob - flee * (520 + i * 60) + Math.sin(flee * 3) * 30;
      const flap = flee > 0 ? Math.sin(f * 0.9 + i) * 30 : 0;
      return (
        <g key={i} transform={`translate(${fx} ${fy}) scale(${0.8 + i * 0.1})`} opacity={clamp(1.4 - flee, 0, 1)}>
          {flee === 0 && <ellipse cx={0} cy={14} rx={46} ry={8} fill="#5f8790" opacity={0.6} />}
          <ellipse cx={0} cy={0} rx={38} ry={20} fill="#f4f1e8" stroke={INK} strokeWidth={4} />
          <path d={`M -6 -6 Q -30 ${-30 - flap} -48 ${-14 - flap * 0.6}`} stroke={INK} strokeWidth={4} fill="#e7e2d4" />
          <circle cx={30} cy={-22} r={14} fill="#f4f1e8" stroke={INK} strokeWidth={4} />
          <path d="M 42 -24 L 60 -20 L 42 -14 Z" fill="#e8973a" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          <circle cx={34} cy={-25} r={2.6} fill={INK} />
        </g>
      );
    })}
  </g>
);

/** Expanding ripple rings on the water, centred at (x, y); k 0..1 is the age. */
export const Ripples: React.FC<{x: number; y: number; k: number; n?: number; big?: number}> = ({x, y, k, n = 4, big = 1}) => (
  <g>
    {Array.from({length: n}).map((_, i) => {
      const a = clamp(k * 1.25 - i * 0.18, 0, 1);
      if (a <= 0) return null;
      const r = (60 + 420 * a) * big;
      return (
        <g key={i} opacity={Math.min(1, (1 - a) * 1.6)}>
          <ellipse cx={x} cy={y + 5} rx={r} ry={r * 0.22} fill="none" stroke="#3f6670" strokeWidth={10 * (1 - a) + 4} opacity={0.5} />
          <ellipse cx={x} cy={y} rx={r} ry={r * 0.22} fill="none" stroke="#f4fbfc" strokeWidth={12 * (1 - a) + 4} />
        </g>
      );
    })}
  </g>
);
