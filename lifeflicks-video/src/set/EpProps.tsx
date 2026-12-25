import React from 'react';
import {INK} from '../characters/specs';
import {FONT} from '../ui/fonts';
import {rnd} from '../lib/anim';

const SW = 5;

/** Wet tea leaf, centred on its middle. */
export const Leaf: React.FC<{s?: number; rot?: number; wet?: number}> = ({s = 1, rot = -18, wet = 1}) => (
  <g transform={`rotate(${rot}) scale(${s})`}>
    <path d="M -34 0 C -20 -20 18 -22 36 0 C 18 20 -20 20 -34 0 Z" fill="#4f5a2a" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <path d="M -30 0 Q 0 -3 34 0" stroke="#2f3616" strokeWidth={3} fill="none" />
    <path d="M -10 -1 L -2 -10 M 6 -1 L 14 -9 M -6 1 L 2 9 M 10 1 L 18 8" stroke="#2f3616" strokeWidth={2} />
    {wet > 0 && <path d="M -18 -8 Q -6 -14 8 -12" stroke="#fff" strokeWidth={3} opacity={0.45 * wet} fill="none" strokeLinecap="round" />}
  </g>
);

/** Tea stain + brown drip running from the forehead down the nose (head-local coords, R = head radius). */
export const TeaDrip: React.FC<{R: number; f: number; on?: number}> = ({R, f, on = 1}) => {
  if (on <= 0) return null;
  const cyc = (f % 70) / 70; // drop slides down, then resets
  const y0 = -R * 0.28, y1 = R * 0.36;
  const dy = y0 + (y1 - y0) * Math.min(1, cyc * 1.15);
  return (
    <g opacity={on}>
      <ellipse cx={R * 0.06} cy={-R * 0.4} rx={R * 0.26} ry={R * 0.1} fill="#7a4a22" opacity={0.35} />
      <path d={`M ${R * 0.1} ${y0} Q ${R * 0.16} ${(y0 + dy) / 2} ${R * 0.12} ${dy}`} stroke="#7a4a22" strokeWidth={R * 0.06} strokeLinecap="round" fill="none" opacity={0.75} />
      <path d={`M ${R * 0.12} ${dy - 4} q -9 16 0 22 q 9 -6 0 -22 z`} fill="#8a5426" stroke={INK} strokeWidth={2.5} opacity={cyc < 0.92 ? 1 : 0} />
    </g>
  );
};

/** Wet hair: dark gloss streaks and drops falling from the fringe (head-local coords). */
export const WetHair: React.FC<{R: number; f: number}> = ({R, f}) => (
  <g>
    <path d={`M ${-R * 0.6} ${-R * 0.78} Q ${-R * 0.1} ${-R * 1.05} ${R * 0.5} ${-R * 0.82}`} stroke="#bfe3ff" strokeWidth={7} opacity={0.55} fill="none" strokeLinecap="round" />
    <path d={`M ${-R * 0.35} ${-R * 0.62} Q ${R * 0.05} ${-R * 0.74} ${R * 0.35} ${-R * 0.64}`} stroke="#bfe3ff" strokeWidth={4} opacity={0.35} fill="none" strokeLinecap="round" />
    {[[-0.92, 0], [0.95, 17], [-0.7, 33], [0.75, 49]].map(([k, ph], i) => {
      const t = ((f + ph * 1.3) % 48) / 48;
      return (
        <path key={i} d="M 0 -9 q -7 12 0 16 q 7 -4 0 -16 z" fill="#9fdcff" stroke={INK} strokeWidth={2.5}
          transform={`translate(${k * R} ${-R * 0.25 + t * R * 1.1})`} opacity={t < 0.85 ? 1 : 0} />
      );
    })}
  </g>
);

/** Breath vapour puffing from the mouth in the cold (head-local coords). */
export const Breath: React.FC<{R: number; f: number; amt: number; dir?: 1 | -1}> = ({R, f, amt, dir = 1}) => {
  if (amt <= 0.02) return null;
  return (
    <g opacity={Math.min(0.75, amt)}>
      {[0, 1, 2].map((i) => {
        const t = ((f + i * 14) % 42) / 42;
        return <circle key={i} cx={dir * (R * 0.18 + t * R * 1.25)} cy={R * 0.66 + t * R * 0.05} r={R * (0.06 + t * 0.2)} fill="#f4f8fb" opacity={(1 - t) * Math.min(1, t * 4)} />;
      })}
    </g>
  );
};

