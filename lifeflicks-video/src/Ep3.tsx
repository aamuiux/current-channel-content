import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Person, PersonProps, Arm} from './characters/Person';
import {INK, Spec, SALMA} from './characters/specs';
import {FAZLU, HABIB as HABIB0, KUDDUS, NURU} from './characters/kuddus';
import {SetDefs, Sky, Buildings, Ground, StallBack, Counter, Bench, LightOverlay, GlassCup} from './set/Stall';
import {RuleBoard, Chalk, Breath, Jug} from './set/EpProps';
import {ThumbUp, Puddle} from './set/Ep2Props';
import {SplashWave, PourWave, LensThumb, ClipPhone, Blankets, FallenBlanket, WetGamcha, WrungGamcha, ShutEyes, NumGlass, HandKettle, PondFloor, TeaserNote} from './set/Ep3Props';
import {Sticker, BigText} from './set/LombaProps';
import {clamp, prog, lerp, rnd, easeOut, easeInOut, pop} from './lib/anim';
import {FONT, FONT_DISPLAY, loadFonts} from './ui/fonts';
import {LINES, SHOTS, T, talkOf, bubbleNow, shotAt, GRAPHIC, TOTAL, Who, SPLASH1, POUR1, POUR2, POUR3, POUR4, SPLASH2} from './timelineEp3';

loadFonts();

// ---------- cast ----------
const NUSRAT: Spec = {...SALMA, id: 'NS', idCard: false};
const HABIB: Spec = {...HABIB0, id: 'HB'};
const SPEC: Record<Who, Spec> = {NURU, FAZLU, HABIB, NUSRAT, KUDDUS};

// ---------- layout (world = the stall set) ----------
const GY = 1885;
const sitY = (s: Spec) => 1674 + 0.24 * s.H;
const MAMA = {x: 575, y: 1560};
const KX = 185, NX = 430, FX = 665, HX = 930;
const BENCH_L = {x: 185, y: 1700, w: 300}, BENCH_R = {x: 955, y: 1700, w: 380};
const CUPB = {x: 1096, y: 1672};
const BOARD = {x: 292, y: 905};
const COUNTER = 1222;
const CUP1 = {x: 505, y: COUNTER}, CUP2 = {x: 625, y: COUNTER};
const shoulderOf = (s: Spec) => -s.H + s.headR * 2.08;

type Cam = {x: number; y: number; z: number};
const lerpCam = (a: Cam, b: Cam, t: number): Cam => ({x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), z: Math.exp(lerp(Math.log(a.z), Math.log(b.z), t))});
type Pt = {x: number; y: number};
const lerpPt = (a: Pt, b: Pt, k: number): Pt => ({x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k)});

/** Two-bone IK: arm angles that put this side's hand on `target`. `lift` = the seated body's drop. */
const ik = (s: Spec, x: number, y: number, side: 1 | -1, target: Pt): Arm => {
  const L1 = s.H * 0.2, L2 = s.H * 0.185 + 4;
  const S = {x: x + side * (s.shoulderW / 2 - 16), y: y + shoulderOf(s) + 24};
  let vx = target.x - S.x, vy = target.y - S.y;
  let d = Math.hypot(vx, vy);
  const dMax = L1 + L2 - 1, dMin = Math.abs(L1 - L2) + 1;
  if (d > dMax) { vx *= dMax / d; vy *= dMax / d; d = dMax; }
  if (d < dMin) { vx *= dMin / d; vy *= dMin / d; d = dMin; }
  const base = Math.atan2(-vx, vy);
  const alpha = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1));
  const pick = (th1: number) => {
    const E = {x: S.x - L1 * Math.sin(th1), y: S.y + L1 * Math.cos(th1)};
    return {th1, tht: Math.atan2(-(S.x + vx - E.x), S.y + vy - E.y), ex: E.x};
  };
  const a = pick(base + alpha), b = pick(base - alpha);
  const out = side * (a.ex - x) > side * (b.ex - x) ? a : b;
  const deg = (r: number) => (r * 180) / Math.PI;
  const norm = (dg: number) => ((dg + 540) % 360) - 180;
  return side === 1 ? [norm(-deg(out.th1)), norm(deg(out.tht - out.th1))] : [norm(deg(out.th1)), norm(-deg(out.tht - out.th1))];
};
const seatedY = (s: Spec) => sitY(s) + 0.17 * s.H; // y to feed ik() for a seated person

// ---------- bubble ----------
const Bubble: React.FC<{x: number; y: number; w: number; tx: number; ty: number; text: string; f: number; start: number; size: number}> = ({x, y, w, tx, ty, text, f, start, size}) => {
  const k = pop(f, start, 10);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, transform: `scale(${0.6 + 0.4 * k})`, opacity: clamp(k * 1.4, 0, 1), transformOrigin: `${tx - x}px ${ty - y}px`}}>
      <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}>
        <path d={`M ${clamp(tx - x, 80, w - 80) - 32} 40 L ${tx - x} ${ty - y} L ${clamp(tx - x, 80, w - 80) + 32} 40`} fill="#fffdf6" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      </svg>
      <div style={{position: 'relative', background: '#fffdf6', border: `6px solid ${INK}`, borderRadius: 34, padding: '16px 26px 20px', fontFamily: FONT, fontWeight: 700, fontSize: size, lineHeight: 1.26, color: '#2b1d16', textAlign: 'center', textWrap: 'balance', boxShadow: '0 8px 0 rgba(43,29,22,0.25)'} as React.CSSProperties}>{text}</div>
    </div>
  );
};
const big: React.CSSProperties = {fontFamily: FONT_DISPLAY, fontWeight: 800, WebkitTextStroke: `14px ${INK}`, paintOrder: 'stroke fill', textAlign: 'center', lineHeight: 1.1};

