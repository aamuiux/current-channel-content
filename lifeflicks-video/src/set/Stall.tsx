import React from 'react';
import {INK} from '../characters/specs';
import {todNum, todPick} from '../lib/color';
import {FONT} from '../ui/fonts';

const SW = 5;

export const SetDefs: React.FC<{tod: number}> = ({tod}) => (
  <defs>
    <linearGradient id="sky" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stopColor={todPick(tod, ['#7cc4ec', '#f2a65e', '#3a3770', '#121a36'])} />
      <stop offset="0.7" stopColor={todPick(tod, ['#d4eefa', '#fbd9a0', '#e1835a', '#2a3762'])} />
    </linearGradient>
    <linearGradient id="wallIn" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stopColor="#3f281c" />
      <stop offset="0.35" stopColor="#6e4a33" />
      <stop offset="1" stopColor="#7d5539" />
    </linearGradient>
    <linearGradient id="counterTop" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stopColor="#c99a62" />
      <stop offset="1" stopColor="#9c6f40" />
    </linearGradient>
    <linearGradient id="counterFront" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stopColor="#2f7480" />
      <stop offset="1" stopColor="#21535c" />
    </linearGradient>
    <linearGradient id="ground" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stopColor="#b8aa98" />
      <stop offset="1" stopColor="#968876" />
    </linearGradient>
    <radialGradient id="lampGlow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stopColor="#ffd27a" stopOpacity="0.85" />
      <stop offset="0.4" stopColor="#ffb54d" stopOpacity="0.35" />
      <stop offset="1" stopColor="#ff9a3c" stopOpacity="0" />
    </radialGradient>
    <radialGradient id="fireGlow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stopColor="#ff8a3a" stopOpacity="0.7" />
      <stop offset="1" stopColor="#ff6a2a" stopOpacity="0" />
    </radialGradient>
    <linearGradient id="tin" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stopColor="#a9b8bf" />
      <stop offset="1" stopColor="#7d8e97" />
    </linearGradient>
  </defs>
);

export const Sky: React.FC<{tod: number; f: number}> = ({tod, f}) => {
  const sunY = todNum(tod, [180, 330, 620, 900]);
  const moonO = todNum(tod, [0, 0, 0.3, 1]);
  return (
    <g>
      <rect x={-3500} y={-800} width={8000} height={2000} fill="url(#sky)" />
      <circle cx={860} cy={sunY} r={70} fill={todPick(tod, ['#fff6cf', '#ffe0a0', '#ffb070', '#ffb070'])} opacity={1 - moonO} />
      <circle cx={860} cy={sunY} r={120} fill={todPick(tod, ['#fff6cf', '#ffe0a0', '#ffb070', '#ffb070'])} opacity={(1 - moonO) * 0.25} />
      <g opacity={moonO}>
        <circle cx={240} cy={170} r={46} fill="#f6f1d8" />
        <circle cx={262} cy={156} r={42} fill={todPick(tod, ['#7cc4ec', '#f2a65e', '#3a3770', '#121a36'])} />
        {[[120, 90], [400, 60], [640, 140], [980, 80], [-200, 120], [1300, 160], [760, 40]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={3 + (i % 2)} fill="#fff" opacity={0.6 + 0.4 * Math.sin(f * 0.08 + i)} />
        ))}
      </g>
      <g opacity={todNum(tod, [0.95, 0.8, 0.5, 0.15])}>
        {[[-150, 220, 1], [330, 120, 0.8], [1250, 260, 1.1]].map(([x, y, k], i) => {
          const dx = ((f * 0.15 * (i + 1)) % 400);
          return (
            <g key={i} transform={`translate(${x + dx} ${y}) scale(${k})`} fill={todPick(tod, ['#ffffff', '#fff1dc', '#f7b9a2', '#4a5680'])}>
              <ellipse cx={0} cy={0} rx={110} ry={34} />
              <ellipse cx={-50} cy={-20} rx={56} ry={40} />
              <ellipse cx={30} cy={-30} rx={64} ry={48} />
            </g>
          );
        })}
      </g>
    </g>
  );
};

