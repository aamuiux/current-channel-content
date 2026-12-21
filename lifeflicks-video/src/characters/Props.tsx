import React from 'react';
import {INK} from './specs';
import {FONT} from '../ui/fonts';

/** Props are drawn with the hand at (0,0) */
export const Flask: React.FC<{s?: number; face?: 'none' | 'sad'}> = ({s = 1, face = 'none'}) => (
  <g transform={`scale(${s})`}>
    <g transform="translate(40 -30)">
      <rect x={-62} y={-250} width={124} height={470} rx={40} fill="#d63a35" stroke={INK} strokeWidth={6} />
      <rect x={-62} y={-250} width={124} height={470} rx={40} fill="url(#flaskShine)" />
      <rect x={-50} y={-300} width={100} height={60} rx={14} fill="#8f8f96" stroke={INK} strokeWidth={6} />
      <rect x={-38} y={-330} width={76} height={36} rx={10} fill="#2b2b30" stroke={INK} strokeWidth={6} />
      <rect x={-62} y={150} width={124} height={34} fill="#b02c28" stroke={INK} strokeWidth={5} />
      <rect x={-40} y={-200} width={14} height={300} rx={7} fill="#fff" opacity={0.35} />
      <path d="M 62 -160 Q 120 -150 110 -40 Q 104 20 62 30" stroke={INK} strokeWidth={16} fill="none" />
      <path d="M 62 -160 Q 120 -150 110 -40 Q 104 20 62 30" stroke="#8f8f96" strokeWidth={8} fill="none" />
      {[-120, -40, 40].map((y) => <path key={y} d={`M -50 ${y} q 50 18 100 0`} stroke="#f6d36a" strokeWidth={6} fill="none" />)}
    </g>
  </g>
);

export const Purse: React.FC<{s?: number; shake?: number}> = ({s = 1, shake = 0}) => (
  <g transform={`scale(${s}) rotate(${shake})`}>
    <path d="M -44 -10 Q -50 50 0 54 Q 50 50 44 -10 Z" fill="#7a5a9e" stroke={INK} strokeWidth={5} />
    <path d="M -46 -14 Q 0 -30 46 -14" stroke={INK} strokeWidth={8} fill="none" />
    <circle cx={-16} cy={-24} r={8} fill="#e9c44a" stroke={INK} strokeWidth={3} />
    <circle cx={16} cy={-24} r={8} fill="#e9c44a" stroke={INK} strokeWidth={3} />
    <text x={0} y={34} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={30} fill="#f6e3a6">৳</text>
  </g>
);

export const Cup: React.FC<{s?: number; steam?: number; f?: number; full?: number; tag?: string}> = ({s = 1, steam = 0, f = 0, full = 0.85, tag}) => (
  <g transform={`scale(${s})`}>
    <g transform="translate(0 20)">
      <path d="M -24 -60 L 24 -60 L 19 0 L -19 0 Z" fill="#eaf6f7" fillOpacity={0.6} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
      {full > 0 && <path d={`M ${-23 + 4 * (1 - full)} ${-56 * full} L ${23 - 4 * (1 - full)} ${-56 * full} L 19 -2 L -19 -2 Z`} fill="#b8672c" />}
      <rect x={-16} y={-54} width={6} height={44} rx={3} fill="#fff" opacity={0.7} />
      {tag && (
        <g transform="translate(26 -40) rotate(12)">
          <rect x={0} y={-16} width={110} height={34} rx={8} fill="#fff6d8" stroke={INK} strokeWidth={3} />
          <text x={55} y={9} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={20} fill="#b8302c">{tag}</text>
        </g>
      )}
      {steam > 0 && [0, 1].map((i) => {
        const t = ((f * 0.5 + i * 50) % 100) / 100;
        return <path key={i} d={`M ${-6 + i * 12} ${-70 - t * 60} q -10 -14 0 -28 q 10 -14 0 -28`} stroke="#fff" strokeWidth={6} fill="none" opacity={(1 - t) * steam * 0.85} strokeLinecap="round" />;
      })}
    </g>
  </g>
);

export const Stick: React.FC<{s?: number}> = ({s = 1}) => (
  <g transform={`scale(${s})`}>
    <path d="M -2 -40 Q -2 -70 24 -70 Q 44 -70 44 -50" stroke={INK} strokeWidth={18} fill="none" strokeLinecap="round" />
    <path d="M -2 -40 Q -2 -70 24 -70 Q 44 -70 44 -50" stroke="#8a5a32" strokeWidth={10} fill="none" strokeLinecap="round" />
    <rect x={-9} y={-44} width={18} height={420} rx={8} fill="#8a5a32" stroke={INK} strokeWidth={5} />
  </g>
);