// ---------- per-frame scene ----------
type P = {spec: Spec; x: number; y: number; sit?: boolean; expr: PersonProps['expr']; look: [number, number]; lArm: Arm; rArm: Arm; talk: number; lHold?: React.ReactNode; rHold?: React.ReactNode; tilt?: number; lean?: number; sweat?: number; hideL?: boolean; hideR?: boolean; phoneEar?: -1 | 1; turn?: number; redNose?: boolean; shut?: boolean; tight?: boolean; hush?: number; mouthCup?: boolean; earPhone?: boolean; body?: React.ReactNode; blankets?: number; fist?: boolean; gamcha?: boolean; breath?: number};

const scene = (f: number, s: number, shot: string) => {
  const u = s - SHOTS[shot][0], len = SHOTS[shot][1] - SHOTS[shot][0];
  const at = (t: number) => s >= t;
  const k01 = clamp(u / len, 0, 1);
  let cam: Cam = {x: 550, y: 1290, z: 1.12};
  const cut = (a: Cam, b: Cam) => { cam = lerpCam(a, b, k01); };
  const shakeAt = (t: number, amp: number, n = 14) => { const d = (s - t) * 60; if (d >= 0 && d < n) { cam = {...cam, x: cam.x + rnd(f) * amp * (1 - d / n) / cam.z, y: cam.y + rnd(f + 50) * amp * 0.7 * (1 - d / n) / cam.z}; } };

  const people: Record<Who, P | null> = {
    NURU: {spec: NURU, x: MAMA.x, y: MAMA.y, expr: 'deadpan', look: [-0.6, 0.4], lArm: [12, 30], rArm: [12, 30], talk: talkOf('NURU', f)},
    FAZLU: {spec: FAZLU, x: FX, y: GY, expr: 'neutral', look: [-0.8, 0], lArm: [12, 20], rArm: [12, 20], talk: talkOf('FAZLU', f)},
    HABIB: {spec: HABIB, x: HX, y: sitY(HABIB), sit: true, expr: 'deadpan', look: [-0.8, 0.1], lArm: [20, 60], rArm: [30, 100], talk: talkOf('HABIB', f), gamcha: true, rHold: <GlassCup s={1} full={0.6} steam={0.6} f={f} />},
    NUSRAT: {spec: NUSRAT, x: NX, y: GY, expr: 'neutral', look: [-0.6, 0.1], lArm: [12, 20], rArm: [38, 118], talk: talkOf('NUSRAT', f), rHold: <g transform="translate(0 -40)"><ClipPhone s={0.72} rot={6} back /></g>},
    KUDDUS: {spec: KUDDUS, x: KX, y: sitY(KUDDUS), sit: true, expr: 'annoyed', look: [0.7, -0.2], lArm: [10, 10], rArm: [10, 10], talk: talkOf('KUDDUS', f), hideL: true, hideR: true, redNose: true, blankets: 3, fist: true},
  };
  const N = people.NURU!, F = people.FAZLU!, H = people.HABIB!, U = people.NUSRAT!, K = people.KUDDUS!;
  let cups: {x: number; n: string; level: number; steam: number; dy?: number; tea?: boolean}[] = [];
  let phoneFly: {x: number; y: number; rot: number} | null = null;
  let mamaPhone: {x: number; y: number; s: number} | null = null;
  let fallen: number | null = null;
  let wring: number | null = null;
  let kettle: {x: number; y: number; tilt: number; on: number} | null = null;
  let underline = 0, teaser = 0, benchCup = false, kFront = false;
  const standK = () => { K.sit = false; K.y = GY; };

  switch (shot) {
    case 'claim': {
      cut({x: 330, y: 1160, z: 1.5}, {x: 322, y: 1140, z: 1.6});
      const p = prog(s, 8.95, 9.2, easeOut);
      K.expr = 'annoyed'; K.look = at(8.95) ? [0.3, -0.9] : [0.9, -0.2];
      K.fist = false; K.hideR = false;
      K.rArm = ik(KUDDUS, KX, seatedY(KUDDUS), 1, lerpPt({x: KX + 90, y: 1580}, {x: 330, y: 1130 + Math.sin(s * 16) * 8 * p}, at(8.95) ? p : 0));
      N.look = [-0.8, 0.6]; U.look = [-0.9, 0]; U.x = 620; F.x = 830;
      break;
    }
    case 'finger': {
      cut({x: 610, y: 960, z: 1.75}, {x: 610, y: 950, z: 1.85});
      const near = u < 0.7 ? 1 : u < 1.25 ? 1 - easeInOut((u - 0.7) / 0.55) : 0;      // close to the eyes, then at arm's length
      mamaPhone = {x: lerp(812, 742, near), y: lerp(1050, 960, near), s: lerp(1.35, 1.6, near)};
      N.expr = at(12.0) ? 'smug' : 'confused'; N.look = [0.9, 0.35];
      N.rArm = ik(NURU, MAMA.x, MAMA.y, 1, {x: mamaPhone.x - 40 * mamaPhone.s, y: mamaPhone.y + 80 * mamaPhone.s});
      people.NUSRAT = null; people.FAZLU = null; people.HABIB = null; people.KUDDUS = null;
      break;
    }
    case 'plan': {
      cut({x: 312, y: 1300, z: 1.75}, {x: 310, y: 1295, z: 1.85});
      U.expr = 'neutral'; U.look = [-1, 0.2]; U.rHold = null; U.rArm = [12, 20];
      K.expr = at(14.4) ? 'shocked' : 'annoyed'; K.look = [1, -0.25];
      K.tilt = at(14.4) ? Math.sin(s * 26) * 7 : 0;                                   // "no, no, no"
      F.look = [-1, 0.1];
      break;
    }
    case 'blurt': {
      cut({x: 330, y: 1290, z: 1.5}, {x: 325, y: 1270, z: 1.62});
      standK(); K.blankets = 2; K.fist = false;
      const hop = Math.sin(clamp(u / 0.35, 0, 1) * Math.PI) * 60; K.y = GY - hop;
      fallen = clamp(u / 0.4, 0, 1);
      const clap = prog(s, 17.92, 18.05, easeOut);
      K.expr = at(17.95) ? 'shocked' : 'angry'; K.look = at(17.95) ? [0.6, -0.4] : [0.8, 0];
      K.hideL = false; K.hideR = false;
      K.rArm = ik(KUDDUS, KX, K.y, 1, lerpPt({x: 360, y: 1330 + Math.sin(s * 22) * 14}, {x: KX + 40, y: K.y - 800 + 124 + 150}, clap));
      K.lArm = lerpArm([40, 60], ik(KUDDUS, KX, K.y, -1, {x: KX - 40, y: K.y - 800 + 124 + 150}), clap); K.hush = clap;
      U.expr = at(17.9) ? 'surprised' : 'neutral'; U.look = [-1, 0]; F.expr = at(17.6) ? 'surprised' : 'neutral'; F.look = [-1, 0];
      N.look = [-1, 0.5];
      break;
    }
    case 'oh': {
      cut({x: 570, y: 930, z: 2.0}, {x: 570, y: 915, z: 2.2});
      N.expr = at(19.1) ? 'smug' : 'deadpan'; N.look = [-1, 0.4];
      N.rHold = <GlassCup s={1} full={0} />; N.rArm = [40, 105]; N.lArm = [48 + Math.sin(s * 9) * (at(19.0) ? 10 : 0), 118];
      break;
    }
    case 'heard': {
      cut({x: 330, y: 1270, z: 1.62}, {x: 335, y: 1262, z: 1.7});
      standK(); K.blankets = 2; K.fist = false; fallen = 1;
      K.expr = 'pleading'; K.look = [1, 0.1]; K.hideR = false; K.rArm = ik(KUDDUS, KX, GY, 1, {x: 500, y: 1470});
      kFront = true;
      U.lArm = [12, 20]; U.rArm = [44, 112]; U.expr = at(21.5) ? 'worried' : 'neutral'; U.look = [0.5, 0.6];
      break;
    }
    case 'scream': {
      const loud = s < 23.5;
      if (loud) cut({x: 670, y: 1290, z: 1.55}, {x: 670, y: 1285, z: 1.6}); else cam = lerpCam({x: 660, y: 1300, z: 1.45}, {x: 660, y: 1290, z: 1.55}, (s - 23.5) / 3);
      shakeAt(22.55, 30, 50);
      standK(); K.blankets = 2; fallen = 1; K.expr = loud ? 'shocked' : 'annoyed'; K.look = [1, 0];
      F.expr = loud ? 'shocked' : at(25.5) ? 'smug' : 'neutral'; F.look = loud ? [0, -0.6] : [-0.9, 0];
      F.lArm = loud ? [42, 40] : at(25.5) ? [60, 70] : [12, 20]; F.rArm = loud ? [42, 40] : at(25.5) ? [60, 70] : [12, 20];
      if (loud) F.talk = Math.max(F.talk, 0.85); F.tilt = loud ? rnd(f) * 2 : 0;
      const t = clamp((s - 22.6) / 0.95, 0, 1);
      if (t > 0 && t < 1) { phoneFly = {x: lerp(500, 482, t), y: 1380 - Math.sin(t * Math.PI) * 330, rot: t * 540}; U.rHold = null; U.lArm = [120, 30]; U.rArm = [120, 30]; U.look = [0.1, -1]; U.expr = 'shocked'; }
      else if (t >= 1) { U.expr = s < 24.4 ? 'worried' : 'annoyed'; U.look = [1, 0]; }
      H.rArm = s > 23.0 && s < 24.6 ? [40, 150] : [30, 100]; H.look = [0, 0.4];                 // sips, does not blink
      break;
    }
    case 'sound': {
      cut({x: 470, y: 1200, z: 1.55}, {x: 480, y: 1180, z: 1.7});
      standK(); K.blankets = 2; fallen = 1; K.look = [1, 0]; K.expr = 'confused';
      U.expr = 'happy'; U.look = [0.4, -0.6]; U.rHold = <ThumbUp skin={NUSRAT.skin} s={0.95} />; U.rArm = ik(NUSRAT, NX, GY, 1, {x: 590, y: 1215}); F.x = 790;
      N.expr = at(28.4) ? 'confused' : 'deadpan'; N.look = [-0.7, 0.8]; F.look = [-1, 0]; F.expr = 'confused';
      break;
    }
    case 'cups': {
      const slam = 33.28;
      cam = s < slam ? lerpCam({x: 575, y: 960, z: 1.75}, {x: 575, y: 970, z: 1.8}, u / 2.3) : lerpCam({x: 590, y: 1090, z: 1.7}, {x: 590, y: 1095, z: 1.78}, (s - slam) / 1.7);
      shakeAt(slam, 16);
      people.NUSRAT = null; people.KUDDUS = null; people.HABIB = null;
      F.x = 830; F.look = [-1, -0.3];
      F.expr = 'worried';
      if (at(34.55)) { F.shut = true; F.tight = true; }
      N.expr = 'smug'; N.look = s < slam ? [-0.5, 0.6] : [0.7, 0.6];
      if (s >= slam - 0.25) {
        const d = clamp((s - slam + 0.25) / 0.25, 0, 1), dy = -120 * (1 - d * d);
        cups = [{x: CUP1.x, n: '১', level: 0, steam: 0, dy}, {x: CUP2.x, n: '২', level: 0, steam: 0, dy}];
        N.lArm = ik(NURU, MAMA.x, MAMA.y, -1, {x: CUP1.x - 26, y: COUNTER - 70 + dy}); N.rArm = ik(NURU, MAMA.x, MAMA.y, 1, {x: CUP2.x + 26, y: COUNTER - 70 + dy});
      }
      break;
    }
    case 'verdict': case 'who': {
      const dip = 40.7 + 3.0, yelp = 40.7 + 3.4;
      people.NUSRAT = null; people.KUDDUS = null;
      F.x = 330; cups = [{x: CUP1.x, n: '১', level: 0.8, steam: at(yelp) ? 1 : 0.35}, {x: CUP2.x, n: '২', level: 0.8, steam: 0}];
      F.look = [1, 0]; F.shut = !at(yelp); F.expr = at(yelp) ? 'shocked' : 'smug';
      const rest: Pt = {x: 470, y: 1500}, tip: Pt = {x: CUP1.x - 8, y: COUNTER - 118}, up: Pt = {x: 455, y: 1165};
      F.rArm = at(yelp) ? ik(FAZLU, F.x, GY, 1, {x: up.x + rnd(f) * 10, y: up.y + rnd(f + 9) * 10}) : ik(FAZLU, F.x, GY, 1, s < dip - 0.5 ? lerpPt(rest, {x: 610, y: 1180}, prog(s, 41.0, 41.3) * (1 - prog(s, 42.9, 43.2))) : lerpPt(rest, tip, prog(s, dip - 0.5, dip + 0.2)));
      if (shot === 'verdict') { cut({x: 500, y: 1150, z: 1.7}, {x: 490, y: 1160, z: 1.85}); shakeAt(yelp, 22, 18); }
      else { cut({x: 540, y: 960, z: 1.8}, {x: 545, y: 950, z: 1.95}); F.expr = 'pleading'; F.look = [0.8, -0.7]; F.rArm = ik(FAZLU, F.x, GY, 1, {x: 372, y: 1312}); }
      N.look = [-0.7, 0.8]; N.expr = at(yelp) ? 'annoyed' : 'deadpan';
      break;
    }
    case 'again': {
      cut({x: 930, y: 1390, z: 1.75}, {x: 930, y: 1385, z: 1.9});
      benchCup = true; H.rHold = null; H.look = [-0.9, -0.2];
      H.lArm = [20, 60]; H.rArm = ik(HABIB, HX, seatedY(HABIB), 1, lerpPt({x: 1090, y: 1640}, {x: 1080, y: 1500}, prog(u, 0.25, 0.6)));
      F.look = [1, 0.2]; F.expr = 'neutral'; people.KUDDUS = null;
      break;
    }
    case 'listen': case 'manush': case 'explain': {
      benchCup = true; H.rHold = null; H.earPhone = shot === 'listen';
      H.rArm = [20, 60]; H.lArm = [20, 60];
      if (shot === 'listen') { cut({x: HX - 10, y: 1390, z: 2.1}, {x: HX - 10, y: 1385, z: 2.35}); H.shut = true; H.tilt = 6; H.rArm = ik(HABIB, HX, seatedY(HABIB), 1, {x: HX + 150, y: 1350}); }
      if (shot === 'manush') { cut({x: HX, y: 1345, z: 2.7}, {x: HX, y: 1340, z: 2.95}); H.look = [0, 0]; H.shut = s < 52.0; H.expr = 'deadpan'; }
      if (shot === 'explain') { cut({x: HX - 10, y: 1400, z: 2.0}, {x: HX - 10, y: 1395, z: 2.1}); H.look = [-0.5, 0]; H.lArm = at(54.8) && !at(55.8) ? [30, 80] : at(55.8) ? [70, 110] : [20, 60]; }
      F.look = [1, 0.1]; F.expr = 'confused'; people.NUSRAT = null; people.KUDDUS = null;
      break;
    }
    case 'ask': {
      cut({x: 600, y: 1300, z: 1.18}, {x: 620, y: 1300, z: 1.26});
      benchCup = true; H.rHold = null; H.rArm = [20, 60]; H.look = [0, 0.3];
      standK(); K.blankets = 2; fallen = 1; K.expr = 'happy'; K.look = [1, 0];
      U.expr = 'surprised'; U.look = [1, 0]; F.expr = 'surprised'; F.look = [1, 0.1]; N.look = [0.9, 0.7]; N.expr = 'smug';
      break;
    }
    case 'wring': {
      const cupIn = prog(s, 63.95, 64.2, easeInOut);
      cam = lerpCam(lerpCam({x: 900, y: 1450, z: 1.75}, {x: 900, y: 1455, z: 1.85}, u / 2.3), {x: 1070, y: 1610, z: 3.0}, cupIn);
      benchCup = true; H.gamcha = false; H.rHold = null; H.look = [-0.4, 0.5]; H.expr = 'neutral';
      wring = 1;
      const y = 1560 + Math.sin(s * 9) * 4;
      H.lArm = ik(HABIB, HX, seatedY(HABIB), -1, {x: 868, y}); H.rArm = ik(HABIB, HX, seatedY(HABIB), 1, {x: 1006, y});
      F.expr = 'shocked'; F.look = [1, 0.7]; people.NUSRAT = null; people.KUDDUS = null;
      break;
    }
    case 'why': {
      const hab = s >= 66.3;
      cam = hab ? lerpCam({x: HX, y: 1360, z: 2.3}, {x: HX, y: 1355, z: 2.45}, (s - 66.3) / 1.6) : lerpCam({x: 520, y: 1230, z: 2.0}, {x: 520, y: 1225, z: 2.1}, u / 1.2);
      benchCup = !hab; if (hab) { H.look = [-0.6, 0]; H.expr = 'deadpan'; }
      U.expr = 'shocked'; U.look = [1, 0.1]; F.expr = 'shocked'; F.look = [1, 0.2]; standK(); K.blankets = 2;
      break;
    }
    case 'never': {
      cut({x: 580, y: 930, z: 1.85}, {x: 580, y: 920, z: 2.0});
      N.look = [0.6, 0.6]; N.expr = at(69.2) ? 'smug' : 'deadpan';
      N.rHold = <GlassCup s={1} full={0} />; N.rArm = [40, 105]; N.lArm = [48 + Math.sin(s * 9) * 10, 118];
      U.expr = 'surprised'; F.expr = 'surprised'; F.look = [1, 0.2];
      break;
    }
    case 'pour': {
      cut({x: 580, y: 1150, z: 1.3}, {x: 575, y: 1155, z: 1.36});
      const on = s >= POUR3 && s < POUR3 + 2.0 ? 1 : 0, kIn = prog(s, 70.75, 71.05), kOut = prog(s, 73.1, 73.4);
      kettle = {x: 560, y: 1010, tilt: 34 * kIn * (1 - kOut), on};
      cups = [{x: 440, n: '', level: 0.8 * prog(s, POUR3 + 0.1, POUR3 + 2), steam: 0, tea: true}];
      N.rArm = ik(NURU, MAMA.x, MAMA.y, 1, {x: 612, y: 1020}); N.lArm = ik(NURU, MAMA.x, MAMA.y, -1, {x: 540, y: 1016}); N.look = [-0.7, 0.7]; N.expr = 'smug';
      standK(); K.x = 265; K.blankets = 2; K.expr = 'happy'; K.look = [0.9, 0]; K.hideL = K.hideR = false; K.fist = false;
      K.rArm = ik(KUDDUS, K.x, GY, 1, {x: 398, y: 1300}); K.lArm = [30, 90];
      const g = at(71.9);                                                                       // they both heard it
      U.x = 800; F.x = 990; U.rHold = null; U.rArm = [12, 20]; U.expr = g ? 'surprised' : 'neutral'; F.expr = g ? 'surprised' : 'neutral';
      U.look = g ? (at(72.6) ? [-1, 0] : [1, 0]) : [-1, 0]; F.look = g ? (at(72.6) ? [-1, 0] : [-1, 0]) : [-1, -0.1];
      people.HABIB = null;
      break;
    }
    case 'sip': {
      cut({x: 268, y: 1200, z: 2.3}, {x: 268, y: 1195, z: 2.6});
      standK(); K.x = 265; K.blankets = 2; K.fist = false; K.hideR = false;
      const drink = s < 74.25;
      K.expr = drink ? 'happy' : 'shocked'; K.look = drink ? [0, 0] : [0.1, 0]; K.shut = drink;
      K.mouthCup = drink; if (!drink) K.rHold = <g transform="translate(0 46)"><NumGlass n="" level={0.5} f={f} tea /></g>;
      K.rArm = ik(KUDDUS, K.x, GY, 1, drink ? {x: 350, y: 1330} : {x: 385, y: 1330});
      if (!drink) K.tilt = rnd(Math.floor(f / 2)) * 2.4;
      K.breath = drink ? 0 : 1; shakeAt(74.3, 14);
      U.x = 800; F.x = 990; people.HABIB = null;
      break;
    }
    case 'rule': {
      cut({x: 430, y: 930, z: 1.72}, {x: 420, y: 925, z: 1.85});
      underline = prog(s, 76.45, 77.1);
      const x = lerp(152, 250, underline), y = 905 - 6;
      const away = prog(s, 77.15, 77.4); N.lArm = ik(NURU, MAMA.x, MAMA.y, -1, lerpPt({x: x + 30, y: y + 44}, {x: 470, y: 1190}, away)); N.lHold = <Chalk />; N.look = [-0.9, 0.1]; N.expr = 'smug'; N.lean = -4;
      people.FAZLU = null; people.HABIB = null; people.NUSRAT = null; people.KUDDUS = null;
      break;
    }
    case 'teaser': {
      cam = lerpCam({x: 420, y: 960, z: 1.9}, {x: 292, y: 1010, z: 2.9}, easeInOut(clamp(u / 1.5, 0, 1)));
      underline = 1; teaser = prog(s, 78.7, 79.9, (x) => x);
      N.look = [-1, 0.6]; N.expr = 'smug'; N.lHold = <Chalk />; N.lArm = ik(NURU, MAMA.x, MAMA.y, -1, lerpPt({x: lerp(205, 362, teaser), y: 1112}, {x: 560, y: 1215}, prog(s, 79.9, 80.15)));
      people.FAZLU = null; people.HABIB = null; people.NUSRAT = null; people.KUDDUS = null;
      break;
    }
  }
  if (s >= SHOTS.teaser[0]) underline = 1;
  return {people, cam, cups, phoneFly, mamaPhone, fallen, wring, kettle, underline, teaser, benchCup, kFront};
};
const lerpArm = (a: Arm, b: Arm, t: number): Arm => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