const Building: React.FC<{x: number; w: number; top: number; base: number; color: string; shade: string; tod: number; seed: number}> = ({x, w, top, base, color, shade, tod, seed}) => {
  const rows = Math.floor((base - top - 60) / 150);
  const cols = Math.max(2, Math.floor(w / 150));
  const lit = todNum(tod, [0, 0, 0.6, 1]);
  const win = [] as React.ReactNode[];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const wx = x + 30 + c * ((w - 60) / cols) + 10;
      const wy = top + 50 + r * 150;
      const ww = (w - 60) / cols - 30;
      const on = ((r * 7 + c * 3 + seed) % 3) !== 0;
      win.push(
        <g key={`${r}-${c}`}>
          <rect x={wx} y={wy} width={ww} height={86} rx={6} fill={on ? todPick(tod, ['#5f7f93', '#6d7480', '#ffd98a', '#ffcf6a']) : todPick(tod, ['#4c6577', '#555c66', '#3c3550', '#1c2240'])} opacity={on ? 1 : 0.9} stroke={INK} strokeWidth={4} />
          {[1, 2, 3].map((k) => <line key={k} x1={wx + (ww * k) / 4} y1={wy} x2={wx + (ww * k) / 4} y2={wy + 86} stroke={INK} strokeWidth={3} opacity={0.7} />)}
          <rect x={wx - 8} y={wy + 86} width={ww + 16} height={12} fill={shade} stroke={INK} strokeWidth={3} />
          {(r + c + seed) % 4 === 1 && <rect x={wx + ww - 34} y={wy + 96} width={40} height={26} rx={3} fill="#e8e6e0" stroke={INK} strokeWidth={3} />}
          {(r + seed) % 3 === 0 && c === 0 && <path d={`M ${wx} ${wy + 112} L ${wx + ww} ${wy + 112}`} stroke={INK} strokeWidth={3} />}
          {(r + seed) % 3 === 0 && c === 0 && [0.2, 0.45, 0.7].map((k, i) => <rect key={i} x={wx + ww * k} y={wy + 112} width={22} height={30} fill={['#e05555', '#f2c94c', '#5aa0d6'][i]} stroke={INK} strokeWidth={2} />)}
        </g>,
      );
    }
  }
  return (
    <g>
      <rect x={x} y={top} width={w} height={base - top} fill={color} stroke={INK} strokeWidth={SW} />
      <rect x={x + w - 26} y={top} width={26} height={base - top} fill={shade} opacity={0.6} />
      <rect x={x - 8} y={top - 16} width={w + 16} height={22} fill={shade} stroke={INK} strokeWidth={SW} />
      {seed % 2 === 0 && <rect x={x + w * 0.6} y={top - 80} width={70} height={64} rx={8} fill="#2f3b45" stroke={INK} strokeWidth={4} />}
      {win}
      <rect x={x} y={top} width={w} height={base - top} fill="#1a1b3a" opacity={lit * 0.35} />
    </g>
  );
};

export const Buildings: React.FC<{tod: number}> = ({tod}) => (
  <g>
    <rect x={-3500} y={1150} width={8000} height={600} fill={todPick(tod, ['#a89a88', '#a89482', '#7a6a72', '#4a4a5e'])} />
    <Building x={-560} w={420} top={300} base={1300} color="#e7a88f" shade="#c98670" tod={tod} seed={1} />
    <Building x={-150} w={360} top={120} base={1300} color="#8fc1b5" shade="#6e9f93" tod={tod} seed={2} />
    <Building x={200} w={340} top={250} base={1300} color="#efd9a6" shade="#cdb680" tod={tod} seed={3} />
    <Building x={530} w={330} top={60} base={1300} color="#b9a5d6" shade="#9785b6" tod={tod} seed={4} />
    <Building x={850} w={380} top={200} base={1300} color="#e9c070" shade="#c99f4c" tod={tod} seed={5} />
    <Building x={1220} w={420} top={330} base={1300} color="#9ab6d8" shade="#7b96b8" tod={tod} seed={6} />
    <Building x={-980} w={420} top={180} base={1300} color="#c9b48a" shade="#a8936a" tod={tod} seed={7} />
    <Building x={-1400} w={420} top={360} base={1300} color="#8fc1b5" shade="#6e9f93" tod={tod} seed={8} />
    <Building x={-1820} w={420} top={140} base={1300} color="#e7a88f" shade="#c98670" tod={tod} seed={9} />
    <Building x={-2240} w={420} top={300} base={1300} color="#b9a5d6" shade="#9785b6" tod={tod} seed={10} />
    <Building x={1640} w={400} top={150} base={1300} color="#efd9a6" shade="#cdb680" tod={tod} seed={11} />
    <Building x={2040} w={420} top={280} base={1300} color="#8fc1b5" shade="#6e9f93" tod={tod} seed={12} />
    <Building x={2460} w={420} top={200} base={1300} color="#e7a88f" shade="#c98670" tod={tod} seed={13} />
    {/* electric pole + tangled wires */}
    <rect x={1030} y={240} width={22} height={1100} fill="#6d6d6d" stroke={INK} strokeWidth={4} />
    <rect x={990} y={300} width={110} height={14} fill="#5a5a5a" stroke={INK} strokeWidth={3} />
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <path key={i} d={`M -2600 ${330 + i * 22} Q 200 ${420 + i * 30} 1040 ${306 + i * 6} Q 1900 ${380 + i * 18} 3000 ${300 + i * 25}`} stroke="#222" strokeWidth={3} fill="none" opacity={0.8} />
    ))}
    <circle cx={1041} cy={340} r={26} fill="#3a3a3a" opacity={0.85} />
  </g>
);

