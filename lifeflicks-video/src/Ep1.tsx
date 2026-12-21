import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Person, PersonProps, Arm} from './characters/Person';
import {INK, Spec} from './characters/specs';
import {KUDDUS, FAZLU, HABIB, NURU} from './characters/kuddus';
import {SetDefs, Sky, Buildings, Ground, StallBack, Counter, Bench, LightOverlay, GlassCup} from './set/Stall';
import {Leaf, TeaDrip, WetHair, Breath, Muffler, Bucket, Jug, RuleBoard, Stream, WaterGlass, Fingers, Chalk} from './set/EpProps';
import {clamp, prog, lerp, rnd, easeOut, pop} from './lib/anim';
import {FONT, FONT_DISPLAY, loadFonts} from './ui/fonts';
import {LINES, SH, T, talkOf, lineActive, DUR, INTRO} from './timeline';

loadFonts();

// ---------- layout (world coords = the 1080x1920 stall set) ----------
const POS = {
  NURU: {x: 575, y: 1560},
  KUDDUS: {x: 330, y: 1850},
  FAZLU: {x: 700, y: 1674 + 0.24 * 780},
  HABIB: {x: 928, y: 1674 + 0.24 * 810},
  BUCKET: {x: 1008, y: 1905},
  GLASS: {x: 585, y: 1224},
  BOARD: {x: 292, y: 905},
};
const TOD = 0.12;

type Cam = {x: number; y: number; z: number};
const kHead = {x: POS.KUDDUS.x, y: POS.KUDDUS.y - KUDDUS.H + KUDDUS.headR};
const CLOSE: Cam = {x: kHead.x + 4, y: kHead.y - 14, z: 3.4};
const WIDE: Cam = {x: 540, y: 990, z: 1.0};
const HABIB_CAM: Cam = {x: 860, y: 1430, z: 1.75};
const BUCKET_CAM: Cam = {x: 1004, y: 1835, z: 4.2};
const GROUP_CAM: Cam = {x: 600, y: 1300, z: 1.28};
const POUR_CAM: Cam = {x: 470, y: 1120, z: 1.6};
const GULP_CAM: Cam = {x: 360, y: 1180, z: 1.9};
const BOARD_CAM: Cam = {x: 340, y: 965, z: 2.45};
const KETTLE_CAM: Cam = {x: 872, y: 1120, z: 3.1};
const RULE_CAM: Cam = {x: 360, y: 940, z: 2.15};
const SPLASH_CAM: Cam = {x: 330, y: 990, z: 1.75};
// cold open (f < 0): rule card, then Kuddus tips the cup-wash bucket over his head
const I_SPLIT = -120;           // cut from rule card to the bucket shot
const I_TIP = [-78, -60];       // bucket tips
const I_HIT = -56;              // water hits his head: "ঝপাস!"


const lerpCam = (a: Cam, b: Cam, t: number): Cam => ({x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), z: Math.exp(lerp(Math.log(a.z), Math.log(b.z), t))});

const camAt = (f: number): Cam => {
  if (f < I_SPLIT) return lerpCam(RULE_CAM, {...RULE_CAM, z: 2.35}, prog(f, -INTRO, I_SPLIT));
  if (f < 0) {
    const c = lerpCam(SPLASH_CAM, {...SPLASH_CAM, z: 1.9, y: 1010}, prog(f, I_SPLIT, 0));
    const sh = f >= I_HIT && f < I_HIT + 12 ? rnd(f) * 12 * (1 - (f - I_HIT) / 12) : 0;
    return {...c, x: c.x + sh, y: c.y + sh * 0.6};
  }
  if (f < SH.hook[1]) return lerpCam(CLOSE, {...CLOSE, z: 3.52}, prog(f, 0, SH.hook[1]));
  if (f < SH.pull[1]) return lerpCam(CLOSE, WIDE, prog(f, SH.pull[0], SH.pull[1], easeOut));
  if (f < SH.wide[1]) return lerpCam(WIDE, {...WIDE, z: 1.06, y: 1010}, prog(f, SH.wide[0], SH.wide[1]));
  if (f < SH.habib1[1]) return lerpCam(HABIB_CAM, {...HABIB_CAM, z: 1.82}, prog(f, SH.habib1[0], SH.habib1[1]));
  if (f < SH.bucket[1]) return lerpCam(BUCKET_CAM, {...BUCKET_CAM, z: 4.45}, prog(f, SH.bucket[0], SH.bucket[1]));
  if (f < SH.habib2[1]) return lerpCam({...HABIB_CAM, z: 1.82}, {...HABIB_CAM, z: 1.95}, prog(f, SH.habib2[0], SH.habib2[1]));
  if (f < SH.turn[1]) {
    const shake = f < SH.turn[0] + 14 ? rnd(f) * 10 * (1 - (f - SH.turn[0]) / 14) : 0;
    const c = lerpCam(GROUP_CAM, {x: 470, y: 1250, z: 1.5}, prog(f, SH.turn[0] + 40, SH.turn[1]));
    return {...c, x: c.x + shake};
  }
  if (f < SH.pour[1]) return lerpCam(POUR_CAM, {...POUR_CAM, z: 1.7, x: 440}, prog(f, SH.pour[0], SH.pour[1]));
  if (f < SH.gulp[1]) return lerpCam(GULP_CAM, {...GULP_CAM, z: 2.0}, prog(f, SH.gulp[0], SH.gulp[1]));
  if (f < SH.zoomIn[1]) return lerpCam({...GULP_CAM, z: 2.0}, CLOSE, prog(f, SH.zoomIn[0], SH.zoomIn[1], easeOut));
  if (f < SH.slapHold[1]) return CLOSE;
  if (f < SH.board[1]) return lerpCam(BOARD_CAM, {...BOARD_CAM, z: 2.62}, prog(f, SH.board[0], SH.board[1]));
  if (f < SH.plot[1]) return lerpCam(CLOSE, {...CLOSE, z: 3.6}, prog(f, SH.plot[0], SH.plot[1]));
  if (f < SH.kettle[1]) return lerpCam(KETTLE_CAM, {...KETTLE_CAM, z: 3.3}, prog(f, SH.kettle[0], SH.kettle[1]));
  if (f < SH.plot2[1]) return lerpCam({...CLOSE, z: 3.62}, {...CLOSE, z: 3.75}, prog(f, SH.plot2[0], SH.plot2[1]));
  return lerpCam({...CLOSE, z: 3.75}, {...CLOSE, z: 4.0, y: CLOSE.y + 10}, prog(f, SH.endCard[0], SH.endCard[1]));
};