// ---------- world ----------
const World: React.FC<{f: number; s: number; shot: string; S: ReturnType<typeof scene>}> = ({f, s, shot, S}) => {
  const {cam, people} = S;
  const draw = (who: Who, noLegs = false) => {
    const p = people[who];
    if (!p) return null;
    const sp = p.spec, shY = shoulderOf(sp);
    const drop = p.sit ? 0.17 * sp.H : 0;                       // seated: body coords sit this much lower
    return (
      <Person key={who} spec={sp} x={p.x} y={p.y} frame={f} sit={p.sit} noLegs={noLegs} expr={p.expr} talk={p.talk} look={p.look} lArm={p.lArm} rArm={p.rArm} lHold={p.lHold} rHold={p.rHold}
        tilt={p.tilt} lean={p.lean} sweat={p.sweat} hideL={p.hideL} hideR={p.hideR} phoneEar={p.phoneEar} redNose={p.redNose} seed={who.length * 3}
        bodyExtra={<g>
          {p.blankets ? <Blankets n={p.blankets} sw={sp.shoulderW} shoulderY={shY} bottom={p.sit ? -150 : -120} f={f} skin={sp.skin} fist={p.fist} /> : null}
          {p.gamcha && <WetGamcha sw={sp.shoulderW} shoulderY={shY} H={sp.H} f={f} drop={1900 - p.y - drop} />}
        </g>}
        faceExtra={p.shut ? <ShutEyes R={sp.headR} skin={sp.skin} tight={p.tight} /> : undefined}
        headExtra={<g>
          <Breath R={sp.headR} f={f + who.length * 9} amt={p.breath ?? Math.max(p.talk * 0.7, who === 'KUDDUS' ? 0.25 : 0.1)} dir={who === 'KUDDUS' ? 1 : -1} />
          {!!p.hush && [-1, 1].map((d) => <circle key={d} cx={d * lerp(120, 25, p.hush!)} cy={lerp(170, 78, p.hush!)} r={36} fill={sp.skin} stroke={INK} strokeWidth={5.5} />)}
          {p.mouthCup && <g><g transform="translate(26 150) rotate(-38)"><NumGlass n="" level={0.55} f={f} tea /></g><circle cx={52} cy={128} r={34} fill={sp.skin} stroke={INK} strokeWidth={5.5} /></g>}
          {p.earPhone && <g transform={`translate(${sp.headR * 1.08} ${sp.headR * 0.12}) rotate(8)`}><ClipPhone s={0.95} back /><circle cx={6} cy={52} r={36} fill={sp.skin} stroke={INK} strokeWidth={5.5} /></g>}
        </g>} />
    );
  };
  const wetK = clamp(0.35 + s / 90, 0, 1);
  return (
    <g transform={`translate(540 960) scale(${cam.z}) translate(${-cam.x} ${-cam.y})`}>
      <Sky tod={0.12} f={f} />
      <Buildings tod={0.12} />
      <Ground tod={0.12} />
      <StallBack tod={0.12} f={f} lampOn={0} />
      <RuleBoard x={BOARD.x} y={BOARD.y} s={0.8} proof={1} />
      {S.underline > 0 && <path d={`M 152 903 Q ${lerp(152, 200, S.underline)} 910 ${lerp(152, 252, S.underline)} 902`} stroke="#ffd21f" strokeWidth={8} fill="none" strokeLinecap="round" />}
      {S.teaser > 0 && <TeaserNote x={268} y={1062} k={S.teaser} s={0.9} />}
      {draw('NURU', true)}
      <Counter tod={0.12} f={f} cups={false} ledger={!S.cups.length} steam={1} />
      {S.kettle && (
        <g>
          {S.kettle.on > 0 && <path d={`M ${S.kettle.x - 106} ${S.kettle.y + 98} Q 442 ${S.kettle.y + 116} 440 ${COUNTER - 12}`} stroke="#b8672c" strokeWidth={9 + Math.sin(f * 0.9) * 1.5} fill="none" strokeLinecap="round" />}
          <g transform={`translate(${S.kettle.x} ${S.kettle.y})`}><HandKettle tilt={S.kettle.tilt} s={0.95} /></g>
        </g>
      )}
      {S.cups.map((c, i) => <g key={i} transform={`translate(${c.x} ${COUNTER + 2 + (c.dy ?? 0)})`}><NumGlass n={c.n} level={c.level} steam={c.steam} f={f} s={1.1} tea={c.tea} /></g>)}
      {S.mamaPhone && (
        <g transform={`translate(${S.mamaPhone.x} ${S.mamaPhone.y})`}>
          <ClipPhone s={S.mamaPhone.s} rot={3} ui />
          <circle cx={-44 * S.mamaPhone.s} cy={80 * S.mamaPhone.s} r={36} fill={NURU.skin} stroke={INK} strokeWidth={5.5} />
        </g>
      )}
      <Bench {...BENCH_L} />
      <Bench {...BENCH_R} />
      {S.fallen !== null && <g transform={`translate(330 ${GY + 6})`}><FallenBlanket k={S.fallen} /></g>}
      {people.HABIB && <Puddle x={HX + 45} y={GY + 14} k={wetK * 0.6 + (S.wring ? 0.3 : 0)} w={1.0} />}
      {S.benchCup && people.HABIB && <g transform={`translate(${CUPB.x} ${CUPB.y})`}><GlassCup s={1.1} full={0.6} steam={0.9} f={f} /></g>}
      {!S.kFront && draw('KUDDUS')}
      {draw('NUSRAT')}
      {S.kFront && draw('KUDDUS')}
      {draw('FAZLU')}
      {draw('HABIB')}
      {S.wring && <WrungGamcha x1={868} x2={1006} y={1560 + Math.sin(s * 9) * 4} ground={GY + 6} f={f} on={clamp((s - 61.75) * 5, 0, 1)} />}
      {S.phoneFly && <g transform={`translate(${S.phoneFly.x} ${S.phoneFly.y})`}><ClipPhone s={0.72} rot={S.phoneFly.rot} /></g>}
      <LightOverlay tod={0.12} lampOn={0} f={f} vignette={0.2} />
    </g>
  );
};