export const Hammer: React.FC<{s?: number}> = ({s = 1}) => (
  <g transform={`scale(${s}) rotate(-90)`}>
    <rect x={-8} y={-110} width={16} height={130} rx={6} fill="#a8703f" stroke={INK} strokeWidth={4} />
    <rect x={-40} y={-140} width={80} height={36} rx={6} fill="#8e979e" stroke={INK} strokeWidth={4} />
  </g>
);

export const Broom: React.FC<{s?: number}> = ({s = 1}) => (
  <g transform={`scale(${s})`}>
    <rect x={-7} y={-60} width={14} height={300} rx={6} fill="#c9a25e" stroke={INK} strokeWidth={4} />
    <path d="M -40 240 L 40 240 L 60 330 L -60 330 Z" fill="#e3c77a" stroke={INK} strokeWidth={4} />
    {[-40, -20, 0, 20, 40].map((x) => <line key={x} x1={x * 0.7} y1={250} x2={x * 1.2} y2={325} stroke="#b9994e" strokeWidth={3} />)}
  </g>
);

export const Notepad: React.FC<{s?: number}> = ({s = 1}) => (
  <g transform={`scale(${s}) rotate(-8)`}>
    <rect x={-40} y={-70} width={80} height={100} rx={6} fill="#fffaf0" stroke={INK} strokeWidth={4} />
    {[-40, -20, 0].map((y) => <line key={y} x1={-28} y1={y} x2={28} y2={y} stroke="#8fb3d9" strokeWidth={3} />)}
  </g>
);

export const Biscuit: React.FC<{x?: number; y?: number; s?: number}> = ({x = 0, y = 0, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-40} y={-26} width={80} height={52} rx={10} fill="#e0a95a" stroke={INK} strokeWidth={4} />
    {[[-20, -8], [0, -8], [20, -8], [-10, 10], [10, 10]].map(([cx, cy], i) => <circle key={i} cx={cx} cy={cy} r={3.5} fill="#a8692a" />)}
  </g>
);

export const Newspaper: React.FC<{s?: number}> = ({s = 1}) => (
  <g transform={`scale(${s})`}>
    <rect x={-90} y={-70} width={180} height={120} fill="#f2efe6" stroke={INK} strokeWidth={4} />
    <rect x={-78} y={-58} width={80} height={16} fill="#555" />
    {[-30, -14, 2, 18, 34].map((y) => <line key={y} x1={-78} y1={y} x2={78} y2={y} stroke="#999" strokeWidth={4} />)}
  </g>
);

export const Wallet: React.FC<{s?: number; empty?: boolean}> = ({s = 1, empty = true}) => (
  <g transform={`scale(${s})`}>
    <rect x={-60} y={-40} width={120} height={80} rx={12} fill="#6b4226" stroke={INK} strokeWidth={5} />
    <rect x={-60} y={-40} width={120} height={30} rx={10} fill="#83522f" stroke={INK} strokeWidth={4} />
    {!empty && <rect x={-40} y={-60} width={80} height={30} fill="#7fc28a" stroke={INK} strokeWidth={3} />}
  </g>
);

export const FlaskDefs: React.FC = () => (
  <defs>
    <linearGradient id="flaskShine" x1="0" x2="1">
      <stop offset="0" stopColor="#fff" stopOpacity="0.15" />
      <stop offset="0.6" stopColor="#000" stopOpacity="0" />
      <stop offset="1" stopColor="#000" stopOpacity="0.22" />
    </linearGradient>
  </defs>
);

