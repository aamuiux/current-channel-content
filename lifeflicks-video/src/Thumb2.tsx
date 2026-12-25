import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Ep2} from './Ep2';
import {INK} from './characters/specs';
import {FONT, FONT_DISPLAY} from './ui/fonts';

// পর্ব ২ cover, same layout as পর্ব ১: blurred scene behind, framed card of the dive moment, two-line title.
// Keep all text inside y 285..1635: web grids crop the cover to 4:5.
const CARD = {x: 90, y: 275, w: 900};
const K = CARD.w / 1080;

export const Thumb2: React.FC = () => {
  const st: React.CSSProperties = {fontFamily: FONT_DISPLAY, fontWeight: 800, textAlign: 'center', lineHeight: 1, WebkitTextStroke: `20px #111`, paintOrder: 'stroke fill', filter: 'drop-shadow(0 10px 6px rgba(0,0,0,0.45))'};
  return (
    <AbsoluteFill style={{background: '#14100e', overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, transform: 'scale(1.15)', filter: 'blur(22px) brightness(0.6) saturate(1.1)'}}>
        <Ep2 thumb />
      </div>
      <div style={{position: 'absolute', left: CARD.x, top: CARD.y, width: CARD.w, height: 1920 * K, overflow: 'hidden', boxShadow: '0 24px 60px rgba(0,0,0,0.55)'}}>
        <div style={{width: 1080, height: 1920, transform: `scale(${K})`, transformOrigin: '0 0'}}>
          <Ep2 thumb />
        </div>
        {/* LIVE badge + 5.1K, as on Nusrat's phone */}
        <div style={{position: 'absolute', left: 40, top: 1230, display: 'flex', gap: 14, alignItems: 'center'}}>
          <div style={{background: '#e2483c', border: `6px solid ${INK}`, borderRadius: 14, padding: '4px 22px 8px', fontFamily: 'Arial, sans-serif', fontWeight: 900, fontSize: 62, color: '#fff'}}>LIVE</div>
          <div style={{background: 'rgba(0,0,0,0.6)', border: `6px solid ${INK}`, borderRadius: 14, padding: '2px 20px 8px', fontFamily: FONT, fontWeight: 700, fontSize: 62, color: '#fff'}}>৫.১ হাজার</div>
        </div>
      </div>
      <div style={{position: 'absolute', top: 440, width: 1080, ...st, fontSize: 120, color: '#ffffff'}}>লাইভে</div>
      <div style={{position: 'absolute', top: 565, width: 1080, ...st, fontSize: 160, color: '#ffd21f'}}>পুকুরে গোসল!?</div>
      <div style={{position: 'absolute', top: 1180, right: 70, ...st, fontSize: 260, color: '#e2483c', transform: 'rotate(10deg)'}}>!</div>
      <div style={{position: 'absolute', top: 305, width: 1080, display: 'flex', justifyContent: 'center'}}>
        <div style={{background: '#d9473d', border: `8px solid ${INK}`, borderRadius: 28, padding: '0 40px 10px', fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: 82, lineHeight: 1.1, color: '#fff7e2', transform: 'rotate(-3deg)', boxShadow: '0 10px 0 rgba(0,0,0,0.4)'}}>পর্ব ২</div>
      </div>
    </AbsoluteFill>
  );
};