/** Knitted muffler (body coords, origin at feet). */
export const Muffler: React.FC<{R: number; neckY: number}> = ({R, neckY}) => (
  <g>
    <defs>
      <pattern id="knit" width="22" height="22" patternUnits="userSpaceOnUse">
        <rect width="22" height="22" fill="#2f6fb3" />
        <rect y="13" width="22" height="7" fill="#f3efe4" />
      </pattern>
    </defs>
    <path d={`M ${-R * 0.42} ${neckY + 4} L ${-R * 0.6} ${neckY + R * 1.5} L ${-R * 0.2} ${neckY + R * 1.52} L ${-R * 0.12} ${neckY + 30} Z`} fill="url(#knit)" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
    {[-0.56, -0.44, -0.32, -0.22].map((k, i) => <path key={i} d={`M ${k * R} ${neckY + R * 1.5} l ${-2} 16`} stroke="#2f6fb3" strokeWidth={6} strokeLinecap="round" />)}
    <rect x={-R * 0.66} y={neckY - 18} width={R * 1.32} height={46} rx={22} fill="url(#knit)" stroke={INK} strokeWidth={SW} />
  </g>
);

/** Steel cup-wash bucket. `empty` shows dry tea grounds and one leaf at the bottom. */
export const Bucket: React.FC<{x: number; y: number; s?: number; top?: boolean; shadow?: boolean}> = ({x, y, s = 1, top = false, shadow = true}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {shadow && <ellipse cx={0} cy={6} rx={92} ry={16} fill="#000" opacity={0.18} />}
    <path d="M -80 -130 L 80 -130 L 62 0 L -62 0 Z" fill="url(#tin)" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
    <path d="M -76 -92 L 76 -92 M -70 -46 L 70 -46" stroke="#5f6f78" strokeWidth={4} opacity={0.6} />
    <ellipse cx={0} cy={-130} rx={80} ry={top ? 30 : 18} fill="#6d7d86" stroke={INK} strokeWidth={SW} />
    {top && (
      <g>
        <ellipse cx={0} cy={-124} rx={66} ry={22} fill="#56636b" />
        {Array.from({length: 26}).map((_, i) => (
          <circle key={i} cx={rnd(i) * 44} cy={-122 + rnd(i + 40) * 12} r={3 + (i % 3)} fill="#3a2414" />
        ))}
        <g transform="translate(12 -122)"><Leaf s={0.7} rot={14} /></g>
      </g>
    )}
    <path d="M -80 -128 Q 0 -230 80 -128" stroke="#5f6f78" strokeWidth={6} fill="none" />
  </g>
);

/** Plastic drinking-water jug, origin at its base centre. */
export const Jug: React.FC<{tilt?: number; s?: number}> = ({tilt = 0, s = 1}) => (
  <g transform={`scale(${s}) rotate(${tilt} 0 -60)`}>
    <path d="M -38 0 L -44 -100 Q -44 -118 -26 -122 L 30 -122 Q 44 -118 44 -100 L 38 0 Z" fill="#7cc3e6" fillOpacity={0.85} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
    <path d="M -36 -60 L 36 -60 L 34 -4 L -34 -4 Z" fill="#4ea4d4" opacity={0.6} />
    <path d="M 30 -122 L 58 -132 L 48 -116 Z" fill="#7cc3e6" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <path d="M -44 -104 Q -78 -96 -72 -60 Q -68 -36 -40 -34" stroke={INK} strokeWidth={14} fill="none" strokeLinecap="round" />
    <path d="M -44 -104 Q -78 -96 -72 -60 Q -68 -36 -40 -34" stroke="#7cc3e6" strokeWidth={7} fill="none" strokeLinecap="round" />
    <rect x={-24} y={-110} width={8} height={90} rx={4} fill="#fff" opacity={0.45} />
  </g>
);

