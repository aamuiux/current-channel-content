import React from 'react';
import {INK} from '../characters/specs';
import {FONT} from '../ui/fonts';
import {rnd, clamp, lerp} from '../lib/anim';
import {Mug} from './Pond';

const SW = 5;

/** Brick (origin at its centre). */
export const Brick: React.FC<{s?: number; rot?: number}> = ({s = 1, rot = 0}) => (
  <g transform={`rotate(${rot}) scale(${s})`}>
    <rect x={-46} y={-22} width={92} height={44} rx={6} fill="#b8573c" stroke={INK} strokeWidth={SW} />
    <rect x={-46} y={-22} width={92} height={12} rx={5} fill="#cf7354" />
    {[[-24, 4], [10, -2], [28, 10], [-6, 12]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={3} fill="#8a3a26" />)}
  </g>
);

/** The brick tucked into the waist fold: a lungi-coloured bump with the brick's corner peeking out (body coords). */
export const BrickBulge: React.FC<{y: number; color: string; accent: string; k?: number}> = ({y, color, accent, k = 1}) => (
  <g transform={`translate(34 ${y}) scale(${k})`}>
    <path d="M -58 -6 Q -50 -44 0 -46 Q 50 -44 58 -6 Q 0 10 -58 -6 Z" fill={color} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
    <path d="M -46 -20 Q 0 -30 46 -20" stroke={accent} strokeWidth={6} fill="none" />
    <rect x={10} y={-56} width={42} height={24} rx={4} fill="#b8573c" stroke={INK} strokeWidth={4} transform="rotate(-12 30 -44)" />
  </g>
);

type Screen = 'live' | 'black' | 'upload' | 'back';

/** Smartphone, origin at its centre. `screen` picks what is on it; 'back' shows the camera side. */
export const Phone: React.FC<{s?: number; rot?: number; screen?: Screen; f?: number; flipK?: number}> = ({s = 1, rot = 0, screen = 'back', f = 0, flipK = 1}) => (
  <g transform={`rotate(${rot}) scale(${s * flipK} ${s})`}>
    <rect x={-52} y={-100} width={104} height={200} rx={18} fill="#5b606a" stroke={INK} strokeWidth={SW} />
    <rect x={-46} y={-94} width={92} height={188} rx={14} fill="none" stroke="#8a909a" strokeWidth={3} />
    {screen === 'back' && (
      <g>
        <rect x={-30} y={-80} width={36} height={52} rx={10} fill="#3a3e46" stroke="#111" strokeWidth={3} />
        <circle cx={-12} cy={-66} r={9} fill="#11141a" stroke="#555" strokeWidth={3} />
        <circle cx={-12} cy={-42} r={9} fill="#11141a" stroke="#555" strokeWidth={3} />
        <rect x={-40} y={20} width={20} height={60} rx={8} fill="#fff" opacity={0.08} />
      </g>
    )}
    {screen !== 'back' && (
      <g>
        <rect x={-44} y={-90} width={88} height={180} rx={12} fill={screen === 'black' ? '#050506' : '#9fb9c0'} />
        {screen === 'live' && (
          <g>
            <rect x={-44} y={-90} width={88} height={70} rx={12} fill="#c9d8de" />
            <rect x={-44} y={-26} width={88} height={60} fill="#6f98a6" />
            <rect x={-44} y={34} width={88} height={56} rx={12} fill="#a29069" />
            <rect x={-8} y={-14} width={16} height={30} rx={6} fill="#f1eee6" />
            <circle cx={0} cy={-22} r={9} fill="#c08355" />
            <circle cx={-14} cy={52} r={18} fill="#d65f7a" />
          </g>
        )}
        {screen === 'upload' && (
          <g>
            <rect x={-36} y={-20} width={72} height={10} rx={5} fill="#fff" opacity={0.6} />
            <rect x={-36} y={-20} width={71} height={10} rx={5} fill="#e2483c" />
          </g>
        )}
        {screen === 'black' && <path d="M -44 40 L 30 -90 L 44 -90 L -30 50 Z" fill="#ffffff" opacity={0.08} />}
        {screen !== 'upload' && (
          <g>
            <rect x={-38} y={-82} width={26} height={12} rx={3} fill="#e2483c" />
            <text x={-25} y={-72.5} textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight={700} fontSize={9} fill="#fff">LIVE</text>
          </g>
        )}
        {screen === 'live' && <circle cx={30} cy={60 - ((f * 1.3) % 60)} r={5} fill="#ff5a7a" opacity={0.85} />}
      </g>
    )}
  </g>
);

/** Thumb raised over a closed fist, drawn at a hand (hand-local coords). */
export const ThumbUp: React.FC<{skin: string; s?: number}> = ({skin, s = 1}) => (
  <g transform={`scale(${s})`}>
    <rect x={-10} y={-62} width={22} height={46} rx={11} fill={skin} stroke={INK} strokeWidth={SW} />
  </g>
);

