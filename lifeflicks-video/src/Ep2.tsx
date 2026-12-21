import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Person, PersonProps, Arm} from './characters/Person';
import {INK, Spec, SALMA, EXTRA1, EXTRA2, EXTRA3, CUST1} from './characters/specs';
import {KUDDUS, FAZLU, HABIB, NURU} from './characters/kuddus';
import {SetDefs, Sky, Buildings, Ground, StallBack, Counter, Bench, LightOverlay, GlassCup} from './set/Stall';
import {WetHair, Breath, Muffler, RuleBoard} from './set/EpProps';
import {PondDefs, PondBack, Water, Fog, Ghat, Bush, Banana, Ducks, Ripples, GHAT, Mug} from './set/Pond';
import {Brick, BrickBulge, Phone, ThumbUp, EarCup, KettleChain, Puddle, BodyDrips, Spray, Sparkle, PanelBlackCam, PanelBrick, PanelMug, PanelTV} from './set/Ep2Props';
import {LiveUI} from './ui/LiveUI';
import {clamp, prog, lerp, rnd, easeOut, pop} from './lib/anim';
import {FONT, FONT_DISPLAY, loadFonts} from './ui/fonts';
import {LINES, T, FPS, talkOf, lineActive, shotAt, ShotName, SHOTS, S0, S1, COUNT, POOL_WORD, Who} from './timeline2';

loadFonts();

// ---------- characters ----------
const NUSRAT: Spec = {...SALMA, id: 'NS', idCard: false};
// at the ghat: white vest (গেঞ্জি) and the same green lungi
const KUDDUS_G: Spec = {...KUDDUS, id: 'KG', top: 'tshirt', topColor: '#f1eee6', topShade: '#d3cec2', topAccent: '#f1eee6', sleeve: 'short', shoe: 'sandal', shoeColor: '#6b4a30'};
const CROWD: Spec[] = [
  {...EXTRA3, shawl: '#a7895c'},
  {...EXTRA1, shawl: '#8a5a6a'},
  {...EXTRA2, id: 'X2b'},
  {...CUST1, id: 'CAb', shawl: '#6a7a8a'},
];

type Cam = {x: number; y: number; z: number; r?: number};
type Pt = {x: number; y: number};
const lerpCam = (a: Cam, b: Cam, t: number): Cam => ({x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), z: Math.exp(lerp(Math.log(a.z), Math.log(b.z), t)), r: lerp(a.r ?? 0, b.r ?? 0, t)});
const lerpPt = (a: Pt, b: Pt, k: number): Pt => ({x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k)});
const armLerp = (a: Arm, b: Arm, t: number): Arm => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

/** Two-bone IK in a person's own (unscaled) coords: arm angles that put this side's hand on `target`. */
const ik = (s: Spec, x: number, y: number, side: 1 | -1, target: Pt): Arm => {
  const R = s.headR, H = s.H;
  const shoulderY = -H + R + R * 1.08;
  const L1 = H * 0.2, L2 = H * 0.185 + 4;
  const S = {x: x + side * (s.shoulderW / 2 - 16), y: y + shoulderY + 24};
  let vx = target.x - S.x, vy = target.y - S.y;
  let d = Math.hypot(vx, vy);
  const dMax = L1 + L2 - 1, dMin = Math.abs(L1 - L2) + 1;
  if (d > dMax) { vx *= dMax / d; vy *= dMax / d; d = dMax; }
  if (d < dMin) { vx *= dMin / d; vy *= dMin / d; d = dMin; }
  const base = Math.atan2(-vx, vy);
  const alpha = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1));
  const pick = (th1: number) => {
    const E = {x: S.x - L1 * Math.sin(th1), y: S.y + L1 * Math.cos(th1)};
    const T2 = {x: S.x + vx, y: S.y + vy};
    const tht = Math.atan2(-(T2.x - E.x), T2.y - E.y);
    return {th1, tht, ex: E.x};
  };
  const a = pick(base + alpha), b = pick(base - alpha);
  const out = side * (a.ex - x) > side * (b.ex - x) ? a : b;
  const deg = (r: number) => (r * 180) / Math.PI;
  const norm = (dgs: number) => ((dgs + 540) % 360) - 180;
  if (side === 1) return [norm(-deg(out.th1)), norm(deg(out.tht - out.th1))];
  return [norm(deg(out.th1)), norm(-deg(out.tht - out.th1))];
};
/** IK for a scaled person: target in world coords. */
const ikS = (s: Spec, x: number, y: number, sc: number, side: 1 | -1, target: Pt): Arm => ik(s, 0, 0, side, {x: (target.x - x) / sc, y: (target.y - y) / sc});
const akimbo = (s: Spec, side: 1 | -1): Arm => ik(s, 0, 0, side, {x: side * (s.hipW / 2 + 26), y: -s.H * 0.44});
const headY = (s: Spec, y: number, sc = 1) => y - (s.H - s.headR) * sc;

// ---------- stall layout (world = the 1080x1920 stall set, same as পর্ব ১) ----------
const MAMA = {x: 575, y: 1560};
const BOARD = {x: 292, y: 905};
const HOOK = {K: {x: 390, y: 1850}, N: {x: 140, y: 1862}, F: {x: 700, y: 1674 + 0.24 * 780}, H: {x: 928, y: 1674 + 0.24 * 810}};
const BACK = {F: {x: 300, y: 1560}, H: {x: 830, y: 1560}}; // Fazlu & Habib squeezed in behind the counter round Mama's phone
const CAUGHT = {K: {x: 420, y: 1850}, N: {x: 735, y: 1862}};

// ---------- pond layout ----------
const P_K = {x: 640, y: GHAT.farY, s: 0.62};      // Kuddus on the last step
const P_N = {x: 280, y: 2150, s: 1.5};             // Nusrat, selfie, right in front of the lens
const P_CROWD = [{x: 110, y: 1640}, {x: 450, y: 1650}, {x: 845, y: 1640}, {x: 1015, y: 1660}];
const BUSH = {x: 945, y: 1150};
const MUG0 = {x: 792, y: GHAT.farY + 4};

// ---------- small UI ----------
const Bubble: React.FC<{x: number; y: number; tx: number; ty: number; text: string; f: number; start: number; w?: number; size?: number; shake?: number}> = ({x, y, tx, ty, text, f, start, w = 720, size = 52, shake = 0}) => {
  const k = pop(f, start, 10);
  const sx = shake ? rnd(Math.floor(f / 2)) * shake : 0;
  return (
    <div style={{position: 'absolute', left: x + sx, top: y, width: w, transform: `scale(${0.6 + 0.4 * k})`, opacity: clamp(k * 1.4, 0, 1), transformOrigin: `${tx - x}px ${ty - y}px`}}>
      <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}>
        <path d={`M ${w / 2 - 34} 40 L ${tx - x} ${ty - y} L ${w / 2 + 34} 40`} fill="#fffdf6" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      </svg>
      <div style={{position: 'relative', background: '#fffdf6', border: `6px solid ${INK}`, borderRadius: 34, padding: '16px 28px 20px', fontFamily: FONT, fontWeight: 700, fontSize: size, lineHeight: 1.28, color: '#2b1d16', textAlign: 'center', boxShadow: '0 8px 0 rgba(43,29,22,0.25)'}}>
        {text}
      </div>
    </div>
  );
};

const big: React.CSSProperties = {fontFamily: FONT_DISPLAY, fontWeight: 800, WebkitTextStroke: `14px ${INK}`, paintOrder: 'stroke fill', textAlign: 'center', lineHeight: 1.05, filter: 'drop-shadow(0 8px 0 rgba(43,29,22,0.35))'};

