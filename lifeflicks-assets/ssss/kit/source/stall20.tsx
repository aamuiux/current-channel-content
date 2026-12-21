import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Char, renderChar, headTop, F} from './common';
import {SetDefs, Sky, Buildings, Ground, StallBack, Counter, Bench, LightOverlay, GlassCup} from '../set/Stall';
import {FlaskDefs} from '../characters/Props';
import {Cam, Layer, World, toScreen} from '../set/World';
import {SpeechBubble, BubbleAnchor} from '../ui/Text';
import {INK} from '../characters/specs';
import {clamp, pop} from '../lib/anim';

/* ───────── old CRT TV with rabbit-ear antenna ───────── */
export type TVMode = 'off' | 'static' | 'pic' | 'glow';
const rnd = (i: number, f: number) => (((i * 9301 + f * 49297 + 17) % 233280) / 233280);

export const TV20: React.FC<{x: number; y: number; s?: number; f: number; mode: TVMode; a1?: number; a2?: number; flash?: number; cheer?: number}> = ({x, y, s = 1, f, mode, a1 = -28, a2 = 24, flash = 0, cheer = 0}) => {
  const W = 340, H = 270;
  const sw = 214, sh = 178;
  const noise = Array.from({length: 70}).map((_, i) => {
    const w = 18 + rnd(i + 3, f) * 70, h = 4 + rnd(i + 9, f) * 12;
    const px = -sw / 2 + rnd(i + 1, f * 3) * (sw - w), py = -sh / 2 + rnd(i + 5, f * 2) * (sh - h);
    const g = Math.floor(120 + rnd(i + 7, f) * 135);
    return <rect key={i} x={px} y={py} width={w} height={h} fill={`rgb(${g},${g},${g})`} />;
  });
  const players = Array.from({length: 8}).map((_, i) => (
    <g key={i} transform={`translate(${-70 + (i % 4) * 46 + Math.sin(f * 0.1 + i) * 8} ${-10 + Math.floor(i / 4) * 40 + Math.cos(f * 0.13 + i) * 5})`}>
      <circle r={6} fill={i % 2 ? '#fff' : '#ffd84a'} /><rect x={-5} y={5} width={10} height={14} rx={3} fill={i % 2 ? '#e8504a' : '#3d9be0'} />
    </g>
  ));
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* antenna */}
      <g transform={`translate(0 ${-H})`}>
        <circle r={14} fill="#2b2b30" stroke={INK} strokeWidth={4} />
        <g transform={`rotate(${a1})`}><line x1={0} y1={0} x2={0} y2={-190} stroke="#c9cfd4" strokeWidth={7} strokeLinecap="round" /><circle cy={-192} r={9} fill="#e8504a" stroke={INK} strokeWidth={3} /></g>
        <g transform={`rotate(${a2})`}><line x1={0} y1={0} x2={0} y2={-170} stroke="#c9cfd4" strokeWidth={7} strokeLinecap="round" /><circle cy={-172} r={9} fill="#3d9be0" stroke={INK} strokeWidth={3} /></g>
      </g>
      {/* lace doily */}
      <ellipse cx={0} cy={4} rx={W / 2 + 18} ry={12} fill="#f3ede0" stroke={INK} strokeWidth={3} />
      {/* body */}
      <rect x={-W / 2} y={-H} width={W} height={H} rx={26} fill="#8a5a34" stroke={INK} strokeWidth={6} />
      <rect x={-W / 2 + 6} y={-H + 6} width={W - 12} height={14} rx={7} fill="#a8723f" opacity={0.7} />
      <rect x={-W / 2 + 18} y={-H + 26} width={sw + 30} height={sh + 34} rx={28} fill="#4a2e1a" stroke={INK} strokeWidth={4} />
      {/* panel */}
      <g transform={`translate(${W / 2 - 54} ${-H + 54})`}>
        <circle r={20} fill="#d9d2c0" stroke={INK} strokeWidth={4} /><line x1={0} y1={0} x2={9} y2={-12} stroke={INK} strokeWidth={4} />
        <circle cy={58} r={20} fill="#d9d2c0" stroke={INK} strokeWidth={4} /><line x1={0} y1={58} x2={-10} y2={46} stroke={INK} strokeWidth={4} />
        {[0, 1, 2, 3, 4].map((i) => <line key={i} x1={-22} x2={22} y1={108 + i * 11} y2={108 + i * 11} stroke="#2a1a10" strokeWidth={4} />)}
      </g>
      {/* screen */}
      <g transform={`translate(${-W / 2 + 18 + 15 + sw / 2} ${-H + 26 + 17 + sh / 2})`}>
        <clipPath id={`tvclip-${x}`}><rect x={-sw / 2} y={-sh / 2} width={sw} height={sh} rx={34} /></clipPath>
        <rect x={-sw / 2} y={-sh / 2} width={sw} height={sh} rx={34} fill={mode === 'off' ? '#1d2a2c' : '#bbb'} stroke={INK} strokeWidth={5} />
        <g clipPath={`url(#tvclip-${x})`}>
          {mode === 'static' && <g><rect x={-sw / 2} y={-sh / 2} width={sw} height={sh} fill="#9a9a9a" />{noise}</g>}
          {mode === 'pic' && (
            <g transform={`scale(${1 + cheer * 0.03 * Math.sin(f * 0.8)})`}>
              <rect x={-sw / 2} y={-sh / 2} width={sw} height={sh} fill="#3f9d52" />
              {[0, 1, 2, 3].map((i) => <rect key={i} x={-sw / 2} y={-sh / 2 + i * 46} width={sw} height={23} fill="#4aaa5c" />)}
              <rect x={-sw / 2 + 14} y={-sh / 2 + 14} width={sw - 28} height={sh - 28} fill="none" stroke="#fff" strokeWidth={3} opacity={0.8} />
              {players}
              <circle cx={Math.sin(f * 0.15) * 70} cy={Math.cos(f * 0.21) * 24 - 6} r={5} fill="#fff" stroke={INK} strokeWidth={1.5} />
              <rect x={-sw / 2} y={-sh / 2} width={96} height={26} fill="#c9302c" /><circle cx={-sw / 2 + 14} cy={-sh / 2 + 13} r={5} fill="#fff" opacity={0.5 + 0.5 * Math.sin(f * 0.2)} />
              <rect x={-sw / 2 + 28} y={-sh / 2 + 9} width={56} height={8} fill="#fff" opacity={0.85} />
            </g>
          )}
          {mode === 'glow' && <rect x={-sw / 2} y={-sh / 2} width={sw} height={sh} fill="#6b7a7a" opacity={0.8} />}
          {mode !== 'off' && <ellipse cx={-50} cy={-56} rx={46} ry={20} fill="#fff" opacity={0.2} transform="rotate(-18)" />}
          {mode === 'off' && <ellipse cx={-50} cy={-52} rx={52} ry={20} fill="#fff" opacity={0.1} transform="rotate(-18)" />}
          {flash > 0 && <rect x={-sw / 2} y={-sh / 2} width={sw} height={sh} fill="#fff" opacity={flash} />}
          {[...Array(12)].map((_, i) => <line key={i} x1={-sw / 2} x2={sw / 2} y1={-sh / 2 + i * 15 + (f * 0.6) % 15} y2={-sh / 2 + i * 15 + (f * 0.6) % 15} stroke="#000" strokeWidth={2} opacity={0.08} />)}
        </g>
      </g>
      {/* feet */}
      <rect x={-W / 2 + 26} y={0} width={36} height={14} rx={4} fill="#3a2414" stroke={INK} strokeWidth={3} />
      <rect x={W / 2 - 62} y={0} width={36} height={14} rx={4} fill="#3a2414" stroke={INK} strokeWidth={3} />
      {(mode === 'static' || mode === 'pic' || mode === 'glow') && <ellipse cx={-26} cy={-H / 2 - 4} rx={260} ry={220} fill="#cfe9ff" opacity={mode === 'pic' ? 0.16 : 0.1} style={{mixBlendMode: 'screen'}} />}
    </g>
  );
};