/** Hand cupped behind the ear (head-local coords). */
export const EarCup: React.FC<{R: number; skin: string; side?: 1 | -1}> = ({R, skin, side = 1}) => (
  <g transform={`translate(${side * R * 1.02} ${R * 0.05})`}>
    <path d={`M 0 -40 Q ${side * 44} -34 ${side * 40} 14 Q ${side * 30} 40 0 34`} fill={skin} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
    <path d={`M ${side * 30} 30 L ${side * 70} 140`} stroke={INK} strokeWidth={34} strokeLinecap="round" />
    <path d={`M ${side * 30} 30 L ${side * 70} 140`} stroke={skin} strokeWidth={24} strokeLinecap="round" />
  </g>
);

/** Chain wrapped round the kettle and a padlock (world coords: kettle at the stall's (870, 1222)). */
export const KettleChain: React.FC<{x?: number; y?: number}> = ({x = 870, y = 1222}) => {
  const link = (cx: number, cy: number, a: number, i: number) => (
    <ellipse key={i} cx={cx} cy={cy} rx={11} ry={6.5} fill="none" stroke={INK} strokeWidth={8} transform={`rotate(${a} ${cx} ${cy})`} />
  );
  const linkIn = (cx: number, cy: number, a: number, i: number) => (
    <ellipse key={`i${i}`} cx={cx} cy={cy} rx={11} ry={6.5} fill="none" stroke="#c7ccd1" strokeWidth={4} transform={`rotate(${a} ${cx} ${cy})`} />
  );
  const path1 = Array.from({length: 9}).map((_, i) => ({x: x - 74 + i * 18, y: y - 160 + i * 9, a: 27 + (i % 2) * 60}));
  const path2 = Array.from({length: 9}).map((_, i) => ({x: x - 74 + i * 18, y: y - 88 - i * 9, a: -27 + (i % 2) * 60}));
  return (
    <g>
      {[...path1, ...path2].map((p, i) => link(p.x, p.y, p.a, i))}
      {[...path1, ...path2].map((p, i) => linkIn(p.x, p.y, p.a, i))}
      <g transform={`translate(${x - 4} ${y - 104})`}>
        <path d="M -16 -8 L -16 -26 Q -16 -44 0 -44 Q 16 -44 16 -26 L 16 -8" stroke={INK} strokeWidth={9} fill="none" />
        <path d="M -16 -8 L -16 -26 Q -16 -44 0 -44 Q 16 -44 16 -26 L 16 -8" stroke="#b9bfc5" strokeWidth={4} fill="none" />
        <rect x={-26} y={-10} width={52} height={42} rx={8} fill="#d8a93a" stroke={INK} strokeWidth={SW} />
        <circle cx={0} cy={8} r={5} fill={INK} />
        <rect x={-2} y={8} width={4} height={12} fill={INK} />
      </g>
    </g>
  );
};

/** Puddle under a dripping person; k grows it. */
export const Puddle: React.FC<{x: number; y: number; k: number; w?: number}> = ({x, y, k, w = 1}) => (
  <g>
    <ellipse cx={x} cy={y} rx={150 * w * k} ry={26 * k} fill="#8fc6df" opacity={0.75} stroke={INK} strokeWidth={4 * clamp(k, 0, 1)} />
    <ellipse cx={x - 30 * w * k} cy={y - 6 * k} rx={50 * w * k} ry={7 * k} fill="#d6eef8" opacity={0.7} />
  </g>
);

/** Water drops running off a soaked body (body coords, origin at feet). */
export const BodyDrips: React.FC<{H: number; f: number; w: number}> = ({H, f, w}) => (
  <g>
    {Array.from({length: 9}).map((_, i) => {
      const t = ((f * (1.4 + (i % 3) * 0.3) + i * 23) % 60) / 60;
      const x = rnd(i + 2) * w * 0.55;
      const y0 = -H * (0.3 + 0.5 * Math.abs(rnd(i + 11)));
      return <path key={i} d="M 0 -9 q -7 12 0 16 q 7 -4 0 -16 z" fill="#9fdcff" stroke={INK} strokeWidth={2.5} transform={`translate(${x} ${lerp(y0, -10, t)})`} opacity={t < 0.9 ? 1 : 0} />;
    })}
  </g>
);

/** Spray of droplets (tea or water) flying from (0,0) along angle `dir` (deg, 0 = right, -90 = up). k 0..1 = age. */
export const Spray: React.FC<{k: number; dir: number; spread?: number; n?: number; len?: number; color?: string; seed?: number}> = ({k, dir, spread = 50, n = 18, len = 260, color = '#b8672c', seed = 0}) => {
  if (k <= 0 || k >= 1) return null;
  return (
    <g>
      {Array.from({length: n}).map((_, i) => {
        const a = ((dir + rnd(i + seed) * spread) * Math.PI) / 180;
        const sp = len * (0.55 + 0.45 * Math.abs(rnd(i * 3 + seed)));
        const x = Math.cos(a) * sp * k, y = Math.sin(a) * sp * k + 260 * k * k;
        const r = (7 + 6 * Math.abs(rnd(i + 40 + seed))) * (1 - k * 0.5);
        return <circle key={i} cx={x} cy={y} r={r} fill={color} stroke={INK} strokeWidth={2.5} opacity={1 - k * k} />;
      })}
    </g>
  );
};