// loop-aware time: the last shot runs on "negative" time so cyclic bits line up with frame 0
const loopT = (f: number) => f; // v2 ends on a cliffhanger instead of looping
const mod = (a: number, n: number) => ((a % n) + n) % n;

// ---------- arm kinematics (where a hand lands in world coords) ----------
const handPos = (s: Spec, x: number, y: number, side: 1 | -1, arm: Arm, scale = 1) => {
  const R = s.headR, H = s.H;
  const headCY = -H + R;
  const shoulderY = headCY + R * 1.08;
  const ua = H * 0.2, fa = H * 0.185;
  const sx = side * (s.shoulderW / 2 - 16), sy = shoulderY + 24;
  const r1 = ((side === -1 ? arm[0] : -arm[0]) * Math.PI) / 180;
  const r2 = ((side === -1 ? -arm[1] : arm[1]) * Math.PI) / 180;
  const ex = sx - ua * Math.sin(r1), ey = sy + ua * Math.cos(r1);
  const hx = ex - (fa + 4) * Math.sin(r1 + r2), hy = ey + (fa + 4) * Math.cos(r1 + r2);
  return {x: x + hx * scale, y: y + hy * scale};
};

const armLerp = (a: Arm, b: Arm, t: number): Arm => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

type Pt = {x: number; y: number};
const lerpPt = (a: Pt, b: Pt, k: number): Pt => ({x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k)});

/** Two-bone IK: arm angles that put this side's hand on `target` (world coords), elbow kept outward. */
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

// ---------- per-frame character states ----------
const DOWN: Arm = [8, 8];

