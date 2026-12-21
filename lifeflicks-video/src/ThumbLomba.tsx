import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Lomba} from './Lomba';
import {INK} from './characters/specs';
import {FONT, FONT_DISPLAY} from './ui/fonts';

// লম্বা চোর cover: a tight shot of the measuring post so the tape, the ruler on Fazlu's head and the two chalk
// marks read at thumbnail size. Blurred dawn scene behind, two-line title below.
const CARD = {x: 90, y: 200, w: 900};
const K = CARD.w / 1080;
const SCENE = 100;                              // hook frame: shocked Fazlu under the ruler
const CAM = {x: 430, y: 1235, z: 2.6};          // tight on the post and his head
const BG = 4250;

// screen positions of the marks in the card's own 1080-wide space (world → screen with CAM)
const sy = (wy: number) => 960 + CAM.z * (wy - CAM.y);
const FAZ_NOW = 1885 - 780 + 4, FAZ_AM = FAZ_NOW - 36;

export const ThumbLomba: React.FC = () => {
  const st: React.CSSProperties = {fontFamily: FONT_DISPLAY, fontWeight: 800, textAlign: 'center', lineHeight: 1, WebkitTextStroke: `20px #111`, paintOrder: 'stroke fill', filter: 'drop-shadow(0 10px 6px rgba(0,0,0,0.45))'};
  const tag: React.CSSProperties = {position: 'absolute', border: `8px solid ${INK}`, borderRadius: 20, padding: '4px 22px 12px', fontFamily: FONT, fontWeight: 700, fontSize: 70, color: '#2b1d16', boxShadow: '0 10px 0 rgba(0,0,0,0.35)', whiteSpace: 'nowrap'};
  return (
    <AbsoluteFill style={{background: '#14100e', overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, transform: 'scale(1.15)', filter: 'blur(22px) brightness(0.55) saturate(1.1)'}}>
        <Lomba at={BG} thumb />
      </div>
      <div style={{position: 'absolute', left: CARD.x, top: CARD.y, width: CARD.w, height: 1920 * K, overflow: 'hidden', boxShadow: '0 24px 60px rgba(0,0,0,0.55)'}}>
        <div style={{width: 1080, height: 1920, transform: `scale(${K})`, transformOrigin: '0 0'}}>
          <Lomba at={SCENE} thumb camOverride={CAM} />
          {/* tags pointing at the two chalk marks */}
          <div style={{...tag, left: 24, top: sy(FAZ_AM) - 62, background: '#f6c638', transform: 'rotate(-4deg)'}}>সকালে →</div>
          <div style={{...tag, left: 24, top: sy(FAZ_NOW) + 18, background: '#ffd0d6', transform: 'rotate(3deg)'}}>রাতে →</div>
          {/* the gap, called out */}
          <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
            <g stroke="#e2483c" strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round">
              <line x1={292} y1={sy(FAZ_AM) + 14} x2={292} y2={sy(FAZ_NOW) - 14} />
              <path d={`M 274 ${sy(FAZ_AM) + 34} l 18 -20 l 18 20 M 274 ${sy(FAZ_NOW) - 34} l 18 20 l 18 -20`} />
            </g>
          </svg>
        </div>
      </div>
      <div style={{position: 'absolute', top: 1390, width: 1080, ...st, fontSize: 150, color: '#ffffff'}}>সকালে লম্বা,</div>
      <div style={{position: 'absolute', top: 1550, width: 1080, ...st, fontSize: 170, color: '#ffd21f'}}>রাতে খাটো!?</div>
    </AbsoluteFill>
  );
};