/** Twinkle star for greedy eyes (head-local). */
export const Sparkle: React.FC<{x: number; y: number; s: number; f: number}> = ({x, y, s, f}) => {
  const k = s * (0.75 + 0.25 * Math.sin(f * 0.5));
  return <path d="M 0 -30 L 7 -7 L 30 0 L 7 7 L 0 30 L -7 7 L -30 0 L -7 -7 Z" fill="#fff6b0" stroke={INK} strokeWidth={3} transform={`translate(${x} ${y}) scale(${k})`} />;
};

/** Mini drawings for the thought bubble (each fits roughly a 200x170 box centred at 0,0). */
export const PanelBlackCam: React.FC = () => (
  <g>
    <rect x={-60} y={-80} width={120} height={160} rx={14} fill="#22252b" stroke={INK} strokeWidth={5} />
    <rect x={-50} y={-70} width={100} height={140} rx={8} fill="#050506" />
    <circle cx={40} cy={44} r={40} fill="#e7a08a" stroke={INK} strokeWidth={5} />
    <path d="M 26 30 q 14 -8 26 0 M 22 42 q 18 -8 34 0" stroke="#c97c66" strokeWidth={3} fill="none" />
  </g>
);
export const PanelBrick: React.FC<{k: number}> = ({k}) => (
  <g>
    <rect x={-90} y={10} width={180} height={60} rx={10} fill="#6f98a6" stroke={INK} strokeWidth={5} />
    <g transform={`translate(${lerp(-60, 10, k)} ${lerp(-60, 22, k * k)})`}><Brick s={0.6} rot={lerp(-20, 40, k)} /></g>
    {k > 0.85 && [0, 1, 2, 3, 4].map((i) => <circle key={i} cx={10 + (i - 2) * 22} cy={10 - 20 - Math.abs(i - 2) * -6} r={8} fill="#a9def4" stroke={INK} strokeWidth={3} />)}
    {k > 0.85 && <text x={0} y={-56} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={40} fill="#3d9be0" stroke={INK} strokeWidth={6} paintOrder="stroke">ঝপাস!</text>}
  </g>
);
export const PanelMug: React.FC<{k: number; skin: string}> = ({k, skin}) => (
  <g>
    <circle cx={0} cy={30} r={56} fill={skin} stroke={INK} strokeWidth={5} />
    <path d="M -46 6 Q 0 -40 46 6 Q 30 -10 0 -8 Q -30 -10 -46 6 Z" fill="#141010" />
    <path d="M -22 40 Q 0 58 24 40" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
    <path d="M -28 18 l 14 -4 M 14 14 l 14 4" stroke={INK} strokeWidth={5} strokeLinecap="round" />
    <g transform={`translate(30 -64) rotate(${lerp(0, -120, k)})`}><Mug s={0.5} /></g>
    {k > 0.5 && [0, 1, 2, 3].map((i) => <circle key={i} cx={-16 + i * 12} cy={-28 + (i % 2) * 12} r={6} fill="#a9def4" stroke={INK} strokeWidth={2.5} />)}
  </g>
);

/** Kuddus dreaming of himself on TV (thought-bubble icon). */
export const PanelTV: React.FC<{f: number}> = ({f}) => (
  <g>
    <rect x={-96} y={-70} width={192} height={140} rx={16} fill="#7a4e2c" stroke={INK} strokeWidth={5} />
    <rect x={-80} y={-56} width={150} height={112} rx={8} fill="#cfe6f2" stroke={INK} strokeWidth={4} />
    <circle cx={-5} cy={-8} r={30} fill="#c08355" stroke={INK} strokeWidth={4} />
    <path d="M -34 -16 Q -5 -50 24 -16 Q 6 -28 -5 -26 Q -18 -28 -34 -16 Z" fill="#141010" />
    <path d="M -16 4 Q -5 14 8 4" stroke={INK} strokeWidth={4} fill="none" />
    <rect x={-40} y={24} width={70} height={30} rx={8} fill="#f1eee6" stroke={INK} strokeWidth={3} />
    {[0, 1, 2].map((i) => <path key={i} d="M 0 -12 L 4 -4 L 12 -3 L 6 3 L 8 12 L 0 7 L -8 12 L -6 3 L -12 -3 L -4 -4 Z" fill="#f3c94a" stroke={INK} strokeWidth={2} transform={`translate(${-60 + i * 55} ${-80 - Math.abs(Math.sin(f * 0.2 + i)) * 10})`} />)}
    <circle cx={80} cy={40} r={6} fill="#e2483c" />
    <circle cx={80} cy={20} r={6} fill="#47b26b" />
  </g>
);