const kuddusState = (f: number): Partial<PersonProps> & {headWet: boolean; leaf: number; drip: number; holdGlass: number; glassLevel: number} => {
  if (f < 0) {
    const KX0 = POS.KUDDUS.x, KY0 = POS.KUDDUS.y;
    const lift = prog(f, I_SPLIT + 6, I_SPLIT + 36);
    const hit = f >= I_HIT;
    const up = (dx: number) => ({x: kHead.x + dx, y: lerp(KY0 - 420, kHead.y - 205, lift)});
    return {
      expr: hit ? (f < I_HIT + 24 ? 'shocked' : 'worried') : f < I_TIP[0] ? 'smug' : 'happy',
      look: hit ? [0, 0] : f < I_SPLIT + 30 ? [-1, 0] : [0.2, -1],
      lArm: f < I_HIT + 20 ? ik(KUDDUS, KX0, KY0, -1, up(-78)) : [14, 30],
      rArm: f < I_HIT + 20 ? ik(KUDDUS, KX0, KY0, 1, up(78)) : [14, 30],
      tilt: hit ? rnd(Math.floor(f / 2)) * 1.4 : 0,
      talk: 0, headWet: hit, leaf: hit ? 1 : 0, drip: f >= I_HIT + 6 ? 1 : 0, holdGlass: 0, glassLevel: 0.8,
    };
  }
  const lt = loopT(f);
  const shiver = 0.9;
  const talk = talkOf('KUDDUS', f);
  let expr: PersonProps['expr'] = 'worried';
  let look: [number, number] = [0, 0];
  let lArm: Arm = [14, 30], rArm: Arm = [14, 30]; // arms hugged in from the cold
  let tilt = rnd(Math.floor(lt / 2)) * 1.2 * shiver;
  let leaf = 0, drip = 0, holdGlass = 0, glassLevel = 0.8;
  if (f < 30) leaf = 1;                         // leaf on forehead until Mama's fingers lift it
  if (f < SH.pull[1]) drip = 1;
  if (f >= T(2.3) && f < T(5.6)) { expr = 'happy'; look = [0.2, 0]; }
  if (f >= SH.wide[0] && f < SH.habib2[1]) {
    expr = 'worried';
    if (f > T(7.0)) { expr = 'annoyed'; look = [1, 0]; }    // glares at Fazlu
  }
  if (f >= SH.turn[0] && f < SH.pour[0]) {
    const k = prog(f, T(15.7), T(16.1));
    expr = f < T(15.75) ? 'surprised' : f < T(17.6) ? 'annoyed' : 'smug';
    lArm = armLerp([14, 30], [128, 62], k);
    rArm = armLerp([14, 30], [128, 62], k);
    const wag = f > T(16.1) ? Math.sin(f * 0.25) * 10 : 0;
    lArm = [lArm[0] + wag, lArm[1]];
    rArm = [rArm[0] - wag, rArm[1]];
    look = [0.4, -0.2];
  }
  const KX = POS.KUDDUS.x, KY = POS.KUDDUS.y;
  const kRest: Pt = handPos(KUDDUS, KX, KY, 1, [14, 30]);
  const kTake: Pt = {x: 508, y: 1292};
  const kMouthPt: Pt = {x: kHead.x + 5, y: kHead.y + KUDDUS.headR * 0.62};
  const kMouth: Pt = {x: kMouthPt.x + 32, y: kMouthPt.y + 19};
  if (f >= SH.pour[0] && f < SH.gulp[0]) {
    expr = f < T(24.1) ? 'smug' : 'confused';
    look = [1, 0.1];
    if (f >= T(24.35)) { holdGlass = f >= T(24.6) ? 1 : 0; rArm = ik(KUDDUS, KX, KY, 1, lerpPt(kRest, kTake, prog(f, T(24.35), T(24.6)))); }
  }
  if (f >= SH.gulp[0] && f < SH.zoomIn[0]) {
    holdGlass = 1;
    const up = prog(f, T(26.2), T(26.55));
    const down = prog(f, T(27.5), T(27.7));
    rArm = ik(KUDDUS, KX, KY, 1, f < T(27.5) ? lerpPt(kTake, kMouth, up) : lerpPt(kMouth, kTake, down));
    tilt = lerp(0, -14, up) * (1 - down);
    look = up > 0.5 && down < 0.5 ? [0.3, -1] : [0.6, 0.7];
    expr = f < T(26.2) ? 'confused' : 'neutral';
    glassLevel = lerp(0.8, 0, prog(f, T(26.55), T(27.45)));
    if (up > 0.02 && down < 0.98) holdGlass = 2; // glass drawn in front of the face while drinking
  }
  if (f >= SH.zoomIn[0]) { leaf = 1; drip = 1; expr = 'worried'; holdGlass = 0; rArm = [14, 30]; tilt = rnd(Math.floor(lt / 2)) * 1.2; }
  // cliffhanger: the shivering stops, he eyes Mama's kettle and starts plotting
  if (f >= SH.plot[0]) {
    expr = f < T(30.05) ? 'annoyed' : 'smug';
    look = f < T(30.05) ? [-0.2, 0] : [1, -0.15];
    tilt = f < T(30.05) ? tilt : 4;
  }
  return {expr, look, lArm, rArm, tilt, talk, headWet: true, leaf, drip, holdGlass, glassLevel};
};

// ---------- small UI ----------
const Bubble: React.FC<{x: number; y: number; tx: number; ty: number; text: string; f: number; start: number; w?: number; size?: number}> = ({x, y, tx, ty, text, f, start, w = 720, size = 54}) => {
  const k = pop(f, start, 10);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, transform: `scale(${0.6 + 0.4 * k})`, opacity: clamp(k * 1.4, 0, 1), transformOrigin: `${tx - x}px ${ty - y}px`}}>
      <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}>
        <path d={`M ${w / 2 - 34} 40 L ${tx - x} ${ty - y} L ${w / 2 + 34} 40`} fill="#fffdf6" stroke={INK} strokeWidth={6} strokeLinejoin="round" transform={`translate(0 ${0})`} />
      </svg>
      <div style={{position: 'relative', background: '#fffdf6', border: `6px solid ${INK}`, borderRadius: 34, padding: '18px 30px 22px', fontFamily: FONT, fontWeight: 700, fontSize: size, lineHeight: 1.28, color: '#2b1d16', textAlign: 'center', boxShadow: '0 8px 0 rgba(43,29,22,0.25)'}}>
        {text}
      </div>
    </div>
  );
};

const HookTitle: React.FC<{f: number}> = ({f}) => {
  const o = f < SH.hook[1] - 8 ? 1 : clamp((SH.hook[1] - f) / 8, 0, 1);
  const punch = f < 10 ? 1 + 0.22 * (1 - f / 10) : 1;
  const st: React.CSSProperties = {fontFamily: FONT_DISPLAY, fontWeight: 800, WebkitTextStroke: `14px ${INK}`, paintOrder: 'stroke fill', lineHeight: 1.05, textAlign: 'center', filter: 'drop-shadow(0 8px 0 rgba(43,29,22,0.35))'};
  return (
    <div style={{position: 'absolute', top: 150, left: 0, width: 1080, opacity: o, transform: `scale(${punch})`, transformOrigin: '50% 0%'}}>
      <div style={{...st, fontSize: 104, color: '#ffffff'}}>গোসলের পর</div>
      <div style={{...st, fontSize: 128, color: '#f6c638'}}>মাথায় চা-পাতা?</div>
    </div>
  );
};

