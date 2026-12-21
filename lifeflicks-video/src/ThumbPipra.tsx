import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Pipra} from './Pipra';
import {INK} from './characters/specs';
import {FONT, FONT_DISPLAY} from './ui/fonts';
import {Ant} from './set/PipraProps';

// পিঁপড়া সাক্ষী cover, same layout as the শীতের গোসল covers: blurred scene behind, framed card, two-line title.
const CARD = {x: 90, y: 275, w: 900};
const K = CARD.w / 1080;
const SCENE = 3150;   // wide: everyone glaring at Kuddus
const BG = 2590;      // macro: glowing scent trail

export const ThumbPipra: React.FC = () => {
  const st: React.CSSProperties = {fontFamily: FONT_DISPLAY, fontWeight: 800, textAlign: 'center', lineHeight: 1, WebkitTextStroke: `20px #111`, paintOrder: 'stroke fill', filter: 'drop-shadow(0 10px 6px rgba(0,0,0,0.45))'};
  return (
    <AbsoluteFill style={{background: '#14100e', overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, transform: 'scale(1.15)', filter: 'blur(22px) brightness(0.55) saturate(1.1)'}}>
        <Pipra at={BG} thumb />
      </div>
      <div style={{position: 'absolute', left: CARD.x, top: CARD.y, width: CARD.w, height: 1920 * K, overflow: 'hidden', boxShadow: '0 24px 60px rgba(0,0,0,0.55)'}}>
        <div style={{width: 1080, height: 1920, transform: `scale(${K})`, transformOrigin: '0 0'}}>
          <Pipra at={SCENE} thumb />
        </div>
        {/* a giant ant marching up the card */}
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0, width: CARD.w, height: 1920 * K}}>
          <Ant x={860} y={1560} deg={-70} f={12} s={5.2} seed={2} />
          <Ant x={700} y={1820} deg={-80} f={30} s={3.4} seed={5} />
        </svg>
        {/* the stolen note, as a sticker */}
        <div style={{position: 'absolute', right: 14, top: 560, transform: 'rotate(8deg)', background: '#b9d58c', border: `7px solid ${INK}`, borderRadius: 12, padding: '8px 26px 14px', fontFamily: FONT, fontWeight: 700, fontSize: 74, color: '#2f4f1a', boxShadow: '0 10px 0 rgba(0,0,0,0.35)'}}>৫০০ ৳</div>
      </div>
      <div style={{position: 'absolute', top: 330, width: 1080, ...st, fontSize: 140, color: '#ffffff'}}>৫০০ টাকার চোর</div>
      <div style={{position: 'absolute', top: 490, width: 1080, ...st, fontSize: 168, color: '#ffd21f'}}>ধরল পিঁপড়া!</div>
      <div style={{position: 'absolute', top: 860, left: 40, ...st, fontSize: 230, color: '#e2483c', transform: 'rotate(-10deg)'}}>?</div>
    </AbsoluteFill>
  );
};
