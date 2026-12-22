import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Asol, MA, NUSRAT} from './Asol';
import {Person} from './characters/Person';
import {INK} from './characters/specs';
import {Dog, Kitchen} from './set/AsolProps';
import {FONT_DISPLAY} from './ui/fonts';

// আসল মেয়ে না cover: the mother shouts "মন্টু!", the arrow lands on Nusrat, the real Montu sits next to her.
const CARD = {x: 90, y: 170, w: 900};
const K = CARD.w / 1080;
const F = 24;
const at = (H: number, R: number, hy: number, s: number) => hy + (H - R) * s;      // feet y that puts the face centre at hy

export const ThumbAsol: React.FC = () => {
  const st: React.CSSProperties = {fontFamily: FONT_DISPLAY, fontWeight: 800, textAlign: 'center', lineHeight: 1, WebkitTextStroke: '22px #111', paintOrder: 'stroke fill', filter: 'drop-shadow(0 10px 6px rgba(0,0,0,0.45))'};
  return (
    <AbsoluteFill style={{background: '#14100e', overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, transform: 'scale(1.15)', filter: 'blur(22px) brightness(0.55) saturate(1.1)'}}><Asol at={1440} thumb /></div>
      <div style={{position: 'absolute', left: CARD.x, top: CARD.y, width: CARD.w, height: 1920 * K, overflow: 'hidden', boxShadow: '0 24px 60px rgba(0,0,0,0.55)'}}>
        <svg width={1080 * K} height={1920 * K} viewBox="0 0 1080 1920">
          <g transform="translate(-90 -330) scale(1.12)"><Kitchen f={F} /></g>
          <Person spec={MA} x={330} y={at(MA.H, MA.headR, 470, 2.05)} scale={2.05} frame={F} expr="angry" talk={0.95} look={[0.9, 0.5]} lArm={[14, 20]} rArm={[14, 20]} seed={5} />
          <Person spec={NUSRAT} x={800} y={at(NUSRAT.H, NUSRAT.headR, 1130, 1.9)} scale={1.9} frame={F} expr="shocked" look={[-0.9, 0.1]} lArm={[14, 20]} rArm={[14, 20]} seed={3} />
          <g transform="translate(262 1790)"><Dog f={F} s={2.0} ears={1} look={[0.5, -0.2]} /></g>
          {/* the call */}
          <path d="M 700 300 L 500 520 L 800 380 Z" fill="#fffdf6" stroke={INK} strokeWidth={12} strokeLinejoin="round" />
          <rect x={620} y={120} width={420} height={270} rx={60} fill="#fffdf6" stroke={INK} strokeWidth={12} />
          <path d="M 706 330 L 640 400 L 790 360 Z" fill="#fffdf6" />
          <text x={830} y={312} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={800} fontSize={180} fill="#d9302a">মন্টু!</text>
          {/* lands on the wrong one */}
          <path d="M 950 430 C 1030 540 1010 650 930 760" fill="none" stroke={INK} strokeWidth={50} strokeLinecap="round" /><path d="M 1000 700 L 880 830 L 868 690" fill="none" stroke={INK} strokeWidth={50} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 950 430 C 1030 540 1010 650 930 760" fill="none" stroke="#e2302a" strokeWidth={28} strokeLinecap="round" /><path d="M 1000 700 L 880 830 L 868 690" fill="none" stroke="#e2302a" strokeWidth={28} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <div style={{position: 'absolute', top: 1410, width: 1080, ...st, fontSize: 160, color: '#ffffff'}}>মা আমারে</div>
      <div style={{position: 'absolute', top: 1580, width: 1080, ...st, fontSize: 134, color: '#ffd21f'}}>কুত্তার নামে ডাকে!</div>
    </AbsoluteFill>
  );
};
