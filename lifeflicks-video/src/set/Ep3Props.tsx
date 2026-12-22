import React from 'react';
import {INK} from '../characters/specs';
import {FONT} from '../ui/fonts';
import {clamp, lerp, pop, rnd} from '../lib/anim';
import {Brick} from './Ep2Props';

const SW = 5;
const bump = (x: number, c: number, w: number) => Math.exp(-((x - c) ** 2) / (2 * w * w));

/** Recording as a bar wave: a big splash, a gap, then a small one. `k` 0..1 = playhead (bars behind it light up). */
export const SplashWave: React.FC<{x: number; y: number; w: number; h: number; k: number; f: number; color?: string; dim?: string}> = ({x, y, w, h, k, f, color = '#ffffff', dim = 'rgba(255,255,255,0.22)'}) => {
  const n = 46;
  return (
    <g transform={`translate(${x} ${y})`}>
      {Array.from({length: n}).map((_, i) => {
        const p = i / (n - 1);
        const a = 0.05 + bump(p, 0.17, 0.045) * 1 + bump(p, 0.24, 0.07) * 0.35 + bump(p, 0.74, 0.04) * 0.42;
        const near = clamp(1 - Math.abs(k - p) * 9, 0, 1);
        const bh = h * clamp(a * (0.78 + 0.22 * Math.abs(rnd(i))), 0.04, 1) * (1 + near * 0.14 * Math.sin(f * 0.9 + i));
        return <rect key={i} x={p * w - w / 2 - w / n / 3} y={-bh / 2} width={w / n * 0.62} height={bh} rx={w / n * 0.3} fill={p <= k ? color : dim} />;
      })}
    </g>
  );
};

