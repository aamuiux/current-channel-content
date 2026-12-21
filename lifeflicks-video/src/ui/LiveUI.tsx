import React from 'react';
import {INK} from '../characters/specs';
import {FONT} from './fonts';
import {clamp, pop, rnd} from '../lib/anim';
import {FPS} from '../timeline2';

// Facebook-style live overlay on Nusrat's stream. All text stays left of the Shorts buttons (x < 860)
// and above the Shorts caption area (y < 1560).

const BN = '০১২৩৪৫৬৭৮৯';
export const bn = (s: string | number) => String(s).replace(/[0-9]/g, (d) => BN[+d]);

export const viewersAt = (t: number): number => {
  if (t < 15.65) return Math.round(12 + Math.max(0, t - 7.8) * 9.5);
  if (t < 16.05) return 340;
  if (t < 16.45) return 1200;
  return Math.round(5100 + Math.min(500, (t - 16.45) * 32));
};
export const fmtViewers = (n: number) => (n < 1000 ? bn(n) : `${bn((Math.floor(n / 100) / 10).toFixed(1))} হাজার`);

type C = {at: number; name: string; text: string; c: string};
const COMMENTS: C[] = [
  {at: 8.7, name: 'রাসেল', text: 'লাইভ দেখতেছি', c: '#3d9be0'},
  {at: 10.1, name: 'মিম', text: 'শীতে পুকুরে??', c: '#d65f7a'},
  {at: 12.4, name: 'তুহিন', text: 'কুদ্দুস ভাই জিন্দাবাদ', c: '#47b26b'},
  {at: 14.0, name: 'সুমি', text: 'ভাই কাঁপতেছেন ক্যান', c: '#f3b52f'},
  {at: 15.9, name: 'জাহিদ', text: 'ভাই পারবেন?', c: '#e8504a'},
  {at: 16.9, name: 'রনি', text: 'পুকুর লাগে না, কাল বালতি নিয়া দোকানে আসতেছি', c: '#8a63c9'},
  {at: 18.4, name: 'নীলা', text: '৫ হাজার!!!', c: '#3d9be0'},
  {at: 22.3, name: 'মিম', text: 'কী প্ল্যান??', c: '#d65f7a'},
  {at: 24.9, name: 'রাসেল', text: 'ঝাঁপ দেন ভাই!', c: '#3d9be0'},
  {at: 28.95, name: 'সুমি', text: 'কী হইলো??', c: '#f3b52f'},
  {at: 29.7, name: 'জাহিদ', text: 'অন্ধকার ক্যান', c: '#e8504a'},
  {at: 30.4, name: 'রনি', text: 'কিসের আওয়াজ!!', c: '#8a63c9'},
  {at: 31.0, name: 'নীলা', text: 'ভূত নাকি??', c: '#47b26b'},
];

/** Heart burst rate (per second) at time t. */
const heartRate = (t: number) => (t < 15.6 ? 1.2 : t < 19.5 ? 9 : 3);

const Heart: React.FC<{x: number; y: number; s: number; o: number; c: string}> = ({x, y, s, o, c}) => (
  <svg style={{position: 'absolute', left: x - 30, top: y - 30, overflow: 'visible', opacity: o}} width={60} height={60}>
    <path d="M 30 52 C -10 26 4 0 22 6 C 27 8 30 13 30 16 C 30 13 33 8 38 6 C 56 0 70 26 30 52 Z" fill={c} stroke={INK} strokeWidth={4} transform={`translate(30 30) scale(${s}) translate(-30 -30)`} />
  </svg>
);