// ---------- the phone, everyone bent over it (screen space) ----------
const PhoneHuddle: React.FC<{f: number; u: number}> = ({f, u}) => {
  const k = easeInOut(clamp(u / 0.65, 0, 1));
  const inn = easeOut(clamp((u - 0.25) / 0.55, 0, 1));
  const s = Math.exp(lerp(Math.log(13.5), Math.log(3.7), k));
  const P = (sp: Spec, hx: number, hy: number, sc: number) => ({x: hx, y: hy + (sp.H - sp.headR) * sc, scale: sc});
  return (
    <g>
      <Person spec={NURU} {...P(NURU, 560, lerp(200, 590, inn), 1.15)} frame={f} expr="confused" look={[0, 1]} seed={3} noLegs />
      <Person spec={FAZLU} {...P(FAZLU, lerp(-160, 185, inn), 800, 1.15)} frame={f} expr={u > 2.6 ? 'laugh' : 'surprised'} talk={talkOf('FAZLU', f)} look={[1, 0.6]} tilt={6} seed={5} noLegs />
      <Person spec={HABIB} {...P(HABIB, lerp(1240, 905, inn), 800, 1.15)} frame={f} expr="deadpan" look={[-1, 0.6]} tilt={-6} seed={8} noLegs
        bodyExtra={<WetGamcha sw={HABIB.shoulderW} shoulderY={shoulderOf(HABIB)} H={HABIB.H} f={f} drop={0} />} />
      <g transform={`translate(540 ${lerp(960, 1130, k)}) rotate(${lerp(0, -3, k)})`}><ClipPhone s={s} ui /></g>
      <Person spec={NUSRAT} {...P(NUSRAT, lerp(-200, 225, inn), 1540, 1.2)} frame={f} expr="worried" look={[0.8, -0.7]} rArm={ik(NUSRAT, 0, 0, 1, {x: 150, y: -(NUSRAT.H - NUSRAT.headR) - 40})} seed={11} />
      <Person spec={KUDDUS} {...P(KUDDUS, lerp(1300, 880, inn), 1540, 1.15)} frame={f} expr="smug" look={[-0.8, -0.7]} hideL hideR redNose seed={1}
        bodyExtra={<Blankets n={3} sw={KUDDUS.shoulderW} shoulderY={shoulderOf(KUDDUS)} bottom={-150} f={f} skin={KUDDUS.skin} />} />
    </g>
  );
};