const HookTitle: React.FC<{f: number}> = ({f}) => {
  const end = T(3.4);
  const o = f < end - 8 ? 1 : clamp((end - f) / 8, 0, 1);
  const a = pop(f, 0, 9), b = pop(f, 6, 10);
  return (
    <div style={{position: 'absolute', top: 120, left: 0, width: 1080, opacity: o}}>
      <div style={{...big, fontSize: 100, color: '#ffffff', transform: `scale(${a})`}}>লাইভে</div>
      <div style={{...big, fontSize: 132, color: '#f6c638', transform: `scale(${b})`}}>পুকুরে গোসল!?</div>
    </div>
  );
};

const PopText: React.FC<{f: number; start: number; end: number; text: string; top: number; size: number; color: string; rot?: number; left?: number; width?: number}> = ({f, start, end, text, top, size, color, rot = 0, left = 0, width = 1080}) => {
  if (f < start || f >= end) return null;
  const k = pop(f, start, 9);
  const o = clamp((end - f) / 6, 0, 1);
  return <div style={{position: 'absolute', top, left, width, ...big, fontSize: size, color, transform: `scale(${k}) rotate(${rot}deg)`, opacity: o}}>{text}</div>;
};

/** The whispered plan: a cloud with three little pictures (black camera → brick in the pond → mug on the head). */
const PlanCloud: React.FC<{f: number}> = ({f}) => {
  const p = [T(5.2), T(5.8), T(6.4)].map((s) => pop(f, s, 12));
  const k0 = pop(f, T(5.0), 12);
  const panel = (i: number, x: number, node: React.ReactNode) => (
    <g transform={`translate(${x} 0) scale(${p[i]})`} opacity={clamp(p[i] * 2, 0, 1)}>
      <rect x={-112} y={-98} width={224} height={196} rx={22} fill="#fffdf6" stroke={INK} strokeWidth={5} />
      {node}
    </g>
  );
  const brickK = prog(f, T(5.85), T(6.25));
  const mugK = prog(f, T(6.5), T(7.0));
  return (
    <svg width={1080} height={700} viewBox="0 0 1080 700" style={{position: 'absolute', left: 0, top: 240, overflow: 'visible'}}>
      <g transform={`translate(540 230) scale(${k0})`} opacity={clamp(k0 * 1.5, 0, 1)}>
        <path d="M -470 40 C -540 -40 -470 -150 -380 -130 C -360 -220 -220 -230 -170 -170 C -120 -250 40 -250 80 -170 C 140 -240 300 -230 330 -150 C 440 -180 530 -80 470 10 C 540 80 470 180 380 160 C 340 230 200 230 150 180 C 90 240 -60 240 -110 180 C -170 230 -330 220 -350 150 C -460 170 -530 100 -470 40 Z" fill="#fffdf6" stroke={INK} strokeWidth={7} />
        {panel(0, -320, <PanelBlackCam />)}
        {panel(1, 0, <PanelBrick k={brickK} />)}
        {panel(2, 320, <PanelMug k={mugK} skin={KUDDUS.skin} />)}
        {[p[1], p[2]].map((q, i) => q > 0.5 && <path key={i} d={`M ${-180 + i * 320} 0 l 40 0 m -16 -14 l 16 14 l -16 14`} stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />)}
      </g>
      {[[700, 470, 26], [740, 540, 18], [770, 595, 12]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r * k0} fill="#fffdf6" stroke={INK} strokeWidth={5} />)}
    </svg>
  );
};

const TVCloud: React.FC<{f: number; x: number; y: number}> = ({f, x, y}) => {
  const k = pop(f, T(16.75), 12);
  const out = clamp((T(18.5) - f) / 8, 0, 1);
  return (
    <svg width={400} height={360} viewBox="-200 -180 400 360" style={{position: 'absolute', left: x - 200, top: y - 180, overflow: 'visible', opacity: Math.min(clamp(k * 2, 0, 1), out)}}>
      <g transform={`scale(${k})`}>
        <path d="M -150 20 C -200 -40 -150 -120 -80 -110 C -50 -170 60 -170 90 -110 C 170 -120 210 -30 160 20 C 200 90 120 140 70 120 C 30 170 -60 170 -90 120 C -160 140 -200 70 -150 20 Z" fill="#fffdf6" stroke={INK} strokeWidth={6} />
        <g transform="scale(0.95)"><PanelTV f={f} /></g>
      </g>
      {[[-60, 150, 14], [-90, 185, 9]].map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r * k} fill="#fffdf6" stroke={INK} strokeWidth={4} />)}
    </svg>
  );
};

const EndCard: React.FC<{f: number}> = ({f}) => {
  const a = pop(f, 2, 12), b = pop(f, 10, 12), c = pop(f, 24, 12), d = clamp((f - 40) / 14, 0, 1);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 52%, rgba(20,12,10,0.25) 25%, rgba(20,12,10,0.85) 78%)', opacity: clamp(f / 10, 0, 1)}} />
      <div style={{position: 'absolute', top: 130, width: 1080, transform: `scale(${a})`, ...big, fontSize: 112, color: '#ffffff'}}>পর্ব ৩-এ</div>
      <div style={{position: 'absolute', top: 262, width: 1080, transform: `scale(${b})`, ...big, fontSize: 118, color: '#f6c638'}}>৯৯% থেকে ১০০%?</div>
      <div style={{position: 'absolute', top: 1480, width: 1080, display: 'flex', justifyContent: 'center', transform: `scale(${c})`}}>
        <div style={{background: '#d9473d', border: `7px solid ${INK}`, borderRadius: 26, padding: '10px 40px 16px', fontFamily: FONT, fontWeight: 700, fontSize: 68, color: '#fff7e2', boxShadow: '0 8px 0 rgba(0,0,0,0.35)'}}>২৮ ডিসেম্বর</div>
      </div>
      <div style={{position: 'absolute', top: 1650, width: 1080, textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 50, color: '#ffffff', opacity: d, WebkitTextStroke: `8px ${INK}`, paintOrder: 'stroke fill'}}>ভিডিওটা কি আপলোড হবে? কমেন্টে বলুন</div>
    </AbsoluteFill>
  );
};

/** Upload notification on the phone (screen space, drawn inside the big phone in the huddle). */
const UploadCard: React.FC<{f: number; x: number; y: number; w: number}> = ({f, x, y, w}) => {
  const s = T(SHOTS.huddle[0]) + 9;
  const k = pop(f, s, 12);
  const pct = clamp(prog(f, s, s + 40, easeOut) * 99, 0, 99);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, transform: `translateY(${(1 - k) * -80}px)`, opacity: clamp(k * 2, 0, 1)}}>
      <div style={{background: '#fffdf6', border: `5px solid ${INK}`, borderRadius: 26, padding: '18px 22px 22px', boxShadow: '0 8px 0 rgba(0,0,0,0.3)'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 12}}>
          <div style={{width: 44, height: 44, borderRadius: 12, background: '#e2483c', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <svg width={22} height={22} viewBox="0 0 22 22"><path d="M 11 3 L 11 16 M 5 9 L 11 3 L 17 9" stroke="#fff" strokeWidth={3.5} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </div>
          <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 30, color: '#2b1d16', lineHeight: 1.2}}>লাইভ ভিডিও আপলোড হচ্ছে...</div>
        </div>
        <div style={{marginTop: 16, height: 26, borderRadius: 13, background: '#e4ddd0', border: `4px solid ${INK}`, overflow: 'hidden'}}>
          <div style={{width: `${pct}%`, height: '100%', background: '#e2483c'}} />
        </div>
        <div style={{marginTop: 8, textAlign: 'right', fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: 64, color: '#e2483c', lineHeight: 1}}>{`${'০১২৩৪৫৬৭৮৯'[Math.floor(pct / 10)] ?? ''}${'০১২৩৪৫৬৭৮৯'[Math.floor(pct) % 10]}%`}</div>
      </div>
    </div>
  );
};