/** Notice board with the stall's winter rule. `proof` 0..1 writes "(প্রমাণ সহ)" in chalk (the twist for পর্ব ২). */
export const RuleBoard: React.FC<{x: number; y: number; s?: number; proof?: number}> = ({x, y, s = 1, proof = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -120 -150 L 0 -210 L 120 -150" stroke="#3a2a1e" strokeWidth={4} fill="none" />
    <circle cx={0} cy={-210} r={7} fill="#c9a23a" stroke={INK} strokeWidth={3} />
    <rect x={-190} y={-150} width={380} height={330} rx={14} fill="#7a4e2c" stroke={INK} strokeWidth={SW} />
    <rect x={-174} y={-134} width={348} height={298} rx={8} fill="#24443a" stroke={INK} strokeWidth={4} />
    <text x={-150} y={-90} fontFamily={FONT} fontWeight={700} fontSize={40} fill="#f6e7a6">নিয়ম:</text>
    <text x={0} y={-22} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={46} fill="#ffffff">ঠান্ডা পানিতে গোসল</text>
    <text x={0} y={56} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={50} fill="#f3c94a">= ৭ দিন চা ফ্রি</text>
    {proof > 0 && (
      <g>
        <defs><clipPath id="proofClip"><rect x={-160} y={80} width={320 * proof} height={80} /></clipPath></defs>
        <g clipPath="url(#proofClip)" transform="rotate(-4 0 125)">
          <text x={0} y={140} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={54} fill="#ffffff" opacity={0.95}>(প্রমাণ সহ)</text>
          <path d="M -120 152 Q 0 166 120 150" stroke="#ff7b6b" strokeWidth={6} fill="none" strokeLinecap="round" />
        </g>
      </g>
    )}
  </g>
);

/** Chalk stick held in a hand. */
export const Chalk: React.FC = () => <rect x={-6} y={-34} width={12} height={34} rx={4} fill="#f6f4ee" stroke={INK} strokeWidth={3} transform="rotate(-30)" />;

/** Water stream from the jug lip to the glass. */
export const Stream: React.FC<{x1: number; y1: number; x2: number; y2: number; f: number; on: number}> = ({x1, y1, x2, y2, f, on}) => {
  if (on <= 0) return null;
  const w = 9 * on;
  const midX = (x1 + x2) / 2 + 6 * Math.sin(f * 0.6);
  return (
    <g>
      <path d={`M ${x1} ${y1} Q ${midX} ${(y1 + y2) / 2} ${x2} ${y2}`} stroke="#8fd3f2" strokeWidth={w} fill="none" strokeLinecap="round" opacity={0.9} />
      <path d={`M ${x1} ${y1} Q ${midX} ${(y1 + y2) / 2} ${x2} ${y2}`} stroke="#fff" strokeWidth={w * 0.3} fill="none" opacity={0.6} />
    </g>
  );
};

/** Glass of plain cold water (no tea), origin at its base. `level` 0..1. */
export const WaterGlass: React.FC<{level?: number; s?: number; leaf?: number}> = ({level = 0.8, s = 1, leaf = 0}) => (
  <g transform={`scale(${s})`}>
    <path d="M -30 -92 L 30 -92 L 24 0 L -24 0 Z" fill="#e6f6fb" fillOpacity={0.45} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
    {level > 0 && <path d={`M ${-24 - 6 * level} ${-90 * level} L ${24 + 6 * level} ${-90 * level} L 24 -2 L -24 -2 Z`} fill="#a9def4" opacity={0.8} />}
    {leaf > 0 && <g transform={`translate(4 ${-90 * level + 6})`} opacity={leaf}><Leaf s={0.45} rot={8} /></g>}
    <rect x={-20} y={-84} width={6} height={74} rx={3} fill="#fff" opacity={0.55} />
  </g>
);

/** Two pinching fingers (Nuru Mama's) seen in the close-up, coming in from screen-right. */
export const Fingers: React.FC<{x: number; y: number; s?: number; rot?: number; leaf?: boolean}> = ({x, y, s = 1, rot = 0, leaf}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    {/* forearm with rolled yellow sleeve */}
    <rect x={10} y={-40} width={420} height={92} rx={46} fill="#c98a5a" stroke={INK} strokeWidth={7} />
    <rect x={250} y={-56} width={260} height={124} rx={40} fill="#e7b43c" stroke={INK} strokeWidth={7} />
    <rect x={250} y={-56} width={42} height={124} rx={14} fill="#c48f22" stroke={INK} strokeWidth={6} />
    {/* hand */}
    <circle cx={10} cy={6} r={62} fill="#c98a5a" stroke={INK} strokeWidth={7} />
    {/* index + thumb pinch */}
    <rect x={-96} y={-30} width={110} height={36} rx={18} fill="#c98a5a" stroke={INK} strokeWidth={6} />
    <rect x={-84} y={14} width={98} height={34} rx={17} fill="#c98a5a" stroke={INK} strokeWidth={6} />
    {leaf && <g transform="translate(-112 8)"><Leaf s={1.5} rot={-70} /></g>}
  </g>
);
