import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Person, Arm} from './characters/Person';
import {INK, Spec} from './characters/specs';
import {KUDDUS} from './characters/kuddus';
import {SetDefs, Sky, Buildings, Ground, StallBack, Counter, LightOverlay} from './set/Stall';
import {Bucket, Leaf, Muffler} from './set/EpProps';
import {clamp, rnd} from './lib/anim';
import {FONT_DISPLAY, loadFonts} from './ui/fonts';

loadFonts();

// Keep all text and the face inside y 285..1635: web grids crop the cover to 4:5.
// Episode 1 cover: only Kuddus, close up, pouring the bucket over his own head; empty stall blurred behind.
const R = KUDDUS.headR;
const HEAD = {x: 0, y: -KUDDUS.H + R}; // head centre, feet at (0, 0)
const BUCKET = {x: 22, y: HEAD.y - 137}; // where the upturned bucket is drawn
const ZOOM = 2.0;
const AT = {x: 540, y: 1360}; // head centre on screen

// two-bone arm that puts the hand on a target
const ik = (s: Spec, side: 1 | -1, tx: number, ty: number): Arm => {
  const L1 = s.H * 0.2, L2 = s.H * 0.185 + 4;
  const S = {x: side * (s.shoulderW / 2 - 16), y: -s.H + s.headR * 2.08 + 24};
  let vx = tx - S.x, vy = ty - S.y;
  let d = Math.hypot(vx, vy);
  const dMax = L1 + L2 - 1;
  if (d > dMax) { vx *= dMax / d; vy *= dMax / d; d = dMax; }
  const base = Math.atan2(-vx, vy);
  const alpha = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1));
  const pick = (th1: number) => {
    const E = {x: S.x - L1 * Math.sin(th1), y: S.y + L1 * Math.cos(th1)};
    return {th1, tht: Math.atan2(-(S.x + vx - E.x), S.y + vy - E.y), ex: E.x};
  };
  const a = pick(base + alpha), b = pick(base - alpha);
  const o = side * a.ex > side * b.ex ? a : b;
  const deg = (r: number) => ((((r * 180) / Math.PI + 540) % 360) + 360) % 360 - 180;
  return side === 1 ? [deg(-o.th1), deg(o.tht - o.th1)] : [deg(o.th1), deg(-(o.tht - o.th1))];
};

const water = {fill: '#9ed8f2', stroke: INK, strokeWidth: 3, strokeLinejoin: 'round' as const};

const Water: React.FC = () => {
  const lip = BUCKET.y - 40, top = HEAD.y - R * 0.98;
  return (
    <g>
      {/* from the bucket mouth onto the crown */}
      <path {...water} fillOpacity={0.9} d={`M -34 ${lip} L 76 ${lip} Q 78 ${top - 8} 96 ${top + 20} Q 20 ${top - 16} -60 ${top + 22} Q -36 ${top - 10} -34 ${lip} Z`} />
      {/* running down both sides, face left clear */}
      {[-1, 1].map((s) => (
        <path key={s} {...water} fillOpacity={0.85} d={`M ${s * 30} ${top} C ${s * R * 0.86} ${top - 16} ${s * R * 1.14} ${HEAD.y - 66} ${s * R * 1.12} ${HEAD.y + 62} q ${s * 2} 24 ${-s * 8} 24 q ${-s * 10} 0 ${-s * 6} -24 C ${s * R * 1.02} ${HEAD.y - 52} ${s * R * 0.74} ${top + 12} ${s * 30} ${top + 18} Z`} />
      ))}
      <path d={`M -8 ${lip + 6} L -16 ${top - 12} M 34 ${lip + 6} L 40 ${top - 14}`} stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={0.75} />
      {/* drops over the forehead */}
      {[[-46, -46, 0.9], [40, -54, 0.75], [66, -28, 1], [-78, -18, 0.8]].map(([dx, dy, k], i) => (
        <path key={i} {...water} d={`M ${dx} ${HEAD.y + dy - 12 * k} q ${-9 * k} ${16 * k} 0 ${22 * k} q ${9 * k} ${-6 * k} 0 ${-22 * k} Z`} />
      ))}
      {/* splash */}
      {Array.from({length: 26}).map((_, i) => {
        const a = Math.PI * (0.86 + (i / 25) * 1.28);
        const r = R * (1.42 + 0.42 * rnd(i + 3));
        const x = Math.cos(a) * r, y = HEAD.y - 30 + Math.sin(a) * r * 0.82;
        return <ellipse key={i} {...water} cx={x} cy={y} rx={6 + 7 * rnd(i)} ry={4 + 4 * rnd(i)} transform={`rotate(${(a * 180) / Math.PI} ${x} ${y})`} />;
      })}
    </g>
  );
};

const Title: React.FC<{top: number; size: number; color: string; children: string}> = ({top, size, color, children}) => (
  <div style={{position: 'absolute', top, width: 1080, fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: size, color, textAlign: 'center', lineHeight: 1, WebkitTextStroke: `22px ${INK}`, paintOrder: 'stroke fill', filter: 'drop-shadow(0 12px 6px rgba(0,0,0,0.45))'}}>{children}</div>
);

export const Thumb: React.FC = () => (
  <AbsoluteFill style={{background: '#14100e', overflow: 'hidden'}}>
    <div style={{position: 'absolute', inset: 0, transform: 'scale(1.1)', filter: 'blur(16px) brightness(0.72) saturate(1.1)'}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <SetDefs tod={0.12} />
        <g transform="translate(540 1100) scale(1.5) translate(-540 -1150)">
          <Sky tod={0.12} f={0} />
          <Buildings tod={0.12} f={0} />
          <Ground tod={0.12} />
          <StallBack tod={0.12} lampOn={0} f={0} />
          <Counter />
          <LightOverlay tod={0.12} lampOn={0} f={0} vignette={0.2} />
        </g>
      </svg>
    </div>
    <svg style={{position: 'absolute', inset: 0}} width={1080} height={1920} viewBox="0 0 1080 1920">
      <SetDefs tod={0.12} />
      <g transform={`translate(${AT.x} ${AT.y}) scale(${ZOOM}) translate(${-HEAD.x} ${-HEAD.y})`}>
        <Person spec={KUDDUS} x={0} y={0} frame={20} expr="shocked" look={[0, 0]} seed={1}
          lArm={ik(KUDDUS, -1, BUCKET.x - 70, BUCKET.y - 68)} rArm={ik(KUDDUS, 1, BUCKET.x + 70, BUCKET.y - 68)}
          headExtra={<g transform={`translate(${R * 0.34} ${-R * 0.56}) rotate(-24)`}><Leaf s={1.05} /></g>}
          bodyExtra={<Muffler R={R} neckY={-KUDDUS.H + R * 1.98} />} />
        <Water />
        <g transform={`translate(${BUCKET.x} ${BUCKET.y}) rotate(180 0 -65)`}><Bucket x={0} y={0} s={0.7} shadow={false} /></g>
      </g>
    </svg>
    <div style={{position: 'absolute', top: 305, width: 1080, display: 'flex', justifyContent: 'center'}}>
      <div style={{background: '#d9473d', border: `8px solid ${INK}`, borderRadius: 28, padding: '0 40px 10px', fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: 82, lineHeight: 1.1, color: '#fff7e2', transform: 'rotate(-3deg)', boxShadow: '0 10px 0 rgba(0,0,0,0.4)'}}>পর্ব ১</div>
    </div>
    <Title top={445} size={150} color="#ffffff">৭ দিন</Title>
    <Title top={600} size={180} color="#ffd21f">ফ্রি চা!</Title>
  </AbsoluteFill>
);