/* ───────── hurricane lamp ───────── */
export const Hurricane: React.FC<{x: number; y: number; s?: number; f: number; on?: number}> = ({x, y, s = 1, f, on = 1}) => {
  const fl = 1 + Math.sin(f * 0.23) * 0.06 + Math.sin(f * 0.61) * 0.04;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {on > 0 && <ellipse cx={0} cy={-70} rx={260 * fl} ry={230 * fl} fill="url(#lampGlow)" opacity={0.85 * on} style={{mixBlendMode: 'screen'}} />}
      <rect x={-34} y={-14} width={68} height={16} rx={6} fill="#6a6a70" stroke={INK} strokeWidth={4} />
      <path d="M -26 -14 Q -40 -70 -18 -108 L 18 -108 Q 40 -70 26 -14 Z" fill="#ffe9a8" fillOpacity={0.35 + 0.4 * on} stroke={INK} strokeWidth={4} />
      <path d={`M 0 -18 q ${-10} -24 0 ${-44 - fl * 6} q 10 20 0 ${44 + fl * 6} z`} fill={on > 0 ? '#ffb02e' : '#555'} />
      <rect x={-22} y={-122} width={44} height={16} rx={6} fill="#6a6a70" stroke={INK} strokeWidth={4} />
      <path d="M -14 -122 Q 0 -150 14 -122" fill="none" stroke={INK} strokeWidth={5} />
    </g>
  );
};