export const Ground: React.FC<{tod: number}> = ({tod}) => (
  <g>
    <rect x={-3500} y={1300} width={8000} height={1000} fill="url(#ground)" />
    {/* brick pavement lines */}
    {Array.from({length: 14}).map((_, i) => (
      <line key={i} x1={-3500} y1={1560 + i * 48} x2={4500} y2={1560 + i * 48} stroke="#8a7d6c" strokeWidth={3} opacity={0.5} />
    ))}
    {Array.from({length: 150}).map((_, i) => {
      const row = Math.floor(i / 30);
      const x = -3400 + (i % 30) * 240 + (row % 2) * 120;
      return <line key={i} x1={x} y1={1560 + row * 48} x2={x} y2={1608 + row * 48} stroke="#8a7d6c" strokeWidth={3} opacity={0.45} />;
    })}
    <rect x={-3500} y={1300} width={8000} height={260} fill={todPick(tod, ['#a89a88', '#a89482', '#7a6a72', '#4a4a5e'])} />
  </g>
);

export const StallBack: React.FC<{tod: number; f: number; lampOn: number}> = ({tod, f, lampOn}) => {
  const jar = (x: number, y: number, c: string, lid: string, k = 1) => (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <rect x={-34} y={-86} width={68} height={86} rx={16} fill="#dff3f5" fillOpacity={0.55} stroke={INK} strokeWidth={4} />
      {[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={-18 + (i % 3) * 18} cy={-18 - Math.floor(i / 3) * 22} r={11} fill={c} stroke={INK} strokeWidth={2.5} />)}
      <rect x={-38} y={-100} width={76} height={18} rx={6} fill={lid} stroke={INK} strokeWidth={4} />
      <rect x={-24} y={-78} width={8} height={56} rx={4} fill="#fff" opacity={0.6} />
    </g>
  );
  const packets = Array.from({length: 9}).map((_, i) => {
    const x = 220 + i * 46;
    const sway = Math.sin(f * 0.04 + i) * 2;
    const cols = ['#e2483c', '#f3b52f', '#3d9be0', '#47b26b', '#e2483c', '#a35fd0', '#f3b52f', '#3d9be0', '#ef7b3a'];
    return (
      <g key={i} transform={`translate(${x} 700) rotate(${sway})`}>
        <rect x={-18} y={0} width={36} height={54} rx={4} fill={cols[i]} stroke={INK} strokeWidth={3} />
        <rect x={-12} y={14} width={24} height={14} rx={3} fill="#fff" opacity={0.75} />
      </g>
    );
  });
  const lampSwing = Math.sin(f * 0.03) * 3;
  return (
    <g>
      {/* back wall */}
      <rect x={110} y={600} width={860} height={700} fill="url(#wallIn)" stroke={INK} strokeWidth={SW} />
      {Array.from({length: 8}).map((_, i) => <line key={i} x1={110} y1={680 + i * 80} x2={970} y2={680 + i * 80} stroke="#4a3022" strokeWidth={3} opacity={0.5} />)}
      {/* calendar */}
      <g transform="translate(800 760) rotate(3)">
        <rect x={-55} y={0} width={110} height={140} fill="#fbf6ea" stroke={INK} strokeWidth={4} />
        <rect x={-55} y={0} width={110} height={40} fill="#d9473d" stroke={INK} strokeWidth={4} />
        {Array.from({length: 12}).map((_, i) => <rect key={i} x={-44 + (i % 4) * 24} y={52 + Math.floor(i / 4) * 26} width={16} height={14} fill="#c9bfa8" />)}
        <circle cx={0} cy={-6} r={5} fill={INK} />
      </g>
      {/* string of packets */}
      <path d="M 190 700 Q 420 712 640 700" stroke="#8b6a3c" strokeWidth={4} fill="none" />
      {packets}
      {/* banana bunch */}
      <g transform={`translate(900 690) rotate(${Math.sin(f * 0.035) * 3})`}>
        <line x1={0} y1={-60} x2={0} y2={10} stroke="#6b4a2b" strokeWidth={6} />
        {Array.from({length: 7}).map((_, i) => (
          <path key={i} d={`M ${-6 + (i % 2) * 8} ${10 + i * 14} q ${-38 + (i % 2) * 76} 10 ${-40 + (i % 2) * 80} 46`} stroke={INK} strokeWidth={18} strokeLinecap="round" fill="none" />
        ))}
        {Array.from({length: 7}).map((_, i) => (
          <path key={`b${i}`} d={`M ${-6 + (i % 2) * 8} ${10 + i * 14} q ${-38 + (i % 2) * 76} 10 ${-40 + (i % 2) * 80} 46`} stroke={i % 3 ? '#f1cd3a' : '#e3b92a'} strokeWidth={12} strokeLinecap="round" fill="none" />
        ))}
      </g>
      {/* shelves */}
      {[880, 1050].map((y, si) => (
        <g key={y}>
          <rect x={150} y={y} width={780} height={20} fill="#a7764b" stroke={INK} strokeWidth={4} />
          <rect x={150} y={y + 20} width={780} height={10} fill="#000" opacity={0.18} />
          {si === 0 ? (
            <g>
              {jar(230, y, '#e8a64a', '#d9473d')}
              {jar(320, y, '#f0d27a', '#2f7d5b')}
              {jar(410, y, '#c97b4a', '#3d6fb5')}
              {/* stacked cups */}
              {[0, 1, 2].map((i) => <path key={i} d={`M ${600 + i * 60} ${y} l -18 -52 l 36 0 z`} fill="#eaf6f7" fillOpacity={0.7} stroke={INK} strokeWidth={3.5} transform={`translate(${i * 0})`} />)}
              {/* radio */}
              <g transform={`translate(800 ${y})`}>
                <rect x={-70} y={-70} width={140} height={70} rx={12} fill="#b5482f" stroke={INK} strokeWidth={4} />
                <circle cx={-32} cy={-35} r={22} fill="#5a2a1d" stroke={INK} strokeWidth={3} />
                <rect x={6} y={-54} width={50} height={18} rx={4} fill="#f4d58a" stroke={INK} strokeWidth={3} />
                <line x1={50} y1={-70} x2={84} y2={-120} stroke={INK} strokeWidth={4} />
              </g>
            </g>
          ) : (
            <g>
              {/* tins and tea packets */}
              {[[210, '#2f7d5b'], [280, '#d9473d'], [350, '#3d6fb5']].map(([x, c], i) => (
                <g key={i}>
                  <rect x={(x as number) - 28} y={y - 90} width={56} height={90} rx={6} fill={c as string} stroke={INK} strokeWidth={4} />
                  <rect x={(x as number) - 28} y={y - 64} width={56} height={26} fill="#f3e5c0" />
                </g>
              ))}
              {jar(470, y, '#8fbf5a', '#f3b52f', 0.9)}
              {jar(560, y, '#e2483c', '#2f7d5b', 0.9)}
              <rect x={640} y={y - 60} width={120} height={60} fill="#f0e2c2" stroke={INK} strokeWidth={4} />
              <rect x={650} y={y - 50} width={100} height={12} fill="#d9473d" />
              {jar(840, y, '#f0d27a', '#a35fd0', 0.95)}
            </g>
          )}
        </g>
      ))}
      {/* posts (bamboo) */}
      {[100, 960].map((x) => (
        <g key={x}>
          <rect x={x - 4} y={560} width={30} height={1000} fill="#c9a25e" stroke={INK} strokeWidth={SW} />
          {[700, 900, 1100, 1300, 1500].map((y) => <rect key={y} x={x - 6} y={y} width={34} height={10} rx={4} fill="#a8823f" stroke={INK} strokeWidth={3} />)}
        </g>
      ))}
      {/* roof */}
      <path d="M 40 640 L 70 548 L 1010 520 L 1050 618 Z" fill="url(#tin)" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      {Array.from({length: 22}).map((_, i) => {
        const x1 = 74 + i * 43;
        return <line key={i} x1={x1} y1={548 - i * 1.3} x2={x1 - 30} y2={640 - i * 1} stroke="#6f7f88" strokeWidth={4} />;
      })}
      <path d="M 40 640 L 1050 618 L 1050 634 L 40 656 Z" fill="#5d6b72" stroke={INK} strokeWidth={4} />
      {[[200, 590], [640, 570], [880, 590]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={30} ry={10} fill="#b86b3a" opacity={0.45} />)}
      <rect x={110} y={656} width={860} height={40} fill="#000" opacity={0.25} />
      {/* hanging wooden sign */}
      <g transform={`translate(540 430) rotate(${-1.5 + Math.sin(f * 0.02) * 0.6})`}>
        <line x1={-250} y1={-80} x2={-230} y2={0} stroke="#5a4028" strokeWidth={5} />
        <line x1={250} y1={-80} x2={230} y2={0} stroke="#5a4028" strokeWidth={5} />
        <rect x={-300} y={-6} width={600} height={124} rx={14} fill="#a86b3c" stroke={INK} strokeWidth={SW} />
        {[30, 62, 94].map((y) => <line key={y} x1={-296} y1={y} x2={296} y2={y} stroke="#8a5328" strokeWidth={3} />)}
        <rect x={-282} y={8} width={564} height={98} rx={10} fill="none" stroke="#f4d58a" strokeWidth={4} />
        <text x={0} y={66} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={64} fill="#fff3d6" stroke={INK} strokeWidth={8} paintOrder="stroke">নুরু টি স্টল</text>
        <text x={0} y={98} textAnchor="middle" fontFamily={FONT} fontWeight={600} fontSize={26} fill="#fde7a8">চা • বিস্কুট • কলা</text>
      </g>
      {/* lantern */}
      <g transform={`translate(560 660) rotate(${lampSwing})`}>
        <line x1={0} y1={0} x2={0} y2={40} stroke={INK} strokeWidth={4} />
        <rect x={-26} y={40} width={52} height={14} rx={4} fill="#3b3b3b" stroke={INK} strokeWidth={3} />
        <ellipse cx={0} cy={86} rx={30} ry={34} fill={lampOn > 0.05 ? '#ffd36e' : '#e8eef0'} fillOpacity={lampOn > 0.05 ? 0.6 + lampOn * 0.4 : 0.5} stroke={INK} strokeWidth={4} />
        <rect x={-26} y={118} width={52} height={14} rx={4} fill="#3b3b3b" stroke={INK} strokeWidth={3} />
        {lampOn > 0.05 && <ellipse cx={0} cy={86} rx={8} ry={14} fill="#fff6c2" opacity={lampOn} />}
      </g>
    </g>
  );
};

