import React from 'react';
import {INK} from '../characters/specs';
import {FONT, FONT_DISPLAY} from '../ui/fonts';
import {clamp, lerp, pop, easeOut, rnd} from '../lib/anim';

// ---------- the bamboo height post (world coords; x = centre, from y0 down to y1) ----------
export type Mark = {y: number; label?: string; k?: number; color?: string; side?: 1 | -1};
const BN = '০১২৩৪৫৬৭৮৯';
const bn = (n: number) => String(n).split('').map((c) => BN[Number(c)] ?? c).join('');
/** Bamboo post with a measuring tape pinned on its left side (inch ticks, foot numbers counted up from the ground). */
export const HeightPost: React.FC<{x: number; y0: number; y1: number; marks: Mark[]; ground?: number; pxPerInch?: number}> = ({x, y0, y1, marks, ground = 1885, pxPerInch = 12.2}) => {
  const tx = x - 17 - 58;           // tape left edge
  const ticks: React.ReactNode[] = [];
  for (let i = 0; ; i++) {
    const y = ground - i * pxPerInch;
    if (y < y0 + 10) break;
    if (y > y1) continue;
    const foot = i % 12 === 0, half = i % 6 === 0;
    ticks.push(<line key={i} x1={x - 17} y1={y} x2={x - 17 - (foot ? 40 : half ? 28 : 16)} y2={y} stroke="#2b1d16" strokeWidth={foot ? 4 : 2.4} />);
    if (foot && i > 0) ticks.push(<text key={`t${i}`} x={tx + 6} y={y + 26} fontFamily={FONT} fontWeight={700} fontSize={24} fill="#c8202e">{bn(i / 12)}'</text>);
  }
  return (
    <g>
      <rect x={x - 17} y={y0} width={34} height={y1 - y0} fill="#c9a25e" stroke={INK} strokeWidth={5.5} />
      <rect x={x - 9} y={y0 + 6} width={7} height={y1 - y0 - 12} fill="#e2c07c" opacity={0.7} />
      {Array.from({length: Math.floor((y1 - y0) / 150)}).map((_, i) => (
        <rect key={i} x={x - 20} y={y0 + 120 + i * 150} width={40} height={11} rx={5} fill="#a8823f" stroke={INK} strokeWidth={3} />
      ))}
      {/* measuring tape */}
      <rect x={tx} y={y0 + 10} width={58} height={y1 - y0 - 10} fill="#fbf3c8" stroke={INK} strokeWidth={4} />
      <rect x={tx} y={y0 + 10} width={58} height={y1 - y0 - 10} fill="url(#tapeShade)" opacity={0.25} />
      {ticks}
      {[y0 + 60, y1 - 60].map((py) => <circle key={py} cx={tx + 29} cy={py} r={5} fill="#7a7f86" stroke={INK} strokeWidth={2} />)}
      {marks.map((m, i) => {
        const k = m.k ?? 1;
        const side = m.side ?? 1;
        const x0 = tx - 10, w = (x + 30) - x0;
        return (
          <g key={i}>
            <line x1={x0} y1={m.y} x2={x0 + w * k} y2={m.y + 1} stroke={INK} strokeWidth={15} strokeLinecap="round" />
            <line x1={x0} y1={m.y} x2={x0 + w * k} y2={m.y + 1} stroke={m.color ?? '#ffffff'} strokeWidth={9} strokeLinecap="round" />
            {m.label && k > 0.9 && (
              <text x={side === 1 ? x + 40 : tx - 18} y={m.y + 12} textAnchor={side === 1 ? 'start' : 'end'} fontFamily={FONT} fontWeight={700} fontSize={36} fill={m.color ?? '#ffffff'} stroke={INK} strokeWidth={7} paintOrder="stroke">{m.label}</text>
            )}
          </g>
        );
      })}
    </g>
  );
};

/** Wooden ruler laid flat on the head, reaching the post. */
export const Ruler: React.FC<{x1: number; x2: number; y: number}> = ({x1, x2, y}) => {
  const a = Math.min(x1, x2) - 30, L = Math.abs(x2 - x1) + 80;
  const n = Math.floor(L / 16);
  return (
    <g>
      <rect x={a} y={y - 16} width={L} height={30} rx={5} fill="#f2c94c" stroke={INK} strokeWidth={5} />
      <rect x={a + 4} y={y - 12} width={L - 8} height={7} rx={3} fill="#fff3b0" opacity={0.8} />
      {Array.from({length: n}).map((_, i) => (
        <line key={i} x1={a + 10 + i * 16} y1={y + 14} x2={a + 10 + i * 16} y2={y + (i % 5 === 0 ? 0 : 6)} stroke={INK} strokeWidth={i % 5 === 0 ? 3 : 2} />
      ))}
      {Array.from({length: Math.floor(n / 5)}).map((_, i) => (
        <text key={`n${i}`} x={a + 10 + i * 80 + 3} y={y - 1} fontFamily={FONT} fontWeight={700} fontSize={15} fill={INK}>{bn(i + 1)}</text>
      ))}
    </g>
  );
};

export const Chalk: React.FC = () => <rect x={-6} y={-30} width={12} height={30} rx={4} fill="#f6f4ee" stroke={INK} strokeWidth={3} transform="rotate(-30)" />;

// ---------- rickshaw-van (world coords; x,y = ground under the rear wheel axle) ----------
export const Van: React.FC<{x: number; y: number; f: number; dir?: 1 | -1; rider?: React.ReactNode; cargo?: React.ReactNode; bump?: number}> = ({x, y, f, dir = 1, rider, cargo, bump = 0}) => {
  const spin = (f * 9) % 360;
  const wheel = (cx: number, r: number) => (
    <g transform={`translate(${cx} ${-r})`}>
      <circle r={r} fill="none" stroke={INK} strokeWidth={9} />
      <circle r={r - 6} fill="none" stroke="#3b3b3b" strokeWidth={4} />
      <g transform={`rotate(${spin})`}>{[0, 45, 90, 135].map((a) => <line key={a} x1={-r + 8} y1={0} x2={r - 8} y2={0} stroke="#9aa1a8" strokeWidth={2.5} transform={`rotate(${a})`} />)}</g>
      <circle r={8} fill="#5a5a5a" stroke={INK} strokeWidth={3} />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y - bump}) scale(${dir} 1)`}>
      {wheel(-450, 52)}
      {wheel(40, 52)}
      {/* cargo platform */}
      <rect x={-560} y={-150} width={730} height={30} rx={6} fill="#a8703f" stroke={INK} strokeWidth={5.5} />
      {[-520, -450, -380, -310, -240, -170, -100, -30, 40, 110, 150].map((px) => <line key={px} x1={px} y1={-150} x2={px} y2={-120} stroke="#8a5a30" strokeWidth={3} />)}
      <rect x={-560} y={-122} width={730} height={10} fill="#000" opacity={0.2} />
      <line x1={-450} y1={-120} x2={-450} y2={-52} stroke={INK} strokeWidth={8} />
      <line x1={40} y1={-120} x2={40} y2={-52} stroke={INK} strokeWidth={8} />
      {/* bicycle front: frame, saddle, handlebar, front wheel */}
      <path d="M 170 -135 L 300 -200 L 390 -60 M 300 -200 L 300 -250 M 390 -60 L 340 -230" stroke="#2f6f7a" strokeWidth={13} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M 170 -135 L 300 -200 L 390 -60 M 300 -200 L 300 -250 M 390 -60 L 340 -230" stroke="#4fa3ad" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <rect x={270} y={-262} width={62} height={16} rx={7} fill="#2b2420" stroke={INK} strokeWidth={4} />
      <path d="M 318 -240 L 372 -246" stroke={INK} strokeWidth={9} strokeLinecap="round" />
      <g transform="translate(390 0)">{wheel(0, 52)}</g>
      {/* rider and cargo are drawn un-mirrored so faces stay correct */}
      <g transform={`scale(${dir} 1)`}>{cargo}</g>
      <g transform={`scale(${dir} 1)`}>{rider}</g>
    </g>
  );
};

// ---------- phone screens (HTML overlays, screen coords) ----------
const phoneFrame = (children: React.ReactNode, k: number) => (
  <div style={{position: 'absolute', left: 190, top: 260, width: 700, height: 1340, transform: `scale(${0.8 + 0.2 * k})`, opacity: clamp(k * 2, 0, 1), background: '#1b1b1f', borderRadius: 70, border: `10px solid ${INK}`, boxShadow: '0 30px 80px rgba(0,0,0,0.5)', padding: 34, boxSizing: 'border-box'}}>
    <div style={{width: '100%', height: '100%', borderRadius: 44, background: '#f4f1ea', overflow: 'hidden', position: 'relative'}}>{children}</div>
  </div>
);

export const PhoneBio: React.FC<{u: number}> = ({u}) => {
  const k = easeOut(clamp(u * 4, 0, 1));
  const hl = clamp((u - 1.4) * 2, 0, 1);
  const row = (a: string, b: string, red = false) => (
    <div style={{display: 'flex', gap: 18, fontFamily: FONT, fontSize: 40, color: '#2b1d16', padding: '10px 0', borderBottom: '2px solid #e2dccd', position: 'relative'}}>
      <div style={{width: 210, color: '#7a6a58'}}>{a}</div><div style={{fontWeight: 700}}>{b}</div>
      {red && <div style={{position: 'absolute', left: -14, top: 2, height: 66, width: `${hl * 104}%`, border: '6px solid #e2483c', borderRadius: 40, boxSizing: 'border-box'}} />}
    </div>
  );
  return phoneFrame(
    <div style={{padding: '40px 46px'}}>
      <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 46, color: '#fff', background: '#2f7d5b', margin: '-40px -46px 30px', padding: '28px 46px'}}>পাত্রীর বায়োডাটা</div>
      <div style={{width: 200, height: 200, borderRadius: 100, background: '#d6a074', border: `6px solid ${INK}`, margin: '0 auto 30px', position: 'relative', overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 30, top: 120, width: 140, height: 120, borderRadius: 70, background: '#c8202e'}} />
        <div style={{position: 'absolute', left: 50, top: 30, width: 100, height: 100, borderRadius: 50, background: '#d6a074', border: `5px solid ${INK}`}} />
        <div style={{position: 'absolute', left: 40, top: 18, width: 120, height: 50, borderRadius: '60px 60px 10px 10px', background: '#1a1210'}} />
      </div>
      {row('নাম', 'রুমানা আক্তার')}
      {row('পড়াশোনা', 'অনার্স')}
      {row('উচ্চতা', '৫ ফুট ১')}
      {row('পাত্র চাই', 'কমপক্ষে ৫ ফুট ৪', true)}
      {row('ঠিকানা', 'মিরপুর')}
    </div>, k);
};

export const PhoneVoice: React.FC<{u: number; f: number; cut: number}> = ({u, f, cut}) => {
  const k = 1;
  const playing = u < cut;
  const bars = Array.from({length: 34}).map((_, i) => 14 + Math.abs(Math.sin(i * 1.7 + (playing ? f * 0.35 : 0))) * 56 * (playing ? 1 : 0.3));
  const prog = clamp(u / cut, 0, 1);
  return phoneFrame(
    <div style={{padding: '0 0 0 0', height: '100%', background: '#e9e2d6', position: 'relative'}}>
      <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 44, color: '#fff', background: '#1f6f5f', padding: '28px 40px', display: 'flex', gap: 22, alignItems: 'center'}}>
        <div style={{width: 74, height: 74, borderRadius: 37, background: '#c48a5c', border: '4px solid #fff'}} />আম্মা
      </div>
      <div style={{position: 'absolute', left: 40, top: 560, width: 520, background: '#fff', borderRadius: 30, padding: '26px 30px', boxShadow: '0 4px 0 rgba(0,0,0,0.12)'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 16}}>
          <div style={{width: 64, height: 64, borderRadius: 32, background: playing ? '#1f6f5f' : '#9aa1a8', color: '#fff', fontSize: 34, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{playing ? '❚❚' : '▶'}</div>
          <div style={{display: 'flex', gap: 5, alignItems: 'center', height: 80}}>
            {bars.map((h, i) => <div key={i} style={{width: 8, height: h, borderRadius: 4, background: i / bars.length < prog ? '#1f6f5f' : '#b9c4c0'}} />)}
          </div>
        </div>
        <div style={{fontFamily: FONT, fontSize: 34, color: '#7a6a58', marginTop: 10}}>🎤 ভয়েস মেসেজ · ০:০৪</div>
      </div>
      {/* transcript line under the bubble, so sound-off viewers get it */}
      <div style={{position: 'absolute', left: 40, top: 800, width: 540, fontFamily: FONT, fontWeight: 700, fontSize: 40, lineHeight: 1.3, color: '#2b1d16', opacity: clamp(u * 3, 0, 1)}}>"আর শোন, মাইয়া কিন্তু পাঁচ ফুট একের কম হইলে চলব না!"</div>
      {!playing && <div style={{position: 'absolute', left: 0, right: 0, top: 1020, textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 40, color: '#e2483c'}}>✕ বন্ধ</div>}
    </div>, k);
};

// ---------- spine as a stack of tea cups with soft cushions (screen coords) ----------
export const SpineGraphic: React.FC<{squash: number; lie: number; f: number}> = ({squash, lie, f}) => {
  const n = 6;
  const cupH = 120, padMax = 44, padMin = 14;
  const pad = lerp(padMax, padMin, squash);
  const total = n * cupH + (n - 1) * pad;
  const items: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const y = -i * (cupH + pad);
    items.push(
      <g key={`c${i}`} transform={`translate(0 ${y})`}>
        <path d={`M -110 ${-cupH} L 110 ${-cupH} L 88 0 L -88 0 Z`} fill="#eaf6f7" fillOpacity={0.9} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <path d={`M -104 ${-cupH + 26} L 104 ${-cupH + 26} L 90 -6 L -90 -6 Z`} fill="#b8672c" />
        <rect x={-74} y={-cupH + 10} width={16} height={cupH - 24} rx={8} fill="#fff" opacity={0.7} />
      </g>,
    );
    if (i < n - 1) {
      const py = y - cupH - pad;
      items.push(
        <g key={`p${i}`}>
          <rect x={-100} y={py} width={200} height={pad} rx={pad / 2} fill="#f6c638" stroke={INK} strokeWidth={6} />
          {Array.from({length: 5}).map((_, j) => <circle key={j} cx={-70 + j * 35} cy={py + pad / 2} r={Math.max(2, pad / 7)} fill="#e2a91c" />)}
        </g>,
      );
    }
  }
  const press = squash > 0.05 && lie < 0.5;
  return (
    <g>
      <rect width={1080} height={1920} fill="#f3ead6" />
      {Array.from({length: 22}).map((_, i) => <circle key={i} cx={(i * 197) % 1080} cy={(i * 331) % 1920} r={6} fill="#e6d9bd" />)}
      <g transform={`translate(540 ${lerp(1360, 1100, lie)}) rotate(${-90 * lie}) translate(0 ${lie * total * 0.5}) scale(${lerp(0.95, 0.85, lie)})`}>
        {items}
      </g>
      {press && (
        <g opacity={squash}>
          {[0, 1, 2].map((i) => <path key={i} d={`M ${400 + i * 140} 300 l 0 ${80 + Math.sin(f * 0.3 + i) * 10} l -24 -26 m 24 26 l 24 -26`} stroke="#d9473d" strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" />)}
          <text x={540} y={270} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={48} fill="#d9473d">সারাদিনের ভার</text>
        </g>
      )}
      {lie > 0.6 && (
        <g>
          {[0, 1, 2, 3].map((i) => {
            const t = ((f * 0.02 + i * 0.25) % 1);
            return <text key={i} x={300 + i * 160} y={720 - t * 120} fontSize={60} opacity={1 - t} fontFamily={FONT_DISPLAY} fill="#7aa7d9">z</text>;
          })}
        </g>
      )}
    </g>
  );
};

export const Astronaut: React.FC<{u: number; f: number}> = ({u, f}) => {
  const grow = easeOut(clamp((u - 0.8) / 1.6, 0, 1));
  const bob = Math.sin(f * 0.05) * 20;
  const stars = Array.from({length: 60}).map((_, i) => <circle key={i} cx={(i * 173) % 1080} cy={(i * 389) % 1920} r={1.5 + (i % 3)} fill="#fff" opacity={0.4 + 0.6 * ((i * 7) % 10) / 10} />);
  const bodyH = 420 * (1 + 0.18 * grow);
  return (
    <g>
      <rect width={1080} height={1920} fill="#0c1230" />
      {stars}
      <circle cx={880} cy={1650} r={260} fill="#2f7ad9" opacity={0.9} />
      <path d="M 700 1560 q 90 -60 170 0 q 60 40 160 -20" stroke="#47b26b" strokeWidth={40} fill="none" opacity={0.8} />
      <g transform={`translate(540 ${960 + bob}) rotate(${Math.sin(f * 0.02) * 6})`}>
        {/* body stretches */}
        <rect x={-110} y={-bodyH / 2} width={220} height={bodyH} rx={90} fill="#f4f4f2" stroke={INK} strokeWidth={8} />
        <rect x={-70} y={-bodyH / 2 + 150} width={140} height={90} rx={14} fill="#d9dde0" stroke={INK} strokeWidth={5} />
        <circle cx={0} cy={-bodyH / 2 - 60} r={110} fill="#f4f4f2" stroke={INK} strokeWidth={8} />
        <ellipse cx={0} cy={-bodyH / 2 - 60} rx={78} ry={64} fill="#2b3a5c" stroke={INK} strokeWidth={6} />
        <ellipse cx={-26} cy={-bodyH / 2 - 82} rx={22} ry={12} fill="#fff" opacity={0.6} />
        <rect x={-190} y={-bodyH / 2 + 40} width={80} height={220} rx={40} fill="#f4f4f2" stroke={INK} strokeWidth={7} transform={`rotate(25 -150 ${-bodyH / 2 + 40})`} />
        <rect x={110} y={-bodyH / 2 + 40} width={80} height={220} rx={40} fill="#f4f4f2" stroke={INK} strokeWidth={7} transform={`rotate(-25 150 ${-bodyH / 2 + 40})`} />
        <rect x={-100} y={bodyH / 2 - 20} width={80} height={200} rx={36} fill="#f4f4f2" stroke={INK} strokeWidth={7} />
        <rect x={20} y={bodyH / 2 - 20} width={80} height={200} rx={36} fill="#f4f4f2" stroke={INK} strokeWidth={7} />
        {/* height arrow */}
        <g opacity={grow}>
          <line x1={250} y1={-bodyH / 2 - 170} x2={250} y2={bodyH / 2 + 180} stroke="#f6c638" strokeWidth={8} />
          <path d={`M 230 ${-bodyH / 2 - 150} l 20 -24 l 20 24 M 230 ${bodyH / 2 + 160} l 20 24 l 20 -24`} stroke="#f6c638" strokeWidth={8} fill="none" />
        </g>
      </g>
    </g>
  );
};

// Screen-space dawn mist: a faint tint plus soft wisps kept to the top and bottom edges,
// so faces and text in the middle of the frame stay clear (it used to sit inside the camera and got magnified).
export const Fog: React.FC<{amt: number; f: number}> = ({amt, f}) => (
  <g style={{pointerEvents: 'none'}}>
    <defs>
      <linearGradient id="fogEdge" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#eef2f4" stopOpacity={0.35 * amt} />
        <stop offset="0.16" stopColor="#eef2f4" stopOpacity={0} />
        <stop offset="0.84" stopColor="#eef2f4" stopOpacity={0} />
        <stop offset="1" stopColor="#eef2f4" stopOpacity={0.3 * amt} />
      </linearGradient>
    </defs>
    <rect width={1080} height={1920} fill="#eef2f4" opacity={0.05 * amt} />
    <rect width={1080} height={1920} fill="url(#fogEdge)" />
    {Array.from({length: 4}).map((_, i) => (
      <ellipse key={i} cx={((i * 420 + f * (0.5 + i * 0.12)) % 1700) - 300} cy={i % 2 ? 1840 : 90} rx={360} ry={70} fill="#ffffff" opacity={0.12 * amt} />
    ))}
  </g>
);

export const Sticker: React.FC<{f: number; x: number; y: number; text: string; bg?: string; size?: number; rot?: number}> = ({f, x, y, text, bg = '#f6c638', size = 52, rot = -4}) => {
  if (f < 0) return null;
  const k = pop(f, 0, 12);
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, 0) scale(${k}) rotate(${rot}deg)`, background: bg, border: `6px solid ${INK}`, borderRadius: 20, padding: '6px 26px 12px', fontFamily: FONT, fontWeight: 700, fontSize: size, color: '#2b1d16', whiteSpace: 'nowrap', boxShadow: '0 8px 0 rgba(0,0,0,0.3)'}}>{text}</div>
  );
};

export const BigText: React.FC<{f: number; lines: {t: string; c: string; s: number}[]; top: number}> = ({f, lines, top}) => (
  <div style={{position: 'absolute', top, left: 0, width: 1080}}>
    {lines.map((l, i) => (
      <div key={i} style={{fontFamily: FONT_DISPLAY, fontWeight: 800, WebkitTextStroke: `14px ${INK}`, paintOrder: 'stroke fill', textAlign: 'center', lineHeight: 1.08, fontSize: l.s, color: l.c, transform: `scale(${pop(f, i * 6, 12)})`, filter: 'drop-shadow(0 8px 0 rgba(43,29,22,0.35))'}}>{l.t}</div>
    ))}
  </div>
);

export const jitter = (f: number, a = 2) => rnd(Math.floor(f / 3)) * a;