// ---------- scene ----------
export const Ep2: React.FC<{thumb?: boolean}> = ({thumb = false}) => {
  const cur = useCurrentFrame();
  const f = thumb ? T(25.6) : cur;
  const t = f / FPS;
  const shot: ShotName = shotAt(f);
  const at = (s: number) => T(s);
  const inShot = (k: ShotName) => shot === k;
  const STALL: ShotName[] = ['hook', 'plan', 'mama1', 'mama2', 'count', 'caught', 'sneeze', 'floor'];
  const POND: ShotName[] = ['live1', 'live2', 'whisper', 'live3', 'live4', 'dive', 'ripple'];
  const isStall = STALL.includes(shot);
  const isPond = POND.includes(shot);
  const isLive = ['live1', 'live2', 'live3', 'live4', 'dive', 'black'].includes(shot);
  const isHuddle = shot === 'huddle' || shot === 'endCard';

  // ================= STALL =================
  const stall = (() => {
    if (!isStall && !isHuddle) return null;
    const hookish = shot === 'hook' || shot === 'plan';
    const phoneShot = shot === 'mama1' || shot === 'mama2' || shot === 'count';
    const late = shot === 'caught' || shot === 'sneeze' || shot === 'floor' || isHuddle;

    // camera
    let cam: Cam;
    const sh = (s: number, a: number, n = 10) => (f >= at(s) && f < at(s) + n ? rnd(f) * a * (1 - (f - at(s)) / n) : 0);
    if (shot === 'hook') {
      cam = lerpCam({x: 500, y: 1290, z: 1.2}, {x: 500, y: 1280, z: 1.3}, prog(f, 0, S1('hook')));
      cam.x += sh(0, 16, 12) + sh(POOL_WORD + 0.1, 8);
    } else if (shot === 'plan') cam = lerpCam({x: 268, y: 1190, z: 2.05}, {x: 268, y: 1185, z: 2.18}, prog(f, S0('plan'), S1('plan')));
    else if (shot === 'mama1' || shot === 'mama2') cam = lerpCam({x: 600, y: 930, z: 1.7}, {x: 600, y: 925, z: 1.78}, prog(f, S0(shot), S1(shot)));
    else if (shot === 'count') {
      cam = lerpCam({x: 560, y: 930, z: 1.6}, {x: 570, y: 925, z: 1.75}, prog(f, S0('count'), S1('count')));
      cam.x += sh(COUNT[0], 6, 8) + sh(COUNT[1], 8, 8);
    } else if (shot === 'caught') cam = lerpCam({x: 540, y: 1300, z: 1.24}, {x: 520, y: 1240, z: 1.34}, prog(f, S0('caught'), S1('caught')));
    else if (shot === 'sneeze') {
      cam = {x: 380, y: 1330, z: 1.4};
      cam.x += sh(38.3, 14, 10);
    } else if (shot === 'floor') {
      cam = {x: 70, y: 1760, z: 1.45};
      cam.y += sh(38.85, 18, 14);
    } else cam = {x: 585, y: 1010, z: 1.6};

    const blur = shot === 'plan' ? 2.2 : isHuddle ? 7 : 0;

    // ---- Mama ----
    const nTalk = talkOf('NURU', f);
    let nExpr: PersonProps['expr'] = 'deadpan';
    let nLook: [number, number] = [-1, 0.2];
    let nLArm: Arm = [8, 8], nRArm: Arm = [30, 70];
    let nRHold: React.ReactNode = null;
    let mamaPhone: {x: number; y: number; s: number; screen: 'back' | 'black' | 'live'; flip: number} | null = null;
    if (shot === 'hook') {
      nExpr = f < at(POOL_WORD + 0.3) ? 'deadpan' : 'confused';
      nLook = [-1, 0.3];
    }
    if (shot === 'plan') { nExpr = 'deadpan'; nLook = [-1, 0.4]; }
    if (phoneShot || late) {
      mamaPhone = {x: 770, y: 1000, s: 1.35, screen: 'live', flip: 1};
      nLook = [0.6, 0.5];
      nExpr = shot === 'mama2' ? 'confused' : 'deadpan';
      if (shot === 'mama2' && f > at(22.75)) nLook = [0.2, 0.2];
    }
    if (late) {
      const turnK = prog(f, at(34.9), at(35.35));
      mamaPhone = {
        x: lerp(770, 745, turnK), y: lerp(1010, 1000, turnK), s: lerp(1.3, 1.7, turnK),
        screen: turnK < 0.5 ? 'back' : 'black', flip: Math.max(0.08, Math.abs(Math.cos(turnK * Math.PI))),
      };
      nLook = f < at(33.0) ? [0.4, 0.5] : f < at(34.9) ? [-1, 0.6] : [-0.6, 0.3];
      nExpr = f < at(35.4) ? 'deadpan' : 'smug';
      if (shot === 'sneeze' || shot === 'floor') { nExpr = 'surprised'; nLook = [-1, 1]; }
    }
    if (mamaPhone) {
      nRArm = ik(NURU, MAMA.x, MAMA.y, 1, {x: mamaPhone.x - 6, y: mamaPhone.y + 70 * mamaPhone.s});
    }

    // ---- Fazlu & Habib ----
    const fTalk = talkOf('FAZLU', f);
    const spitK = prog(f, at(POOL_WORD + 0.08), at(POOL_WORD + 0.9), (x) => 1 - Math.pow(1 - x, 2));
    let fP = {x: HOOK.F.x, y: HOOK.F.y, sit: true, noLegs: false};
    let hP = {x: HOOK.H.x, y: HOOK.H.y, sit: true, noLegs: false};
    if (!hookish) { fP = {x: BACK.F.x, y: BACK.F.y, sit: false, noLegs: true}; hP = {x: BACK.H.x, y: BACK.H.y, sit: false, noLegs: true}; }
    let fExpr: PersonProps['expr'] = 'neutral', hExpr: PersonProps['expr'] = 'deadpan';
    let fLook: [number, number] = [-1, 0], hLook: [number, number] = [-0.8, 0.2];
    let fRArm: Arm = [30, 100], hRArm: Arm = [30, 100];
    let fLean = 0, hLean = 0, fTurn = 0, hTurn = 0;
    let fRHold: React.ReactNode = <GlassCup s={1} full={0.7} steam={0.6} f={f} />;
    let hRHold: React.ReactNode = <GlassCup s={1} full={0.6} steam={0.6} f={f} />;
    if (shot === 'hook') {
      if (f >= at(POOL_WORD - 0.5) && f < at(POOL_WORD + 0.1)) fRArm = [40, 150]; // sipping when the word lands
      if (f >= at(POOL_WORD + 0.05)) { fExpr = 'shocked'; fRArm = [36, 120]; }
      hRArm = f < at(POOL_WORD) ? armLerp([30, 100], [40, 150], prog(f, at(1.4), at(2.3))) : armLerp([40, 150], [36, 128], prog(f, at(POOL_WORD), at(POOL_WORD + 0.2)));
      if (f >= at(POOL_WORD + 0.12)) { hExpr = 'surprised'; hLook = [-1, 0]; }
    }
    if (shot === 'plan') { fExpr = 'shocked'; hExpr = 'surprised'; fRArm = [36, 120]; hRArm = [36, 128]; }
    if (phoneShot) {
      fRHold = null; hRHold = null;
      fRArm = [20, 40]; hRArm = [20, 40];
      fLook = [1, 0.4]; hLook = [-1, 0.4];
      fLean = 7; hLean = -7;
      fExpr = shot === 'count' ? 'happy' : 'smug';
      hExpr = shot === 'mama2' ? 'confused' : 'neutral';
      if (shot === 'count') { fLean = 12; fRArm = ik(FAZLU, fP.x, fP.y, 1, {x: 690, y: 960}); hExpr = 'surprised'; }
    }
    if (late) {
      fRHold = null; hRHold = null;
      fRArm = [20, 40]; hRArm = [20, 40];
      const turnK = prog(f, at(34.15), at(35.0));
      fLook = turnK > 0 ? [lerp(1, -0.2, turnK), lerp(0.4, 0.8, turnK)] : [1, 0.4];
      hLook = turnK > 0 ? [-1, lerp(0.4, 0.6, turnK)] : [-1, 0.4];
      fTurn = lerp(0.4, -0.6, turnK); hTurn = lerp(-0.4, -1, turnK);
      fExpr = turnK > 0.5 ? 'smug' : 'neutral';
      hExpr = 'deadpan';
      if (f >= at(35.5) && f < at(38)) { fExpr = 'laugh'; hExpr = 'smug'; }
      if (shot === 'sneeze' || shot === 'floor') { fExpr = 'shocked'; hExpr = 'surprised'; fLook = [-1, 1]; hLook = [-1, 1]; }
      if (isHuddle) { fLook = [1, 0.6]; hLook = [-1, 0.6]; fLean = 10; hLean = -10; fExpr = 'surprised'; hExpr = 'surprised'; nExpr = 'surprised'; nLook = [0.4, 0.8]; }
    }

    // ---- Kuddus ----
    const kTalk = talkOf('KUDDUS', f);
    const kSpec = late ? KUDDUS_G : KUDDUS;
    const kPos = late ? CAUGHT.K : HOOK.K;
    let kExpr: PersonProps['expr'] = 'happy';
    let kLook: [number, number] = [0, 0];
    let kLArm: Arm = [14, 30], kRArm: Arm = [14, 30];
    let kTilt = 0, kLean = 0, kTalkV = kTalk;
    let kRHold: React.ReactNode = null;
    let kJit = 0;
    let fallRot = 0;
    let bulge = 0;
    const N = HOOK.N;
    const wrist: Pt = {x: 268, y: 1470};
    if (shot === 'hook') {
      const slapT: Pt = {x: 340, y: 1040};
      const fist: Arm = [150, 40 + 10 * Math.sin(f * 0.3)];
      kRArm = f < 16 ? ik(KUDDUS, kPos.x, kPos.y, 1, slapT) : f < 30 ? armLerp(ik(KUDDUS, kPos.x, kPos.y, 1, slapT), [30, 60], prog(f, 16, 30)) : f >= at(POOL_WORD - 0.3) ? fist : [30, 60];
      kLArm = ik(KUDDUS, kPos.x, kPos.y, -1, wrist);
      kExpr = f < at(POOL_WORD) ? 'happy' : 'smug';
      kLook = [0.2, -0.1];
      kLean = f < 10 ? lerp(10, 2, f / 10) : 2;
    }
    if (shot === 'plan') {
      kLean = -7; kTilt = -6; kExpr = 'smug'; kLook = [-1, 0.1];
      kLArm = [14, 30];
      if (f < at(7.35)) { kRArm = ik(KUDDUS, kPos.x, kPos.y, 1, {x: 470, y: 1390 + 6 * Math.sin(f * 0.2)}); kRHold = <Brick s={0.95} rot={-10} />; }
      else kRArm = ik(KUDDUS, kPos.x, kPos.y, 1, lerpPt({x: 470, y: 1390}, {x: 452, y: 1500}, prog(f, at(7.35), at(7.55))));
      bulge = pop(f, at(7.5), 10);
    }
    if (late) {
      // soaked, stiff as a plank, shivering hard
      kJit = rnd(Math.floor(f / 2) + 3) * 5;
      kLArm = [4, 2]; kRArm = [4, 2];
      kTilt = rnd(Math.floor(f / 2)) * 2.2;
      kTalkV = Math.max(kTalk, 0.16 + 0.12 * Math.sin(f * 1.7)); // teeth chattering
      kExpr = f < at(33.6) ? 'worried' : f < at(34.1) ? 'surprised' : 'annoyed';
      kLook = f < at(33.6) ? [0, 0.2] : f < at(34.1) ? [1, 0] : f < at(35.3) ? [0, 0] : [0.6, -0.7];
      if (shot === 'sneeze') {
        const inh = prog(f, at(38.0), at(38.28));
        kTilt = f < at(38.3) ? lerp(0, -12, inh) : 10;
        kExpr = f < at(38.3) ? 'surprised' : 'shocked';
        kTalkV = f < at(38.3) ? 0.3 * inh : 1;
        kJit = 0;
        fallRot = -90 * prog(f, at(38.48), at(38.82), (x) => x * x);
      }
      if (shot === 'floor' || isHuddle) { fallRot = -90; kJit = 0; kTilt = 0; kExpr = f < at(39.2) ? 'shocked' : 'worried'; kTalkV = 0; kLook = [0, -1]; }
    }

    // ---- Nusrat ----
    const nuTalk = talkOf('NUSRAT', f);
    const nuPos = late ? CAUGHT.N : N;
    let nuExpr: PersonProps['expr'] = 'surprised';
    let nuLook: [number, number] = [0.4, 0];
    let nuLArm: Arm = [10, 10], nuRArm: Arm = ik(NUSRAT, N.x, N.y, 1, wrist);
    let nuRHold: React.ReactNode = null;
    let nuLean = 0, nuBounce = 0;
    if (shot === 'hook') {
      nuExpr = f < at(1.6) ? 'surprised' : 'happy';
      nuLean = 6;
      nuLook = [1, -0.2];
    }
    if (shot === 'plan') {
      nuRArm = [14, 20];
      nuExpr = 'smug'; nuLook = [1, 0];
      if (f >= at(7.3)) { nuExpr = 'happy'; nuRArm = armLerp([14, 20], [40, 140], prog(f, at(7.3), at(7.45))); nuRHold = <ThumbUp skin={NUSRAT.skin} />; nuLook = [0.2, 0]; }
    }
    if (late) {
      nuBounce = f < at(35.4) ? Math.abs(Math.sin(f * 0.22)) * 26 : 0;
      nuExpr = 'happy';
      nuLArm = f < at(35.4) ? [130, 30] : [12, 12];
      nuRArm = f < at(35.4) ? [130, 30] : [12, 12];
      nuLook = f < at(34.6) ? [-1, 0] : [-0.5, -0.4];
      if (shot === 'sneeze' || shot === 'floor') { nuExpr = 'shocked'; nuLook = [-1, 0.8]; nuBounce = 0; }
      if (isHuddle) { nuExpr = 'surprised'; }
    }

    const R = KUDDUS.headR;
    const neckY = -KUDDUS.H + R + R * 0.86;
    const puddleK = late ? clamp(0.55 + (t - 32.45) * 0.09, 0, 1.15) : 0;
    const fallK = clamp(-fallRot / 90, 0, 1);
    const kBreath = Math.max(kTalkV, 0.5 * Math.max(0, Math.sin(f * 0.045)));
    const world = `translate(540 960) rotate(${cam.r ?? 0}) scale(${cam.z}) translate(${-cam.x} ${-cam.y})`;
    const kHeadExtra = (
      <g>
        {late && <WetHair R={R} f={f} />}
        {late && f >= at(34.1) && f < at(35.6) && (
          <g transform={`translate(${-R * 0.42} ${-R * 0.05})`} opacity={Math.sin(f * 1.3) > 0 ? 1 : 0.3}>
            <path d="M -40 -34 l -14 -10 M -46 -10 l -18 -2 M -40 14 l -14 10" stroke={INK} strokeWidth={5} strokeLinecap="round" />
          </g>
        )}
        <Breath R={R} f={f} amt={kBreath * (late ? 1 : 0.5)} dir={1} />
        {shot === 'sneeze' && f >= at(38.3) && <g transform={`translate(${R * 0.1} ${R * 0.62})`}><Spray k={prog(f, at(38.3), at(38.75), (x) => x)} dir={-20} spread={70} n={20} len={340} color="#d6eef8" seed={9} /></g>}
      </g>
    );
    const kBody = (
      <g>
        {!late && <Muffler R={R} neckY={neckY} />}
        {bulge > 0 && <BrickBulge y={-KUDDUS.H * 0.38} color={KUDDUS.topColor} accent={KUDDUS.topAccent!} k={bulge} />}
        {late && <BodyDrips H={KUDDUS.H} f={f} w={KUDDUS.shoulderW} />}
        {late && <path d={`M ${-KUDDUS.shoulderW / 2 + 20} ${-KUDDUS.H * 0.6} q 30 40 10 90 M ${KUDDUS.shoulderW / 2 - 30} ${-KUDDUS.H * 0.62} q -24 50 0 100`} stroke="#bcd8e8" strokeWidth={10} opacity={0.6} fill="none" strokeLinecap="round" />}
      </g>
    );
    const showFront = !phoneShot;
    return (
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute'}}>
        <SetDefs tod={0.12} />
        <defs>
          <filter id="bgblur2" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={blur} /></filter>
          <linearGradient id="fogG2" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#eef3f6" stopOpacity="0.22" />
            <stop offset="0.45" stopColor="#eef3f6" stopOpacity="0.04" />
            <stop offset="1" stopColor="#eef3f6" stopOpacity="0.07" />
          </linearGradient>
        </defs>
        <g transform={world}>
          <g filter={blur > 0.05 ? 'url(#bgblur2)' : undefined}>
            <Sky tod={0.12} f={f} />
            <Buildings tod={0.12} />
            <Ground tod={0.12} />
            <rect x={-3500} y={2280} width={8000} height={1400} fill="#968876" />
            <StallBack tod={0.12} f={f} lampOn={0} />
            <RuleBoard x={BOARD.x} y={BOARD.y} s={0.8} proof={1} />
            {shot === 'hook' && f < 22 && (
              <g transform="translate(340 1040)" opacity={1 - f / 22}>
                {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = (i / 8) * Math.PI * 2; const r0 = 50 + f * 4, r1 = 100 + f * 6; return <line key={i} x1={Math.cos(a) * r0} y1={Math.sin(a) * r0} x2={Math.cos(a) * r1} y2={Math.sin(a) * r1} stroke={INK} strokeWidth={8} strokeLinecap="round" />; })}
              </g>
            )}
            {!hookish && (
              <Person spec={FAZLU} x={fP.x} y={fP.y} frame={f} noLegs expr={fExpr} talk={fTalk} look={fLook} lArm={[10, 10]} rArm={fRArm} lean={fLean} turn={fTurn} seed={5}
                headExtra={<Breath R={FAZLU.headR} f={f + 9} amt={Math.max(fTalk, 0.15)} dir={-1} />} />
            )}
            {!hookish && (
              <Person spec={HABIB} x={hP.x} y={hP.y} frame={f} noLegs expr={hExpr} talk={talkOf('HABIB', f)} look={hLook} lArm={hRArm} rArm={[10, 10]} lean={hLean} turn={hTurn} seed={8}
                headExtra={<Breath R={HABIB.headR} f={f + 21} amt={0.15} dir={-1} />} />
            )}
            <Person spec={NURU} x={MAMA.x} y={MAMA.y} frame={f} expr={nExpr} talk={nTalk} look={nLook} lArm={nLArm} rArm={nRArm} rHold={nRHold} seed={3} noLegs
              headExtra={<Breath R={NURU.headR} f={f} amt={Math.max(nTalk, 0.12)} dir={-1} />} />
            {mamaPhone && (
              <g transform={`translate(${mamaPhone.x} ${mamaPhone.y})`}>
                {mamaPhone.screen !== 'back' && <ellipse cx={0} cy={0} rx={110 * mamaPhone.s} ry={150 * mamaPhone.s} fill="#cfeaff" opacity={0.18} />}
                <Phone s={mamaPhone.s} screen={mamaPhone.screen} flipK={mamaPhone.flip} f={f} />
                <circle cx={-6} cy={70 * mamaPhone.s} r={NURU.H * 0.062 * 0.72} fill={NURU.skin} stroke={INK} strokeWidth={5.5} />
              </g>
            )}
            <Counter tod={0.12} f={f} cups={false} ledger steam={1} />
            <KettleChain />
            <Bench x={800} y={1700} w={440} />
            {hookish && (
              <>
                <Person spec={FAZLU} x={fP.x} y={fP.y} frame={f} sit expr={fExpr} talk={fTalk} look={fLook} lArm={[20, 60]} rArm={fRArm} rHold={fRHold} seed={5}
                  headExtra={<g>
                    <Breath R={FAZLU.headR} f={f + 9} amt={0.18} dir={-1} />
                    <g transform={`translate(0 ${FAZLU.headR * 0.62})`}><Spray k={spitK} dir={-90} spread={75} n={26} len={520} seed={2} /></g>
                  </g>} />
                <Person spec={HABIB} x={hP.x} y={hP.y} frame={f} sit expr={hExpr} look={hLook} lArm={[20, 60]} rArm={hRArm} rHold={hRHold} seed={8}
                  headExtra={<Breath R={HABIB.headR} f={f + 21} amt={0.18} dir={-1} />} />
              </>
            )}
          </g>
          {showFront && (
            <>
              {late && <Puddle x={lerp(kPos.x, kPos.x - 300, fallK)} y={kPos.y + 14} k={puddleK + fallK * 0.4} w={lerp(1.3, 2.8, fallK)} />}
              {(hookish || late) && (
                <Person spec={NUSRAT} x={nuPos.x} y={nuPos.y - nuBounce} frame={f} expr={nuExpr} talk={nuTalk} look={nuLook} lArm={nuLArm} rArm={nuRArm} rHold={nuRHold} lean={nuLean} seed={11}
                  headExtra={<Breath R={NUSRAT.headR} f={f + 5} amt={Math.max(nuTalk, 0.12)} dir={1} />} />
              )}
              {(hookish || late) && (
                <g transform={`rotate(${fallRot} ${kPos.x} ${kPos.y})`}>
                  <Person spec={kSpec} x={kPos.x + kJit} y={kPos.y} frame={f} expr={kExpr} talk={kTalkV} look={kLook} lArm={kLArm} rArm={kRArm} rHold={kRHold} tilt={kTilt} lean={kLean} seed={1}
                    headExtra={kHeadExtra} bodyExtra={kBody} />
                </g>
              )}
              {(shot === 'floor') && (
                <g transform={`translate(${kPos.x - 330} ${kPos.y - 10})`}>
                  <Spray k={prog(f, at(38.85), at(39.4), (x) => x)} dir={-90} spread={80} n={26} len={360} color="#9fd3ee" seed={4} />
                  <Spray k={prog(f, at(38.85), at(39.4), (x) => x)} dir={-90} spread={80} n={20} len={300} color="#9fd3ee" seed={14} />
                </g>
              )}
            </>
          )}
          <LightOverlay tod={0.12} lampOn={0} f={f} vignette={0.2} />
        </g>
        <rect width={1080} height={1920} fill="url(#fogG2)" />
        <rect width={1080} height={1920} fill="#9fb6c8" opacity={0.05} style={{mixBlendMode: 'multiply'}} />
        {shot === 'plan' && (
          <g>
            <rect width={1080} height={1920} fill="#1d1230" opacity={0.3} style={{mixBlendMode: 'multiply'}} />
            <rect width={1080} height={1920} fill="url(#planVig)" />
            <defs>
              <radialGradient id="planVig" cx="0.5" cy="0.55" r="0.7">
                <stop offset="0.5" stopColor="#000" stopOpacity="0" />
                <stop offset="1" stopColor="#000" stopOpacity="0.55" />
              </radialGradient>
            </defs>
          </g>
        )}
        {isHuddle && <rect width={1080} height={1920} fill="#140e0c" opacity={0.45} />}
      </svg>
    );
  })();

  // ================= POND =================
  const pond = (() => {
    if (!isPond) return null;
    const outside = shot === 'whisper' || shot === 'ripple';
    // camera
    let cam: Cam = {x: 540, y: 960, z: 1};
    const hand = (amt: number) => ({x: Math.sin(f * 0.051) * 7 * amt + Math.sin(f * 0.13) * 2 * amt, y: Math.sin(f * 0.037 + 1) * 6 * amt, r: Math.sin(f * 0.029) * 0.7 * amt});
    if (shot === 'live1' || shot === 'live2' || shot === 'live3' || shot === 'live4') {
      const h = hand(1);
      cam = {x: 540 + h.x, y: 960 + h.y, z: 1, r: h.r};
      if (shot === 'live2' && f >= at(16.55) && f < at(18.6)) {
        const k = prog(f, at(16.55), at(16.9)) * (1 - prog(f, at(18.3), at(18.6)));
        cam = lerpCam(cam, {x: 640, y: 850, z: 1.7, r: 0}, k);
      }
    } else if (shot === 'dive') {
      const h = hand(0.6);
      cam = lerpCam({x: 600, y: 880, z: 1.4}, {x: 640, y: 760, z: 2.15}, prog(f, S0('dive'), at(24.9)));
      cam = lerpCam(cam, {...cam, z: 2.3}, prog(f, at(24.9), S1('dive')));
      cam.x += h.x; cam.y += h.y; cam.r = h.r;
    } else if (shot === 'whisper') cam = lerpCam({x: 570, y: 1190, z: 1.42}, {x: 590, y: 1180, z: 1.52}, prog(f, S0('whisper'), S1('whisper')));
    else if (shot === 'ripple') cam = lerpCam({x: 560, y: 1150, z: 0.98}, {x: 560, y: 1140, z: 1.03}, prog(f, S0('ripple'), S1('ripple')));
    if (thumb) cam = {x: 560, y: 940, z: 1.08};

    // ---- Kuddus on the ghat ----
    const kTalk = talkOf('KUDDUS', f);
    let kx = P_K.x, ky = P_K.y, ks = P_K.s;
    let kExpr: PersonProps['expr'] = 'smug';
    let kLook: [number, number] = [-0.3, 0.1];
    let kLArm = akimbo(KUDDUS_G, -1), kRArm = akimbo(KUDDUS_G, 1);
    let kWalk: number | null = null;
    let kLean = 0, kTilt = 0;
    let kVisible = !outside;
    let bulge = 1;
    let sparkle = 0;
    let kRHold: React.ReactNode = null;
    if (shot === 'live1') {
      // heroic: flexes for the viewers
      if (f >= at(9.4) && f < at(10.6)) { kLArm = [150, 120]; kRArm = [150, 120]; kExpr = 'happy'; }
    }
    if (shot === 'live2') {
      if (f >= at(13.2) && f < at(14.3)) { kRArm = [150, 120]; kExpr = 'happy'; }
      if (f >= at(15.7)) { kLook = [-0.3, 0.2]; kExpr = 'surprised'; }
      if (f >= at(16.55)) { kExpr = 'happy'; sparkle = pop(f, at(16.6), 10); }
      const throwS = at(18.62);
      if (f >= at(18.35)) {
        const wind = prog(f, at(18.35), throwS);
        const fling = prog(f, throwS, throwS + 10);
        kRArm = f < throwS ? armLerp(akimbo(KUDDUS_G, 1), [40, 150], wind) : armLerp([40, 150], [150, 10], fling);
        if (f < throwS) kRHold = <Brick s={0.9} />;
        bulge = f < at(18.4) ? 1 : 0;
        kExpr = 'smug'; sparkle = 0;
      }
      if (f >= at(19.15)) { kLean = -6; kTilt = 4; kExpr = 'happy'; kRArm = akimbo(KUDDUS_G, 1); }
    }
    if (shot === 'live3' || shot === 'live4') {
      bulge = 0;
      const k = prog(f, at(22.05), at(23.4));
      kx = lerp(880, P_K.x, k); ky = lerp(1290, P_K.y, k); ks = lerp(0.78, P_K.s, k);
      if (k < 1) { kWalk = f * 0.32; kLArm = [20, 30]; kRArm = [20, 30]; kExpr = 'happy'; }
    }
    if (shot === 'dive') {
      bulge = 0;
      const up = prog(f, S0('dive'), at(24.75));
      kLArm = armLerp(akimbo(KUDDUS_G, -1), [100, -6], up);
      kRArm = armLerp(akimbo(KUDDUS_G, 1), [100, -6], up);
      ky = P_K.y - 14 * up - 6 * Math.sin(f * 0.05);
      kExpr = 'happy'; kLook = [0, 0];
      kTilt = -4 * up;
    }
    if (live(shot) || shot === 'dive') {
      // nothing
    }

    // brick flight & mug kick
    const brickK = prog(f, at(18.62), at(19.0), (x) => x);
    const brickFrom: Pt = {x: kx + 70, y: ky - 0.62 * 800 * 0.62};
    const brickPos: Pt = {x: lerp(brickFrom.x, BUSH.x - 10, brickK), y: lerp(brickFrom.y, BUSH.y - 70, brickK) - Math.sin(brickK * Math.PI) * 170};
    const mugK = prog(f, at(19.18), at(19.5), (x) => x);
    const mug = f < at(19.18) ? {...MUG0, rot: 0, o: 1} : {x: lerp(MUG0.x, 1010, mugK), y: lerp(MUG0.y, 990, mugK) - Math.sin(mugK * Math.PI) * 140, rot: 320 * mugK, o: mugK < 1 ? 1 : 0};
    const mugGone = shot === 'live3' || shot === 'live4' || shot === 'dive' || shot === 'ripple' || shot === 'whisper';

    // ---- Nusrat ----
    const nuTalk = talkOf('NUSRAT', f);
    let nuExpr: PersonProps['expr'] = 'happy';
    let nuLook: [number, number] = [0, 0];
    let nuLArm: Arm = [12, 14], nuRArm: Arm = [52, -4];
    let nuTilt = 0;
    if (shot === 'live1') {
      const wave = f < at(10.0) ? Math.sin(f * 0.35) * 22 : 0;
      if (f < at(10.0)) nuLArm = [140 + wave, 50];
    }
    if (shot === 'live2') {
      if (f >= at(15.65)) { nuExpr = f < at(16.0) ? 'shocked' : 'surprised'; }
      if (f >= at(18.8)) { nuExpr = 'happy'; }
    }
    if (shot === 'live3' || shot === 'live4') { nuExpr = 'happy'; nuLArm = [150, 60 + Math.sin(f * 0.3) * 10]; nuTilt = 3; }

    // ---- outside views ----
    const W = {N: {x: 470, y: 1720}, K: {x: 775, y: 1735}};
    const chantK = shot === 'whisper' ? 1 : 0;
    const earK = prog(f, at(20.15), at(20.35)) * (1 - prog(f, at(21.3), at(21.45)));
    const nod = f >= at(21.35) && f < at(21.9) ? Math.sin((f - at(21.35)) * 0.55) * 9 : 0;

    // crowd reactions
    const crowdOf = (i: number) => {
      const p = P_CROWD[i];
      let expr: PersonProps['expr'] = i % 2 ? 'happy' : 'neutral';
      let la: Arm = [12, 30], ra: Arm = [12, 30];
      let look: [number, number] = [0, 0.1];
      let y = p.y;
      if (shot === 'live2' && f >= at(15.7)) { expr = i % 2 ? 'shocked' : 'surprised'; }
      if (shot === 'live2' && f >= at(18.9)) { expr = 'laugh'; la = [150, 40]; ra = [150, 40]; y -= Math.abs(Math.sin(f * 0.25 + i)) * 20; }
      if (shot === 'live3' || shot === 'live4' || shot === 'dive') { expr = 'happy'; la = [140, 50]; ra = [140, 50]; y -= Math.abs(Math.sin(f * 0.25 + i)) * 18; }
      return {spec: CROWD[i], x: p.x, y, expr, la, ra, look};
    };

    const world = `translate(540 960) rotate(${cam.r ?? 0}) scale(${cam.z}) translate(${-cam.x} ${-cam.y})`;
    const kR = KUDDUS_G.headR;
    const ripK = shot === 'ripple' ? 0.35 + prog(f, S0('ripple'), S1('ripple'), (x) => x) * 0.5 : 0;
    return (
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute'}}>
        <SetDefs tod={0.12} />
        <PondDefs />
        <g transform={world}>
          <PondBack f={f} />
          <Water f={f} />
          <Ducks f={f} flee={shot === 'ripple' ? 1 : 0} />
          {mugK > 0.98 && f < at(20.6) && <Ripples x={1010} y={1000} k={prog(f, at(19.5), at(20.6), (x) => x)} n={3} big={0.35} />}
          {shot === 'ripple' && <Ripples x={GHAT.cx + 20} y={1060} k={ripK} n={5} big={1.1} />}
          <Fog f={f} amt={0.8} />
          <Ghat mug={mugGone ? undefined : mug} />
          <Banana x={1050} y={1260} s={1.05} f={f} />
          <Bush x={BUSH.x} y={BUSH.y} s={0.85} f={f} rustle={prog(f, at(19.0), at(19.05)) * (1 - prog(f, at(19.05), at(19.6)))} />
          {kVisible && (
            <Person spec={KUDDUS_G} x={kx} y={ky} scale={ks} frame={f} expr={kExpr} talk={kTalk} look={kLook} lArm={kLArm} rArm={kRArm} rHold={kRHold} walk={kWalk} lean={kLean} tilt={kTilt} seed={1}
              headExtra={<g>
                <Breath R={kR} f={f} amt={Math.max(kTalk, 0.3)} dir={1} />
                {sparkle > 0 && <g><Sparkle x={-kR * 0.38} y={-kR * 0.02} s={sparkle * 0.9} f={f} /><Sparkle x={kR * 0.38} y={-kR * 0.02} s={sparkle * 0.9} f={f + 5} /></g>}
              </g>}
              bodyExtra={bulge > 0 ? <BrickBulge y={-KUDDUS_G.H * 0.4} color={KUDDUS_G.bottomColor} accent={KUDDUS_G.bottomAccent!} /> : undefined} />
          )}
          {shot === 'dive' && <Fog f={f + 300} amt={0.6} />}
          {brickK > 0 && brickK < 1 && <g transform={`translate(${brickPos.x} ${brickPos.y})`}><Brick s={0.6} rot={brickK * 540} /></g>}
          {!outside && CROWD.map((_, i) => {
            const c = crowdOf(i);
            return <Person key={i} spec={c.spec} x={c.x} y={c.y} scale={0.9} frame={f} expr={c.expr} look={c.look} lArm={c.la} rArm={c.ra} seed={20 + i}
              headExtra={<Breath R={c.spec.headR} f={f + i * 13} amt={0.2} dir={i % 2 ? 1 : -1} />} />;
          })}
          {!outside && (
            <Person spec={NUSRAT} x={P_N.x} y={P_N.y} scale={P_N.s} frame={f} expr={nuExpr} talk={nuTalk} look={nuLook} lArm={nuLArm} rArm={nuRArm} tilt={nuTilt} seed={11}
              headExtra={<Breath R={NUSRAT.headR} f={f + 5} amt={Math.max(nuTalk, 0.12)} dir={1} />} />
          )}
          {shot === 'whisper' && (
            <g>
              {[{x: 215, y: 1500}, {x: 330, y: 1530}, {x: 905, y: 1500}, {x: 1030, y: 1520}].map((p, i) => {
                const pump = Math.abs(Math.sin(f * 0.24 + i * 0.4));
                return <Person key={i} spec={CROWD[i]} x={p.x} y={p.y - pump * 22 * chantK} scale={0.82} frame={f} expr={i % 2 ? 'laugh' : 'happy'} talk={0.5 + 0.5 * pump} look={[0, 0]}
                  lArm={[150 + pump * 20, 30]} rArm={[150 + pump * 20, 30]} seed={30 + i} />;
              })}
              <Person spec={KUDDUS_G} x={W.K.x} y={W.K.y} frame={f} expr={f < at(20.0) ? 'happy' : f < at(21.3) ? 'worried' : 'happy'} talk={kTalk} look={[-1, 0.2]} lean={-9} tilt={-6}
                lArm={ik(KUDDUS_G, 0, 0, -1, {x: -120, y: -660})} rArm={[14, 30]} seed={1}
                headExtra={<Breath R={kR} f={f} amt={Math.max(kTalk, 0.2)} dir={-1} />} />
              <Person spec={NUSRAT} x={W.N.x} y={W.N.y} frame={f} expr={f < at(21.35) ? (earK > 0.3 ? 'confused' : 'happy') : 'happy'} talk={nuTalk} look={earK > 0.3 ? [1, -0.2] : [0, 0]} tilt={nod + earK * 8}
                lArm={[118, 14]} lHold={<g transform="translate(-6 -64) rotate(-8)"><Phone s={1.15} screen="back" /></g>}
                rArm={f >= at(21.4) ? [40, 140] : [12, 12]} rHold={f >= at(21.4) ? <ThumbUp skin={NUSRAT.skin} /> : null} hideR={earK > 0.05}
                headExtra={<g>{earK > 0.05 && <g opacity={clamp(earK * 2, 0, 1)}><EarCup R={NUSRAT.headR} skin={NUSRAT.skin} side={1} /></g>}<Breath R={NUSRAT.headR} f={f + 5} amt={0.15} dir={1} /></g>} />
            </g>
          )}
          {shot === 'ripple' && (
            <g>
              {[{x: 300, y: 1930, i: 0}, {x: 420, y: 1880, i: 1}, {x: 700, y: 1885, i: 2}, {x: 830, y: 1935, i: 3}].map((p) => (
                <Person key={p.i} spec={CROWD[p.i]} x={p.x} y={p.y} frame={f} expr="surprised" look={[p.x < 560 ? 0.8 : -0.8, 1]} lean={p.x < 560 ? 6 : -6} lArm={[16, 40]} rArm={[16, 40]} seed={40 + p.i}
                  headExtra={<ellipse cx={0} cy={CROWD[p.i].headR * 0.35} rx={CROWD[p.i].headR * 0.9} ry={CROWD[p.i].headR * 0.6} fill="#9fd0ff" opacity={0.22} />} />
              ))}
              <Person spec={NUSRAT} x={560} y={1960} frame={f} expr="happy" look={[0, 1]} lArm={ik(NUSRAT, 0, 0, -1, {x: -10, y: -470})} rArm={ik(NUSRAT, 0, 0, 1, {x: 10, y: -470})}
                lHold={<g transform="translate(14 -30) rotate(-80)"><Phone s={0.9} screen="back" /></g>} seed={11}
                headExtra={<ellipse cx={0} cy={NUSRAT.headR * 0.35} rx={NUSRAT.headR * 0.9} ry={NUSRAT.headR * 0.6} fill="#9fd0ff" opacity={0.22} />} />
            </g>
          )}
          <rect x={-2500} y={-1200} width={6000} height={4400} fill="#eef3f6" opacity={0.06} />
        </g>
      </svg>
    );
  })();

  // ================= HUDDLE (screen space) =================
  const huddle = (() => {
    if (!isHuddle) return null;
    const hk = prog(f, S0('huddle'), S0('huddle') + 24, easeOut);
    const ph = {x: 540, y: 1060, s: 4.1};
    const lean = (a: number) => a * hk;
    const P = (s: Spec, hx: number, hy: number, sc: number) => ({x: hx, y: hy + (s.H - s.headR) * sc});
    const m = P(NURU, 545, lerp(330, 400, hk), 1.25);
    const fz = P(FAZLU, lerp(80, 170, hk), 640, 1.2);
    const hb = P(HABIB, lerp(1000, 915, hk), 660, 1.2);
    const nu = P(NUSRAT, 215, 1430, 1.3);
    return (
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute'}}>
        <Person spec={NURU} x={m.x} y={m.y} scale={1.25} frame={f} expr="surprised" look={[0, 1]} lArm={[8, 8]} rArm={[8, 8]} seed={3} noLegs />
        <Person spec={FAZLU} x={fz.x} y={fz.y} scale={1.2} frame={f} expr="shocked" look={[1, 0.7]} lean={lean(12)} lArm={[8, 8]} rArm={[8, 8]} seed={5} noLegs />
        <Person spec={HABIB} x={hb.x} y={hb.y} scale={1.2} frame={f} expr="surprised" look={[-1, 0.7]} lean={lean(-12)} lArm={[8, 8]} rArm={[8, 8]} seed={8} noLegs />
        <g transform={`translate(${ph.x} ${ph.y}) rotate(-3)`}>
          <ellipse cx={0} cy={0} rx={330} ry={520} fill="#bfe3ff" opacity={0.18} />
          <Phone s={ph.s} screen="black" f={f} />
        </g>
        <Person spec={NUSRAT} x={nu.x} y={nu.y} scale={1.3} frame={f} expr="surprised" look={[1, -0.6]} lean={lean(8)} rArm={[90, 20]} lArm={[8, 8]} seed={11} />
        <g transform="translate(905 1640) rotate(-72)">
          <Person spec={KUDDUS_G} x={0} y={(KUDDUS_G.H - KUDDUS_G.headR) * 1.25} scale={1.25} frame={f} expr="worried" look={[-1, -0.2]} lArm={[4, 2]} rArm={[4, 2]} seed={1}
            headExtra={<g><WetHair R={KUDDUS_G.headR} f={f} /><Breath R={KUDDUS_G.headR} f={f} amt={0.4} dir={-1} /></g>} />
        </g>
      </svg>
    );
  })();

  // ================= BLACK (thumb over the lens) =================
  const black = shot === 'black' ? (
    <AbsoluteFill style={{background: '#030303'}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute'}}>
        <defs>
          <filter id="thumbBlur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={46} /></filter>
          <radialGradient id="thumbG" cx="0.4" cy="0.4" r="0.6">
            <stop offset="0" stopColor="#f0b39d" />
            <stop offset="1" stopColor="#b8735e" />
          </radialGradient>
        </defs>
        <ellipse cx={1150} cy={1780} rx={430} ry={360} fill="url(#thumbG)" filter="url(#thumbBlur)" opacity={0.85} />
        <ellipse cx={-80} cy={120} rx={260} ry={200} fill="#b8735e" filter="url(#thumbBlur)" opacity={0.25} />
      </svg>
    </AbsoluteFill>
  ) : null;

  // ================= overlays =================
  const bubbles = LINES.map((l, i) => {
    if (!lineActive(l, f)) return null;
    const start = T(l.at);
    const B: Record<string, {x: number; y: number; tx: number; ty: number; w: number; size?: number}> = {
      E2_L01_KUDDUS: {x: 60, y: 1440, tx: 420, ty: 960, w: 760},
      E2_L02_KUDDUS: {x: 150, y: 1330, tx: 640, ty: 1180, w: 760},
      E2_L03_NUSRAT: {x: 40, y: 300, tx: 330, ty: 1000, w: 860, size: 46},
      E2_L04_NUSRAT: {x: 60, y: 300, tx: 330, ty: 1000, w: 700},
      E2_L05_KUDDUS: {x: 560, y: 520, tx: 720, ty: 700, w: 400, size: 44},
      E2_L06_NUSRAT: {x: 60, y: 300, tx: 330, ty: 1000, w: 760},
      E2_L07_KUDDUS: {x: 160, y: 360, tx: 540, ty: 620, w: 600},
      E2_L10_NUSRAT: {x: 420, y: 1090, tx: 780, ty: 900, w: 620},
      E2_L11_NURU: {x: 200, y: 110, tx: 600, ty: 470, w: 680},
    };
    const b = B[l.clip as string];
    if (!b) return null;
    if (l.clip === 'E2_L03_NUSRAT' && shot === 'mama1') return null;
    if (l.clip === 'E2_L06_NUSRAT' && shot === 'mama2') return null;
    if (l.clip === 'E2_L07_KUDDUS' && shot !== 'dive') return null;
    if (l.clip === 'E2_L10_NUSRAT' && shot !== 'caught') return null;
    return <Bubble key={i} {...b} text={l.text} f={f} start={start} shake={l.clip === 'E2_L05_KUDDUS' ? 5 : 0} />;
  });

  const countText = shot === 'count' || (shot === 'black' && f < at(28.85));
  return (
    <AbsoluteFill style={{background: '#1b1512'}}>
      {stall}
      {pond}
      {black}
      {huddle}
      {isHuddle && <UploadCard f={f} x={ph0.x} y={ph0.y} w={ph0.w} />}
      {(isLive) && !thumb && <LiveUI f={f} />}
      {!thumb && bubbles}
      {!thumb && f < T(3.4) && <HookTitle f={f} />}
      {shot === 'plan' && <PlanCloud f={f} />}
      {shot === 'plan' && <PopText f={f} start={at(4.85)} end={S1('plan')} text="কুদ্দুসের নতুন চাল" top={110} size={92} color="#f6c638" rot={-3} />}
      {shot === 'live2' && <TVCloud f={f} x={860} y={640} />}
      {shot === 'whisper' && (
        <div style={{position: 'absolute', top: 150, width: 1080, ...big, fontSize: 104, color: '#ffffff', transform: `scale(${1 + 0.06 * Math.abs(Math.sin(f * 0.24))}) rotate(-4deg)`, opacity: clamp((f - at(19.75)) / 6, 0, 1)}}>কুদ্দুস! কুদ্দুস!</div>
      )}
      {countText && (
        <>
          <PopText f={f} start={at(COUNT[0])} end={at(COUNT[1])} text="এক..." top={1240} size={210} color="#ffffff" rot={-4} />
          <PopText f={f} start={at(COUNT[1])} end={at(COUNT[2])} text="দুই..." top={1240} size={210} color="#ffffff" rot={3} />
          <PopText f={f} start={at(COUNT[2])} end={at(28.85)} text="তি—" top={760} size={240} color="#f6c638" rot={-2} />
        </>
      )}
      {shot === 'black' && <PopText f={f} start={at(28.95)} end={at(29.9)} text="ঝপাস!" top={820} size={170} color="#7fd0f5" rot={-6} />}
      {shot === 'black' && <PopText f={f} start={at(29.4)} end={at(31.1)} text="আআআআআ!" top={1060} size={110} color="#ffffff" rot={4} />}
      {shot === 'sneeze' && <PopText f={f} start={at(38.28)} end={S1('sneeze')} text="হাঁচ্চো!" top={300} size={190} color="#ffffff" rot={-7} />}
      {shot === 'floor' && <PopText f={f} start={at(38.86)} end={S1('floor')} text="ছপাৎ!" top={420} size={150} color="#7fd0f5" rot={5} />}
      {shot === 'endCard' && <EndCard f={f - S0('endCard')} />}
    </AbsoluteFill>
  );
};

// big phone screen area in the huddle (screen coords), matches Phone s=4.1 at (540, 1060)
const ph0 = {x: 540 - 44 * 4.1 + 14, y: 1060 - 90 * 4.1 + 60, w: 88 * 4.1 - 28};
const live = (s: ShotName) => s === 'live1' || s === 'live2' || s === 'live3' || s === 'live4';