export const Kettle: React.FC<{x: number; y: number; f: number; steam?: number}> = ({x, y, f, steam = 1}) => (
  <g transform={`translate(${x} ${y})`}>
    {/* clay stove */}
    <path d="M -95 0 L -80 -90 L 80 -90 L 95 0 Z" fill="#b86a3e" stroke={INK} strokeWidth={SW} />
    <rect x={-40} y={-60} width={80} height={46} rx={20} fill="#3a1c12" stroke={INK} strokeWidth={4} />
    {[0, 1, 2].map((i) => (
      <path key={i} d={`M ${-22 + i * 22} -16 q ${-10} ${-18 - Math.sin(f * 0.5 + i) * 8} 0 ${-34} q 10 16 0 34 z`} fill={i === 1 ? '#ffd04a' : '#ff7a2a'} />
    ))}
    {/* kettle */}
    <g transform="translate(0 -90)">
      <path d="M -70 0 Q -78 -90 0 -96 Q 78 -90 70 0 Z" fill="#c9cfd4" stroke={INK} strokeWidth={SW} />
      <path d="M 66 -40 Q 110 -50 124 -100" stroke={INK} strokeWidth={20} fill="none" strokeLinecap="round" />
      <path d="M 66 -40 Q 110 -50 124 -100" stroke="#b6bcc2" strokeWidth={12} fill="none" strokeLinecap="round" />
      <path d="M -50 -84 Q 0 -150 50 -84" stroke={INK} strokeWidth={8} fill="none" />
      <ellipse cx={0} cy={-96} rx={30} ry={10} fill="#9aa1a8" stroke={INK} strokeWidth={4} />
      <path d="M -44 -70 Q -50 -30 -40 -10" stroke="#fff" strokeWidth={8} opacity={0.6} fill="none" strokeLinecap="round" />
      <g opacity={steam}>
        {[0, 1, 2].map((i) => {
          const t = ((f * 0.6 + i * 40) % 120) / 120;
          return <circle key={i} cx={130 + Math.sin(t * 6 + i) * 14} cy={-110 - t * 160} r={14 + t * 26} fill="#ffffff" opacity={(1 - t) * 0.55} />;
        })}
      </g>
    </g>
  </g>
);