const RuleCaption: React.FC<{f: number}> = ({f}) => {
  const st: React.CSSProperties = {fontFamily: FONT_DISPLAY, fontWeight: 800, WebkitTextStroke: `14px ${INK}`, paintOrder: 'stroke fill', textAlign: 'center', lineHeight: 1.08, filter: 'drop-shadow(0 8px 0 rgba(43,29,22,0.35))'};
  const a = pop(f, 0, 10), b = pop(f, 10, 12);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 1260, width: 1080, transform: `scale(${a})`, ...st, fontSize: 92, color: '#ffffff'}}>ঠান্ডা পানি দিয়ে গোসল করলে</div>
      <div style={{position: 'absolute', top: 1380, width: 1080, transform: `scale(${b})`, ...st, fontSize: 150, color: '#f6c638'}}>৭ দিন চা ফ্রি!</div>
    </AbsoluteFill>
  );
};

const ThumbTitle: React.FC = () => {
  const st: React.CSSProperties = {fontFamily: FONT_DISPLAY, fontWeight: 800, WebkitTextStroke: `16px ${INK}`, paintOrder: 'stroke fill', textAlign: 'center', lineHeight: 1.02, filter: 'drop-shadow(0 10px 0 rgba(43,29,22,0.4))'};
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 120, width: 1080, ...st, fontSize: 128, color: '#ffffff'}}>ঠান্ডা পানিতে গোসল</div>
      <div style={{position: 'absolute', top: 268, width: 1080, ...st, fontSize: 150, color: '#f6c638'}}>করলে চা ফ্রি!</div>
      <div style={{position: 'absolute', top: 1520, left: 60, transform: 'rotate(-8deg)', fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: 150, color: '#7fd0f5', WebkitTextStroke: `16px ${INK}`, paintOrder: 'stroke fill'}}>ঝপাস!</div>
      <div style={{position: 'absolute', top: 1560, right: 60, background: '#d9473d', border: `7px solid ${INK}`, borderRadius: 24, padding: '8px 30px 14px', fontFamily: FONT, fontWeight: 700, fontSize: 64, color: '#fff7e2', transform: 'rotate(4deg)'}}>পর্ব ১</div>
    </AbsoluteFill>
  );
};

const Splat: React.FC<{f: number}> = ({f}) => {
  const k = pop(f, 0, 9);
  return (
    <div style={{position: 'absolute', top: 230, width: 1080, textAlign: 'center', transform: `scale(${k}) rotate(-6deg)`, opacity: clamp((44 - f) / 8, 0, 1),
      fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: 190, color: '#7fd0f5', WebkitTextStroke: `16px ${INK}`, paintOrder: 'stroke fill', filter: 'drop-shadow(0 10px 0 rgba(43,29,22,0.35))'}}>ঝপাস!</div>
  );
};

const EndCard: React.FC<{f: number}> = ({f}) => {
  const st: React.CSSProperties = {fontFamily: FONT_DISPLAY, fontWeight: 800, WebkitTextStroke: `14px ${INK}`, paintOrder: 'stroke fill', textAlign: 'center', lineHeight: 1.05, filter: 'drop-shadow(0 8px 0 rgba(0,0,0,0.4))'};
  const a = pop(f, 2, 12), b = pop(f, 10, 12), c = pop(f, 22, 12), d = clamp((f - 40) / 14, 0, 1);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 52%, rgba(20,12,10,0) 30%, rgba(20,12,10,0.78) 78%)', opacity: clamp(f / 10, 0, 1)}} />
      <div style={{position: 'absolute', top: 150, width: 1080, transform: `scale(${a})`, ...st, fontSize: 118, color: '#ffffff'}}>পর্ব ২-এ</div>
      <div style={{position: 'absolute', top: 280, width: 1080, transform: `scale(${b})`, ...st, fontSize: 128, color: '#f6c638'}}>কুদ্দুসের নতুন চাল!</div>
      <div style={{position: 'absolute', top: 1450, width: 1080, display: 'flex', justifyContent: 'center', transform: `scale(${c})`}}>
        <div style={{background: '#d9473d', border: `7px solid ${INK}`, borderRadius: 26, padding: '10px 40px 16px', fontFamily: FONT, fontWeight: 700, fontSize: 68, color: '#fff7e2', boxShadow: '0 8px 0 rgba(0,0,0,0.35)'}}>২৪ ডিসেম্বর</div>
      </div>
      <div style={{position: 'absolute', top: 1640, width: 1080, textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 52, color: '#ffffff', opacity: d, WebkitTextStroke: `8px ${INK}`, paintOrder: 'stroke fill'}}>কুদ্দুস কি এবার জিতবে? কমেন্টে বলুন</div>
    </AbsoluteFill>
  );
};