/* ───────── bench cups ───────── */
export const BENCH_X = 540, BENCH_Y = 1700, BENCH_W = 920;
export const cupX = (i: number) => 540 - 385 + i * 70;
export type BenchCups = {f: number; shown: (i: number) => number; filled?: (i: number) => number; steam?: boolean};
const BenchCupsLayer: React.FC<BenchCups> = ({f, shown, filled, steam}) => (
  <g>
    {Array.from({length: 12}).map((_, i) => {
      const p = shown(i);
      if (p <= 0.01) return null;
      const fl = filled ? filled(i) : 0;
      return (
        <g key={i} transform={`translate(${cupX(i)} ${BENCH_Y - 30 - (1 - p) * 70}) scale(${0.95 * Math.min(1, p)})`} opacity={clamp(p * 2)}>
          <GlassCup x={0} y={0} s={1.15} full={fl} steam={steam && fl > 0 ? 1 : 0} f={f + i * 13} />
        </g>
      );
    })}
  </g>
);

/* ───────── the stall shot ───────── */
export type Stall20Props = {
  f: number;
  tod: number;
  cam: Cam;
  lampOn?: number;
  back?: Char[];
  front?: Char[];
  far?: Char[];
  sitters?: Char[];
  behindBench?: Char[];
  tv?: {mode: TVMode; a1?: number; a2?: number; flash?: number; cheer?: number; x?: number; y?: number; s?: number} | null;
  benchCups?: BenchCups | null;
  worldTop?: React.ReactNode;
  midTop?: React.ReactNode;
  screen?: React.ReactNode;
  html?: React.ReactNode;
  filter?: string;
  bubbles?: boolean;
  extraAnch?: Char[];
  counter?: {cups?: boolean; ledger?: boolean; steam?: number};
  hurricane?: number | null;
  dim?: number;
  bench?: boolean;
};

export const Stall20: React.FC<Stall20Props> = (p) => {
  const {f, tod, cam, lampOn = 0} = p;
  const seat = (c: Char): Char => (c.sit ? {...c, y: 1674 + 0.24 * c.spec.H * (c.scale ?? 1)} : c);
  const sitters = (p.sitters ?? []).map(seat);
  const all: Char[] = [...(p.far ?? []), ...(p.back ?? []), ...(p.front ?? []), ...sitters, ...(p.behindBench ?? []), ...(p.extraAnch ?? [])];
  const anchors: {spk: string; a: BubbleAnchor; w?: number}[] = [];
  if (p.bubbles !== false) {
    for (const c of all) {
      if (!c.spk) continue;
      const [wx, wy] = headTop(c);
      const [sx, sy] = toScreen(cam, wx, wy);
      anchors.push({spk: c.spk, a: {x: Math.max(220, Math.min(860, sx)), y: Math.max(300, sy), side: c.bubbleSide}, w: c.bubbleW});
    }
  }
  const tv = p.tv === undefined ? {mode: 'off' as TVMode} : p.tv;
  return (
    <AbsoluteFill style={{filter: p.filter}}>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <SetDefs tod={tod} />
        <FlaskDefs />
        <World cam={cam}>
          <Layer depth={0.55}><Sky tod={tod} f={f} /></Layer>
          <Layer depth={0.3}><Buildings tod={tod} /></Layer>
          <Ground tod={tod} />
          {(p.far ?? []).map((c) => renderChar(c, f))}
          <StallBack tod={tod} f={f} lampOn={lampOn} />
          {tv && <TV20 x={tv.x ?? 330} y={tv.y ?? 1055} s={tv.s ?? 1} f={f} mode={tv.mode} a1={tv.a1} a2={tv.a2} flash={tv.flash} cheer={tv.cheer} />}
          {(p.back ?? []).map((c) => renderChar(c, f))}
          <Counter tod={tod} f={f} cups={p.counter?.cups ?? false} ledger={p.counter?.ledger ?? false} steam={p.counter?.steam ?? 1} />
          {p.hurricane != null && <Hurricane x={160} y={1224} f={f} on={p.hurricane} />}
          {p.midTop}
          {(p.behindBench ?? []).map((c) => renderChar(c, f))}
          {p.bench !== false && (
            <g>
              <Bench x={BENCH_X} y={BENCH_Y} w={BENCH_W} />
              {p.benchCups && <BenchCupsLayer {...p.benchCups} />}
              {sitters.map((c) => renderChar(c, f))}
            </g>
          )}
          {(p.front ?? []).map((c) => renderChar(c, f))}
          {p.worldTop}
          <LightOverlay tod={tod} lampOn={lampOn} f={f} />
        </World>
        {p.dim ? <rect x={-1100} width={3280} height={1920} fill="#120c18" opacity={p.dim} /> : null}
        {p.screen}
      </svg>
      {anchors.map((a) => <SpeechBubble key={a.spk} f={f} spk={a.spk} anchor={a.a} maxW={a.w ?? 640} />)}
      {p.html}
    </AbsoluteFill>
  );
};
export {F};