export const GlassCup: React.FC<{x?: number; y?: number; s?: number; full?: number; steam?: number; f?: number}> = ({x = 0, y = 0, s = 1, full = 1, steam = 0, f = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -22 -56 L 22 -56 L 17 0 L -17 0 Z" fill="#eaf6f7" fillOpacity={0.55} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    {full > 0 && <path d={`M ${-21 + 4 * (1 - full)} ${-52 * full} L ${21 - 4 * (1 - full)} ${-52 * full} L 17 -2 L -17 -2 Z`} fill="#b8672c" />}
    {full > 0 && <path d={`M ${-21 + 4 * (1 - full)} ${-52 * full} L ${21 - 4 * (1 - full)} ${-52 * full}`} stroke="#e0a066" strokeWidth={4} />}
    <rect x={-14} y={-50} width={6} height={42} rx={3} fill="#fff" opacity={0.7} />
    {steam > 0 && [0, 1].map((i) => {
      const t = ((f * 0.5 + i * 50) % 100) / 100;
      return <path key={i} d={`M ${-6 + i * 12} ${-64 - t * 60} q -10 -14 0 -28 q 10 -14 0 -28`} stroke="#fff" strokeWidth={6} fill="none" opacity={(1 - t) * steam * 0.8} strokeLinecap="round" />;
    })}
  </g>
);

export const Ledger: React.FC<{x: number; y: number; s?: number; rot?: number}> = ({x, y, s = 1, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-70} y={-24} width={140} height={24} rx={4} fill="#f6efdc" stroke={INK} strokeWidth={4} />
    <rect x={-74} y={-34} width={148} height={14} rx={4} fill="#b8302c" stroke={INK} strokeWidth={4} />
    <text x={0} y={-6} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={16} fill="#b8302c">বাকির খাতা</text>
  </g>
);

export const Counter: React.FC<{tod: number; f: number; steam?: number; cups?: boolean; ledger?: boolean}> = ({tod, f, steam = 1, cups = true, ledger = true}) => (
  <g>
    {/* front panel */}
    <rect x={70} y={1252} width={940} height={318} fill="url(#counterFront)" stroke={INK} strokeWidth={SW} />
    {[1330, 1410, 1490].map((y) => <line key={y} x1={70} y1={y} x2={1010} y2={y} stroke="#1b4a52" strokeWidth={4} />)}
    {/* painted rickshaw-art panel */}
    <g transform="translate(540 1412)">
      <rect x={-250} y={-110} width={500} height={220} rx={22} fill="#f4e2b8" stroke={INK} strokeWidth={SW} />
      <rect x={-236} y={-96} width={472} height={192} rx={16} fill="none" stroke="#d9473d" strokeWidth={6} strokeDasharray="18 10" />
      {[[-200, -66, '#e2483c'], [200, -66, '#3d9be0'], [-200, 66, '#47b26b'], [200, 66, '#f3b52f']].map(([cx, cy, c], i) => (
        <g key={i} transform={`translate(${cx} ${cy})`}>
          {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx={0} cy={-12} rx={8} ry={14} fill={c as string} stroke={INK} strokeWidth={2.5} transform={`rotate(${a})`} />)}
          <circle r={7} fill="#f3d35a" stroke={INK} strokeWidth={2.5} />
        </g>
      ))}
      <text x={-36} y={30} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={120} fill="#b8302c" stroke={INK} strokeWidth={6} paintOrder="stroke">চা</text>
      <GlassCup x={84} y={44} s={1.25} full={0.9} />
      <text x={0} y={92} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={30} fill="#2f6f7a">গরম গরম</text>
    </g>
    {/* counter top */}
    <rect x={50} y={1222} width={980} height={38} rx={8} fill="url(#counterTop)" stroke={INK} strokeWidth={SW} />
    <rect x={50} y={1258} width={980} height={14} fill="#000" opacity={0.2} />
    {cups && (
      <g>
        <rect x={360} y={1214} width={220} height={12} rx={4} fill="#d4d9dc" stroke={INK} strokeWidth={3} />
        {[390, 440, 490, 540].map((x, i) => <GlassCup key={x} x={x} y={1216} s={0.75} full={i === 1 ? 0.85 : 0} />)}
      </g>
    )}
    {ledger && <Ledger x={680} y={1222} />}
    <Kettle x={870} y={1222} f={f} steam={steam} />
    {/* fire glow */}
    <ellipse cx={870} cy={1180} rx={160} ry={120} fill="url(#fireGlow)" opacity={todNum(tod, [0.25, 0.3, 0.7, 0.9])} />
  </g>
);

