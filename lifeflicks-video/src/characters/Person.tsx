import React from 'react';
import {INK, Spec} from './specs';
import {blink as blinkFn, breathe, clamp} from '../lib/anim';

export type Expr =
  | 'neutral' | 'happy' | 'laugh' | 'smug' | 'annoyed' | 'angry' | 'surprised'
  | 'sad' | 'warm' | 'confused' | 'pleading' | 'shy' | 'worried' | 'yawn' | 'deadpan' | 'shocked';

export type Arm = [number, number]; // [shoulder deg outward, elbow deg inward]

export type PersonProps = {
  spec: Spec;
  x: number;
  y: number;
  scale?: number;
  frame: number;
  expr?: Expr;
  talk?: number;
  look?: [number, number];
  turn?: number; // -1..1 head turn (positive = facing screen-right)
  tilt?: number;
  lArm?: Arm; // screen-left arm
  rArm?: Arm; // screen-right arm
  lHold?: React.ReactNode;
  rHold?: React.ReactNode;
  walk?: number | null; // walk phase radians
  sweat?: number;
  blush?: number;
  tear?: number;
  seed?: number;
  flip?: boolean;
  lean?: number; // body lean degrees
  squash?: number; // extra vertical squash for reactions
  noLegs?: boolean;
  sit?: boolean;
  redNose?: boolean;
  redEyes?: number;
  hideR?: boolean;
  phoneEar?: -1 | 1; // arm bent with phone at that side's ear
  hideL?: boolean;
  headExtra?: React.ReactNode; // drawn on top of the head, in head-local coords (origin = face centre)
  faceExtra?: React.ReactNode; // drawn above the face but under the front hair
  bodyExtra?: React.ReactNode; // drawn over the torso, under the arms
};

type ExprP = {lid: number; lidTilt: number; brow: number; browDy: number; browAsym?: number; curve: number; openBase: number; es: number; closed?: boolean; lower?: boolean; pupil?: number; smirk?: number; sleepy?: boolean};
const EXPR: Record<Expr, ExprP> = {
  neutral: {lid: 0.12, lidTilt: 0, brow: 0, browDy: 0, curve: 0.25, openBase: 0, es: 1},
  happy: {lid: 0.12, lidTilt: 0, brow: -4, browDy: -6, curve: 1, openBase: 0, es: 1.02, lower: true},
  laugh: {lid: 0, lidTilt: 0, brow: -6, browDy: -10, curve: 1, openBase: 0.65, es: 1, closed: true},
  smug: {lid: 0.5, lidTilt: 0, brow: 6, browDy: 0, browAsym: -14, curve: 0.5, openBase: 0, es: 1, smirk: 1},
  annoyed: {lid: 0.45, lidTilt: -4, brow: 22, browDy: 6, curve: -0.55, openBase: 0, es: 1},
  angry: {lid: 0.28, lidTilt: -14, brow: 34, browDy: 12, curve: -1, openBase: 0.25, es: 1.05},
  surprised: {lid: 0, lidTilt: 0, brow: -6, browDy: -22, curve: 0, openBase: 0.45, es: 1.18, pupil: 0.75},
  sad: {lid: 0.32, lidTilt: 14, brow: -20, browDy: -4, curve: -0.7, openBase: 0, es: 1, pupil: 1.1},
  warm: {lid: 0.3, lidTilt: 0, brow: -8, browDy: -4, curve: 0.85, openBase: 0, es: 1, lower: true},
  confused: {lid: 0.15, lidTilt: 0, brow: 0, browDy: -8, browAsym: 30, curve: -0.3, openBase: 0, es: 1.06},
  pleading: {lid: 0.05, lidTilt: 10, brow: -18, browDy: -8, curve: -0.2, openBase: 0, es: 1.12, pupil: 1.3},
  shy: {lid: 0.3, lidTilt: 6, brow: -10, browDy: -2, curve: 0.6, openBase: 0, es: 1, lower: true},
  worried: {lid: 0.15, lidTilt: 10, brow: -18, browDy: -8, curve: -0.45, openBase: 0, es: 1.05},
  yawn: {lid: 0, lidTilt: 0, brow: -12, browDy: -10, curve: 0, openBase: 1, es: 1, closed: true, sleepy: true},
  deadpan: {lid: 0.55, lidTilt: 0, brow: 6, browDy: 3, browAsym: -10, curve: 0.15, openBase: 0, es: 1, smirk: 0},
  shocked: {lid: 0, lidTilt: 0, brow: -12, browDy: -32, curve: -0.3, openBase: 0.85, es: 1.38, pupil: 0.55},
};

const Defs: React.FC<{s: Spec}> = ({s}) => (
  <defs>
    <radialGradient id={`face-${s.id}`} cx="0.36" cy="0.3" r="0.85">
      <stop offset="0" stopColor={s.skin} />
      <stop offset="0.6" stopColor={s.skin} />
      <stop offset="1" stopColor={s.skinShade} />
    </radialGradient>
    <linearGradient id={`top-${s.id}`} x1="0" x2="1" y1="0" y2="0.3">
      <stop offset="0" stopColor={s.topColor} />
      <stop offset="0.62" stopColor={s.topColor} />
      <stop offset="1" stopColor={s.topShade} />
    </linearGradient>
    <linearGradient id={`skinv-${s.id}`} x1="0" x2="1">
      <stop offset="0" stopColor={s.skin} />
      <stop offset="1" stopColor={s.skinShade} />
    </linearGradient>
    {s.top === 'tshirt' && s.topAccent !== s.topColor && (
      <pattern id={`stripe-${s.id}`} width="40" height="44" patternUnits="userSpaceOnUse">
        <rect width="40" height="44" fill={s.topColor} />
        <rect y="26" width="40" height="14" fill={s.topAccent} />
      </pattern>
    )}
    {s.bottom === 'lungi' && (
      <pattern id={`check-${s.id}`} width="46" height="46" patternUnits="userSpaceOnUse">
        <rect width="46" height="46" fill={s.bottomColor} />
        <rect x="0" y="18" width="46" height="9" fill={s.bottomAccent} opacity="0.75" />
        <rect x="18" y="0" width="9" height="46" fill={s.bottomAccent} opacity="0.75" />
        <rect x="0" y="40" width="46" height="2" fill="#000" opacity="0.18" />
      </pattern>
    )}
  </defs>
);

const SW = 5.5; // ink width

const ArmShape: React.FC<{
  side: 1 | -1; s: Spec; arm: Arm; ua: number; fa: number; th: number; hold?: React.ReactNode; topFill: string;
}> = ({side, s, arm, ua, fa, th, hold, topFill}) => {
  const [a, e] = arm;
  // side -1 = screen-left; rotate so positive a moves outward
  const rot1 = side === -1 ? a : -a;
  const rot2 = side === -1 ? -e : e;
  const sleeveLen = s.sleeve === 'short' ? ua * 0.62 : s.sleeve === 'rolled' ? ua * 0.95 : ua + fa * 0.82;
  const cloth = s.top === 'tshirt' && s.topAccent !== s.topColor ? `url(#stripe-${s.id})` : topFill;
  const hr = th * 0.7;
  return (
    <g transform={`rotate(${rot1})`}>
      {/* upper arm skin */}
      <rect x={-th / 2} y={-th / 2} width={th} height={ua + th / 2} rx={th / 2} fill={s.skin} stroke={INK} strokeWidth={SW} />
      <g transform={`translate(0 ${ua}) rotate(${rot2})`}>
        <rect x={-th / 2 + 2} y={-th / 2} width={th - 4} height={fa + th / 2} rx={th / 2} fill={s.skin} stroke={INK} strokeWidth={SW} />
        {s.sleeve === 'long' && (
          <>
            <rect x={-th / 2 - 3} y={-th / 2} width={th + 6} height={fa * 0.82 + th / 2} rx={th / 2.2} fill={cloth} stroke={INK} strokeWidth={SW} />
            <rect x={-th / 2 - 3} y={fa * 0.72} width={th + 6} height={th * 0.32} rx={4} fill={s.topShade} stroke={INK} strokeWidth={SW - 1} />
          </>
        )}
        {/* hand */}
        <g transform={`translate(0 ${fa + 4})`}>
          <g transform={`rotate(${-(rot1 + rot2)})`}>
            {hold}
          </g>
          <circle r={hr} fill={s.skin} stroke={INK} strokeWidth={SW} />
          <ellipse cx={side * -hr * 0.55} cy={-hr * 0.2} rx={hr * 0.42} ry={hr * 0.3} fill={s.skin} stroke={INK} strokeWidth={SW - 1.5} />
        </g>
      </g>
      {/* sleeve upper */}
      <rect x={-th / 2 - 5} y={-th / 2 - 4} width={th + 10} height={Math.min(sleeveLen, ua) + th / 2 + 4} rx={th / 2} fill={cloth} stroke={INK} strokeWidth={SW} />
      {s.sleeve === 'rolled' && <rect x={-th / 2 - 6} y={ua * 0.78} width={th + 12} height={th * 0.36} rx={8} fill={s.topShade} stroke={INK} strokeWidth={SW - 1} />}
      {s.sleeve === 'short' && <path d={`M ${-th / 2 - 4} ${sleeveLen + th / 2 - 8} L ${th / 2 + 4} ${sleeveLen + th / 2 - 8}`} stroke={s.topShade} strokeWidth={6} opacity={0.6} />}
    </g>
  );
};

/** two-segment arm from shoulder to ear, phone in hand (drawn above head) */
const EarArm: React.FC<{side: 1 | -1; s: Spec; sx: number; sy: number; ex: number; ey: number; ua: number; fa: number; th: number; topFill: string}> = ({side, s, sx, sy, ex, ey, ua, fa, th, topFill}) => {
  const elx = sx + side * th * 0.55, ely = sy + ua * 0.8; // elbow tucked down at the side, forearm foreshortened up to the ear
  const seg = (x1: number, y1: number, x2: number, y2: number, w: number, fill: string, key: string) => {
    const L = Math.hypot(x2 - x1, y2 - y1); const r = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI - 90;
    return <rect key={key} x={-w / 2} y={-w / 2} width={w} height={L + w} rx={w / 2} fill={fill} stroke={INK} strokeWidth={SW} transform={`translate(${x1} ${y1}) rotate(${r})`} />;
  };
  const cloth = s.top === 'tshirt' && s.topAccent !== s.topColor ? `url(#stripe-${s.id})` : topFill;
  const long = s.sleeve === 'long';
  const hr = th * 0.7;
  const hx = elx + (ex - elx) * 0.94, hy = ely + (ey - ely) * 0.94;
  return (
    <g>
      {seg(elx, ely, hx, hy, th - 2, long ? cloth : s.skin, 'fa')}
      {seg(sx, sy, elx, ely, th + (s.sleeve === 'short' ? 0 : 6), s.sleeve === 'short' ? s.skin : cloth, 'ua')}
      {s.sleeve === 'short' && seg(sx, sy, sx + (elx - sx) * 0.55, sy + (ely - sy) * 0.55, th + 10, cloth, 'sl')}
      <g transform={`translate(${hx} ${hy}) rotate(${side * 8})`}>
        <rect x={-15} y={-50} width={30} height={92} rx={8} fill="#2b2b30" stroke={INK} strokeWidth={4} transform={`translate(${-side * 10} -8)`} />
        <circle r={hr} fill={s.skin} stroke={INK} strokeWidth={SW} />
        <ellipse cx={-side * hr * 0.5} cy={-hr * 0.3} rx={hr * 0.42} ry={hr * 0.3} fill={s.skin} stroke={INK} strokeWidth={SW - 1.5} />
      </g>
    </g>
  );
};