/** big black umbrella. open: 0 closed (folded, pointing down) .. 1 fully open (canopy above hand) */
export const Umbrella: React.FC<{open: number; s?: number; patched?: boolean; tilt?: number; shaftLen?: number}> = ({open, s = 1, patched, tilt = 0, shaftLen = 330}) => {
  if (open < 0.05) {
    // folded umbrella hanging from hand (hook at hand)
    return (
      <g transform={`scale(${s}) rotate(${tilt})`}>
        <path d="M 0 0 Q -26 0 -26 -26" stroke={INK} strokeWidth={12} fill="none" strokeLinecap="round" />
        <path d="M 0 0 Q -26 0 -26 -26" stroke="#6b4226" strokeWidth={6} fill="none" strokeLinecap="round" />
        <path d="M -8 10 L 8 10 L 18 300 L 0 340 L -18 300 Z" fill="#1d1d24" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d="M -4 40 L 6 290" stroke="#3a3a46" strokeWidth={4} />
        {patched && <rect x={-10} y={140} width={18} height={26} fill="#4a3f3a" stroke="#8a7a6a" strokeWidth={2} strokeDasharray="3 3" />}
        <rect x={-3} y={340} width={6} height={22} fill="#c9cfd4" stroke={INK} strokeWidth={2} />
      </g>
    );
  }
  const w = 40 + 330 * open;
  const h = 60 + 120 * open;
  const top = -shaftLen;
  const n = 6;
  let scallop = `M ${-w} ${top}`;
  for (let i = 0; i < n; i++) {
    const x0 = -w + (2 * w * i) / n;
    const x1 = -w + (2 * w * (i + 1)) / n;
    scallop += ` Q ${(x0 + x1) / 2} ${top - 26 * open} ${x1} ${top}`;
  }
  return (
    <g transform={`scale(${s}) rotate(${tilt})`}>
      <path d="M 0 0 Q -26 0 -26 -26" stroke={INK} strokeWidth={12} fill="none" strokeLinecap="round" transform="scale(-1 -1)" />
      <path d="M 0 0 Q -26 0 -26 -26" stroke="#6b4226" strokeWidth={6} fill="none" strokeLinecap="round" transform="scale(-1 -1)" />
      <line x1={0} y1={0} x2={0} y2={top - h} stroke={INK} strokeWidth={9} />
      <line x1={0} y1={0} x2={0} y2={top - h} stroke="#9aa1a8" strokeWidth={4} />
      <path d={scallop + ` L ${w} ${top} Q ${w * 0.9} ${top - h * 1.05} 0 ${top - h} Q ${-w * 0.9} ${top - h * 1.05} ${-w} ${top} Z`} fill="#1d1d24" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {[-0.66, -0.33, 0, 0.33, 0.66].map((k) => <path key={k} d={`M ${k * w} ${top - 4} Q ${k * w * 0.6} ${top - h * 0.8} 0 ${top - h}`} stroke="#3a3a48" strokeWidth={4} fill="none" />)}
      <path d={`M ${-w * 0.7} ${top - h * 0.55} Q ${-w * 0.4} ${top - h * 0.95} 0 ${top - h * 0.98}`} stroke="#fff" strokeWidth={6} opacity={0.18} fill="none" />
      {patched && (
        <g>
          <rect x={-w * 0.5} y={top - h * 0.6} width={46} height={34} fill="#4a3f3a" stroke="#9a8a78" strokeWidth={3} strokeDasharray="5 4" transform={`rotate(-12 ${-w * 0.5} ${top - h * 0.6})`} />
          <rect x={w * 0.28} y={top - h * 0.45} width={38} height={30} fill="#3c3a46" stroke="#9a8a78" strokeWidth={3} strokeDasharray="5 4" transform={`rotate(10 ${w * 0.28} ${top - h * 0.45})`} />
        </g>
      )}
      <circle cx={0} cy={top - h - 10} r={8} fill="#9aa1a8" stroke={INK} strokeWidth={3} />
    </g>
  );
};

export const Briefcase: React.FC<{s?: number}> = ({s = 1}) => (
  <g transform={`scale(${s})`}>
    <path d="M -24 -10 L -24 -26 L 24 -26 L 24 -10" stroke={INK} strokeWidth={7} fill="none" />
    <rect x={-70} y={-10} width={140} height={100} rx={12} fill="#6b3a22" stroke={INK} strokeWidth={5} />
    <rect x={-8} y={20} width={16} height={14} fill="#d6b24a" stroke={INK} strokeWidth={3} />
  </g>
);

export const Tiffin: React.FC<{s?: number; open?: boolean}> = ({s = 1, open}) => (
  <g transform={`scale(${s})`}>
    <rect x={-50} y={-50} width={100} height={60} rx={10} fill="#c9cfd4" stroke={INK} strokeWidth={5} />
    {open ? <ellipse cx={0} cy={-50} rx={46} ry={12} fill="#f3e2b4" stroke={INK} strokeWidth={4} /> : <rect x={-54} y={-62} width={108} height={16} rx={6} fill="#aab2b8" stroke={INK} strokeWidth={4} />}
    {open && [-20, -6, 8, 22, -12, 14].map((x, i) => <ellipse key={i} cx={x} cy={-54 - (i % 2) * 6} rx={6} ry={4} fill="#fff6dc" stroke="#c8a96a" strokeWidth={1.5} />)}
  </g>
);

export const SmallBook: React.FC<{s?: number}> = ({s = 1}) => (
  <g transform={`scale(${s}) rotate(-8)`}>
    <rect x={-34} y={-46} width={68} height={86} rx={6} fill="#3d6fb5" stroke={INK} strokeWidth={4} />
    <rect x={-26} y={-38} width={52} height={70} rx={4} fill="#fffaf0" />
    {[-24, -10, 4, 18].map((y) => <line key={y} x1={-20} y1={y} x2={20} y2={y} stroke="#8fb3d9" strokeWidth={3} />)}
  </g>
);