/** Pouring as a line: hot = slow and thick, cold = quick and thin. This is what sound-off viewers read. */
export const PourWave: React.FC<{x: number; y: number; w: number; kind: 'hot' | 'cold'; k: number; f: number; amp?: number}> = ({x, y, w, kind, k, f, amp = 1}) => {
  const hot = kind === 'hot';
  const pts = Array.from({length: 181}).map((_, i) => {
    const p = i / 180;
    const e = Math.sin(Math.PI * p) ** 0.6;
    const ph = f * (hot ? 0.16 : 0.42);
    const v = hot ? Math.sin(p * 26 - ph) * 74 + Math.sin(p * 11 - ph * 0.6) * 26 : Math.sin(p * 120 - ph) * 42 + Math.sin(p * 74 + ph) * 18;
    return `${i ? 'L' : 'M'} ${(p - 0.5) * w} ${v * e * amp}`;
  }).join(' ');
  return (
    <g transform={`translate(${x} ${y})`} opacity={k}>
      <path d={pts} fill="none" stroke={hot ? '#ff8a4c' : '#7fd0f5'} strokeWidth={hot ? 26 : 8} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};

/** Nusrat's thumb over the lens: a soft pink edge in the corner of a black picture. */
export const LensThumb: React.FC<{id: string}> = ({id}) => (
  <g>
    <defs>
      <filter id={`tb-${id}`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={46} /></filter>
      <radialGradient id={`tg-${id}`} cx="0.4" cy="0.4" r="0.6"><stop offset="0" stopColor="#f0b39d" /><stop offset="1" stopColor="#b8735e" /></radialGradient>
    </defs>
    <ellipse cx={1150} cy={1800} rx={420} ry={340} fill={`url(#tg-${id})`} filter={`url(#tb-${id})`} opacity={0.85} />
  </g>
);

/** Phone playing the black clip, origin at its centre. `scream` shakes a little "আআ!" out of it. */
export const ClipPhone: React.FC<{s?: number; rot?: number; ui?: boolean; back?: boolean}> = ({s = 1, rot = 0, ui = false, back = false}) => (
  <g transform={`rotate(${rot}) scale(${s})`}>
    <rect x={-52} y={-100} width={104} height={200} rx={16} fill="#5b606a" stroke={INK} strokeWidth={SW} />
    {back ? (
      <g>
        <rect x={-34} y={-84} width={38} height={54} rx={10} fill="#3a3e46" stroke="#111" strokeWidth={3} />
        <circle cx={-15} cy={-69} r={9} fill="#11141a" stroke="#777" strokeWidth={3} />
        <circle cx={-15} cy={-45} r={9} fill="#11141a" stroke="#777" strokeWidth={3} />
      </g>
    ) : (
      <g>
        <clipPath id="clipPhoneScr"><rect x={-45} y={-92} width={90} height={184} rx={10} /></clipPath>
        <g clipPath="url(#clipPhoneScr)">
          <rect x={-45} y={-92} width={90} height={184} fill="#050506" />
          <ellipse cx={46} cy={84} rx={34} ry={28} fill="#d99a84" opacity={0.95} />
          <ellipse cx={40} cy={78} rx={20} ry={16} fill="#f0b39d" opacity={0.6} />
          <path d="M -45 40 L 24 -92 L 40 -92 L -45 66 Z" fill="#fff" opacity={0.06} />
          {ui && (
            <g fontFamily={FONT} fontWeight={700} fill="#fff">
              <rect x={-38} y={-84} width={76} height={15} rx={7.5} fill="#2f8f5b" />
              <text x={0} y={-73} textAnchor="middle" fontSize={9.5}>আপলোড ১০০%</text>
              <text x={0} y={-46} textAnchor="middle" fontSize={14} fill="#f6c638">১০ লাখ ভিউ</text>
            </g>
          )}
        </g>
      </g>
    )}
  </g>
);

const hem = (x0: number, x1: number, y: number) => {
  let d = ''; const n = 5;
  for (let i = 1; i <= n; i++) { const a = lerp(x0, x1, (i - 0.5) / n), b = lerp(x0, x1, i / n); d += ` Q ${a} ${y + (i % 2 ? 16 : -6)} ${b} ${y}`; }
  return d;
};

/** Blankets wrapped round Kuddus (body coords). `n` layers, innermost first; `bottom` = hem height. */
export const Blankets: React.FC<{n: number; sw: number; shoulderY: number; bottom: number; f: number; skin: string; fist?: boolean}> = ({n, sw, shoulderY, bottom, f, skin, fist = true}) => {
  const L = [
    {c: '#3f78b8', d: '#2f5f96', a: '#a9cdf0'},
    {c: '#c84a40', d: '#a23a32', a: '#f2c0a8'},
    {c: '#8d7a4e', d: '#75643e', a: '#e6d5a2'},
  ].slice(0, n);
  const sh = rnd(Math.floor(f / 3)) * 1.6;
  return (
    <g transform={`translate(${sh} 0)`}>
      {L.map((c, i) => {
        const g = i * 13, half = sw / 2 + 16 + g, low = bottom + (n - 1 - i) * 26, nk = 34 + i * 15;
        const ny = shoulderY - 22 + i * 15;
        return (
          <g key={i}>
            <path d={`M ${-nk} ${ny} C ${-half * 0.8} ${ny + 2} ${-half - 4} ${shoulderY + 24} ${-half - 14} ${shoulderY + 130} L ${-half - 34} ${low}${hem(-half - 34, half + 34, low)} L ${half + 14} ${shoulderY + 130} C ${half + 4} ${shoulderY + 24} ${half * 0.8} ${ny + 2} ${nk} ${ny} Q 0 ${ny + 44} ${-nk} ${ny} Z`}
              fill={c.c} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
            <path d={`M ${-half - 24} ${low - 46} Q 0 ${low - 26} ${half + 24} ${low - 46}`} stroke={c.a} strokeWidth={9} fill="none" opacity={0.85} />
            <path d={`M ${-half - 20} ${low - 70} Q 0 ${low - 50} ${half + 20} ${low - 70}`} stroke={c.a} strokeWidth={4} fill="none" opacity={0.7} />
            {i === n - 1 && (
              <g>
                <path d={`M 6 ${ny + 24} Q 34 ${(ny + low) / 2} 14 ${low + 4}`} stroke={INK} strokeWidth={SW} fill="none" />
                <path d={`M ${-half * 0.6} ${shoulderY + 90} q 16 90 -8 170 M ${half * 0.66} ${shoulderY + 90} q -14 90 8 170`} stroke={c.d} strokeWidth={6} fill="none" strokeLinecap="round" />
              </g>
            )}
          </g>
        );
      })}
      {fist && <g><circle cx={12} cy={shoulderY + 78} r={30} fill={skin} stroke={INK} strokeWidth={SW} /><path d={`M -4 ${shoulderY + 72} q 10 -8 18 0 M 6 ${shoulderY + 88} q 10 -8 18 0`} stroke={INK} strokeWidth={3.5} fill="none" strokeLinecap="round" /></g>}
    </g>
  );
};

/** A blanket dropping to the floor in a heap (k 0..1), origin where it lands. */
export const FallenBlanket: React.FC<{k: number}> = ({k}) => (
  <g transform={`translate(0 ${lerp(-420, 0, k * k)}) scale(${lerp(0.8, 1.05, k)} ${lerp(1.5, 1, k)})`}>
    <path d="M -120 6 Q -130 -40 -70 -46 Q -40 -80 10 -58 Q 60 -84 92 -46 Q 138 -36 124 6 Q 0 26 -120 6 Z" fill="#8d7a4e" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
    <path d="M -84 -20 Q -30 -44 10 -22 M 24 -34 Q 60 -46 92 -18" stroke="#e6d5a2" strokeWidth={7} fill="none" strokeLinecap="round" />
  </g>
);

const GamPat: React.FC<{id: string}> = ({id}) => (
  <defs><pattern id={id} width="26" height="26" patternUnits="userSpaceOnUse"><rect width="26" height="26" fill="#c93a3a" /><rect width="26" height="7" y="9" fill="#f6efe2" opacity={0.85} /><rect width="7" height="26" x="9" fill="#f6efe2" opacity={0.55} /></pattern></defs>
);

/** The wet gamcha on Habib chacha's shoulder, dripping in every shot from the start (body coords). */
export const WetGamcha: React.FC<{sw: number; shoulderY: number; H: number; f: number; drop: number}> = ({sw, shoulderY, H, f, drop}) => (
  <g>
    <GamPat id="wetGam" />
    <path d={`M ${sw * 0.06} ${shoulderY + 2} Q ${sw * 0.24} ${shoulderY - 20} ${sw * 0.47} ${shoulderY - 2} L ${sw * 0.52} ${shoulderY + H * 0.26} L ${sw * 0.16} ${shoulderY + H * 0.28} Z`} fill="url(#wetGam)" stroke={INK} strokeWidth={SW - 1} strokeLinejoin="round" />
    <path d={`M ${sw * 0.18} ${shoulderY + H * 0.275} l 0 12 M ${sw * 0.28} ${shoulderY + H * 0.27} l 0 12 M ${sw * 0.38} ${shoulderY + H * 0.265} l 0 12 M ${sw * 0.48} ${shoulderY + H * 0.26} l 0 12`} stroke="#f6efe2" strokeWidth={5} strokeLinecap="round" />
    {[0, 1, 2].map((i) => {
      const t = ((f + i * 23) % 70) / 70;
      return <path key={i} d="M 0 -11 q -8 14 0 19 q 8 -5 0 -19 z" fill="#8fd3f7" stroke={INK} strokeWidth={2.5} opacity={t < 0.9 ? 1 : 0}
        transform={`translate(${sw * (0.2 + i * 0.13)} ${lerp(shoulderY + H * 0.3, drop, t * t)})`} />;
    })}
  </g>
);

/** The same gamcha twisted between two hands, water running out (world coords). */
export const WrungGamcha: React.FC<{x1: number; x2: number; y: number; ground: number; f: number; on: number}> = ({x1, x2, y, ground, f, on}) => {
  const n = 8, w = x2 - x1, tw = Math.sin(f * 0.16) * 5;
  return (
    <g>
      {on > 0 && Array.from({length: 9}).map((_, i) => {
        const t = ((f * 1.6 + i * 9) % 34) / 34, x = lerp(x1 + 26, x2 - 26, (i + 0.5) / 9);
        return <path key={i} d="M 0 -16 q -8 22 0 30 q 8 -8 0 -30 z" fill="#8fd3f7" stroke={INK} strokeWidth={2.5} transform={`translate(${x} ${lerp(y + 26, ground, t * t)})`} opacity={on} />;
      })}
      {on > 0 && <path d={`M ${lerp(x1, x2, 0.3)} ${y + 18} Q ${lerp(x1, x2, 0.48)} ${y + 60} ${lerp(x1, x2, 0.47)} ${ground} L ${lerp(x1, x2, 0.55)} ${ground} Q ${lerp(x1, x2, 0.52)} ${y + 60} ${lerp(x1, x2, 0.7)} ${y + 18} Z`} fill="#a9def4" opacity={0.8 * on} stroke={INK} strokeWidth={3} />}
      <path d={`M ${x1 - 52} ${y - 16} q -34 10 -24 46 l 30 -6 z`} fill="#c93a3a" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d={`M ${x2 + 52} ${y - 16} q 34 10 24 46 l -30 -6 z`} fill="#c93a3a" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <rect x={x1 - 40} y={y - 21} width={w + 80} height={42} rx={20} fill="#c93a3a" stroke={INK} strokeWidth={SW} />
      {Array.from({length: n}).map((_, i) => { const x = x1 - 10 + (w + 20) * (i / (n - 1)); return <path key={i} d={`M ${x - 13 + tw} ${y + 19} L ${x + 13 + tw} ${y - 19}`} stroke={i % 2 ? '#f6efe2' : '#8e2424'} strokeWidth={i % 2 ? 8 : 5} />; })}
    </g>
  );
};

/** Shut eyelids over the drawn eyes (head-local, R = head radius). */
export const ShutEyes: React.FC<{R: number; skin: string; brow?: string; tight?: boolean}> = ({R, skin, tight}) => (
  <g>
    {[-1, 1].map((s) => (
      <g key={s} transform={`translate(${s * R * 0.37} ${R * 0.0})`}>
        <ellipse rx={R * 0.27} ry={R * 0.25} fill={skin} />
        <path d={tight ? `M ${-R * 0.18} ${-R * 0.06} L ${R * 0.12 * -s} ${R * 0.03} L ${-R * 0.18} ${R * 0.12}` : `M ${-R * 0.2} ${R * 0.03} Q 0 ${R * 0.17} ${R * 0.2} ${R * 0.03}`} stroke={INK} strokeWidth={R * 0.055} fill="none" strokeLinecap="round" strokeLinejoin="round" transform={tight && s === 1 ? 'scale(-1 1)' : undefined} />
      </g>
    ))}
  </g>
);

/** Numbered glass on the counter, origin at its base. */
export const NumGlass: React.FC<{n: string; level?: number; steam?: number; f: number; s?: number; tea?: boolean}> = ({n, level = 0.8, steam = 0, f, s = 1, tea}) => (
  <g transform={`scale(${s})`}>
    <path d="M -36 -104 L 36 -104 L 29 0 L -29 0 Z" fill="#e6f6fb" fillOpacity={0.55} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    {level > 0 && <path d={`M ${-29 - 6 * level} ${-98 * level} L ${29 + 6 * level} ${-98 * level} L 28 -3 L -28 -3 Z`} fill={tea ? '#b8672c' : '#9ed8f2'} opacity={0.9} />}
    <rect x={-25} y={-94} width={7} height={82} rx={3} fill="#fff" opacity={0.6} />
    {n && <g transform="translate(2 -38)"><circle r={23} fill="#fffdf6" stroke={INK} strokeWidth={4} /><text y={12} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={36} fill="#2b1d16">{n}</text></g>}
    {steam > 0 && [0, 1, 2].map((i) => {
      const t = ((f * 0.6 + i * 34) % 100) / 100;
      return <path key={i} d={`M ${-16 + i * 16} ${-114 - t * 80} q -12 -16 0 -32 q 12 -16 0 -32`} stroke="#fff" strokeWidth={8} fill="none" opacity={(1 - t) * steam * 0.9} strokeLinecap="round" />;
    })}
  </g>
);

/** Small steel tea kettle in Mama's hand; `tilt` pours to the left. Origin at the handle. */
export const HandKettle: React.FC<{tilt: number; s?: number}> = ({tilt, s = 1}) => (
  <g transform={`rotate(${-tilt}) scale(${s})`}>
    <path d="M -44 40 Q -52 -2 0 -10 Q 52 -2 44 40 Q 60 104 0 106 Q -60 104 -44 40 Z" transform="translate(0 28)" fill="#c9cfd4" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
    <path d="M -46 84 Q -84 78 -98 40" stroke={INK} strokeWidth={24} fill="none" strokeLinecap="round" />
    <path d="M -46 84 Q -84 78 -98 40" stroke="#b6bcc2" strokeWidth={14} fill="none" strokeLinecap="round" />
    <path d="M -36 24 Q 0 -34 36 24" stroke={INK} strokeWidth={11} fill="none" />
    <ellipse cx={0} cy={20} rx={26} ry={8} fill="#9aa1a8" stroke={INK} strokeWidth={4} />
    <path d="M -24 60 Q -30 86 -18 110" stroke="#fff" strokeWidth={7} opacity={0.6} fill="none" strokeLinecap="round" />
  </g>
);

/** Pond floor: the brick lies there. It does not get up. Full-screen insert. */
export const PondFloor: React.FC<{u: number; f: number}> = ({u, f}) => {
  const fall = clamp(u / 0.55, 0, 1), landed = u > 0.55;
  const by = lerp(420, 1335, fall * fall);
  const look = clamp((u - 0.75) / 0.4, 0, 1);
  return (
    <g>
      <defs><linearGradient id="deep" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#7fb9c4" /><stop offset="0.5" stopColor="#3f8796" /><stop offset="1" stopColor="#1f5563" /></linearGradient></defs>
      <rect width={1080} height={1920} fill="url(#deep)" />
      {[150, 430, 760].map((x, i) => <path key={i} d={`M ${x} 0 L ${x + 170} 0 L ${x + 20 + i * 30} 1500 L ${x - 150} 1500 Z`} fill="#fff" opacity={0.07} />)}
      <path d="M 0 1420 Q 280 1360 560 1400 Q 840 1440 1080 1380 L 1080 1920 L 0 1920 Z" fill="#6d5a3d" stroke={INK} strokeWidth={7} />
      {[[130, 1410], [900, 1405], [980, 1420], [230, 1395]].map(([x, y], i) => <path key={i} d={`M ${x} ${y} q ${Math.sin(f * 0.05 + i) * 26} -90 ${Math.sin(f * 0.05 + i) * 40} -${190 + i * 24}`} stroke="#4f8a4a" strokeWidth={18} fill="none" strokeLinecap="round" />)}
      {landed && [-1, 1].map((d) => { const t = clamp((u - 0.55) / 0.7, 0, 1); return <ellipse key={d} cx={540 + d * (90 + 120 * t)} cy={1370} rx={70 * (0.4 + t)} ry={30 * (0.4 + t)} fill="#a08a63" opacity={(1 - t) * 0.8} />; })}
      <g transform={`translate(540 ${by}) rotate(${lerp(-30, -4, fall)})`}><Brick s={3} /></g>
      {[0, 1, 2, 3].map((i) => { const t = (u * 0.7 + i * 0.27) % 1; return <circle key={i} cx={540 + rnd(i) * 80 + Math.sin(u * 5 + i) * 14} cy={1260 - t * 700} r={12 + i * 4} fill="none" stroke="#dff3f8" strokeWidth={5} opacity={1 - t} />; })}
      {/* a passing fish stops to look */}
      <g transform={`translate(${lerp(1240, 850, look)} ${1130 + Math.sin(f * 0.08) * 10}) scale(1.5)`}>
        <path d="M 60 0 L 116 -38 L 108 0 L 116 38 Z" fill="#d98a3a" stroke={INK} strokeWidth={4} strokeLinejoin="round" transform={`rotate(${Math.sin(f * 0.25) * 8} 60 0)`} />
        <ellipse rx={78} ry={44} fill="#efa24a" stroke={INK} strokeWidth={4.5} />
        <path d="M 4 -30 q 26 30 0 60 M 30 -28 q 22 28 0 56" stroke="#c9782a" strokeWidth={4} fill="none" />
        <circle cx={-42} cy={-8} r={14} fill="#fff" stroke={INK} strokeWidth={3.5} /><circle cx={-47} cy={-2} r={6} fill={INK} />
        <path d="M -76 10 q 10 8 18 2" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
      </g>
    </g>
  );
};

/** Paper note pinned on the board's corner; `k` writes the line. */
export const TeaserNote: React.FC<{x: number; y: number; k: number; s?: number}> = ({x, y, k, s = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(-5) scale(${s})`}>
    <rect x={-128} y={-34} width={256} height={68} rx={6} fill="#fdf3cf" stroke={INK} strokeWidth={4} />
    <circle cx={0} cy={-26} r={6} fill="#d9473d" stroke={INK} strokeWidth={2.5} />
    <defs><clipPath id="teaserClip"><rect x={-124} y={-30} width={248 * k} height={64} /></clipPath></defs>
    <text clipPath="url(#teaserClip)" x={0} y={16} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={27} fill="#b8302c">নতুন অফার আসছে...</text>
  </g>
);

export const popK = (u: number, at: number, d = 12) => pop(u * 60, at * 60, d);