const Hair: React.FC<{s: Spec; R: number; front: boolean}> = ({s, R, front}) => {
  const c = s.hairColor;
  if (s.hair === 'curly') {
    const pts: [number, number, number][] = [];
    const n = 11;
    for (let i = 0; i < n; i++) {
      const ang = (196 + (148 * i) / (n - 1)) * (Math.PI / 180);
      pts.push([Math.cos(ang) * R * 0.9, Math.sin(ang) * R * 0.9 - R * 0.02, R * (i % 2 ? 0.27 : 0.3)]);
    }
    pts.push([-R * 0.95, -R * 0.05, R * 0.17], [R * 0.95, -R * 0.05, R * 0.17]);
    if (!front) return null;
    return (
      <g>
        {pts.map(([x, y, r], i) => <circle key={`o${i}`} cx={x} cy={y} r={r} fill={c} stroke={INK} strokeWidth={SW} />)}
        {pts.map(([x, y, r], i) => <circle key={`f${i}`} cx={x} cy={y} r={r - SW / 2} fill={c} />)}
        <ellipse cx={0} cy={-R * 0.78} rx={R * 0.75} ry={R * 0.22} fill={c} />
        {pts.map(([x, y, r], i) => i % 3 === 1 ? <path key={`g${i}`} d={`M ${x - r * 0.5} ${y - r * 0.1} q ${r * 0.4} ${-r * 0.5} ${r * 0.9} ${-r * 0.1}`} stroke={s.hairGrey} strokeWidth={5} fill="none" strokeLinecap="round" /> : null)}
      </g>
    );
  }
  if (s.hair === 'spiky') {
    if (!front) return null;
    let d = `M ${-R * 1.0} ${R * 0.05} `;
    const n = 9;
    for (let i = 0; i <= n; i++) {
      const ang = (190 + (160 * i) / n) * (Math.PI / 180);
      const rr = i % 2 === 0 ? R * 1.02 : R * 1.32;
      d += `L ${Math.cos(ang) * rr} ${Math.sin(ang) * rr - R * 0.08} `;
    }
    d += `L ${R * 1.0} ${R * 0.05} C ${R * 0.92} ${-R * 0.35} ${R * 0.5} ${-R * 0.5} ${R * 0.1} ${-R * 0.46} C ${-R * 0.3} ${-R * 0.42} ${-R * 0.7} ${-R * 0.5} ${-R * 1.0} ${R * 0.05} Z`;
    return <path d={d} fill={c} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />;
  }
  if (s.hair === 'combover') {
    if (!front) return null;
    return (
      <g>
        <path d={`M ${-R * 1.02} ${R * 0.1} C ${-R * 1.1} ${-R * 0.4} ${-R * 0.9} ${-R * 0.62} ${-R * 0.62} ${-R * 0.68} C ${-R * 0.7} ${-R * 0.4} ${-R * 0.82} ${-R * 0.1} ${-R * 0.82} ${R * 0.12} Z`} fill={c} stroke={INK} strokeWidth={SW} />
        <path d={`M ${R * 1.02} ${R * 0.1} C ${R * 1.1} ${-R * 0.4} ${R * 0.9} ${-R * 0.62} ${R * 0.62} ${-R * 0.68} C ${R * 0.7} ${-R * 0.4} ${R * 0.82} ${-R * 0.1} ${R * 0.82} ${R * 0.12} Z`} fill={c} stroke={INK} strokeWidth={SW} />
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M ${-R * 0.66} ${-R * (0.62 + i * 0.1)} Q 0 ${-R * (1.12 - i * 0.04)} ${R * 0.7} ${-R * (0.7 + i * 0.06)}`} stroke={c} strokeWidth={7} fill="none" strokeLinecap="round" />
        ))}
        <ellipse cx={-R * 0.28} cy={-R * 0.8} rx={R * 0.16} ry={R * 0.07} fill="#fff" opacity={0.35} transform={`rotate(-20 ${-R * 0.28} ${-R * 0.8})`} />
      </g>
    );
  }
  if (s.hair === 'pigtails' || s.hair === 'bun' || s.hair === 'braid') {
    if (!front) {
      if (s.hair === 'braid') return <ellipse cx={0} cy={-R * 0.25} rx={R * 1.08} ry={R * 1.0} fill={c} stroke={INK} strokeWidth={SW} />;
      if (s.hair === 'bun') return <circle cx={R * 0.1} cy={-R * 1.12} r={R * 0.42} fill={c} stroke={INK} strokeWidth={SW} />;
      return (
        <g>
          {[-1, 1].map((sd) => (
            <g key={sd} transform={`translate(${sd * R * 1.05} ${-R * 0.05}) rotate(${sd * 20})`}>
              <ellipse cx={sd * R * 0.22} cy={R * 0.32} rx={R * 0.26} ry={R * 0.5} fill={c} stroke={INK} strokeWidth={SW} />
              <path d={`M ${sd * R * 0.2} ${R * 0.6} q ${sd * 6} 20 0 38`} stroke={c} strokeWidth={10} strokeLinecap="round" />
            </g>
          ))}
        </g>
      );
    }
    const d = `M ${-R * 1.03} ${R * 0.12} C ${-R * 1.14} ${-R * 1.35} ${R * 1.14} ${-R * 1.35} ${R * 1.03} ${R * 0.12} C ${R * 0.95} ${-R * 0.3} ${R * 0.6} ${-R * 0.5} ${R * 0.08} ${-R * 0.55} L 0 ${-R * 0.9} L ${-R * 0.08} ${-R * 0.55} C ${-R * 0.6} ${-R * 0.5} ${-R * 0.95} ${-R * 0.3} ${-R * 1.03} ${R * 0.12} Z`;
    return (
      <g>
        <path d={d} fill={c} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
        <path d={`M ${-R * 0.45} ${-R * 0.9} Q ${-R * 0.2} ${-R * 1.05} 0 ${-R * 1.0}`} stroke="#fff" strokeWidth={5} opacity={0.2} fill="none" />
        {s.hair === 'braid' && (
          <g>
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <ellipse key={i} cx={R * (0.92 - i * 0.035)} cy={R * (0.35 + i * 0.36)} rx={R * (0.2 - i * 0.012)} ry={R * 0.24} fill={c} stroke={INK} strokeWidth={SW - 1.5} transform={`rotate(${i % 2 ? 18 : -18} ${R * (0.92 - i * 0.035)} ${R * (0.35 + i * 0.36)})`} />
            ))}
            <path d={`M ${R * 0.72} ${R * 2.3} q ${R * 0.06} ${R * 0.26} ${-R * 0.02} ${R * 0.42} M ${R * 0.76} ${R * 2.32} q ${R * 0.1} ${R * 0.22} ${R * 0.08} ${R * 0.4}`} stroke={c} strokeWidth={9} strokeLinecap="round" fill="none" />
            <circle cx={R * 0.74} cy={R * 2.26} r={R * 0.08} fill={s.ribbon ?? '#d2402f'} stroke={INK} strokeWidth={3} />
          </g>
        )}
        {s.hair === 'pigtails' && s.ribbon && [-1, 1].map((sd) => (
          <g key={sd} transform={`translate(${sd * R * 0.98} ${-R * 0.1})`}>
            <path d="M 0 0 L -22 -16 L -22 16 Z M 0 0 L 22 -16 L 22 16 Z" fill={s.ribbon} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
            <circle r={7} fill={s.ribbon} stroke={INK} strokeWidth={3} />
          </g>
        ))}
      </g>
    );
  }
  if (s.hair === 'orna') {
    const oc = s.orna ?? '#c94f6d';
    if (!front) return <path d={`M ${-R * 1.25} ${R * 0.9} C ${-R * 1.45} ${-R * 0.6} ${-R * 0.8} ${-R * 1.45} 0 ${-R * 1.42} C ${R * 0.8} ${-R * 1.45} ${R * 1.45} ${-R * 0.6} ${R * 1.25} ${R * 0.9} Z`} fill={oc} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />;
    return (
      <g transform={`translate(0 ${-R * 0.16})`}>
        <path d={`M ${-R * 0.92} ${-R * 0.2} C ${-R * 0.9} ${-R * 0.7} ${R * 0.9} ${-R * 0.7} ${R * 0.92} ${-R * 0.2} C ${R * 0.6} ${-R * 0.5} ${-R * 0.6} ${-R * 0.5} ${-R * 0.92} ${-R * 0.2} Z`} fill={c} stroke={INK} strokeWidth={SW - 1} />
        <path d={`M ${-R * 1.12} ${R * 0.2} C ${-R * 1.2} ${-R * 1.25} ${R * 1.2} ${-R * 1.25} ${R * 1.12} ${R * 0.2} C ${R * 1.0} ${-R * 0.5} ${R * 0.6} ${-R * 0.72} 0 ${-R * 0.72} C ${-R * 0.6} ${-R * 0.72} ${-R * 1.0} ${-R * 0.5} ${-R * 1.12} ${R * 0.2} Z`} fill={oc} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
        <path d={`M ${-R * 0.7} ${-R * 0.78} Q 0 ${-R * 1.0} ${R * 0.7} ${-R * 0.78}`} stroke="#fff" strokeWidth={4} opacity={0.35} fill="none" strokeDasharray="7 7" />
      </g>
    );
  }
  if (s.hair === 'baldfringe') {
    if (!front) return null;
    return (
      <g>
        {[-1, 1].map((sd) => <path key={sd} d={`M ${sd * R * 1.02} ${R * 0.1} C ${sd * R * 1.1} ${-R * 0.4} ${sd * R * 0.9} ${-R * 0.62} ${sd * R * 0.62} ${-R * 0.68} C ${sd * R * 0.7} ${-R * 0.4} ${sd * R * 0.82} ${-R * 0.1} ${sd * R * 0.82} ${R * 0.12} Z`} fill={c} stroke={INK} strokeWidth={SW} />)}
        <ellipse cx={-R * 0.28} cy={-R * 0.78} rx={R * 0.2} ry={R * 0.08} fill="#fff" opacity={0.45} transform={`rotate(-20 ${-R * 0.28} ${-R * 0.78})`} />
      </g>
    );
  }
  if (s.hair === 'tupi') {
    if (!front) return (
      <g>
        <ellipse cx={-R * 0.92} cy={-R * 0.1} rx={R * 0.16} ry={R * 0.3} fill={c} stroke={INK} strokeWidth={SW} />
        <ellipse cx={R * 0.92} cy={-R * 0.1} rx={R * 0.16} ry={R * 0.3} fill={c} stroke={INK} strokeWidth={SW} />
      </g>
    );
    return (
      <g>
        <path d={`M ${-R * 0.98} ${-R * 0.38} C ${-R * 1.0} ${-R * 1.28} ${R * 1.0} ${-R * 1.28} ${R * 0.98} ${-R * 0.38} Z`} fill="#f7f5ef" stroke={INK} strokeWidth={SW} />
        <path d={`M ${-R * 0.98} ${-R * 0.38} Q 0 ${-R * 0.28} ${R * 0.98} ${-R * 0.38}`} fill="none" stroke={INK} strokeWidth={SW} />
        <path d={`M ${-R * 0.9} ${-R * 0.56} Q 0 ${-R * 0.48} ${R * 0.9} ${-R * 0.56}`} fill="none" stroke="#cfc8b8" strokeWidth={4} strokeDasharray="6 8" />
        <path d={`M ${-R * 0.75} ${-R * 0.8} Q 0 ${-R * 0.74} ${R * 0.75} ${-R * 0.8}`} fill="none" stroke="#cfc8b8" strokeWidth={4} strokeDasharray="6 8" />
        <path d={`M ${-R * 0.45} ${-R * 1.0} Q 0 ${-R * 0.97} ${R * 0.45} ${-R * 1.0}`} fill="none" stroke="#cfc8b8" strokeWidth={4} strokeDasharray="6 8" />
      </g>
    );
  }
  // sidepart / slick / short caps
  if (!front) return null;
  const fringe = s.hair === 'sidepart';
  const d = fringe
    ? `M ${-R * 1.03} ${R * 0.12} C ${-R * 1.14} ${-R * 0.9} ${-R * 0.3} ${-R * 1.3} ${R * 0.38} ${-R * 1.12} C ${R * 0.95} ${-R * 0.98} ${R * 1.12} ${-R * 0.5} ${R * 1.02} ${R * 0.1} C ${R * 0.9} ${-R * 0.3} ${R * 0.72} ${-R * 0.42} ${R * 0.5} ${-R * 0.46} C ${R * 0.1} ${-R * 0.52} ${-R * 0.25} ${-R * 0.7} ${-R * 0.4} ${-R * 0.5} C ${-R * 0.6} ${-R * 0.45} ${-R * 0.82} ${-R * 0.3} ${-R * 1.03} ${R * 0.12} Z`
    : `M ${-R * 1.03} ${R * 0.05} C ${-R * 1.12} ${-R * 1.42} ${R * 1.12} ${-R * 1.42} ${R * 1.03} ${R * 0.05} C ${R * 0.92} ${-R * 0.4} ${R * 0.45} ${-R * 0.55} 0 ${-R * 0.52} C ${-R * 0.45} ${-R * 0.55} ${-R * 0.92} ${-R * 0.4} ${-R * 1.03} ${R * 0.05} Z`;
  return (
    <g>
      <path d={d} fill={c} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      {fringe && <path d={`M ${-R * 0.42} ${-R * 1.02} Q ${-R * 0.36} ${-R * 0.75} ${-R * 0.42} ${-R * 0.52}`} stroke={INK} strokeWidth={4} fill="none" opacity={0.6} />}
      {s.hair === 'slick' && <path d={`M ${-R * 0.5} ${-R * 0.82} Q 0 ${-R * 1.0} ${R * 0.55} ${-R * 0.8}`} stroke="#fff" strokeWidth={6} opacity={0.3} fill="none" strokeLinecap="round" />}
      {s.hair === 'short' && <path d={`M ${-R * 0.4} ${-R * 0.85} Q 0 ${-R * 0.95} ${R * 0.4} ${-R * 0.85}`} stroke="#fff" strokeWidth={5} opacity={0.18} fill="none" strokeLinecap="round" />}
    </g>
  );
};

const Eye: React.FC<{cx: number; R: number; p: ExprP; openK: number; look: [number, number]; side: 1 | -1; skin: string; brow: string; browAngleExtra: number; lashes?: boolean; red?: number}> = ({cx, R, p, openK, look, side, skin, brow, lashes, red = 0}) => {
  const es = p.es;
  const rx = R * 0.155 * es;
  const ry = R * 0.2 * es;
  const ey = R * 0.02;
  const pr = R * 0.085 * (p.pupil ?? 1) * Math.min(es, 1.1);
  const lx = look[0] * rx * 0.42;
  const ly = look[1] * ry * 0.35;
  const browY = -R * 0.33 + p.browDy * (R / 120);
  const asym = (p.browAsym ?? 0) * (side === 1 ? 1 : 0);
  const bAng = p.brow * (side === -1 ? 1 : -1) + asym * -1;
  const browEl = (
    <g transform={`translate(${cx} ${browY - (side === 1 && p.browAsym ? Math.abs(p.browAsym) * 0.5 * Math.sign(p.browAsym) : 0)}) rotate(${bAng})`}>
      <path d={`M ${-R * 0.17} 3 Q 0 ${-R * 0.06} ${R * 0.17} 3`} stroke={brow} strokeWidth={R * 0.085} strokeLinecap="round" fill="none" />
    </g>
  );
  if (p.closed || openK < 0.08) {
    const happy = p.closed && !p.sleepy;
    return (
      <g>
        {happy
          ? <path d={`M ${cx - rx} ${ey + 6} Q ${cx} ${ey - ry * 1.1} ${cx + rx} ${ey + 6}`} stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" />
          : <path d={`M ${cx - rx} ${ey} Q ${cx} ${ey + ry * 0.35} ${cx + rx} ${ey}`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />}
        {browEl}
      </g>
    );
  }
  const lid = clamp(p.lid + (1 - p.lid) * (1 - openK), 0, 0.98);
  const yl = -ry + 2 * ry * lid;
  const xl = rx * Math.sqrt(Math.max(0, 1 - (yl / ry) ** 2));
  const large = yl > 0 ? 1 : 0;
  const tilt = p.lidTilt * (side === -1 ? -1 : 1);
  return (
    <g>
      <ellipse cx={cx} cy={ey} rx={rx} ry={ry} fill={red > 0 ? '#ffb4aa' : '#fffdf8'} stroke={INK} strokeWidth={SW - 1} />
      {red > 0 && (
        <g opacity={red} stroke="#d4161c" strokeWidth={4.2} fill="none" strokeLinecap="round">
          <ellipse cx={cx} cy={ey} rx={rx * 0.92} ry={ry * 0.92} fill="#ff4a4a" opacity={0.45} stroke="none" />
          <path d={`M ${cx - rx * 0.95} ${ey - ry * 0.1} l ${rx * 0.3} ${ry * 0.08} l ${rx * 0.18} ${-ry * 0.12} M ${cx - rx * 0.9} ${ey + ry * 0.35} l ${rx * 0.32} ${-ry * 0.1} l ${rx * 0.1} ${ry * 0.14}`} />
          <path d={`M ${cx + rx * 0.95} ${ey - ry * 0.05} l ${-rx * 0.3} ${ry * 0.1} l ${-rx * 0.16} ${-ry * 0.14} M ${cx + rx * 0.88} ${ey + ry * 0.4} l ${-rx * 0.3} ${-ry * 0.08} l ${-rx * 0.12} ${ry * 0.12}`} />
        </g>
      )}
      <circle cx={cx + lx} cy={ey + ly + ry * 0.08} r={pr} fill="#2a1a12" />
      <circle cx={cx + lx - pr * 0.35} cy={ey + ly - pr * 0.25} r={pr * 0.32} fill="#fff" />
      {lid > 0.02 && (
        <g transform={`rotate(${tilt} ${cx} ${ey})`}>
          <path d={`M ${cx - xl - 3} ${ey + yl} A ${rx + 3} ${ry + 3} 0 ${large} 1 ${cx + xl + 3} ${ey + yl} Z`} fill={skin} />
          <path d={`M ${cx - xl - 4} ${ey + yl} L ${cx + xl + 4} ${ey + yl}`} stroke={INK} strokeWidth={6} strokeLinecap="round" />
        </g>
      )}
      {lashes && <path d={`M ${cx + side * rx * 0.75} ${ey - ry * 0.62} l ${side * 10} -10 M ${cx + side * rx * 0.95} ${ey - ry * 0.3} l ${side * 12} -4`} stroke={INK} strokeWidth={4} strokeLinecap="round" />}
      {p.lower && <path d={`M ${cx - rx * 0.9} ${ey + ry * 0.75} Q ${cx} ${ey + ry * 0.35} ${cx + rx * 0.9} ${ey + ry * 0.75}`} stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.75} />}
      {browEl}
    </g>
  );
};

const Mouth: React.FC<{R: number; p: ExprP; talk: number; expr: Expr; lips?: string}> = ({R, p, talk, expr, lips}) => {
  const w = R * 0.4;
  const o = Math.max(p.openBase, talk);
  const c = p.curve;
  if (o < 0.07) {
    if (p.smirk) return <path d={`M ${-w * 0.45} ${4} Q ${w * 0.1} ${R * 0.06} ${w * 0.55} ${-R * 0.06}`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />;
    return <path d={`M ${-w / 2} 0 Q 0 ${c * R * 0.17} ${w / 2} 0`} stroke={lips ?? INK} strokeWidth={lips ? 8 : 6} fill="none" strokeLinecap="round" />;
  }
  const h = R * (0.05 + 0.3 * o);
  if (expr === 'yawn' || expr === 'shocked') {
    const k = expr === 'yawn' ? 1.5 : 1.25;
    return (
      <g>
        <ellipse cx={0} cy={h * 0.5} rx={(w * 0.3 + o * 8) * k} ry={h * 0.8 * k} fill="#6b2320" stroke={INK} strokeWidth={SW} />
        <ellipse cx={0} cy={h * 0.5 + h * 0.5 * k} rx={w * 0.2 * k} ry={h * 0.22 * k} fill="#e0727a" />
      </g>
    );
  }
  if (expr === 'surprised') {
    return (
      <g>
        <ellipse cx={0} cy={h * 0.4} rx={w * 0.26 + o * 6} ry={h * 0.7} fill="#6b2320" stroke={INK} strokeWidth={SW} />
        <ellipse cx={0} cy={h * 0.75} rx={w * 0.16} ry={h * 0.22} fill="#e0727a" />
      </g>
    );
  }
  const ww = w * (0.85 + 0.25 * o) * (c > 0.5 ? 1.12 : 1);
  const top = c > 0 ? c * R * 0.05 : c * R * 0.06;
  const bot = h + (c > 0 ? c * R * 0.12 : c * -R * 0.02);
  const d = `M ${-ww / 2} ${c * -R * 0.02} Q 0 ${top} ${ww / 2} ${c * -R * 0.02} Q ${ww * 0.38} ${bot} 0 ${bot} Q ${-ww * 0.38} ${bot} ${-ww / 2} ${c * -R * 0.02} Z`;
  return (
    <g>
      <path d={d} fill="#6b2320" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      {h > 12 && <path d={`M ${-ww * 0.36} ${top * 0.6 + 2} Q 0 ${top + 2} ${ww * 0.36} ${top * 0.6 + 2} L ${ww * 0.3} ${top + h * 0.22} Q 0 ${top + h * 0.28} ${-ww * 0.3} ${top + h * 0.22} Z`} fill="#fff" />}
      <ellipse cx={0} cy={bot - h * 0.18} rx={ww * 0.24} ry={h * 0.2} fill="#e0727a" />
    </g>
  );
};

export const Person: React.FC<PersonProps> = (props) => {
  const {spec: s, x, y, scale = 1, frame: f, expr = 'neutral', talk = 0, look = [0, 0], turn = 0, tilt = 0,
    lArm = [8, 8], rArm = [8, 8], lHold, rHold, walk = null, sweat = 0, blush = 0, tear = 0, seed = 0, flip = false, lean = 0, squash = 0, noLegs = false, sit = false, redNose = false, redEyes = 0, hideR = false, phoneEar, hideL = false, headExtra, faceExtra, bodyExtra} = props;
  const H = s.H;
  const R = s.headR;
  const p = EXPR[expr];
  const br = breathe(f, seed);
  const walking = walk !== null && walk !== undefined;
  const bob = walking ? -Math.abs(Math.sin(walk as number)) * 10 : 0;
  const headCY = -H + R * 1.0;
  const shoulderY = headCY + R * 1.08;
  const isKid = H < 650;
  const hipY = -H * (isKid ? 0.36 : 0.41);
  const sw = s.shoulderW;
  const hw = s.hipW;
  const belly = s.belly ?? 0;
  const topLen = { fatua: -H * 0.27, tshirt: hipY + H * 0.03, shirt: hipY, school: hipY + H * 0.02, blazer: hipY + H * 0.06, panjabi: sit ? hipY + H * 0.02 : -H * 0.17, kameez: sit ? hipY + H * 0.02 : -H * 0.17, uniform: hipY + H * 0.05, frock: sit ? hipY + H * 0.02 : -H * 0.2, saree: hipY + H * 0.01 }[s.top];
  const flare = s.top === 'frock' ? hw * 0.42 : s.top === 'kameez' ? hw * 0.12 : 0;
  const ua = H * (isKid ? 0.17 : 0.2);
  const fa = H * (isKid ? 0.16 : 0.185);
  const th = H * (isKid ? 0.072 : 0.062);
  const topFill = `url(#top-${s.id})`;
  const torsoFill = s.top === 'tshirt' && s.topAccent !== s.topColor ? `url(#stripe-${s.id})` : topFill;
  const openK = blinkFn(f, seed + s.H);
  const talkBob = talk > 0.05 ? Math.sin(f * 0.35 + seed) * 1.6 : 0;
  const headTilt = tilt + talkBob + br * 0.6;
  const shift = turn * R * 0.16;

  const legW = H * (isKid ? 0.085 : 0.078);
  const legX = hw * 0.24;
  const legAng = walking ? Math.sin(walk as number) * 22 : 0;
  const legLen = -hipY;

  const torsoPath = `M ${-sw / 2} ${shoulderY + 26}
    Q ${-sw / 2} ${shoulderY} ${-sw / 2 + 34} ${shoulderY - 2}
    L ${sw / 2 - 34} ${shoulderY - 2}
    Q ${sw / 2} ${shoulderY} ${sw / 2} ${shoulderY + 26}
    C ${sw / 2 + belly} ${(shoulderY + topLen) / 2} ${hw / 2 + belly * 0.6 + 8 + flare * 0.5} ${topLen - 30} ${hw / 2 + 10 + flare} ${topLen}
    Q 0 ${topLen + (flare ? 14 : 0)} ${-hw / 2 - 10 - flare} ${topLen}
    C ${-hw / 2 - belly * 0.6 - 8 - flare * 0.5} ${topLen - 30} ${-sw / 2 - belly} ${(shoulderY + topLen) / 2} ${-sw / 2} ${shoulderY + 26} Z`;

  const Leg = (side: 1 | -1) => {
    const ang = side === -1 ? legAng : -legAng;
    const lift = walking ? Math.max(0, Math.sin((walk as number) * (side === -1 ? 1 : -1))) * 10 : 0;
    const skinLeg = s.bottom === 'shorts' || s.bottom === 'lungi' || s.bottom === 'skirt';
    const clothFill = s.bottom === 'lungi' ? s.skin : s.bottomColor;
    return (
      <g transform={`translate(${side * legX} ${hipY}) rotate(${ang})`}>
        <rect x={-legW / 2} y={-10} width={legW} height={legLen - 8 - lift} rx={legW / 2.4} fill={skinLeg ? s.skin : clothFill} stroke={INK} strokeWidth={SW} />
        {s.bottom === 'shorts' && <rect x={-legW / 2 - 8} y={-14} width={legW + 16} height={legLen * 0.36} rx={10} fill={s.bottomColor} stroke={INK} strokeWidth={SW} />}
        {(s.bottom === 'shorts' || s.bottom === 'skirt') && <rect x={-legW / 2} y={legLen * 0.72} width={legW} height={legLen * 0.2} rx={6} fill="#f4f4f4" stroke={INK} strokeWidth={SW - 1} />}
        {s.bottom === 'jeans' && <path d={`M 0 ${legLen * 0.1} L 0 ${legLen * 0.8}`} stroke={s.bottomAccent} strokeWidth={4} opacity={0.6} />}
        <g transform={`translate(0 ${legLen - 14 - lift})`}>
          {s.shoe === 'sandal' ? (
            <g>
              <ellipse cx={side * 14} cy={6} rx={legW * 0.95} ry={13} fill={s.shoeColor} stroke={INK} strokeWidth={SW - 1} />
              <ellipse cx={side * 12} cy={-2} rx={legW * 0.75} ry={14} fill={s.skin} stroke={INK} strokeWidth={SW - 1} />
              <path d={`M ${side * 12 - legW * 0.6} -4 L ${side * 12 + legW * 0.6} -4`} stroke={s.shoeColor} strokeWidth={9} strokeLinecap="round" />
            </g>
          ) : (
            <g>
              <path d={`M ${-legW * 0.6} -12 L ${legW * 0.6} -12 L ${legW * 0.6 + side * 6} 0 Q ${side * legW * 1.3} -2 ${side * legW * 1.35} 8 L ${side * legW * 1.35} 12 L ${-side * legW * 0.62} 12 L ${-side * legW * 0.62} 0 Z`} fill={s.shoeColor} stroke={INK} strokeWidth={SW - 1} strokeLinejoin="round" />
              <path d={`M ${-side * legW * 0.62} 12 L ${side * legW * 1.35} 12`} stroke={s.shoe === 'sneaker' ? '#c74a3a' : INK} strokeWidth={s.shoe === 'sneaker' ? 6 : 4} />
            </g>
          )}
        </g>
      </g>
    );
  };

  const Bottom = () => {
    if (s.bottom === 'lungi') {
      const lw = hw * 0.58;
      const sway = walking ? Math.sin(walk as number) * 8 : 0;
      return (
        <g>
          {!noLegs && [-1, 1].map((sd) => {
            const fx = sd * legX * 0.8 + (walking ? Math.sin((walk as number) * sd) * 16 * sd : 0);
            return (
              <g key={sd} transform={`translate(${fx} ${-6})`}>
                <ellipse cx={sd * 12} cy={4} rx={legW * 0.95} ry={12} fill={s.shoeColor} stroke={INK} strokeWidth={SW - 1} />
                <rect x={-legW * 0.4} y={-40} width={legW * 0.8} height={40} rx={10} fill={s.skin} stroke={INK} strokeWidth={SW - 1} />
                <ellipse cx={sd * 10} cy={-4} rx={legW * 0.7} ry={13} fill={s.skin} stroke={INK} strokeWidth={SW - 1} />
              </g>
            );
          })}
          <path d={`M ${-hw / 2 - 4} ${hipY - 30} L ${hw / 2 + 4} ${hipY - 30} L ${lw + 6 + sway} ${-H * 0.05} Q 0 ${-H * 0.035} ${-lw - 6 + sway} ${-H * 0.05} Z`} fill={`url(#check-${s.id})`} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
          <path d={`M ${hw * 0.05} ${hipY - 20} L ${hw * 0.12 + sway} ${-H * 0.05}`} stroke={INK} strokeWidth={3} opacity={0.35} />
        </g>
      );
    }
    if (s.bottom === 'pajama' || s.bottom === 'salwar' || s.bottom === 'skirt') {
      return <g>{!noLegs && Leg(-1)}{!noLegs && Leg(1)}</g>;
    }
    if (s.bottom === 'sareeSkirt') {
      const sway = walking ? Math.sin(walk as number) * 10 : 0;
      return (
        <g>
          {!noLegs && [-1, 1].map((sd) => {
            const fx = sd * legX * 0.7 + (walking ? Math.sin((walk as number) * sd) * 14 * sd : 0);
            return <ellipse key={sd} cx={fx + sd * 10} cy={-4} rx={legW * 0.85} ry={12} fill={s.shoeColor} stroke={INK} strokeWidth={SW - 1} />;
          })}
          <path d={`M ${-hw / 2 - 6} ${hipY - 30} L ${hw / 2 + 6} ${hipY - 30} L ${hw * 0.62 + sway} ${-H * 0.02} Q 0 ${-H * 0.005} ${-hw * 0.62 + sway} ${-H * 0.02} Z`} fill={s.bottomColor} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
          <path d={`M ${-hw * 0.6 + sway} ${-H * 0.045} Q 0 ${-H * 0.03} ${hw * 0.6 + sway} ${-H * 0.045}`} stroke={s.bottomAccent} strokeWidth={14} fill="none" />
          {[-0.15, 0.05, 0.22].map((k, i) => <path key={i} d={`M ${hw * k} ${hipY - 20} L ${hw * k * 1.6 + sway} ${-H * 0.06}`} stroke={INK} strokeWidth={3} opacity={0.3} />)}
        </g>
      );
    }
    return (
      <g>
        {!noLegs && Leg(-1)}
        {!noLegs && Leg(1)}
        {s.bottom !== 'shorts' && <rect x={-hw / 2 - 2} y={hipY - 26} width={hw + 4} height={46} rx={14} fill={s.bottomColor} stroke={INK} strokeWidth={SW} />}
        {s.bottom === 'trousers' && <rect x={-hw / 2} y={hipY - 26} width={hw} height={14} fill={s.bottomAccent} />}
      </g>
    );
  };

  const TopDetails = () => {
    const nY = shoulderY - 2;
    switch (s.top) {
      case 'fatua':
        return (
          <g>
            <path d={`M ${-R * 0.34} ${nY} L 0 ${nY + R * 0.42} L ${R * 0.34} ${nY}`} fill={s.skin} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
            <path d={`M 0 ${nY + R * 0.42} L 0 ${nY + H * 0.19}`} stroke={s.topAccent} strokeWidth={5} />
            {[0, 1, 2].map((i) => <circle key={i} cx={8} cy={nY + R * 0.55 + i * 34} r={5} fill={s.topAccent} />)}
            <path d={`M ${hw / 2 - 6} ${topLen} L ${hw / 2 - 20} ${topLen - 50}`} stroke={INK} strokeWidth={4} opacity={0.5} />
            <path d={`M ${-hw / 2 + 6} ${topLen} L ${-hw / 2 + 20} ${topLen - 50}`} stroke={INK} strokeWidth={4} opacity={0.5} />
            <rect x={-sw * 0.36} y={nY + H * 0.2} width={sw * 0.24} height={44} rx={6} fill={s.topShade} opacity={0.55} stroke={INK} strokeWidth={3} />
          </g>
        );
      case 'tshirt':
        return <path d={`M ${-R * 0.36} ${nY} Q 0 ${nY + R * 0.34} ${R * 0.36} ${nY}`} fill={s.skin} stroke={INK} strokeWidth={SW} />;
      case 'shirt':
      case 'school':
        return (
          <g>
            <path d={`M ${-R * 0.3} ${nY} L 0 ${nY + R * 0.3} L ${R * 0.3} ${nY}`} fill={s.skin} stroke={INK} strokeWidth={SW - 1} />
            <path d={`M ${-R * 0.36} ${nY - 4} L ${-R * 0.04} ${nY + R * 0.36} L ${-R * 0.42} ${nY + R * 0.3} Z`} fill={s.topColor} stroke={INK} strokeWidth={SW - 1} strokeLinejoin="round" />
            <path d={`M ${R * 0.36} ${nY - 4} L ${R * 0.04} ${nY + R * 0.36} L ${R * 0.42} ${nY + R * 0.3} Z`} fill={s.topColor} stroke={INK} strokeWidth={SW - 1} strokeLinejoin="round" />
            <path d={`M 0 ${nY + R * 0.34} L 0 ${topLen}`} stroke={s.topShade} strokeWidth={4} />
            {[0, 1, 2, 3].map((i) => <circle key={i} cx={0} cy={nY + R * 0.5 + i * ((topLen - nY - R * 0.5) / 4)} r={4.5} fill={s.topAccent} />)}
            <rect x={-sw * 0.36} y={nY + R * 0.45} width={sw * 0.22} height={sw * 0.22} rx={5} fill="none" stroke={s.topShade} strokeWidth={4} />
            {s.top === 'shirt' && s.id === 'C2' && <rect x={-sw * 0.3} y={nY + R * 0.3} width={8} height={sw * 0.18} rx={3} fill="#2d55b8" stroke={INK} strokeWidth={2.5} />}
            {s.top === 'school' && <path d={`M ${-sw * 0.33} ${nY + R * 0.5} l ${sw * 0.12} 0 l 0 ${sw * 0.1} l ${-sw * 0.06} ${sw * 0.04} l ${-sw * 0.06} ${-sw * 0.04} z`} fill={s.topAccent} />}
            {s.top === 'shirt' && s.bottom === 'trousers' && <rect x={-hw / 2} y={topLen - 6} width={hw} height={14} fill="#2b2420" />}
          </g>
        );
      case 'blazer':
        return (
          <g>
            <path d={`M ${-R * 0.42} ${nY} L 0 ${nY + H * 0.2} L ${R * 0.42} ${nY} Z`} fill="#bcd3ea" stroke={INK} strokeWidth={SW - 1} strokeLinejoin="round" />
            <path d={`M -10 ${nY + R * 0.12} L 10 ${nY + R * 0.12} L 16 ${nY + H * 0.18} L 0 ${nY + H * 0.21} L -16 ${nY + H * 0.18} Z`} fill={s.topAccent} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
            <path d={`M ${-R * 0.46} ${nY - 4} L ${-R * 0.12} ${nY + H * 0.22} L ${-sw * 0.26} ${nY + H * 0.08} Z`} fill={s.topShade} stroke={INK} strokeWidth={SW - 1} strokeLinejoin="round" />
            <path d={`M ${R * 0.46} ${nY - 4} L ${R * 0.12} ${nY + H * 0.22} L ${sw * 0.26} ${nY + H * 0.08} Z`} fill={s.topShade} stroke={INK} strokeWidth={SW - 1} strokeLinejoin="round" />
            <circle cx={0} cy={nY + H * 0.27} r={7} fill="#3a2618" />
            <path d={`M ${sw * 0.18} ${nY + H * 0.08} l 30 0 l -4 10 l -22 0 z`} fill="#f4e6a8" stroke={INK} strokeWidth={3} />
          </g>
        );
      case 'uniform':
        return (
          <g>
            <path d={`M ${-R * 0.32} ${nY} L 0 ${nY + R * 0.34} L ${R * 0.32} ${nY}`} fill={s.skin} stroke={INK} strokeWidth={SW - 1} />
            <path d={`M ${-R * 0.4} ${nY - 4} L ${-R * 0.04} ${nY + R * 0.4} L ${-R * 0.46} ${nY + R * 0.34} Z`} fill={s.topColor} stroke={INK} strokeWidth={SW - 1} strokeLinejoin="round" />
            <path d={`M ${R * 0.4} ${nY - 4} L ${R * 0.04} ${nY + R * 0.4} L ${R * 0.46} ${nY + R * 0.34} Z`} fill={s.topColor} stroke={INK} strokeWidth={SW - 1} strokeLinejoin="round" />
            <path d={`M 0 ${nY + R * 0.38} L 0 ${topLen}`} stroke={s.topShade} strokeWidth={4} />
            {[0, 1, 2, 3].map((i) => <circle key={i} cx={0} cy={nY + R * 0.55 + i * ((topLen - nY - R * 0.55) / 4)} r={5} fill={s.topAccent} stroke={INK} strokeWidth={2} />)}
            {[-1, 1].map((sd) => (
              <g key={sd}>
                <rect x={sd > 0 ? sw * 0.1 : -sw * 0.34} y={nY + R * 0.52} width={sw * 0.24} height={sw * 0.22} rx={4} fill={s.topShade} opacity={0.6} stroke={INK} strokeWidth={3} />
                <path d={`M ${sd > 0 ? sw * 0.1 : -sw * 0.34} ${nY + R * 0.52} l ${sw * 0.24} 0 l 0 ${sw * 0.07} l ${-sw * 0.24} 0 z`} fill={s.topColor} stroke={INK} strokeWidth={3} />
                <rect x={sd * (sw / 2 - 40) - 20} y={nY - 6} width={40} height={12} rx={4} fill={s.topShade} stroke={INK} strokeWidth={3} />
              </g>
            ))}
            <rect x={-hw / 2 - 6} y={topLen - 34} width={hw + 12} height={16} fill="#5a3a22" stroke={INK} strokeWidth={3} opacity={0.9} />
          </g>
        );
      case 'frock':
        return (
          <g>
            <path d={`M ${-R * 0.5} ${nY - 2} Q ${-R * 0.25} ${nY + R * 0.36} 0 ${nY + R * 0.16} Q ${R * 0.25} ${nY + R * 0.36} ${R * 0.5} ${nY - 2} Z`} fill="#fffdf6" stroke={INK} strokeWidth={SW - 1} strokeLinejoin="round" />
            <path d={`M ${-hw / 2 - 4} ${hipY + 4} Q 0 ${hipY + 14} ${hw / 2 + 4} ${hipY + 4}`} stroke={s.topAccent} strokeWidth={10} fill="none" />
            {[-0.5, -0.15, 0.2, 0.55].map((k, i) => <path key={i} d={`M ${hw * k * 0.8} ${hipY + 16} L ${hw * k * 1.5} ${topLen - 6}`} stroke={s.topShade} strokeWidth={4} opacity={0.7} />)}
            <path d={`M ${-hw / 2 - 10 - flare} ${topLen - 10} Q 0 ${topLen + 6} ${hw / 2 + 10 + flare} ${topLen - 10}`} stroke="#fffdf6" strokeWidth={8} fill="none" />
          </g>
        );
      case 'saree':
        return (
          <g>
            <path d={`M ${-R * 0.42} ${nY} Q 0 ${nY + R * 0.42} ${R * 0.42} ${nY}`} fill={s.skin} stroke={INK} strokeWidth={SW - 1} />
            <path d={`M ${-sw * 0.5} ${shoulderY + 10} Q ${-sw * 0.3} ${shoulderY - 12} ${-sw * 0.18} ${shoulderY} L ${hw * 0.55} ${topLen + 6} L ${hw * 0.2} ${topLen + 8} L ${-sw * 0.46} ${shoulderY + H * 0.08} Z`} fill={s.topAccent} stroke={INK} strokeWidth={SW - 1} strokeLinejoin="round" />
            <path d={`M ${-sw * 0.18} ${shoulderY} L ${hw * 0.55} ${topLen + 6}`} stroke={s.bottomAccent} strokeWidth={10} />
            <path d={`M ${-sw * 0.46} ${shoulderY + H * 0.08} L ${hw * 0.2} ${topLen + 8}`} stroke={s.bottomAccent} strokeWidth={8} opacity={0.8} />
          </g>
        );
      case 'kameez':
        return (
          <g>
            <path d={`M ${-R * 0.36} ${nY} Q 0 ${nY + R * 0.48} ${R * 0.36} ${nY}`} fill={s.skin} stroke={INK} strokeWidth={SW - 1} />
            <path d={`M ${-R * 0.44} ${nY + 6} Q 0 ${nY + R * 0.62} ${R * 0.44} ${nY + 6}`} stroke={s.topAccent} strokeWidth={7} fill="none" strokeDasharray="10 7" />
            {[-1, 1].map((sd) => <path key={sd} d={`M ${sd * (hw / 2 + 4 + flare * 0.8)} ${topLen} L ${sd * (hw / 2 - 2)} ${topLen - 70}`} stroke={INK} strokeWidth={4} opacity={0.5} />)}
            <path d={`M ${-hw / 2 - 10 - flare} ${topLen - 12} Q 0 ${topLen} ${hw / 2 + 10 + flare} ${topLen - 12}`} stroke={s.topAccent} strokeWidth={8} fill="none" />
          </g>
        );
      case 'panjabi':
        return (
          <g>
            <path d={`M ${-R * 0.3} ${nY} Q 0 ${nY + R * 0.28} ${R * 0.3} ${nY}`} fill={s.skin} stroke={INK} strokeWidth={SW - 1} />
            <path d={`M 0 ${nY + R * 0.14} L 0 ${nY + H * 0.2}`} stroke={s.topAccent} strokeWidth={5} />
            {[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={-14 + (i % 2) * 28} cy={nY + R * 0.3 + i * 22} r={3.5} fill={s.topAccent} />)}
          </g>
        );
      default:
        return null;
    }
  };

  const seatH = H * 0.24;
  const sitShift = sit ? -hipY - seatH : 0;
  const SitLegs = () => {
    const cloth = s.bottom === 'lungi' ? `url(#check-${s.id})` : s.bottomColor;
    const shinSkin = s.bottom === 'lungi' || s.bottom === 'shorts';
    return (
      <g>
        {[-1, 1].map((sd) => (
          <g key={sd} transform={`translate(${sd * legX * 1.05} 0)`}>
            <rect x={-legW / 2} y={-seatH} width={legW} height={seatH - 8} rx={legW / 2.4} fill={shinSkin ? s.skin : s.bottomColor} stroke={INK} strokeWidth={SW} />
            {s.shoe === 'sandal' ? (
              <g><ellipse cx={sd * 12} cy={0} rx={legW * 0.95} ry={12} fill={s.shoeColor} stroke={INK} strokeWidth={SW - 1} />
              <ellipse cx={sd * 10} cy={-8} rx={legW * 0.7} ry={13} fill={s.skin} stroke={INK} strokeWidth={SW - 1} /></g>
            ) : (
              <path d={`M ${-legW * 0.6} -20 L ${legW * 0.6} -20 Q ${sd * legW * 1.4} -12 ${sd * legW * 1.35} 4 L ${-sd * legW * 0.62} 4 Z`} fill={s.shoeColor} stroke={INK} strokeWidth={SW - 1} />
            )}
          </g>
        ))}
        <path d={`M ${-hw / 2 - 16} ${-seatH - 60} L ${hw / 2 + 16} ${-seatH - 60} L ${hw / 2 + 22} ${-seatH + (s.bottom === 'lungi' ? 70 : 24)} Q 0 ${-seatH + (s.bottom === 'lungi' ? 82 : 30)} ${-hw / 2 - 22} ${-seatH + (s.bottom === 'lungi' ? 70 : 24)} Z`} fill={cloth} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
        {s.top === 'panjabi' && <path d={`M ${-hw / 2 - 18} ${-seatH - 40} L ${hw / 2 + 18} ${-seatH - 40} L ${hw / 2 + 26} ${-seatH + 40} Q 0 ${-seatH + 52} ${-hw / 2 - 26} ${-seatH + 40} Z`} fill={s.topColor} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />}
      </g>
    );
  };

  const shoulderPos = (side: 1 | -1) => [side * (sw / 2 - 16), shoulderY + 24] as const;

  return (
    <g transform={`translate(${x} ${y}) scale(${(flip ? -1 : 1) * scale} ${scale * (1 - squash)})`}>
      <Defs s={s} />
      {/* contact shadow */}
      <ellipse cx={0} cy={2} rx={hw * 0.75} ry={16} fill="#000" opacity={0.16} />
      <g transform={`translate(0 ${bob}) rotate(${lean} 0 0)`}>
        {s.backpack && (
          <rect x={-sw * 0.62} y={shoulderY + 10 + sitShift} width={sw * 1.24} height={H * 0.3} rx={30} fill={s.backpack} stroke={INK} strokeWidth={SW} />
        )}
        {sit ? null : <Bottom />}
        {sit && <SitLegs />}
        <g transform={`translate(0 ${br * 1.5 + sitShift})`}>
          {/* neck */}
          <rect x={-R * 0.24} y={headCY + R * 0.6} width={R * 0.48} height={shoulderY - headCY - R * 0.4} fill={s.skinShade} stroke={INK} strokeWidth={SW} />
          <path d={torsoPath} fill={torsoFill} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
          <path d={torsoPath} fill={`url(#top-${s.id})`} opacity={s.top === 'tshirt' ? 0.0 : 0} />
          <TopDetails />

          {s.patches && (
            <g>
              <clipPath id={`tclip-${s.id}`}><path d={torsoPath} /></clipPath>
              <g clipPath={`url(#tclip-${s.id})`}>
                {Array.from({length: 24}).map((_, i) => {
                  const cx = -sw / 2 - 20 + (i % 4) * (sw / 3.2) + (Math.floor(i / 4) % 2) * 22;
                  const cy = shoulderY - 10 + Math.floor(i / 4) * ((topLen - shoulderY) / 4.6);
                  return <rect key={i} x={cx} y={cy} width={sw / 3.2 + 2} height={(topLen - shoulderY) / 4.6 + 2} fill={s.patches![((i % 4) * 3 + Math.floor(i / 4) * 2 + (s.id.length)) % s.patches!.length]} stroke={INK} strokeWidth={3} strokeDasharray="7 5" />;
                })}
              </g>
              <path d={torsoPath} fill="none" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
            </g>
          )}
          {s.torn && (
            <g>
              <path d={`M ${-hw * 0.3} ${topLen - 40} l 14 -20 l 10 16 l 12 -22 l 8 26 z`} fill={s.skinShade} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
              <path d={`M ${sw * 0.12} ${shoulderY + H * 0.12} l 12 -16 l 8 14 l 10 -12 l 4 20 z`} fill={s.skinShade} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
              <path d={`M ${-hw / 2 - 6} ${topLen} l 12 12 l 10 -10 l 12 14 l 12 -12 l 12 12 l 12 -10`} fill="none" stroke={INK} strokeWidth={3} />
              <rect x={-sw * 0.38} y={shoulderY + H * 0.05} width={34} height={30} fill={s.topShade} stroke={INK} strokeWidth={3} strokeDasharray="5 4" transform="rotate(-8)" />
            </g>
          )}
          {s.bigNeck && (
            <g>
              <path d={`M ${-R * 0.78} ${shoulderY - 4} Q ${-R * 0.7} ${shoulderY + R * 0.8} 0 ${shoulderY + R * 0.85} Q ${R * 0.7} ${shoulderY + R * 0.8} ${R * 0.78} ${shoulderY - 4} Z`} fill={s.skin} stroke={INK} strokeWidth={SW - 1} />
              <path d={`M ${-R * 0.3} ${shoulderY + R * 0.5} q ${R * 0.3} ${R * 0.12} ${R * 0.6} 0`} stroke={s.skinShade} strokeWidth={4} fill="none" />
              <path d={`M ${-R * 0.86} ${shoulderY - 2} Q ${-R * 0.78} ${shoulderY + R * 0.9} 0 ${shoulderY + R * 0.94} Q ${R * 0.78} ${shoulderY + R * 0.9} ${R * 0.86} ${shoulderY - 2}`} stroke={s.topAccent} strokeWidth={8} fill="none" />
            </g>
          )}
          {s.strain && (
            <g>
              {[0, 1, 2].map((i) => {
                const yy = shoulderY + R * 0.75 + i * ((topLen - shoulderY - R * 0.6) / 3.2);
                return (
                  <g key={i}>
                    <path d={`M -4 ${yy} Q -14 ${yy + 16} -4 ${yy + 32} L 4 ${yy + 32} Q 14 ${yy + 16} 4 ${yy} Z`} fill={s.skin} stroke={INK} strokeWidth={3} />
                    <path d={`M -10 ${yy + 16} l -38 -14 M -10 ${yy + 20} l -40 8 M 10 ${yy + 16} l 38 -14 M 10 ${yy + 20} l 40 8`} stroke={s.topShade} strokeWidth={4} strokeLinecap="round" />
                  </g>
                );
              })}
            </g>
          )}
          {s.baggy && (
            <g stroke={s.topShade} strokeWidth={5} fill="none" strokeLinecap="round">
              <path d={`M ${-sw * 0.3} ${shoulderY + 30} Q ${-sw * 0.36} ${(shoulderY + topLen) / 2} ${-sw * 0.28} ${topLen - 10}`} />
              <path d={`M ${sw * 0.3} ${shoulderY + 30} Q ${sw * 0.38} ${(shoulderY + topLen) / 2} ${sw * 0.3} ${topLen - 10}`} />
              <path d={`M ${-sw * 0.1} ${shoulderY + H * 0.16} Q 0 ${shoulderY + H * 0.2} ${sw * 0.1} ${shoulderY + H * 0.16}`} />
              <path d={`M ${-sw * 0.16} ${topLen - 40} Q 0 ${topLen - 24} ${sw * 0.16} ${topLen - 40}`} />
            </g>
          )}
          {s.pocket && (
            <g>
              <path d={`M ${hw * 0.1} ${hipY - 30} L ${hw * 0.44} ${hipY - 34} L ${hw * 0.46} ${hipY + 48} Q ${hw * 0.28} ${hipY + 58} ${hw * 0.12} ${hipY + 50} Z`} fill={s.topShade} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
              <path d={`M ${hw * 0.1} ${hipY - 30} L ${hw * 0.44} ${hipY - 34}`} stroke={s.topAccent} strokeWidth={6} />
            </g>
          )}
          {s.tape && (
            <g>
              <path d={`M ${-R * 0.5} ${shoulderY - 6} Q ${-R * 0.7} ${shoulderY + H * 0.12} ${-R * 0.62} ${shoulderY + H * 0.26}`} stroke={INK} strokeWidth={22} fill="none" strokeLinecap="round" />
              <path d={`M ${-R * 0.5} ${shoulderY - 6} Q ${-R * 0.7} ${shoulderY + H * 0.12} ${-R * 0.62} ${shoulderY + H * 0.26}`} stroke={s.tape} strokeWidth={14} fill="none" strokeLinecap="butt" />
              <path d={`M ${R * 0.5} ${shoulderY - 6} Q ${R * 0.78} ${shoulderY + H * 0.1} ${R * 0.56} ${shoulderY + H * 0.22}`} stroke={INK} strokeWidth={22} fill="none" strokeLinecap="round" />
              <path d={`M ${R * 0.5} ${shoulderY - 6} Q ${R * 0.78} ${shoulderY + H * 0.1} ${R * 0.56} ${shoulderY + H * 0.22}`} stroke={s.tape} strokeWidth={14} fill="none" strokeLinecap="butt" />
              <path d={`M ${-R * 0.5} ${shoulderY - 6} Q ${-R * 0.7} ${shoulderY + H * 0.12} ${-R * 0.62} ${shoulderY + H * 0.26}`} stroke={INK} strokeWidth={14} fill="none" strokeDasharray="2 12" opacity={0.7} />
              <path d={`M ${R * 0.5} ${shoulderY - 6} Q ${R * 0.78} ${shoulderY + H * 0.1} ${R * 0.56} ${shoulderY + H * 0.22}`} stroke={INK} strokeWidth={14} fill="none" strokeDasharray="2 12" opacity={0.7} />
              <rect x={-R * 0.62 - 12} y={shoulderY + H * 0.26 - 4} width={24} height={18} rx={3} fill="#c9cfd4" stroke={INK} strokeWidth={3} />
            </g>
          )}
          {s.backpack && (
            <g>
              <path d={`M ${-sw * 0.3} ${shoulderY} L ${-sw * 0.26} ${hipY + 20}`} stroke={s.backpack} strokeWidth={16} strokeLinecap="round" />
              <path d={`M ${sw * 0.3} ${shoulderY} L ${sw * 0.26} ${hipY + 20}`} stroke={s.backpack} strokeWidth={16} strokeLinecap="round" />
            </g>
          )}
          {s.whistle && (
            <g>
              <path d={`M ${-R * 0.3} ${shoulderY - 4} L -6 ${shoulderY + H * 0.17} M ${R * 0.3} ${shoulderY - 4} L 6 ${shoulderY + H * 0.17}`} stroke="#d2402f" strokeWidth={4} fill="none" />
              <g transform={`translate(0 ${shoulderY + H * 0.18})`}>
                <rect x={-20} y={-6} width={40} height={22} rx={10} fill="#c9cfd4" stroke={INK} strokeWidth={4} />
                <rect x={14} y={-4} width={16} height={10} rx={3} fill="#c9cfd4" stroke={INK} strokeWidth={3} />
                <circle cx={-6} cy={5} r={4} fill={INK} />
              </g>
            </g>
          )}
          {s.keys && (
            <g transform={`translate(${hw * 0.34} ${hipY - 6}) rotate(${Math.sin(f * 0.08 + seed) * 6})`}>
              <circle r={15} fill="none" stroke="#c9a23a" strokeWidth={5} />
              {[-1, 0, 1].map((k) => (
                <g key={k} transform={`rotate(${k * 22}) translate(0 14)`}>
                  <rect x={-4} y={0} width={8} height={34} rx={3} fill="#d9b54a" stroke={INK} strokeWidth={3} />
                  <rect x={-1} y={22} width={10} height={6} fill="#d9b54a" stroke={INK} strokeWidth={2} />
                </g>
              ))}
            </g>
          )}
          {s.idCard && (
            <g>
              <path d={`M ${-R * 0.3} ${shoulderY - 4} L -4 ${shoulderY + H * 0.2} M ${R * 0.3} ${shoulderY - 4} L 4 ${shoulderY + H * 0.2}`} stroke="#3d6fb5" strokeWidth={5} fill="none" />
              <rect x={-26} y={shoulderY + H * 0.2} width={52} height={66} rx={6} fill="#fffdf6" stroke={INK} strokeWidth={4} />
              <rect x={-16} y={shoulderY + H * 0.2 + 10} width={32} height={26} rx={4} fill="#9fb4c8" />
              <rect x={-18} y={shoulderY + H * 0.2 + 44} width={36} height={6} rx={3} fill="#3d6fb5" />
            </g>
          )}
          {s.tie && (
            <path d={`M -10 ${shoulderY + 14} L 10 ${shoulderY + 14} L 16 ${shoulderY + H * 0.2} L 0 ${shoulderY + H * 0.23} L -16 ${shoulderY + H * 0.2} Z`} fill={s.tie} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          )}
          {s.orna && (
            <g>
              <path d={`M ${-sw / 2 - 10} ${shoulderY + 30} Q ${-sw / 2} ${shoulderY - 6} ${-R * 0.2} ${shoulderY + 4} Q 0 ${shoulderY + H * 0.12} ${R * 0.2} ${shoulderY + 4} Q ${sw / 2} ${shoulderY - 6} ${sw / 2 + 10} ${shoulderY + 30} L ${sw / 2 - 2} ${shoulderY + H * 0.3} L ${sw * 0.28} ${shoulderY + H * 0.3} Q 0 ${shoulderY + H * 0.2} ${-sw * 0.28} ${shoulderY + H * 0.3} L ${-sw / 2 + 2} ${shoulderY + H * 0.3} Z`} fill={s.orna} stroke={INK} strokeWidth={SW - 1} strokeLinejoin="round" />
              <path d={`M ${-sw * 0.28} ${shoulderY + H * 0.29} Q 0 ${shoulderY + H * 0.19} ${sw * 0.28} ${shoulderY + H * 0.29}`} stroke="#fff" strokeWidth={4} opacity={0.4} fill="none" strokeDasharray="6 6" />
            </g>
          )}
          {s.towel && (
            <g>
              <path d={`M ${-sw * 0.44} ${shoulderY - 6} Q ${-sw * 0.2} ${shoulderY - 14} ${-sw * 0.06} ${shoulderY + 4} L ${-sw * 0.22} ${shoulderY + H * 0.2} L ${-sw * 0.42} ${shoulderY + H * 0.18} Z`} fill={s.towel} stroke={INK} strokeWidth={SW - 1} strokeLinejoin="round" />
              <path d={`M ${-sw * 0.39} ${shoulderY + H * 0.15} L ${-sw * 0.22} ${shoulderY + H * 0.165}`} stroke="#3e8a64" strokeWidth={5} />
              <path d={`M ${-sw * 0.4} ${shoulderY + H * 0.13} L ${-sw * 0.21} ${shoulderY + H * 0.145}`} stroke="#3e8a64" strokeWidth={3} />
            </g>
          )}
          {s.shawl && (
            <g>
              <path d={`M ${-sw / 2 - 6} ${shoulderY + 30} Q ${-sw / 2} ${shoulderY - 10} ${-R * 0.3} ${shoulderY - 6} L ${-R * 0.1} ${shoulderY + H * 0.34} L ${-sw / 2 + 4} ${shoulderY + H * 0.36} Z`} fill={s.shawl} stroke={INK} strokeWidth={SW - 1} strokeLinejoin="round" />
              <path d={`M ${sw / 2 + 6} ${shoulderY + 30} Q ${sw / 2} ${shoulderY - 10} ${R * 0.3} ${shoulderY - 6} L ${R * 0.1} ${shoulderY + H * 0.34} L ${sw / 2 - 4} ${shoulderY + H * 0.36} Z`} fill={s.shawl} stroke={INK} strokeWidth={SW - 1} strokeLinejoin="round" />
              <path d={`M ${-sw / 2 + 8} ${shoulderY + H * 0.33} L ${-R * 0.12} ${shoulderY + H * 0.31}`} stroke="#c9b26a" strokeWidth={5} strokeDasharray="4 6" />
              <path d={`M ${sw / 2 - 8} ${shoulderY + H * 0.33} L ${R * 0.12} ${shoulderY + H * 0.31}`} stroke="#c9b26a" strokeWidth={5} strokeDasharray="4 6" />
            </g>
          )}
          {bodyExtra}
          {/* arms */}
          {phoneEar !== -1 && !hideL && <g transform={`translate(${shoulderPos(-1)[0]} ${shoulderPos(-1)[1]})`}>
            <ArmShape side={-1} s={s} arm={lArm} ua={ua} fa={fa} th={th} hold={lHold} topFill={topFill} />
          </g>}
          {!hideR && phoneEar !== 1 && <g transform={`translate(${shoulderPos(1)[0]} ${shoulderPos(1)[1]})`}>
            <ArmShape side={1} s={s} arm={rArm} ua={ua} fa={fa} th={th} hold={rHold} topFill={topFill} />
          </g>}
          {/* head */}
          <g transform={`translate(0 ${headCY + br * 1.2}) rotate(${headTilt} 0 ${R * 0.8})`}>
            <Hair s={s} R={R} front={false} />
            <circle cx={-R * 0.98 + Math.max(0, turn) * R * 0.12} cy={R * 0.1} r={R * 0.19} fill={s.skin} stroke={INK} strokeWidth={SW} />
            <circle cx={R * 0.98 + Math.min(0, turn) * R * 0.12} cy={R * 0.1} r={R * 0.19} fill={s.skin} stroke={INK} strokeWidth={SW} />
            <ellipse cx={0} cy={0} rx={R} ry={R * 1.03} fill={`url(#face-${s.id})`} stroke={INK} strokeWidth={SW} />
            {s.teep && <circle cx={turn * R * 0.25} cy={-R * 0.42} r={R * 0.065} fill={s.teep} stroke={INK} strokeWidth={2} />}
            {s.beard === 'stubble' && <path d={`M ${-R * 0.86} ${R * 0.3} Q ${-R * 0.7} ${R * 0.98} 0 ${R * 1.02} Q ${R * 0.7} ${R * 0.98} ${R * 0.86} ${R * 0.3} Q ${R * 0.4} ${R * 0.62} 0 ${R * 0.62} Q ${-R * 0.4} ${R * 0.62} ${-R * 0.86} ${R * 0.3} Z`} fill={s.hairColor} opacity={0.16} />}
            <g transform={`translate(${shift} 0)`}>
              {(blush > 0 || expr === 'shy' || expr === 'laugh') && (
                <g opacity={Math.max(blush, expr === 'shy' ? 0.8 : 0.45)}>
                  <ellipse cx={-R * 0.55} cy={R * 0.34} rx={R * 0.17} ry={R * 0.09} fill="#ec7f86" opacity={0.65} />
                  <ellipse cx={R * 0.55} cy={R * 0.34} rx={R * 0.17} ry={R * 0.09} fill="#ec7f86" opacity={0.65} />
                </g>
              )}
              {s.beard === 'white' && (
                <path d={`M ${-R * 0.92} ${R * 0.12} Q ${-R * 0.95} ${R * 1.1} ${-R * 0.2} ${R * 1.45} Q 0 ${R * 1.6} ${R * 0.2} ${R * 1.45} Q ${R * 0.95} ${R * 1.1} ${R * 0.92} ${R * 0.12} Q ${R * 0.6} ${R * 0.45} ${R * 0.38} ${R * 0.42} Q 0 ${R * 0.35} ${-R * 0.38} ${R * 0.42} Q ${-R * 0.6} ${R * 0.45} ${-R * 0.92} ${R * 0.12} Z`} fill="#f1eee8" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
              )}
              <Eye cx={-R * 0.37} R={R} p={{...p, es: p.es * (s.eyeScale ?? 1)}} openK={openK} look={look} side={-1} skin={s.skin} brow={s.browColor ?? INK} browAngleExtra={0} lashes={s.lashes} red={redEyes} />
              <Eye cx={R * 0.37} R={R} p={{...p, es: p.es * (s.eyeScale ?? 1)}} openK={openK} look={look} side={1} skin={s.skin} brow={s.browColor ?? INK} browAngleExtra={0} lashes={s.lashes} red={redEyes} />
              {/* nose */}
              <path d={`M ${-R * 0.02} ${R * 0.12} Q ${R * 0.14} ${R * 0.3} ${-R * 0.02} ${R * 0.36}`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
              <ellipse cx={-R * 0.02} cy={R * 0.3} rx={R * (redNose ? 0.15 : 0.12)} ry={R * (redNose ? 0.11 : 0.08)} fill={redNose ? '#e0505a' : s.skinShade} opacity={redNose ? 0.85 : 0.35} />
              <g transform={`translate(${s.beard === 'white' ? 0 : 0} ${R * 0.6})`}>
                <Mouth R={R} p={p} talk={talk} expr={expr} lips={s.lips} />
              </g>
              {s.mustache === 'bushy' && (
                <g transform={`translate(0 ${R * 0.48 - talk * 3})`}>
                  <path d={`M 0 ${-R * 0.04} C ${-R * 0.18} ${-R * 0.16} ${-R * 0.46} ${-R * 0.12} ${-R * 0.52} ${R * 0.1} C ${-R * 0.38} ${R * 0.02} ${-R * 0.2} ${R * 0.12} 0 ${R * 0.04} C ${R * 0.2} ${R * 0.12} ${R * 0.38} ${R * 0.02} ${R * 0.52} ${R * 0.1} C ${R * 0.46} ${-R * 0.12} ${R * 0.18} ${-R * 0.16} 0 ${-R * 0.04} Z`} fill={s.hairColor} stroke={INK} strokeWidth={SW - 1} strokeLinejoin="round" />
                  {s.hairGrey && <path d={`M ${-R * 0.36} ${-R * 0.04} q ${R * 0.12} ${-R * 0.06} ${R * 0.24} 0`} stroke={s.hairGrey} strokeWidth={4} fill="none" strokeLinecap="round" />}
                </g>
              )}
              {s.mustache === 'thin' && (
                <path d={`M ${-R * 0.26} ${R * 0.5 - talk * 2} Q 0 ${R * 0.4} ${R * 0.26} ${R * 0.5 - talk * 2}`} stroke={s.hairColor} strokeWidth={9} fill="none" strokeLinecap="round" />
              )}
              {s.glasses && (
                <g fill="#ffffff" fillOpacity={0.14} stroke={INK} strokeWidth={5}>
                  <rect x={-R * 0.62} y={-R * 0.2} width={R * 0.5} height={R * 0.42} rx={R * 0.14} />
                  <rect x={R * 0.12} y={-R * 0.2} width={R * 0.5} height={R * 0.42} rx={R * 0.14} />
                  <path d={`M ${-R * 0.12} ${-R * 0.04} Q 0 ${-R * 0.12} ${R * 0.12} ${-R * 0.04}`} fill="none" />
                </g>
              )}
              {tear > 0 && (
                <g opacity={tear}>
                  <path d={`M ${-R * 0.42} ${R * 0.22} q -10 22 0 30 q 10 -8 0 -30 z`} fill="#8fd0f5" stroke={INK} strokeWidth={3} transform={`translate(0 ${tear * 18})`} />
                </g>
              )}
            </g>
            {faceExtra}
            <Hair s={s} R={R} front />
            {s.cowlick && <path d={`M ${-R * 0.05} ${-R * 0.98} q ${-R * 0.08} ${-R * 0.28} ${R * 0.12} ${-R * 0.36} q ${-R * 0.02} ${R * 0.14} ${R * 0.14} ${R * 0.2} q ${-R * 0.14} ${-R * 0.02} ${-R * 0.2} ${R * 0.16} z`} fill={s.cowlick} stroke={INK} strokeWidth={4} strokeLinejoin="round" />}
            {s.scar && <g transform={`translate(${-R * 0.52 + shift} ${-R * 0.38})`}><path d="M -14 -6 L 12 6" stroke={INK} strokeWidth={4} strokeLinecap="round" opacity={0.7} /><path d="M -6 -9 L -9 -1 M 2 -4 L -1 4" stroke={INK} strokeWidth={3} strokeLinecap="round" opacity={0.6} /></g>}
            {s.gamcha && (
              <g>
                <defs>
                  <pattern id={`gam-${s.id}`} width="26" height="26" patternUnits="userSpaceOnUse">
                    <rect width="26" height="26" fill={s.gamcha} />
                    <rect width="26" height="7" y="9" fill="#f6efe2" opacity={0.85} />
                    <rect width="7" height="26" x="9" fill="#f6efe2" opacity={0.55} />
                  </pattern>
                </defs>
                <path d={`M ${-R * 1.04} ${-R * 0.38} C ${-R * 1.02} ${-R * 1.18} ${R * 1.02} ${-R * 1.18} ${R * 1.04} ${-R * 0.38} C ${R * 0.7} ${-R * 0.52} ${-R * 0.7} ${-R * 0.52} ${-R * 1.04} ${-R * 0.38} Z`} fill={`url(#gam-${s.id})`} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
                <path d={`M ${-R * 1.02} ${-R * 0.46} C ${-R * 0.6} ${-R * 0.66} ${R * 0.6} ${-R * 0.66} ${R * 1.02} ${-R * 0.46}`} stroke={INK} strokeWidth={4} fill="none" opacity={0.5} />
                <g transform={`translate(${R * 0.98} ${-R * 0.56})`}>
                  <ellipse rx={R * 0.17} ry={R * 0.14} fill={`url(#gam-${s.id})`} stroke={INK} strokeWidth={SW - 1} />
                  <path d={`M ${R * 0.06} ${R * 0.06} q ${R * 0.22} ${R * 0.14} ${R * 0.2} ${R * 0.42} l ${-R * 0.14} ${-R * 0.02} q 0 ${-R * 0.22} ${-R * 0.16} ${-R * 0.3} z`} fill={`url(#gam-${s.id})`} stroke={INK} strokeWidth={SW - 1} strokeLinejoin="round" />
                </g>
              </g>
            )}
            {s.pencil && <g transform={`translate(${R * 0.92} ${-R * 0.2}) rotate(62)`}><rect x={-7} y={-60} width={14} height={110} fill="#f2c23a" stroke={INK} strokeWidth={3.5} /><path d="M -7 50 L 0 68 L 7 50 Z" fill="#e8c9a0" stroke={INK} strokeWidth={3} /><rect x={-7} y={-68} width={14} height={12} fill="#e88a9a" stroke={INK} strokeWidth={3} /></g>}
            {s.cap && (
              <g transform={`translate(0 ${-R * 0.2})`}>
                <path d={`M ${-R * 1.0} ${-R * 0.42} C ${-R * 1.02} ${-R * 1.32} ${R * 1.02} ${-R * 1.32} ${R * 1.0} ${-R * 0.42} Z`} fill={s.cap} stroke={INK} strokeWidth={SW} />
                <path d={`M ${-R * 0.6} ${-R * 0.9} Q 0 ${-R * 1.08} ${R * 0.6} ${-R * 0.9}`} stroke="#fff" strokeWidth={5} opacity={0.18} fill="none" />
                <path d={`M ${-R * 1.08} ${-R * 0.4} Q 0 ${-R * 0.18} ${R * 1.08} ${-R * 0.4} Q ${R * 0.9} ${-R * 0.26} 0 ${-R * 0.12} Q ${-R * 0.9} ${-R * 0.26} ${-R * 1.08} ${-R * 0.4} Z`} fill="#4a4231" stroke={INK} strokeWidth={SW - 1} strokeLinejoin="round" />
                <rect x={-R * 0.16} y={-R * 0.72} width={R * 0.32} height={R * 0.2} rx={5} fill="#d6b24a" stroke={INK} strokeWidth={3} />
              </g>
            )}
            {s.monkey && (
              <g>
                <path fillRule="evenodd" d={`M ${-R * 1.1} ${R * 0.1} C ${-R * 1.16} ${-R * 1.28} ${R * 1.16} ${-R * 1.28} ${R * 1.1} ${R * 0.1} C ${R * 1.08} ${R * 0.9} ${R * 0.6} ${R * 1.3} 0 ${R * 1.32} C ${-R * 0.6} ${R * 1.3} ${-R * 1.08} ${R * 0.9} ${-R * 1.1} ${R * 0.1} Z M ${-R * 0.72} ${-R * 0.34} Q 0 ${-R * 0.46} ${R * 0.72} ${-R * 0.34} Q ${R * 0.8} ${-R * 0.02} ${R * 0.66} ${R * 0.24} Q 0 ${R * 0.34} ${-R * 0.66} ${R * 0.24} Q ${-R * 0.8} ${-R * 0.02} ${-R * 0.72} ${-R * 0.34} Z`} fill={s.monkey} stroke={INK} strokeWidth={SW} />
                {[-0.6, -0.3, 0, 0.3, 0.6].map((k) => <path key={k} d={`M ${k * R} ${-R * 1.02 + Math.abs(k) * R * 0.25} L ${k * R * 1.05} ${-R * 0.5}`} stroke="#000" strokeWidth={4} opacity={0.15} />)}
                <path d={`M ${-R * 0.9} ${R * 0.6} Q 0 ${R * 0.96} ${R * 0.9} ${R * 0.6}`} stroke="#000" strokeWidth={5} opacity={0.15} fill="none" />
                <circle cx={0} cy={-R * 1.04} r={R * 0.2} fill={s.monkey} stroke={INK} strokeWidth={SW} />
              </g>
            )}
            {headExtra}
            {sweat > 0 && (
              <path d={`M ${R * 0.88} ${-R * 0.45} q -16 30 0 38 q 16 -8 0 -38 z`} fill="#9fdcff" stroke={INK} strokeWidth={4} opacity={sweat} transform={`translate(${12} ${(f % 40) * 0.4 * sweat})`} />
            )}
          </g>
          {phoneEar && <EarArm side={phoneEar} s={s} sx={shoulderPos(phoneEar)[0]} sy={shoulderPos(phoneEar)[1]} ex={phoneEar * R * 0.86 + shift * 0.4} ey={headCY + br * 1.2 + R * 0.2} ua={ua} fa={fa} th={th} topFill={topFill} />}
        </g>
      </g>
    </g>
  );
};