export const LiveUI: React.FC<{f: number; dim?: number}> = ({f, dim = 0}) => {
  const t = f / FPS;
  const k = pop(f, Math.round(7.8 * FPS), 12);
  const n = viewersAt(t);
  const bump = t >= 15.65 && t < 17 ? pop(f, Math.round((t < 16.05 ? 15.65 : t < 16.45 ? 16.05 : 16.45) * FPS), 10) : 1;
  const shown = COMMENTS.filter((c) => c.at <= t).slice(-4);
  // hearts: deterministic stream
  const hearts: React.ReactNode[] = [];
  for (let i = 0; i < 400; i++) {
    const born = 7.9 + i * 0.11 + rnd(i) * 0.05;
    if (born > t) break;
    if (Math.abs(rnd(i * 7)) * 9 > heartRate(born)) continue;
    const age = (t - born) / 2.2;
    if (age >= 1) continue;
    const x = 800 + rnd(i + 3) * 40 + Math.sin(age * 6 + i) * 26;
    const y = 1180 - age * 640;
    hearts.push(<Heart key={i} x={x} y={y} s={0.7 + 0.3 * clamp(age * 4, 0, 1)} o={clamp((1 - age) * 2, 0, 1)} c={i % 3 === 0 ? '#ff5a7a' : i % 3 === 1 ? '#e2483c' : '#ff8fb0'} />);
  }
  const txt: React.CSSProperties = {fontFamily: FONT, fontWeight: 700, color: '#fff', textShadow: '0 2px 6px rgba(0,0,0,0.65)'};
  return (
    <div style={{position: 'absolute', inset: 0, opacity: 1 - dim}}>
      {/* top shade for legibility */}
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 360, background: 'linear-gradient(rgba(0,0,0,0.42), rgba(0,0,0,0))'}} />
      <div style={{position: 'absolute', left: 40, top: 70, transform: `scale(${k})`, transformOrigin: '0 0', display: 'flex', alignItems: 'center', gap: 18}}>
        <div style={{width: 92, height: 92, borderRadius: 46, background: '#e7b43c', border: `5px solid #fff`, display: 'flex', alignItems: 'center', justifyContent: 'center', ...txt, fontSize: 46, color: '#7d2433', textShadow: 'none'}}>নু</div>
        <div>
          <div style={{...txt, fontSize: 40}}>নুরু টি স্টল</div>
          <div style={{display: 'flex', gap: 12, marginTop: 4}}>
            <div style={{background: '#e2483c', borderRadius: 8, padding: '2px 14px', fontFamily: 'Arial, sans-serif', fontWeight: 800, fontSize: 30, color: '#fff'}}>LIVE</div>
            <div style={{background: 'rgba(0,0,0,0.5)', borderRadius: 8, padding: '0 14px', ...txt, fontSize: 32, display: 'flex', alignItems: 'center', gap: 8, transform: `scale(${bump})`, transformOrigin: '0 50%'}}>
              <svg width={34} height={22} viewBox="0 0 34 22"><path d="M 2 11 Q 17 -6 32 11 Q 17 28 2 11 Z" fill="none" stroke="#fff" strokeWidth={3} /><circle cx={17} cy={11} r={5} fill="#fff" /></svg>
              {fmtViewers(n)}
            </div>
          </div>
        </div>
      </div>
      <div style={{position: 'absolute', left: 40, top: 200, width: 800, transform: `scale(${pop(f, Math.round(7.95 * FPS), 12)})`, transformOrigin: '0 0'}}>
        <div style={{display: 'inline-flex', alignItems: 'center', gap: 12, background: 'rgba(0,0,0,0.45)', borderRadius: 20, padding: '8px 20px 10px', ...txt, fontSize: 31}}>
          <span style={{width: 18, height: 18, borderRadius: 9, background: '#e2483c', display: 'inline-block', flex: 'none'}} />
          ঠান্ডা পানিতে গোসল = ৭ দিন চা ফ্রি! নুরু টি স্টল
        </div>
      </div>
      {hearts}
      {/* comments, newest at the bottom */}
      <div style={{position: 'absolute', left: 40, bottom: 1920 - 1540, width: 720, display: 'flex', flexDirection: 'column', gap: 12}}>
        {shown.map((c) => {
          const a = clamp((t - c.at) * 5, 0, 1);
          return (
            <div key={c.at} style={{display: 'flex', gap: 14, alignItems: 'flex-start', opacity: a, transform: `translateY(${(1 - a) * 30}px)`}}>
              <div style={{width: 52, height: 52, borderRadius: 26, background: c.c, border: '3px solid #fff', flex: 'none'}} />
              <div style={{background: 'rgba(0,0,0,0.42)', borderRadius: 18, padding: '6px 18px 8px'}}>
                <div style={{...txt, fontSize: 26, color: '#ffd66b'}}>{c.name}</div>
                <div style={{...txt, fontSize: 32, lineHeight: 1.25}}>{c.text}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