// ---------- scene ----------
export const Ep1: React.FC<{thumb?: boolean}> = ({thumb = false}) => {
  const cur = useCurrentFrame();
  const frame = thumb ? INTRO - 50 : cur; // thumbnail = the splash moment
  const f = frame - INTRO; // story time; negative during the cold open
  const lt = loopT(f);
  const cam = thumb ? {x: 590, y: 1110, z: 1.22} : camAt(f);
  const closeShot = (f >= 0 && f < SH.pull[1]) || f >= SH.zoomIn[0];
  const notClose = (f >= SH.board[0] && f < SH.board[1]) || (f >= SH.kettle[0] && f < SH.kettle[1]);
  const blur = closeShot && !notClose ? clamp((cam.z - 2.2) / 1.2, 0, 1) * 2.4 : 0;
  const k = kuddusState(f);
  const R = KUDDUS.headR;

  // shiver: a 2-frame jitter on Kuddus
  const jx = rnd(Math.floor(lt / 2) + 7) * 2.4;

  // Mama
  const nTalk = talkOf('NURU', f);
  let nExpr: PersonProps['expr'] = 'deadpan';
  let nLArm: Arm = DOWN, nRArm: Arm = [30, 70];
  let nLHold: React.ReactNode = null, nRHold: React.ReactNode = null;
  let nLook: [number, number] = [-1, 0.2];
  const leafHold = <g transform="translate(0 -40)"><Leaf s={0.8} rot={-60} /></g>;
  if (f < I_SPLIT) { nExpr = 'smug'; nLook = [-1, -0.3]; nLArm = ik(NURU, POS.NURU.x, POS.NURU.y, -1, {x: POS.BOARD.x + 130, y: POS.BOARD.y + 10 + 6 * Math.sin(frame * 0.2)}); }
  else if (f < 0) { nExpr = thumb ? 'laugh' : 'neutral'; nLook = thumb ? [-1, 0.2] : [1, 0.4]; }
  if (f >= SH.pull[0] && f < SH.habib1[0]) { nLArm = [150, 30]; nLHold = leafHold; }
  if (f >= SH.habib1[0] && f < SH.turn[0]) { nLook = [1, 0.3]; nLArm = [150, 30]; nLHold = leafHold; }
  if (f >= SH.turn[0] && f < SH.pour[0]) { nLook = [-1, 0.2]; nLArm = [150, 30]; nLHold = leafHold; }
  // pour sequence: hand targets in world coords, arms solved with ik()
  const G = POS.GLASS;
  const pourIn = prog(f, T(20.9), T(21.25));
  const pourOn = f >= T(21.25) && f < T(23.0) ? 1 : 0;
  const jugBack = prog(f, T(23.0), T(23.3));
  const leafMove = prog(f, T(22.9), T(23.3));
  const leafDrop = prog(f, T(23.3), T(23.7));
  const grab = prog(f, T(23.75), T(24.05));
  const handOver = prog(f, T(24.05), T(24.6));
  const glassOnCounter = f >= SH.pour[0] && f < T(24.05);
  const jugTilt = f < T(23.0) ? lerp(0, -58, pourIn) : lerp(-58, 0, jugBack);
  const L_UP: Pt = {x: POS.NURU.x - 175, y: 1070};
  const L_OVER: Pt = {x: G.x - 6, y: G.y - 175};
  let rHand: Pt | null = null;
  if (f >= SH.pour[0] && f < SH.gulp[0]) {
    nExpr = f < T(21.3) ? 'smug' : f < T(24.1) ? 'deadpan' : 'smug';
    nLook = [-0.6, 0.6];
    const rest: Pt = {x: POS.NURU.x + 140, y: 1290};
    const pourPos: Pt = {x: G.x + 112, y: G.y - 96};
    rHand = f < T(23.0) ? lerpPt(rest, pourPos, pourIn) : lerpPt(pourPos, rest, jugBack);
    nRArm = ik(NURU, POS.NURU.x, POS.NURU.y, 1, rHand);
    if (f < T(23.3)) nRHold = <g transform="translate(0 46)"><Jug tilt={jugTilt} s={1.1} /></g>;
    const atG: Pt = {x: G.x, y: G.y - 46};
    const toK: Pt = {x: 505, y: 1188};
    const lT = f < T(22.9) ? L_UP
      : f < T(23.75) ? lerpPt(L_UP, L_OVER, leafMove)
      : f < T(24.05) ? lerpPt(L_OVER, atG, grab)
      : f < T(24.6) ? lerpPt(atG, toK, handOver)
      : lerpPt(toK, {x: POS.NURU.x - 110, y: 1320}, prog(f, T(24.6), T(25.0)));
    nLArm = ik(NURU, POS.NURU.x, POS.NURU.y, -1, lT);
    nLHold = f < T(23.3) ? leafHold : null;
    if (f >= T(24.05) && f < T(24.6)) nLHold = <g transform="translate(0 46)"><WaterGlass level={0.8} s={0.85} leaf={1} /></g>;
  }
  if (f >= SH.gulp[0]) { nExpr = 'smug'; nLook = [-1, 0.3]; }
  const proof = prog(f, T(28.6), T(29.4));
  if (f >= SH.slapHold[0] && f < SH.plot[0]) {
    const bx = POS.BOARD.x, by = POS.BOARD.y;
    const start: Pt = {x: bx - 96, y: by + 104};
    const tgt: Pt = f < T(28.6) ? lerpPt({x: POS.NURU.x - 120, y: 1290}, start, prog(f, SH.slapHold[0], T(28.6)))
      : {x: bx - 96 + 192 * proof, y: by + 104 + 6 * Math.sin(proof * 18)};
    nLArm = ik(NURU, POS.NURU.x, POS.NURU.y, -1, tgt);
    nLHold = <Chalk />;
    nLook = [-1, -0.3];
    nExpr = 'smug';
  }

  // Fazlu: sips, then teases
  const fTalk = talkOf('FAZLU', f);
  const fSip = f >= T(5.75) && f < T(6.1);
  let fExpr: PersonProps['expr'] = fTalk > 0.05 || (f > T(6.1) && f < T(10.6)) ? 'smug' : 'neutral';
  let fLook: [number, number] = [-1, 0];
  let fRArm: Arm = fSip ? [40, 150] : [30, 100];
  if (f >= SH.turn[0] && f < SH.pour[0]) { fExpr = 'surprised'; fLook = [-1, 0]; }
  if (f >= SH.pour[0]) { fExpr = f > T(24.2) ? 'laugh' : 'smug'; }
  if (thumb) { fExpr = 'shocked'; fLook = [-1, -0.2]; }

  // Habib: deadpan, glances at the bucket, sips
  const hTalk = talkOf('HABIB', f);
  let hLook: [number, number] = [-0.8, 0.2];
  let hArm: Arm = [30, 100];
  if (f >= T(10.6) && f < T(11.0)) hLook = [0.6, 1];
  if (f >= T(14.95) && f < T(15.4)) hArm = [40, 150];
  if (f >= SH.turn[0] && f < SH.pour[0]) hLook = [-1, 0];
  const hExpr: PersonProps['expr'] = thumb ? 'surprised' : f >= SH.pour[0] && f > T(24.2) ? 'smug' : 'deadpan';
  if (thumb) hLook = [-1, -0.2];

  // breath vapour amounts
  const kBreath = Math.max(k.talk ?? 0, 0.5 * Math.max(0, Math.sin(lt * 0.045)));

  // glass in Kuddus's hand
  const kGlass = k.holdGlass === 1 ? <g transform="translate(0 34)"><WaterGlass level={k.glassLevel} s={0.85} leaf={k.glassLevel > 0.15 ? 1 : 0} /></g> : null;

  // leaf flying back to the forehead at the end
  const slap = prog(f, T(27.45), T(27.72), easeOut);
  const showFlyLeaf = f >= T(27.45) && f < SH.zoomIn[0];

  const headExtra = (
    <g>
      {k.headWet && <WetHair R={R} f={lt} />}
      <TeaDrip R={R} f={mod(lt, 70)} on={k.drip} />
      {k.leaf > 0 && <g transform={`translate(${R * 0.08} ${-R * 0.34})`}><Leaf s={1.15 * (f >= I_HIT && f < I_HIT + 8 ? 1 + 0.6 * (1 - (f - I_HIT) / 8) : 1)} rot={-14} /></g>}
      <Breath R={R} f={lt} amt={kBreath} dir={1} />
    </g>
  );

  const neckY = -KUDDUS.H + R + R * 0.86;
  const W = (c: number) => c; // world helper for readability

  // screen-space overlays for the close-ups
  const inHook = f >= 0 && f < SH.pull[0];
  const fingerIn = prog(f, 26, 44, easeOut);
  const fingerLift = prog(f, 44, 64);
  const fingerOut = prog(f, 300, 336);

  // shake on the leaf slap (last shot)
  const slapShake = (f >= SH.zoomIn[0] && f < SH.zoomIn[0] + 8) || (f >= 0 && f < 6) ? rnd(f) * 7 : 0;

  const world = `translate(${540 + slapShake} 960) scale(${cam.z}) translate(${-cam.x} ${-cam.y})`;

  return (
    <AbsoluteFill style={{background: '#1b1512'}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute'}}>
        <SetDefs tod={TOD} />
        <defs>
          <filter id="bgblur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={blur} /></filter>
          <linearGradient id="fogG" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#eef3f6" stopOpacity="0.22" />
            <stop offset="0.45" stopColor="#eef3f6" stopOpacity="0.04" />
            <stop offset="1" stopColor="#eef3f6" stopOpacity="0.07" />
          </linearGradient>
        </defs>
        <g transform={world}>
          <g filter={blur > 0.05 ? 'url(#bgblur)' : undefined}>
            <Sky tod={TOD} f={frame} />
            <Buildings tod={TOD} />
            <Ground tod={TOD} />
            <StallBack tod={TOD} f={frame} lampOn={0} />
            <RuleBoard x={POS.BOARD.x} y={POS.BOARD.y} s={0.8} proof={proof} />
            <Person spec={NURU} x={POS.NURU.x} y={POS.NURU.y} frame={frame} expr={nExpr} talk={nTalk} look={nLook} lArm={nLArm} rArm={nRArm} lHold={nLHold} rHold={nRHold} seed={3} noLegs
              headExtra={<Breath R={NURU.headR} f={frame} amt={nTalk} dir={-1} />} />
            <Counter tod={TOD} f={frame} cups={false} ledger steam={f >= SH.kettle[0] - 30 && f < SH.plot2[1] ? 2.2 : 1} />
            {glassOnCounter && (
              <g transform={`translate(${POS.GLASS.x} ${POS.GLASS.y})`}>
                <WaterGlass level={lerp(0, 0.8, prog(f, T(21.3), T(22.9)))} s={0.85} leaf={leafDrop >= 1 ? 1 : 0} />
              </g>
            )}
            {f >= T(23.3) && leafDrop < 1 && (
              <g transform={`translate(${L_OVER.x} ${lerp(L_OVER.y - 40, G.y - 60, leafDrop * leafDrop)}) rotate(${leafDrop * 140 - 60})`}><Leaf s={0.6} /></g>
            )}
            {pourOn > 0 && rHand && (
              <Stream x1={rHand.x - 48} y1={rHand.y - 14} x2={G.x + 4} y2={G.y - 70} f={f} on={pourOn} />
            )}
            <Bench x={800} y={1700} w={440} />
            {!(f >= SH.kettle[0] && f < SH.kettle[1]) && (f >= 0 || thumb) && (<>
            <Person spec={FAZLU} x={POS.FAZLU.x} y={POS.FAZLU.y} frame={frame} sit expr={fExpr} talk={fTalk} look={fLook} lArm={[20, 60]} rArm={fRArm} rHold={<GlassCup s={1} full={0.7} steam={0.6} f={frame} />} seed={5}
              headExtra={<Breath R={FAZLU.headR} f={frame + 9} amt={Math.max(fTalk, 0.18)} dir={-1} />} />
            <Person spec={HABIB} x={POS.HABIB.x} y={POS.HABIB.y} frame={frame} sit expr={hExpr} talk={hTalk} look={hLook} lArm={[20, 60]} rArm={hArm} rHold={<GlassCup s={1} full={0.6} steam={0.6} f={frame} />} seed={8}
              headExtra={<Breath R={HABIB.headR} f={frame + 21} amt={Math.max(hTalk, 0.18)} dir={-1} />} />
            </>)}
            {f >= 0 && <Bucket x={POS.BUCKET.x} y={POS.BUCKET.y} s={0.7} top={f >= SH.bucket[0] && f < SH.bucket[1]} />}
          </g>
          {/* Kuddus stays sharp: he is the subject of every close-up */}
          {f >= I_SPLIT && (
          <Person spec={KUDDUS} x={POS.KUDDUS.x + jx} y={POS.KUDDUS.y} frame={frame} expr={k.expr} talk={k.talk} look={k.look} lArm={k.lArm} rArm={k.rArm} tilt={k.tilt} seed={1}
            rHold={kGlass} headExtra={headExtra} bodyExtra={<Muffler R={R} neckY={neckY} />} />
          )}
          {k.holdGlass === 2 && (() => {
            const up = prog(f, T(26.2), T(26.55)), down = prog(f, T(27.5), T(27.7));
            const hp = handPos(KUDDUS, POS.KUDDUS.x + jx, POS.KUDDUS.y, 1, k.rArm as Arm);
            const k2 = up * (1 - down);
            const mx = kHead.x + 5 + jx, my = kHead.y + KUDDUS.headR * 0.62;
            const bx = lerp(hp.x, mx + 67, k2), by = lerp(hp.y + 34, my + 39, k2);
            return (
              <g>
                <g transform={`translate(${bx} ${by}) rotate(${lerp(0, -60, k2)})`}><WaterGlass level={k.glassLevel} s={0.85} leaf={k.glassLevel > 0.15 ? 1 : 0} /></g>
                <circle cx={hp.x} cy={hp.y} r={KUDDUS.H * 0.062 * 0.7} fill={KUDDUS.skin} stroke={INK} strokeWidth={5.5} />
              </g>
            );
          })()}
          {f >= I_SPLIT && f < I_HIT + 22 && (() => {
            const lift = prog(f, I_SPLIT + 6, I_SPLIT + 36);
            const tip = prog(f, I_TIP[0], I_TIP[1]);
            const bx = kHead.x + 40 * tip, by = lerp(POS.KUDDUS.y - 300, kHead.y - 150, lift);
            const fall = prog(f, I_TIP[0] + 8, I_HIT, (x) => x * x);
            return (
              <g>
                {f >= I_TIP[0] + 8 && f < I_HIT + 10 && (
                  <path d={`M ${bx - 70} ${by - 40} Q ${kHead.x - 90} ${lerp(by, kHead.y - 60, fall)} ${kHead.x - 60} ${lerp(by - 20, kHead.y - 90, fall)} L ${kHead.x + 70} ${lerp(by - 20, kHead.y - 90, fall)} Q ${kHead.x + 60} ${lerp(by, kHead.y - 60, fall)} ${bx + 10} ${by - 60} Z`}
                    fill="#9ed8f2" fillOpacity={0.85} stroke={INK} strokeWidth={4} />
                )}
                <g transform={`translate(${bx} ${by}) rotate(${180 * tip} 0 -65)`}><Bucket x={0} y={0} s={0.7} /></g>
              </g>
            );
          })()}
          {f >= I_HIT && f < I_HIT + 40 && (
            <g>
              {Array.from({length: 16}).map((_, i) => {
                const a = (i / 16) * Math.PI * 2, k = prog(f, I_HIT, I_HIT + 34, easeOut);
                const r = 150 + 240 * k * (0.7 + 0.3 * rnd(i));
                return <ellipse key={i} cx={kHead.x + Math.cos(a) * r} cy={kHead.y - 30 + Math.sin(a) * r * 0.75 + 140 * k * k} rx={16 * (1 - k * 0.5)} ry={11 * (1 - k * 0.5)} fill="#a9def4" stroke={INK} strokeWidth={3} opacity={1 - k} />;
              })}
            </g>
          )}
          {showFlyLeaf && (
            <g transform={`translate(${lerp(POS.KUDDUS.x + 80, kHead.x + R * 0.08, slap)} ${lerp(kHead.y + 40, kHead.y - R * 0.34, slap)}) rotate(${lerp(90, -14, slap)})`}><Leaf s={1.15} /></g>
          )}
          {f >= SH.kettle[0] - 6 && f < SH.kettle[1] + 6 && (
            <g>
              {[0, 1, 2, 3, 4].map((i) => {
                const tt = ((f * 1.6 + i * 9) % 45) / 45;
                return <circle key={i} cx={1000 + Math.sin(tt * 5 + i) * 12 + tt * 24} cy={1028 - tt * 160} r={10 + tt * 34} fill="#ffffff" opacity={(1 - tt) * 0.75} />;
              })}
            </g>
          )}
          {thumb && (
            <g fontFamily={FONT_DISPLAY} fontWeight={800} stroke={INK} strokeWidth={10} paintOrder="stroke">
              <text x={POS.FAZLU.x - 120} y={1215} fontSize={130} fill="#e2483c" transform={`rotate(-12 ${POS.FAZLU.x - 120} 1215)`}>!</text>
              <text x={POS.HABIB.x + 30} y={1225} fontSize={120} fill="#f3c94a" transform={`rotate(10 ${POS.HABIB.x + 30} 1225)`}>?</text>
            </g>
          )}
          <LightOverlay tod={TOD} lampOn={0} f={frame} vignette={0.2} />
        </g>
        {/* winter morning haze + cool tint */}
        <rect width={1080} height={1920} fill="url(#fogG)" />
        <rect width={1080} height={1920} fill="#9fb6c8" opacity={0.05} style={{mixBlendMode: 'multiply'}} />
        {inHook && fingerOut < 1 && (
          <Fingers x={lerp(lerp(1320, 672, fingerIn), 860, fingerLift) + lerp(0, 460, fingerOut)} y={lerp(lerp(850, 857, fingerIn), 560, fingerLift) - lerp(0, 90, fingerOut)} s={1} rot={lerp(-8, -22, fingerLift)} leaf={f >= 44} />
        )}
      </svg>


      {/* dialogue bubbles */}
      {!thumb && LINES.map((l, i) => {
        if (!lineActive(l, f)) return null;
        const start = T(l.at);
        const B: Record<string, {x: number; y: number; tx: number; ty: number; w?: number}> = {
          L01_NURU: {x: 40, y: 470, tx: 830, ty: 520, w: 580},
          L02_KUDDUS: {x: 120, y: 1500, tx: 520, ty: 1330, w: 520},
          L03_FAZLU: {x: 280, y: 520, tx: 700, ty: 1300, w: 720},
          L04_HABIB: {x: 160, y: 470, tx: 620, ty: 900, w: 760},
          L05_KUDDUS: {x: 200, y: 360, tx: 380, ty: 760, w: 760},
          L06a_NURU: {x: 560, y: 330, tx: 700, ty: 560},
          L06b_NURU: {x: 330, y: 330, tx: 700, ty: 560, w: 680},
          L06c_NURU: {x: 420, y: 330, tx: 700, ty: 560, w: 560},
          L07_KUDDUS: {x: 200, y: 1530, tx: 560, ty: 1330, w: 680},
        };
        const b = B[l.clip];
        if (l.clip === 'L07_KUDDUS' && ((f >= SH.kettle[0] && f < SH.kettle[1]) || f >= SH.endCard[0])) return null;
        if (l.clip === 'L04_HABIB' && f >= SH.bucket[0] && f < SH.bucket[1]) return <Bubble key={i} {...b} tx={900} ty={420} y={220} text={l.text} f={f} start={start} />;
        return <Bubble key={i} {...b} text={l.text} f={f} start={start} w={b.w ?? 420} />;
      })}

      {!thumb && f < I_SPLIT + 6 && <RuleCaption f={f + INTRO} />}
      {!thumb && f >= I_HIT && f < I_HIT + 44 && <Splat f={f - I_HIT} />}
      {f >= SH.endCard[0] && <EndCard f={f - SH.endCard[0]} />}
    </AbsoluteFill>
  );
};
