import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Person} from './characters/Person';
import {INK, Spec} from './characters/specs';
import {KUDDUS} from './characters/kuddus';
import {WetHair} from './set/EpProps';
import {Brick} from './set/Ep2Props';
import {FONT_DISPLAY} from './ui/fonts';
import {rnd} from './lib/anim';

// পর্ব ৩ cover, same card + badge layout as পর্ব ১ and ২. The question is the picture: did a man fall in, or a brick?
// Keep all text inside y 285..1635: web grids crop the cover to 4:5.
const CARD = {x: 90, y: 275, w: 900};
const K = CARD.w / 1080;
const WATER = 1500;
const KUD: Spec = {...KUDDUS, id: 'KT3', top: 'tshirt', topColor: '#f1eee6', topShade: '#d3cec2', topAccent: '#f1eee6', sleeve: 'short', shoe: 'sandal', shoeColor: '#6b4a30'};

const Splash: React.FC<{x: number; w: number; h: number; seed: number}> = ({x, w, h, seed}) => {
  const n = 7;
  let d = `M ${x - w} ${WATER + 60}`;
  for (let i = 0; i < n; i++) {
    const a = x - w + (2 * w * (i + 0.5)) / n, b = x - w + (2 * w * (i + 1)) / n;
    const out = (i - (n - 1) / 2) / n, top = WATER - h * (0.55 + 0.45 * Math.abs(out) * 2);
    d += ` Q ${a + out * 60} ${WATER - h * 0.1} ${a + out * 170} ${top} Q ${a + out * 110 + 26} ${WATER - h * 0.1} ${b} ${WATER + (i === n - 1 ? 60 : 6)}`;
  }
  return (
    <g>
      <path d={`${d} Z`} fill="#bfe9f8" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
      {Array.from({length: 9}).map((_, i) => <path key={i} d="M 0 -26 q -19 34 0 46 q 19 -12 0 -46 z" fill="#d8f3fc" stroke={INK} strokeWidth={6} transform={`translate(${x + ((i / 8) * 2 - 1) * w * 0.95} ${WATER - h - 30 - Math.abs(rnd(i * 3 + seed)) * 90}) rotate(${rnd(i + seed) * 40}) scale(${0.8 + 0.4 * Math.abs(rnd(i + 5))})`} />)}
    </g>
  );
};

const Scene: React.FC = () => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute'}}>
    <defs>
      <linearGradient id="t3a" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#8fd6ee" /><stop offset="1" stopColor="#4fa9cc" /></linearGradient>
      <linearGradient id="t3b" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#ffc46b" /><stop offset="1" stopColor="#f08a3c" /></linearGradient>
      <linearGradient id="t3w" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#3f93b5" /><stop offset="1" stopColor="#235f7d" /></linearGradient>
    </defs>
    <rect width={1080} height={1920} fill="url(#t3a)" />
    <path d="M 640 0 L 1080 0 L 1080 1920 L 440 1920 Z" fill="url(#t3b)" />
    {/* speed lines: both are coming down fast */}
    {[[70, 560, 300], [180, 480, 200], [470, 600, 210], [700, 560, 230], [860, 470, 260], [1010, 580, 300]].map(([x, y, l], i) => <line key={i} x1={x} y1={y} x2={x} y2={y + l} stroke="#fff" strokeWidth={14} strokeLinecap="round" opacity={0.75} />)}
    <line x1={640} y1={0} x2={440} y2={1920} stroke="#fff" strokeWidth={22} />
    <g transform="translate(272 965) rotate(-8) scale(1.55)">
      <g transform={`translate(0 ${KUD.H - KUD.headR})`}>
        <Person spec={KUD} x={0} y={0} frame={110} expr="shocked" look={[0.35, 0.35]} lArm={[166, 6]} rArm={[164, 8]} seed={1} redNose headExtra={<WetHair R={KUD.headR} f={20} />} />
      </g>
    </g>
    <g transform="translate(815 1000) rotate(-22)"><Brick s={4.7} /></g>
    <rect y={WATER} width={1080} height={420} fill="url(#t3w)" />
    <Splash x={262} w={270} h={170} seed={2} />
    <Splash x={820} w={230} h={190} seed={9} />
    <path d={`M 0 ${WATER + 30} Q 140 ${WATER + 6} 270 ${WATER + 34} T 540 ${WATER + 34} T 810 ${WATER + 34} T 1080 ${WATER + 30} L 1080 1920 L 0 1920 Z`} fill="url(#t3w)" stroke={INK} strokeWidth={9} />
    {[[150, 1640, 130], [560, 1700, 170], [900, 1650, 120], [330, 1790, 150], [780, 1810, 180]].map(([x, y, w], i) => <path key={i} d={`M ${x} ${y} q ${w / 2} -22 ${w} 0`} stroke="#bfe9f8" strokeWidth={12} fill="none" strokeLinecap="round" opacity={0.8} />)}
  </svg>
);

export const Thumb3: React.FC = () => {
  const st: React.CSSProperties = {fontFamily: FONT_DISPLAY, fontWeight: 800, textAlign: 'center', lineHeight: 1, WebkitTextStroke: `22px #111`, paintOrder: 'stroke fill', filter: 'drop-shadow(0 10px 6px rgba(0,0,0,0.45))'};
  return (
    <AbsoluteFill style={{background: '#14100e', overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, transform: 'scale(1.15)', filter: 'blur(22px) brightness(0.6) saturate(1.1)'}}><Scene /></div>
      <div style={{position: 'absolute', left: CARD.x, top: CARD.y, width: CARD.w, height: 1920 * K, overflow: 'hidden', boxShadow: '0 24px 60px rgba(0,0,0,0.55)'}}>
        <div style={{width: 1080, height: 1920, transform: `scale(${K})`, transformOrigin: '0 0'}}><Scene /></div>
      </div>
      <div style={{position: 'absolute', top: 440, width: 1080, ...st, fontSize: 140, color: '#ffffff'}}>মানুষ পড়ছে,</div>
      <div style={{position: 'absolute', top: 585, width: 1080, ...st, fontSize: 185, color: '#ffd21f'}}>না ইট?</div>
      <div style={{position: 'absolute', top: 1455, width: 1080, ...st, fontSize: 150, color: '#8fe0ff', transform: 'rotate(-4deg)'}}>ঝপাস!</div>
      <div style={{position: 'absolute', top: 305, width: 1080, display: 'flex', justifyContent: 'center'}}>
        <div style={{background: '#d9473d', border: `8px solid ${INK}`, borderRadius: 28, padding: '0 40px 10px', fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: 82, lineHeight: 1.1, color: '#fff7e2', transform: 'rotate(-3deg)', boxShadow: '0 10px 0 rgba(0,0,0,0.4)'}}>পর্ব ৩</div>
      </div>
    </AbsoluteFill>
  );
};