export const Bench: React.FC<{x: number; y: number; wobble?: number; s?: number; w?: number}> = ({x, y, wobble = 0, s = 1, w = 640}) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${wobble} 0 0)`}>
    <rect x={-w / 2 + 30} y={0} width={24} height={120} fill="#7a4e2c" stroke={INK} strokeWidth={SW} transform={`rotate(${wobble * 1.5} ${-w / 2 + 42} 0)`} />
    <rect x={w / 2 - 54} y={0} width={24} height={120} fill="#7a4e2c" stroke={INK} strokeWidth={SW} />
    <rect x={-w / 2 + 80} y={0} width={20} height={110} fill="#6a4224" stroke={INK} strokeWidth={4} />
    <rect x={w / 2 - 100} y={0} width={20} height={110} fill="#6a4224" stroke={INK} strokeWidth={4} />
    <rect x={-w / 2} y={-30} width={w} height={40} rx={8} fill="#a8703f" stroke={INK} strokeWidth={SW} />
    <line x1={-w / 2 + 8} y1={-12} x2={w / 2 - 8} y2={-12} stroke="#8a5a30" strokeWidth={4} />
    <rect x={-w / 2} y={6} width={w} height={10} fill="#000" opacity={0.2} />
  </g>
);

/** Global lighting tint over the world */
export const LightOverlay: React.FC<{tod: number; lampOn: number; f: number; vignette?: number}> = ({tod, lampOn, f, vignette = 0.2}) => {
  const tint = todPick(tod, ['#ffffff', '#ff9d3c', '#5a3a8a', '#1a2550']);
  const a = todNum(tod, [0, 0.12, 0.28, 0.42]);
  const flick = 1 + Math.sin(f * 0.21) * 0.04 + Math.sin(f * 0.53) * 0.03;
  return (
    <g style={{pointerEvents: 'none'}}>
      <rect x={-3500} y={-800} width={8000} height={3200} fill={tint} opacity={a} style={{mixBlendMode: 'multiply'}} />
      {lampOn > 0 && <ellipse cx={560} cy={760} rx={620 * flick} ry={560 * flick} fill="url(#lampGlow)" opacity={lampOn * 0.75} style={{mixBlendMode: 'screen'}} />}
    </g>
  );
};