// ---------- composition ----------
export const Ep3: React.FC<{at?: number; thumb?: boolean; camOverride?: Cam}> = ({at: atFrame, thumb = false, camOverride}) => {
  const cur = useCurrentFrame();
  const f = atFrame ?? cur;
  const s = f / 60;
  const shot = shotAt(s);
  const u = s - SHOTS[shot][0];
  const graphic = GRAPHIC.has(shot);
  const S = scene(f, s, shot);
  if (camOverride) S.cam = camOverride;
  const cam = S.cam;

  const headOf = (who: Who): {x: number; y: number; R: number} | null => {
    if (shot === 'phone' && who === 'FAZLU') return {x: 185, y: 800, R: FAZLU.headR * 1.15};
    const p = S.people[who];
    if (graphic || !p) return null;
    const sp = p.spec;
    const wy = p.y - sp.H + sp.headR + (p.sit ? 0.17 * sp.H : 0);
    return {x: 540 + cam.z * (p.x - cam.x), y: 960 + cam.z * (wy - cam.y), R: sp.headR * cam.z};
  };

  const bubbles = thumb || (shot === 'phone' && u < 0.65) ? null : LINES.map((l, i) => {
    const b = bubbleNow(l, f);
    if (!b) return null;
    const n = b.text.length;
    const size = n > 44 ? 50 : n < 12 ? 72 : 56;
    const w = n > 26 ? 880 : n > 15 ? 720 : n > 9 ? 560 : 380;
    const lines = Math.ceil((n * size * 0.5) / (w - 70));
    const bh = lines * size * 1.26 + 50;
    const h = headOf(l.who);
    if (!h || h.x < -80 || h.x > 1160) {
      return shot === 'brick' ? <Bubble key={i} x={100} y={210} w={880} tx={980} ty={100} text={b.text} f={f} start={b.start} size={56} /> : null;
    }
    if (shot === 'wring' && b.text === 'চল্লিশ বছর।') return <Bubble key={i} x={600} y={150} w={420} tx={455} ty={370} text={b.text} f={f} start={b.start} size={64} />;
    const x = clamp(h.x - w / 2, 40, 1040 - w);
    const headTop = h.y - h.R * 1.12;
    let y = headTop - bh - 56, ty = headTop - 6;
    if (shot === 'phone') { y = 110; ty = 640; }
    if (y < 110) { // no room above the head: sit below the chin instead
      y = Math.max(h.y + h.R * 1.5, 1180); ty = h.y + h.R * 0.95;
      if (y + bh > 1560) y = 1560 - bh;
    }
    return <Bubble key={i} x={x} y={y} w={w} tx={clamp(h.x, 70, 1010)} ty={ty} text={b.text} f={f} start={b.start} size={size} />;
  });

  const listenK = (s - SPLASH2) / 2.2 + 0.13;      // playhead over the wave while Habib listens (peaks at .17 and .74)
  const flash = shot === 'verdict' && s > 44.1 && s < 44.2;

  return (
    <AbsoluteFill style={{background: '#14100e'}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute'}}>
        <SetDefs tod={0.12} />
        {!graphic && <World f={f} s={s} shot={shot} S={S} />}
        {!graphic && <rect width={1080} height={1920} fill="#9fb6c8" opacity={0.05} style={{mixBlendMode: 'multiply'}} />}

        {shot === 'hook' && (
          <g>
            <rect width={1080} height={1920} fill="#040404" />
            <LensThumb id="h" />
            <SplashWave x={540} y={1130} w={900} h={430} k={(s - SPLASH1) / 2.8 + 0.13} f={f} />
          </g>
        )}
        {shot === 'phone' && (
          <g>
            <rect width={1080} height={1920} fill="#6e4a33" />
            {Array.from({length: 12}).map((_, i) => <line key={i} x1={0} x2={1080} y1={90 + i * 160} y2={90 + i * 160} stroke="#4a3022" strokeWidth={6} opacity={0.5} />)}
            <PhoneHuddle f={f} u={u} />
          </g>
        )}
        {shot === 'blind' && (
          <g>
            <rect width={1080} height={1920} fill="#040404" />
            {s >= POUR1 && s < POUR1 + 2.05 && <PourWave x={540} y={1160} w={960} kind="hot" k={clamp((s - POUR1) * 6, 0, 1)} f={f} amp={1.7} />}
            {s >= POUR2 && s < POUR2 + 2.05 && <PourWave x={540} y={1160} w={960} kind="cold" k={clamp((s - POUR2) * 6, 0, 1)} f={f} amp={1.7} />}
          </g>
        )}
        {shot === 'brick' && <PondFloor u={u} f={f} />}
        {shot === 'cta' && (
          <g>
            <rect width={1080} height={1920} fill="#040404" />
            <LensThumb id="c" />
            {s >= POUR4 - 0.05 && <PourWave x={540} y={1130} w={960} kind="cold" k={clamp((s - POUR4) * 6, 0, 1) * clamp((POUR4 + 2.6 - s) * 4, 0, 1)} f={f} amp={1.7} />}
          </g>
        )}

        {/* the recording as a picture, under Habib chacha's face */}
        {(shot === 'listen' || shot === 'explain') && (
          <g transform={`translate(0 ${(1 - easeOut(clamp(u / 0.25, 0, 1))) * (shot === 'listen' ? 500 : 0)})`}>
            <rect x={60} y={1290} width={960} height={300} rx={40} fill="#101014" stroke={INK} strokeWidth={8} opacity={0.96} />
            <SplashWave x={540} y={1440} w={850} h={220} k={shot === 'listen' ? listenK : 1} f={f} color="#ffffff" />
          </g>
        )}
        {shot === 'pour' && s >= POUR3 && s < POUR3 + 2.05 && <g opacity={clamp((s - POUR3) * 6, 0, 1)}><rect x={60} y={1400} width={960} height={190} rx={40} fill="#101014" stroke={INK} strokeWidth={8} opacity={0.94} /><PourWave x={540} y={1495} w={860} kind="cold" k={1} f={f} amp={1.15} /></g>}
        {flash && <rect width={1080} height={1920} fill="#fff" opacity={0.35} />}
      </svg>

      {/* on-screen text for sound-off viewers */}
      {!thumb && shot === 'hook' && (
        <div style={{position: 'absolute', top: 430, width: 1080}}>
          <div style={{...big, fontSize: 150, color: '#ffffff', transform: `scale(${pop(f, 2, 10)})`}}>মানুষ পড়ছে,</div>
          <div style={{...big, fontSize: 190, color: '#ffd21f', transform: `scale(${pop(f, 14, 10)})`}}>না ইট?</div>
        </div>
      )}
      {!thumb && shot === 'hook' && s >= SPLASH1 && s < 1.3 && <div style={{position: 'absolute', top: 1400, left: 70, width: 560, ...big, fontSize: 120, color: '#7fd0f5', transform: `scale(${pop(f, T(SPLASH1), 8)}) rotate(-6deg)`, opacity: clamp((1.3 - s) * 6, 0, 1)}}>ঝপাস!</div>}
      {shot === 'scream' && s < 23.45 && <BigText f={(s - 22.55) * 60} top={250} lines={[{t: 'আআআআ!', c: '#ffffff', s: 168}]} />}
      {shot === 'heard' && s > 21.5 && <Sticker f={(s - 21.5) * 60} x={880} y={1190} text="আআআ!" bg="#7fd0f5" size={60} rot={6} />}
      {shot === 'blind' && (
        <>
          <div style={{position: 'absolute', top: 330, width: 1080, ...big, fontSize: 104, color: '#fff', transform: `scale(${pop(u * 60, 4, 12)})`}}>আপনিও চোখ<br />বন্ধ করেন</div>
          {s >= POUR1 && s < POUR1 + 2.1 && <div style={{position: 'absolute', top: 700, width: 1080, ...big, fontSize: 300, color: '#ff8a4c', transform: `scale(${pop(f, T(POUR1), 10)})`}}>১</div>}
          {s >= POUR2 && <div style={{position: 'absolute', top: 700, width: 1080, ...big, fontSize: 300, color: '#7fd0f5', transform: `scale(${pop(f, T(POUR2), 10)})`}}>২</div>}
        </>
      )}
      {shot === 'who' && (
        <>
          <Sticker f={u * 60 - 4} x={540} y={1470} text="১ = গরম, মোটা আওয়াজ" bg="#ffb48a" size={58} rot={-2} />
          <Sticker f={u * 60 - 16} x={540} y={1590} text="২ = ঠান্ডা, চিকন আওয়াজ" bg="#a9def4" size={58} rot={1} />
        </>
      )}
      {shot === 'explain' && (
        <>
          <Sticker f={(s - 54.82) * 60} x={262} y={1590} text="পড়ছে" bg="#ffd21f" size={60} rot={-3} />
          <Sticker f={(s - 55.83) * 60} x={745} y={1590} text="উঠছে" bg="#a9def4" size={60} rot={3} />
        </>
      )}
      {bubbles}
      {!thumb && shot === 'cta' && (
        <div style={{position: 'absolute', top: 400, width: 1080}}>
          <div style={{...big, fontSize: 118, color: '#fff', transform: `scale(${pop(u * 60, 3, 12)})`}}>এইটা গরম,</div>
          <div style={{...big, fontSize: 150, color: '#7fd0f5', transform: `scale(${pop(u * 60, 14, 12)})`}}>না ঠান্ডা?</div>
          <div style={{...big, fontSize: 84, color: '#ffd21f', marginTop: 700, transform: `scale(${pop(u * 60, 50, 12)})`}}>কমেন্টে বলেন</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

export const EP3_TOTAL = TOTAL;
