import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Ep1} from './Ep1';
import {INK} from './characters/specs';
import {FONT_DISPLAY} from './ui/fonts';

// Same layout as the channel's Shorts covers: blurred, darkened scene behind;
// a framed card of the scene in the middle; two-line title (white, then big yellow) over its top.
const CARD = {x: 90, y: 275, w: 900};
const K = CARD.w / 1080;

export const Thumb: React.FC = () => {
  const st: React.CSSProperties = {fontFamily: FONT_DISPLAY, fontWeight: 800, textAlign: 'center', lineHeight: 1, WebkitTextStroke: `20px #111`, paintOrder: 'stroke fill', filter: 'drop-shadow(0 10px 6px rgba(0,0,0,0.45))'};
  return (
    <AbsoluteFill style={{background: '#14100e', overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, transform: 'scale(1.15)', filter: 'blur(22px) brightness(0.6) saturate(1.1)'}}>
        <Ep1 thumb />
      </div>
      <div style={{position: 'absolute', left: CARD.x, top: CARD.y, width: CARD.w, height: 1920 * K, overflow: 'hidden', boxShadow: '0 24px 60px rgba(0,0,0,0.55)'}}>
        <div style={{width: 1080, height: 1920, transform: `scale(${K})`, transformOrigin: '0 0'}}>
          <Ep1 thumb />
        </div>
      </div>
      <div style={{position: 'absolute', top: 360, width: 1080, ...st, fontSize: 140, color: '#ffffff'}}>গোসল করলে</div>
      <div style={{position: 'absolute', top: 505, width: 1080, ...st, fontSize: 215, color: '#ffd21f'}}>চা ফ্রি?</div>
      <div style={{position: 'absolute', top: 120, width: 1080, display: 'flex', justifyContent: 'center'}}>
        <div style={{background: '#d9473d', border: `8px solid ${INK}`, borderRadius: 28, padding: '6px 44px 16px', fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: 96, lineHeight: 1.1, color: '#fff7e2', transform: 'rotate(-3deg)', boxShadow: '0 10px 0 rgba(0,0,0,0.4)'}}>পর্ব ১</div>
      </div>
    </AbsoluteFill>
  );
};
