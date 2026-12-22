import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Person, PersonProps, Arm} from './characters/Person';
import {INK, Spec, SALMA, SK1, SK2, GENT, SHASHURI, C2} from './characters/specs';
import {FAZLU, HABIB, NURU} from './characters/kuddus';
import {SetDefs, Sky, Buildings, Ground, StallBack, Counter, Bench, LightOverlay, GlassCup} from './set/Stall';
import {Sticker} from './set/LombaProps';
import {Dog, DogHead, DogRun, Cat, Kitchen, Finger, CountHand, RicePlate, ShelfPhoto, NameCards, DrawerFront, LedgerPage, CallScreen, SmallPhone, Bag, TeaSpray} from './set/AsolProps';
import {clamp, prog, lerp, rnd, easeOut, easeInOut, pop} from './lib/anim';
import {FONT, FONT_DISPLAY, loadFonts} from './ui/fonts';
import {LINES, SHOTS, T, talkOf, bubbleNow, shotAt, GRAPHIC, KITCHEN, TOTAL, Who, NAMES, SPRAY, TOPPLE, GRAB, RUN} from './timelineAsol';

loadFonts();

// ---------- cast ----------
export const NUSRAT: Spec = {...SALMA, id: 'NS', idCard: false};
const SK = {skin: SALMA.skin, skinShade: SALMA.skinShade, browColor: '#1d1512', hairColor: '#1d1512', lashes: true, lips: '#9a3a40'};
const N6: Spec = {...SK2, ...SK, id: 'N6', H: 500, headR: 108, shoulderW: 136, hipW: 128, hair: 'pigtails', ribbon: '#e2483c', top: 'frock', topColor: '#f2a33c', topShade: '#d08422', topAccent: '#e2483c', sleeve: 'short', bottom: 'skirt', bottomColor: '#f2a33c', shoe: 'sandal', shoeColor: '#5a3a24', eyeScale: 1.16};
const N12: Spec = {...SALMA, ...SK, id: 'N12', H: 625, headR: 110, shoulderW: 152, hipW: 142, hair: 'braid', ribbon: '#f6f6f2', top: 'kameez', topColor: '#3d6fb5', topShade: '#2d568f', topAccent: '#f6f6f2', sleeve: 'short', bottomColor: '#f6f6f2', bottomAccent: '#d8dbe0', backpack: '#e2483c', idCard: false, eyeScale: 1.1};
const N18: Spec = {...SALMA, ...SK, id: 'N18', H: 765, headR: 112, shoulderW: 172, hipW: 166, hair: 'braid', ribbon: '#f1c94a', top: 'kameez', topColor: '#d65f7a', topShade: '#b3465f', topAccent: '#f1c94a', sleeve: 'long', idCard: false};
export const MA: Spec = {
  id: 'MA', H: 800, headR: 118, shoulderW: 206, hipW: 214, belly: 14, skin: SALMA.skin, skinShade: SALMA.skinShade,
  hair: 'bun', hairColor: '#241a16', top: 'saree', topColor: '#7a4fa3', topShade: '#5c3880', topAccent: '#946abd', sleeve: 'short',
  bottom: 'sareeSkirt', bottomColor: '#7a4fa3', bottomAccent: '#f1c94a', shoe: 'sandal', shoeColor: '#5a3a24', lashes: true, browColor: '#241a16', lips: '#9a3a40', teep: '#c8283c',
};
const SUMON: Spec = {...SK1, id: 'SU', backpack: undefined, top: 'tshirt', topColor: '#3d9be0', topShade: '#2f7ab5', topAccent: '#fff4e6', hair: 'spiky'};
const RUBI: Spec = {...SK2, id: 'RU', top: 'frock', topColor: '#e25d7c', topShade: '#bd4562', topAccent: '#f6c638', bottomColor: '#e25d7c', ribbon: '#f6c638'};
const MITU: Spec = {...SALMA, id: 'MTU', skin: NURU.skin, skinShade: NURU.skinShade, hair: 'braid', ribbon: '#3d9be0', top: 'kameez', topColor: '#e8504a', topShade: '#c23a36', topAccent: '#f6c638', idCard: false};
const RICKSHAW: Spec = {...C2, id: 'RK', gamcha: '#c9473a'};
const HABIB_BARE: Spec = {...HABIB, id: 'HBB', cap: undefined};
const SPEC: Record<Who, Spec> = {NURU, FAZLU, HABIB, NUSRAT, MA};
const NAME: Record<Who, string> = {NURU: 'নুরু মামা', FAZLU: 'ফজলু', HABIB: 'হাবিব চাচা', NUSRAT: 'নুসরাত', MA: 'মা'};

// ---------- layout ----------
const GY = 1885;
const sitY = (s: Spec) => 1674 + 0.24 * s.H;
const seatedY = (s: Spec) => sitY(s) + 0.17 * s.H;            // y to feed ik() for a seated person
const MAMA = {x: 705, y: 1560};
const NX = 235, FX = 545, HX = 925;
const PHOTO = {x: 505, y: 880};
const COUNTER = 1222;
const shoulderOf = (s: Spec) => -s.H + s.headR * 2.08;
const KS = 1.25;                                              // people in the kitchen
const KMA = {x: 838, y: 1670}, KG = {x: 408, y: 1660};
const TOD = 0.45;                                             // late afternoon

type Pt = {x: number; y: number};
type Cam = {x: number; y: number; z: number; cy?: number};
const lerpCam = (a: Cam, b: Cam, t: number): Cam => ({x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), z: Math.exp(lerp(Math.log(a.z), Math.log(b.z), t)), cy: a.cy});
const lerpPt = (a: Pt, b: Pt, k: number): Pt => ({x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k)});
const camT = (c: Cam) => `translate(540 ${c.cy ?? 960}) scale(${c.z}) translate(${-c.x} ${-c.y})`;

/** Two-bone IK: arm angles that put this side's hand on `target`. */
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

// ---------- bubble ----------
const Bubble: React.FC<{x: number; y: number; w: number; tx: number; ty: number; text: string; f: number; start: number; size: number; name?: string}> = ({x, y, w, tx, ty, text, f, start, size, name}) => {
  const k = pop(f, start, 10), bx = clamp(tx - x, 80, w - 80);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, transform: `scale(${0.6 + 0.4 * k})`, opacity: clamp(k * 1.4, 0, 1), transformOrigin: `${name ? w / 2 : tx - x}px ${name ? 80 : ty - y}px`}}>
      {!name && <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}>
        <path d={`M ${bx - 32} 40 L ${tx - x} ${ty - y} L ${bx + 32} 40`} fill="#fffdf6" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      </svg>}
      <div style={{position: 'relative', background: '#fffdf6', border: `6px solid ${INK}`, borderRadius: 34, padding: '16px 26px 20px', fontFamily: FONT, fontWeight: 700, fontSize: size, lineHeight: 1.26, color: '#2b1d16', textAlign: 'center', textWrap: 'balance', boxShadow: '0 8px 0 rgba(43,29,22,0.25)'} as React.CSSProperties}>
        {name && <div style={{position: 'absolute', top: -42, left: 26, background: '#d9473d', border: `5px solid ${INK}`, borderRadius: 14, padding: '0 16px 4px', fontSize: 34, color: '#fff7e2'}}>{name}</div>}
        {text}
      </div>
    </div>
  );
};
const big: React.CSSProperties = {fontFamily: FONT_DISPLAY, fontWeight: 800, WebkitTextStroke: `14px ${INK}`, paintOrder: 'stroke fill', textAlign: 'center', lineHeight: 1.1};

// ---------- per-frame stall scene ----------
type P = {spec: Spec; x: number; y: number; sit?: boolean; expr: PersonProps['expr']; look: [number, number]; lArm: Arm; rArm: Arm; talk: number; lHold?: React.ReactNode; rHold?: React.ReactNode; tilt?: number; lean?: number; turn?: number; phoneEar?: -1 | 1; walk?: number | null; squash?: number; blush?: number; sniff?: number; sip?: boolean; floor?: number; capFace?: number; topple?: number; tear?: number; noLegs?: boolean};
type Stall = {people: Record<Who, P | null>; cam: Cam; cupOut: Pt | null; benchTip: number; glare: number; extra: boolean; spray: number};

const stall = (f: number, s: number, shot: string): Stall => {
  const u = s - SHOTS[shot][0], len = SHOTS[shot][1] - SHOTS[shot][0];
  const at = (t: number) => s >= t;
  const k01 = clamp(u / len, 0, 1);
  let cam: Cam = {x: 560, y: 1300, z: 1.1};
  const cut = (a: Cam, b: Cam) => { cam = lerpCam(a, b, k01); };
  const shakeAt = (t: number, amp: number, n = 14) => { const d = (s - t) * 60; if (d >= 0 && d < n) cam = {...cam, x: cam.x + rnd(f) * amp * (1 - d / n) / cam.z, y: cam.y + rnd(f + 50) * amp * 0.7 * (1 - d / n) / cam.z}; };
  const people: Record<Who, P | null> = {
    NURU: {spec: NURU, x: MAMA.x, y: MAMA.y, noLegs: true, expr: 'deadpan', look: [-0.7, 0.5], lArm: [12, 30], rArm: [12, 30], talk: talkOf('NURU', f)},
    FAZLU: {spec: FAZLU, x: FX, y: GY, expr: 'neutral', look: [-0.9, 0.3], lArm: [12, 20], rArm: [40, 105], talk: talkOf('FAZLU', f), rHold: <GlassCup s={1} full={0.7} steam={0.5} f={f} />},
    HABIB: {spec: HABIB, x: HX, y: sitY(HABIB), sit: true, expr: 'deadpan', look: [-0.9, 0.1], lArm: [20, 60], rArm: [30, 100], talk: talkOf('HABIB', f), rHold: <GlassCup s={1} full={0.6} steam={0.5} f={f} />},
    NUSRAT: {spec: NUSRAT, x: NX, y: sitY(NUSRAT), sit: true, expr: 'sad', look: [0.7, -0.2], lArm: [20, 60], rArm: [20, 60], talk: talkOf('NUSRAT', f)},
    MA: null,
  };
  const N = people.NURU!, F = people.FAZLU!, H = people.HABIB!, U = people.NUSRAT!;
  let cupOut: Pt | null = null, benchTip = 0, glare = 1, extra = false, spray = 0;
  const jig = (sd: number, a = 1) => Math.sin(f * 0.62 + sd) * a;            // laughing shoulders
  const standU = (x: number) => { U.sit = false; U.x = x; U.y = GY; U.lArm = [12, 20]; U.rArm = [12, 20]; };

  switch (shot) {
    case 'sulk': {
      cam = lerpCam({x: 470, y: 1290, z: 1.3}, {x: 420, y: 1300, z: 1.5}, easeInOut(clamp(u / 3.6, 0, 1)));
      const d = clamp(u / 0.28, 0, 1); U.y = sitY(NUSRAT) - 150 * (1 - d * d); U.squash = u > 0.28 ? 0.07 * Math.exp(-(u - 0.28) * 9) : 0;
      shakeAt(SHOTS.sulk[0] + 0.28, 16, 12);
      U.sniff = u > 0.6 && u < 1.25 ? 1 : 0; U.expr = 'sad'; U.look = u > 1.2 ? [0.9, -0.5] : [0, 0.7]; U.tear = u > 1.6 ? 0.8 : 0;
      F.sip = true; F.expr = u > 0.5 ? 'surprised' : 'neutral';
      H.look = [-1, 0];
      break;
    }
    case 'count': {
      cut({x: 545, y: 1290, z: 2.0}, {x: 545, y: 1285, z: 2.15});
      const n = u < 0.2 ? 1 : u < 0.55 ? 2 : 3;
      F.expr = 'confused'; F.look = u > 1.1 ? [-1, 0.1] : [0.8, 0.3]; F.rHold = <CountHand skin={FAZLU.skin} n={n} />; F.rArm = ik(FAZLU, FX, GY, 1, {x: 735, y: 1370 - pop(f, T(SHOTS.count[0] + (n - 1) * 0.35 - 0.15), 8) * 8});
      break;
    }
    case 'laugh': {
      cut({x: 575, y: 1310, z: 1.16}, {x: 575, y: 1305, z: 1.24});
      const go = at(SPRAY); spray = clamp((s - SPRAY) / 0.75, 0, 1);
      if (go) shakeAt(SPRAY, 26, 20);
      F.expr = go ? 'laugh' : 'surprised'; F.look = [-0.4, 0]; F.sip = !go; F.rArm = [50 + jig(1, 5), 80]; F.lArm = go ? [26 + jig(0, 4), 110] : [12, 20]; F.lean = go ? jig(0, 2.4) : 0; F.squash = go ? 0.015 + jig(0, 0.015) : 0;
      const cap = prog(s, SPRAY + 0.5, SPRAY + 0.8);
      H.expr = go ? 'laugh' : 'deadpan'; H.capFace = cap; if (cap > 0.2) H.spec = HABIB_BARE; H.tilt = cap * jig(2, 3); H.squash = cap * (0.015 + jig(2, 0.015));
      N.expr = at(SPRAY + 1) ? 'smug' : 'deadpan'; N.look = [-0.8, 0.6];
      U.expr = go ? 'annoyed' : 'sad'; U.look = go ? [1, -0.1] : [0.2, 0.4];
      break;
    }
    case 'mitu': {
      const eye = at(20.35);
      cut({x: 610, y: 930, z: 1.62}, {x: 600, y: 920, z: 1.7});
      N.expr = 'warm'; N.look = eye ? [-1, -0.15] : [-0.8, 0.7]; N.turn = eye ? -0.7 : 0;
      cupOut = {x: lerp(610, 528, prog(u, 0.1, 0.6)), y: COUNTER - 6}; N.lArm = ik(NURU, MAMA.x, MAMA.y, -1, {x: cupOut.x + 32, y: cupOut.y - 28});
      F.expr = 'laugh'; F.lean = jig(0, 2); F.x = 900; F.rHold = null; F.rArm = [30, 110]; H.expr = 'laugh'; people.HABIB = null;
      U.sniff = u < 1.6 ? 1 : 0;
      break;
    }
    case 'both': {
      cut({x: 330, y: 1280, z: 1.62}, {x: 330, y: 1270, z: 1.72});
      const fl = prog(u, 0.08, 0.35);
      U.expr = 'annoyed'; U.look = [0.6, -0.4]; U.lArm = [20 + 58 * fl, lerp(60, -30, fl)]; U.rArm = [20 + 58 * fl, lerp(60, -30, fl)]; U.tilt = jig(0, 1.2);
      F.x = 640; F.expr = 'surprised'; F.look = [-1, 0.2]; N.look = [-1, 0.6];
      break;
    }
    case 'burst': {
      cut({x: 585, y: 1310, z: 1.02}, {x: 585, y: 1310, z: 1.1});
      shakeAt(SHOTS.burst[0], 26, 26); shakeAt(TOPPLE + 0.32, 34, 20);
      F.expr = 'laugh'; F.lean = jig(0, 3); F.rArm = [26 + jig(1, 5), 112]; F.lArm = at(39.9) ? ik(FAZLU, FX, GY, -1, {x: 400, y: 1400 + jig(0, 8)}) : [26 + jig(2, 5), 112]; F.rHold = null; F.squash = 0.02 + jig(0, 0.02);
      N.expr = 'laugh'; N.tilt = jig(1, 2.5); N.look = [-0.5, 0.4];
      H.expr = 'laugh'; H.rHold = null; H.lArm = [26, 112]; H.rArm = [26, 112]; H.topple = clamp((s - TOPPLE) / 0.34, 0, 1); benchTip = H.topple; H.floor = H.topple >= 1 ? 1 : 0; H.y = sitY(HABIB) + 165 * H.topple * H.topple;
      if (at(TOPPLE)) { H.lArm = [130, 20 + jig(0, 14)]; H.rArm = [130, 20 + jig(3, 14)]; }
      U.expr = at(40.4) ? 'annoyed' : 'surprised'; U.look = [1, 0]; U.lArm = [30, 100]; U.rArm = [30, 100];
      extra = true;
      break;
    }
    case 'phoneH': case 'stare': {
      const wide = shot === 'stare';
      if (wide) cam = {x: 575, y: 1310, z: 1.08}; else cut({x: HX - 40, y: 1420, z: 1.85}, {x: HX - 40, y: 1415, z: 2.05});
      benchTip = 1; H.y = sitY(HABIB) + 165; H.floor = 1; H.rHold = null; H.lArm = [34, 70];
      const l = 43.05, wrong = (at(l + 0.95) && !at(l + 1.25)) || (at(l + 2.15) && !at(l + 2.6));
      H.phoneEar = 1; H.expr = wide ? 'deadpan' : !at(l + 0.95) ? 'laugh' : wrong ? 'confused' : at(l + 2.6) ? 'annoyed' : 'happy'; H.look = wide ? [0, 0] : wrong ? [0.6, -0.8] : [0.4, 0];
      F.rHold = null; F.rArm = [12, 20];
      if (wide) { F.expr = 'surprised'; F.look = [1, 0.4]; N.expr = 'surprised'; N.look = [1, 0.8]; U.expr = 'surprised'; U.look = [1, 0.2]; }
      else { F.expr = at(l + 2.6) ? 'surprised' : 'laugh'; F.look = [1, 0.4]; F.lean = at(l + 2.6) ? 0 : jig(0, 2); }
      break;
    }
    case 'find': {
      cut({x: 265, y: 1320, z: 1.9}, {x: 265, y: 1310, z: 2.05});
      U.expr = 'surprised'; U.look = [1, 0.5]; F.x = 780; U.rArm = [22, -104]; U.rHold = <g transform="translate(0 -46)"><SmallPhone s={1.15} rot={-10} /></g>; U.lArm = [24, 60];
      F.expr = 'neutral'; F.look = [-1, 0.4]; F.rHold = null; F.rArm = [12, 20];
      break;
    }
    case 'call': {                                                             // upper half of the split
      cam = {x: 262, y: 1345, z: lerp(1.75, 1.85, k01), cy: 590};
      U.phoneEar = 1; U.expr = at(59.0 + 2.5) ? 'laugh' : at(59.0 + 1.5) ? 'smug' : 'happy'; U.look = [0.3, -0.5]; U.blush = 0.4;
      F.expr = 'happy'; F.look = [-1, 0]; F.rHold = null; F.rArm = [12, 20];
      break;
    }
    case 'go': {
      cut({x: 350, y: 1250, z: 1.5}, {x: 345, y: 1245, z: 1.58});
      const up = prog(u, 0, 0.3); standU(270); U.y = GY + 130 * (1 - up); U.expr = at(65.25) ? 'laugh' : 'happy'; U.look = [0.4, -0.3]; U.phoneEar = !at(64.75) ? 1 : undefined; U.rHold = at(64.75) ? <Bag /> : null; U.rArm = [16, 14]; U.blush = 0.4;
      F.expr = 'happy'; F.look = [-1, -0.1]; N.look = [-1, 0.4]; N.expr = 'warm';
      break;
    }
    case 'sabdhan': case 'who': {
      const stop = shot === 'who';
      if (!stop) cut({x: 585, y: 985, z: 1.5}, {x: 580, y: 975, z: 1.58}); else cut({x: 430, y: 1130, z: 1.42}, {x: 430, y: 1120, z: 1.52});
      const wipe = stop && s > 69.0 ? 0 : Math.sin(s * 10) * 12;
      N.rHold = <GlassCup s={1.1} full={0} />; N.rArm = [40, 105]; N.lArm = [48 + wipe, 118]; N.expr = stop ? (at(69.0) ? 'shocked' : 'deadpan') : 'warm'; if (at(69.6)) { N.expr = 'worried'; } N.look = stop && at(70.4) ? [-1, -0.1] : [0.1, 0.9]; N.turn = stop && at(70.4) ? -0.6 : 0;
      F.x = 905; F.rHold = null; F.rArm = [12, 20]; F.look = [-1, 0]; people.HABIB = null;
      standU(stop ? 235 : lerp(330, 235, k01)); U.rHold = <Bag />; U.rArm = [16, 14];
      if (stop) { U.expr = 'confused'; U.look = [0.9, -0.5]; U.tilt = at(70.6) ? 7 : 0; F.expr = at(69.2) ? 'confused' : 'neutral'; }
      else { U.walk = u * 7; U.expr = 'happy'; U.look = [-1, 0]; U.turn = -0.8; }
      break;
    }
    case 'photo': {
      cam = lerpCam({x: 520, y: 850, z: 2.4}, {x: PHOTO.x, y: 826, z: 7.6}, easeInOut(clamp(u / 1.3, 0, 1)));
      glare = 1 - clamp((u - 0.45) / 0.6, 0, 1);
      people.FAZLU = people.HABIB = people.NUSRAT = null; N.look = [-1, -0.1]; N.turn = -0.6; N.expr = 'warm';
      break;
    }
    case 'soft': {
      cut({x: 420, y: 1130, z: 1.6}, {x: 420, y: 1125, z: 1.64}); glare = 0;
      standU(235); U.rHold = <Bag />; U.rArm = [16, 14]; U.expr = 'warm'; U.look = [0.9, -0.5]; U.blush = 0.5;
      N.rHold = <GlassCup s={1.1} full={0} />; N.rArm = [40, 105]; N.lArm = [48 + Math.sin(s * 10) * 12, 118]; N.look = [0.3, 0.9]; N.expr = 'shy';
      people.HABIB = null; F.x = 905; F.expr = 'neutral'; F.look = [-1, -0.2]; F.rHold = null; F.rArm = [12, 20];
      break;
    }
    case 'hope': {
      cut({x: 560, y: 1130, z: 1.52}, {x: 560, y: 1120, z: 1.62}); glare = 0;
      people.HABIB = people.NUSRAT = null;
      F.x = 400; F.lean = 5; F.rHold = null; F.expr = u < 0.9 ? 'smug' : 'pleading'; F.look = [0.9, -0.8]; F.blush = 0.7; F.rArm = ik(FAZLU, F.x, GY, 1, {x: 575, y: 1235});
      F.lArm = u < 1.0 ? ik(FAZLU, F.x, GY, -1, {x: 262 + Math.sin(u * 14) * 10, y: 1215}) : [14, 24];
      N.look = [-0.9, 0.7]; N.expr = 'deadpan'; N.lArm = [14, 40]; N.rArm = [14, 40];
      break;
    }
  }
  return {people, cam, cupOut, benchTip, glare, extra, spray};
};

const HeadBits: React.FC<{p: P; f: number}> = ({p, f}) => (
  <g>
    {p.sip && <g transform="translate(30 128)"><g transform="rotate(-14)"><GlassCup s={1.25} full={0.8} steam={0.7} f={f} /></g><circle cx={26} cy={-20} r={34} fill={p.spec.skin} stroke={INK} strokeWidth={5.5} /></g>}
    {!!p.sniff && <g transform={`translate(0 ${58 + Math.sin(f * 0.7) * 4})`}><path d="M -52 -22 Q 0 -44 52 -20 Q 70 40 44 120 Q 10 150 -40 118 Q -66 40 -52 -22 Z" fill="#d65f7a" stroke={INK} strokeWidth={5.5} /><circle cx={6} cy={26} r={33} fill={p.spec.skin} stroke={INK} strokeWidth={5.5} /></g>}
    {!!p.capFace && p.capFace > 0.2 && <g transform={`translate(0 ${lerp(-110, 14, p.capFace)})`}>
      <path d="M -112 34 C -116 -76 -60 -104 0 -104 C 60 -104 116 -76 112 34 Q 0 74 -112 34 Z" fill={HABIB.cap} stroke={INK} strokeWidth={5.5} /><path d="M -112 34 Q 0 74 112 34 L 104 62 Q 0 100 -104 62 Z" fill="#8f7a4c" stroke={INK} strokeWidth={5.5} />
      {[-1, 1].map((d) => <circle key={d} cx={d * 100} cy={36} r={34} fill={p.spec.skin} stroke={INK} strokeWidth={5.5} />)}
    </g>}
  </g>
);
const draw = (key: string, p: P | null, f: number) => p && (
  <Person key={key} spec={p.spec} x={p.x} y={p.y} frame={f} sit={p.sit} noLegs={p.noLegs} expr={p.expr} talk={p.talk} look={p.look} lArm={p.lArm} rArm={p.rArm} lHold={p.lHold} rHold={p.rHold}
    tilt={p.tilt} lean={p.lean} turn={p.turn} phoneEar={p.phoneEar} walk={p.walk} squash={p.squash} blush={p.blush} tear={p.tear} hideL={!!p.capFace && p.capFace > 0.2} hideR={!!p.sniff || p.sip || (!!p.capFace && p.capFace > 0.2)} seed={key.length * 3}
    headExtra={p.sniff || p.capFace || p.sip ? <HeadBits p={p} f={f} /> : undefined} />
);

const StallWorld: React.FC<{f: number; S: Stall}> = ({f, S}) => {
  const {people, cam} = S;
  const H = people.HABIB;
  const tk = H?.topple ?? 0;
  return (
    <g transform={camT(cam)}>
      <defs><clipPath id="amFloor"><rect x={300} y={500} width={1400} height={1362} /></clipPath></defs>
      <Sky tod={TOD} f={f} />
      <Buildings tod={TOD} />
      <Ground tod={TOD} />
      <StallBack tod={TOD} f={f} lampOn={0} />
      <g transform={`translate(${PHOTO.x} ${PHOTO.y})`}><ShelfPhoto mama={NURU} girl={MITU} glare={S.glare} /></g>
      {draw('NURU', people.NURU, f)}
      <Counter tod={TOD} f={f} cups={false} ledger steam={0.8} />
      {S.cupOut && <GlassCup x={S.cupOut.x} y={S.cupOut.y} s={1.1} full={0.85} steam={0.8} f={f} />}
      <Bench x={NX} y={1700} w={330} />
      <g transform={`translate(${lerp(HX, 1092, S.benchTip)} ${lerp(1700, 1800, S.benchTip)}) rotate(${82 * S.benchTip})`}><Bench x={0} y={0} w={lerp(350, 330, S.benchTip)} /></g>
      {S.extra && <Person spec={RICKSHAW} x={1085} y={1650} scale={0.72} frame={f} expr="laugh" look={[-1, 0]} lArm={[24, 110]} rArm={[24, 110]} lean={Math.sin(f * 0.6) * 3} seed={9} />}
      {people.NUSRAT?.sit && draw('NUSRAT', people.NUSRAT, f)}
      {H && (tk > 0 || H.floor) ? (
        <g transform={`rotate(${H.floor && tk ? 9 + Math.sin(f * 0.6) * 3 : tk * 24} ${HX} 1850)`}>
          <g clipPath={H.floor ? 'url(#amFloor)' : undefined}>{draw('HABIB', H, f)}</g>
          {!!H.floor && [-1, 1].map((d) => <g key={d} transform={`translate(${HX + d * 58} 1858)`}><ellipse rx={56} ry={42} fill={HABIB.bottomColor} stroke={INK} strokeWidth={5.5} /><ellipse cx={d * 20} cy={12} rx={36} ry={50} fill={HABIB.shoeColor} stroke={INK} strokeWidth={5.5} transform={`rotate(${d * 14 + (tk ? Math.sin(f * 0.6 + d) * 8 : 0)})`} /></g>)}
        </g>
      ) : draw('HABIB', H, f)}
      {people.NUSRAT && !people.NUSRAT.sit && draw('NUSRAT', people.NUSRAT, f)}
      {draw('FAZLU', people.FAZLU, f)}
      {S.spray > 0 && <g transform={`translate(${FX - 20} 1330)`}><TeaSpray k={S.spray} dir={1} /></g>}
      <LightOverlay tod={TOD} lampOn={0} f={f} vignette={0.2} />
    </g>
  );
};

// ---------- the kitchen ----------
/** The mother forbidding: the exact same pose every time. */
const BanMa: React.FC<{f: number; talk: number; x?: number; y?: number}> = ({f, talk, x = KMA.x, y = KMA.y}) => (
  <Person spec={MA} x={x} y={y} scale={KS} frame={f} expr="angry" talk={talk} look={[-1, 0.3]} lArm={[14, -150]} rArm={[50, 104]} lHold={<Finger skin={MA.skin} rot={-8 + talk * 12} />} seed={5} />
);
const Guests: React.FC<{f: number}> = ({f}) => (
  <g>
    <defs><clipPath id="amDoor"><rect x={478} y={600} width={236} height={742} /></clipPath></defs>
    <g clipPath="url(#amDoor)">
      <rect x={478} y={1130} width={236} height={120} fill="#a8703f" stroke={INK} strokeWidth={5} />
      {([[GENT, 540, 3], [SHASHURI, 655, 8]] as [Spec, number, number][]).map(([sp, x, sd]) => (
        <Person key={sp.id} spec={sp} x={x} y={1240} scale={0.52} frame={f} sit expr="deadpan" look={[0, 0.6]} lArm={[20, 60]} rArm={[34, 100]} rHold={<GlassCup s={1.2} full={0} />} seed={sd} />
      ))}
    </g>
  </g>
);

const kitchenCam = (shot: string, s: number, f: number): Cam => {
  const u = s - SHOTS[shot][0];
  const c0: Cam = {x: 540, y: 960, z: 1};
  if (shot === 'freeze') return lerpCam(c0, {x: 420, y: 890, z: 1.85}, easeInOut(clamp(u / 0.9, 0, 1)));
  const d = u * 60;
  if (d < 9 && shot !== 'hook') return {...c0, x: 540 + rnd(f) * 14 * (1 - d / 9), y: 960 + rnd(f + 9) * 14 * (1 - d / 9)};
  return c0;
};

const KitchenScene: React.FC<{f: number; s: number; shot: string}> = ({f, s, shot}) => {
  const u = s - SHOTS[shot][0];
  const talk = talkOf('MA', f);
  if (shot === 'hook') {
    const k = NAMES.map((t) => pop(f, T(t), 13));
    const wave = Math.sin(s * 15) * 16 * clamp(talk * 2, 0, 1);
    const up = (i: number) => 1300 * (1 - k[i]);
    return (
      <g>
        <Kitchen f={f} />
        <Person spec={MA} x={596} y={1480} scale={KS} frame={f} expr="angry" talk={talk} look={s < NAMES[1] ? [-0.9, 0.7] : s < NAMES[2] ? [-0.4, 0.8] : s < NAMES[3] ? [0.3, 0.8] : [0.9, 0.7]} tilt={Math.sin(s * 9) * 2} lArm={[50, 104]} rArm={[66 + wave * 0.5, -88 + wave]} rHold={<Finger skin={MA.skin} rot={20} />} seed={5} />
        <g transform={`translate(0 ${up(0)})`}><Person spec={SUMON} x={170} y={1850} scale={1.18} frame={f} expr="surprised" look={[0.8, -0.9]} lArm={[12, 20]} rArm={[12, 20]} seed={2} /></g>
        <g transform={`translate(0 ${up(1)})`}><Person spec={RUBI} x={432} y={1905} scale={1.18} frame={f} expr="surprised" look={[0.4, -0.9]} lArm={[12, 20]} rArm={[12, 20]} seed={7} /></g>
        <g transform={`translate(0 ${up(3)})`}><Person spec={NUSRAT} x={908} y={1900} scale={1.12} frame={f} expr="annoyed" look={[-0.5, -0.5]} lArm={[24, 108]} rArm={[24, 108]} seed={3} /></g>
        <g transform={`translate(704 ${1850 + up(2)})`}><Dog f={f} s={1.18} ears={k[2] > 0.2 ? 1 : 0} look={[-0.2, -0.8]} /></g>
      </g>
    );
  }
  const age = shot === 'b6' ? N6 : shot === 'b12' ? N12 : shot === 'b18' ? N18 : NUSRAT;
  const ban = shot === 'b6' || shot === 'b12' || shot === 'b18';
  let gx = KG.x, walk: number | null = null, expr: PersonProps['expr'] = 'happy', look: [number, number] = [-1, 0], turn = -0.8, lArm: Arm = [34, -20], rArm: Arm = [14, 20], guests = false, finger = true, lift = 0;
  if (ban) {
    const stop = u > 0.95;                                                      // "না!" stops her
    gx = lerp(KG.x + 62, KG.x, clamp(u / 0.95, 0, 1)); walk = stop ? null : u * 8;
    if (stop) { expr = 'shocked'; look = [1, -0.4]; turn = 0.6; lArm = [20, 60]; }
  }
  if (shot === 'b20') { guests = true; finger = false; gx = KG.x + 24; expr = s > 30.4 ? 'worried' : 'shocked'; look = [1, -0.1]; turn = 0.5; lArm = [14, 20]; }
  if (shot === 'b4') {
    guests = true; finger = s >= 32.56; const st = clamp((u - 0.05) / 0.4, 0, 1); gx = lerp(KG.x + 24, KG.x - 14, st);
    walk = u > 0.05 && u < 0.45 ? (u - 0.05) * 7 : null; expr = finger ? 'shocked' : 'sad'; look = finger ? [0.9, -0.3] : [-1, 0.4]; turn = finger ? 0.4 : -0.8; if (finger) lift = 1;
  }
  if (shot === 'freeze') { guests = true; lift = 1; gx = KG.x - 14; const t = easeInOut(clamp((u - 0.2) / 0.5, 0, 1)); expr = 'deadpan'; look = [lerp(0.9, 0, t), lerp(-0.3, 0, t)]; turn = lerp(0.4, 0, t); lArm = [30, -10]; }
  return (
    <g>
      <Kitchen f={f} guests={guests ? <Guests f={f} /> : null} />
      <Person spec={age} x={gx} y={KG.y} scale={KS} frame={f} expr={expr} look={look} turn={turn} lArm={lArm} rArm={rArm} walk={lift ? 0.9 : walk} seed={3} />
      {finger ? <BanMa f={f} talk={talk} /> : (
        <Person spec={MA} x={KMA.x} y={KMA.y} scale={KS} frame={f} expr="angry" talk={talk} look={s > 30.5 && s < 31.4 ? [-0.2, 0.2] : [-1, 0.2]} tilt={Math.sin(s * 8) * 2 * clamp(talk * 2, 0, 1)} lArm={[50, 104]} rArm={[50, 104]} seed={5} />
      )}
    </g>
  );
};

/** Lower half of the call: the mother with the rice ready, Montu listening. */
const KCALL: Cam = {x: 500, y: 1010, z: 0.98, cy: 1530};
const CallKitchen: React.FC<{f: number; s: number}> = ({f, s}) => {
  const t0 = 59.0, dog = s > t0 + 1.5, dhur = s > t0 + 2.4 && s < t0 + 3.05;
  return (
    <g transform={camT(KCALL)}>
      <Kitchen f={f} boil={0.6} />
      <Person spec={MA} x={440} y={1700} scale={KS} frame={f} expr={dhur ? 'annoyed' : 'happy'} talk={talkOf('MA', f)} look={dog && !dhur ? [0.9, 0.5] : [0.2, -0.2]} tilt={dhur ? -6 : Math.sin(s * 5) * 1.5} phoneEar={-1} rArm={[34, 98]} rHold={<g transform="translate(34 6)"><RicePlate f={f} s={0.9} /></g>} seed={5} />
      <g transform={`translate(850 ${1420 - (dog ? Math.abs(Math.sin((s - t0 - 1.5) * 9)) * 40 * clamp(1 - (s - t0 - 1.5) / 1.2, 0, 1) : 0)})`}><Dog f={f} s={1.02} ears={dog ? 1 : 0} look={[-0.8, -0.3]} wag={dog ? 1.4 : 0.6} tilt={dog ? -6 : 0} /></g>
    </g>
  );
};

// ---------- the drawer in the head ----------
const DrawerScene: React.FC<{f: number; s: number; shot: string}> = ({f, s, shot}) => {
  const u = s - SHOTS[shot][0];
  const inn = shot === 'drawer' ? easeOut(clamp(u / 0.35, 0, 1)) : 1;
  const g1 = prog(s, GRAB, GRAB + 0.24, easeOut), slip = prog(s, GRAB + 0.24, GRAB + 0.38), up = shot === 'drawer' ? prog(s, GRAB + 0.42, GRAB + 0.7, easeOut) : 0;
  const hand: Pt = {x: lerp(lerp(1010, 640, g1), 820, slip), y: lerp(lerp(420, 618, g1), 618, slip) - up * 170};
  const zoom = shot === 'drawer' ? 1 : lerp(1.12, 1.18, clamp(u / 2, 0, 1));
  const montuUp = shot === 'cat' ? pop(f, T(55.42), 14) : 0;
  return (
    <g>
      <rect width={1080} height={1920} fill="#5b4a86" />
      {Array.from({length: 14}).map((_, i) => <path key={i} d={`M 540 1000 L ${540 + Math.cos((i / 7) * Math.PI + f * 0.002) * 1700} ${1000 + Math.sin((i / 7) * Math.PI + f * 0.002) * 1700} L ${540 + Math.cos(((i + 0.5) / 7) * Math.PI + f * 0.002) * 1700} ${1000 + Math.sin(((i + 0.5) / 7) * Math.PI + f * 0.002) * 1700} Z`} fill="#6a5899" />)}
      <g transform={`translate(540 960) scale(${zoom}) translate(-540 ${shot === 'drawer' ? -960 : -930})`}>
        <Person spec={MA} x={540} y={1360 + (MA.H - MA.headR) * 3.1} scale={3.1} frame={f} noLegs expr={shot === 'drawer' ? (up > 0 ? 'shocked' : 'confused') : 'worried'} look={[shot === 'cat' ? 0.4 : 0.3, -1]} lArm={[10, 10]} rArm={[10, 10]} seed={5} />
        <g transform={`translate(0 ${(1 - inn) * 330})`} opacity={clamp(inn * 3, 0, 1)}>
          <NameCards f={f} lift={up} shake={shot === 'drawer' && s > GRAB - 0.3 && s < GRAB + 1 ? 1 : 0.25} hideMontu={shot === 'cat'} />
          {shot === 'cat' && <g transform={`translate(800 ${1010 + 260 * (1 - montuUp)})`}><Dog f={f} s={0.9} ears={0} look={[-0.5, 0.2]} /></g>}
        </g>
        {shot === 'drawer' && s > GRAB - 0.5 && (
          <g>
            <path d={`M 1240 ${hand.y - 330} L ${hand.x + 40} ${hand.y - 20}`} stroke={INK} strokeWidth={104} strokeLinecap="round" />
            <path d={`M 1240 ${hand.y - 330} L ${hand.x + 40} ${hand.y - 20}`} stroke={MA.skin} strokeWidth={90} strokeLinecap="round" />
            <path d={`M 1240 ${hand.y - 330} L ${lerp(1240, hand.x + 40, 0.42)} ${lerp(hand.y - 330, hand.y - 20, 0.42)}`} stroke="#7a4fa3" strokeWidth={112} />
            {[-34, -6, 22].map((dx, i) => <rect key={dx} x={hand.x + dx} y={hand.y + 4} width={30} height={78 - Math.abs(i - 1) * 8} rx={15} fill={MA.skin} stroke={INK} strokeWidth={7} />)}
            <circle cx={hand.x + 10} cy={hand.y - 10} r={56} fill={MA.skin} stroke={INK} strokeWidth={8} />
            {[-34, -6, 22].map((dx, i) => <rect key={dx} x={hand.x + dx + 3} y={hand.y - 8} width={24} height={60 - Math.abs(i - 1) * 8} rx={12} fill={MA.skin} />)}
          </g>
        )}
        <DrawerFront />
        {shot === 'kutta' && <g transform={`translate(${lerp(-260, 0, easeOut(clamp(u / 0.18, 0, 1)))} 0)`}><Person spec={FAZLU} x={150} y={770 + (FAZLU.H - FAZLU.headR) * 1.45} scale={1.45} frame={f} noLegs expr="confused" talk={talkOf('FAZLU', f)} look={[1, 0.5]} tilt={12} turn={0.7} lArm={[10, 10]} rArm={[10, 10]} seed={3} /></g>}
      </g>
      {shot === 'cat' && <g transform={`translate(${lerp(-300, 215, easeOut(clamp((s - 56.75) / 0.4, 0, 1)))} 1850)`}><Cat f={f} s={1.4} /></g>}
    </g>
  );
};

// ---------- composition ----------
const STALL_SHOTS = new Set(Object.keys(SHOTS).filter((k) => !GRAPHIC.has(k) && !KITCHEN.has(k)));

export const Asol: React.FC<{at?: number; thumb?: boolean}> = ({at: atFrame, thumb = false}) => {
  const cur = useCurrentFrame();
  const f = atFrame ?? cur;
  const s = f / 60;
  const shot = shotAt(s);
  const u = s - SHOTS[shot][0];
  const S = STALL_SHOTS.has(shot) ? stall(f, s, shot) : null;
  const kcam = KITCHEN.has(shot) ? kitchenCam(shot, s, f) : null;

  const headOf = (who: Who): {x: number; y: number; R: number} | null => {
    if (who === 'MA' && kcam) return {x: 540 + kcam.z * (KMA.x - kcam.x), y: 960 + kcam.z * (KMA.y - (MA.H - MA.headR) * KS - kcam.y), R: MA.headR * KS * kcam.z};
    if (who === 'FAZLU' && shot === 'kutta') return {x: 160, y: 760, R: 200};
    if (who === 'NURU' && shot === 'ledger') return {x: 540, y: 560, R: 190};
    const p = S?.people[who];
    if (!p || !S) return null;
    const c = S.cam, wy = p.y - p.spec.H + p.spec.headR + (p.sit ? 0.17 * p.spec.H : 0);
    return {x: 540 + c.z * (p.x - c.x), y: (c.cy ?? 960) + c.z * (wy - c.y), R: p.spec.headR * c.z};
  };

  const bubbles = thumb ? null : LINES.map((l, i) => {
    const b = bubbleNow(l, f);
    if (!b) return null;
    const n = b.text.length;
    const size = n > 44 ? 50 : n < 12 ? 72 : 56;
    const w = n > 26 ? 880 : n > 15 ? 720 : n > 9 ? 560 : 380;
    const bh = Math.ceil((n * size * 0.5) / (w - 70)) * size * 1.26 + 50;
    if (shot === 'call') return <Bubble key={i} x={clamp(500 - w / 2, 40, 1040 - w)} y={1035} w={w} tx={470} ty={1285} text={b.text} f={f} start={b.start} size={size} />;
    if (shot === 'hope') return <Bubble key={i} x={40} y={585} w={530} tx={300} ty={905} text={b.text} f={f} start={b.start} size={54} />;
    const h = headOf(l.who);
    if (!h || h.x < -80 || h.x > 1160) return <Bubble key={i} x={(1080 - w) / 2} y={shot === 'photo' ? 1420 : 190} w={w} tx={540} ty={0} text={b.text} f={f} start={b.start} size={size} name={NAME[l.who]} />;
    if (shot === 'burst' || shot === 'laugh') return <Bubble key={i} x={(1080 - w) / 2} y={150} w={w} tx={540} ty={0} text={b.text} f={f} start={b.start} size={size} name={NAME[l.who]} />; // keeps Mama's laughing face clear
    const x = clamp(h.x - w / 2, 40, 1040 - w);
    const headTop = h.y - h.R * 1.14;
    let y = headTop - bh - 56, ty = headTop - 6;
    if (y < 110) { y = 110; ty = Math.max(headTop - 6, y + bh + 20); }
    return <Bubble key={i} x={x} y={y} w={w} tx={clamp(h.x, 70, 1010)} ty={ty} text={b.text} f={f} start={b.start} size={size} />;
  });

  const ageOf: Record<string, string> = {b6: 'বয়স ৬', b12: 'বয়স ১২', b18: 'বয়স ১৮', b20: 'বয়স ২০'};
  const ledgerZ = shot === 'cta' ? lerp(1, 1.08, easeInOut(clamp(u / 0.4, 0, 1))) : 1;
  const turnIn = shot === 'ledger' ? pop(f, T(SHOTS.ledger[0] + 0.05), 14) : 1;

  return (
    <AbsoluteFill style={{background: '#14100e'}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute'}}>
        <SetDefs tod={TOD} />
        {S && shot !== 'call' && <StallWorld f={f} S={S} />}
        {kcam && <g transform={camT(kcam)}><KitchenScene f={f} s={s} shot={shot} /></g>}
        {(shot === 'b6' || shot === 'b12' || shot === 'b18' || shot === 'b20') && u < 0.1 && <rect width={1080} height={1920} fill="#fff" opacity={0.75 * (1 - u / 0.1)} />}

        {shot === 'montu' && (
          <g>
            <rect width={1080} height={1920} fill="#f3b52f" />
            {Array.from({length: 12}).map((_, i) => { const a = (i / 6) * Math.PI + f * 0.006; return <path key={i} d={`M 540 1040 L ${540 + Math.cos(a) * 1700} ${1040 + Math.sin(a) * 1700} L ${540 + Math.cos(a + 0.26) * 1700} ${1040 + Math.sin(a + 0.26) * 1700} Z`} fill="#f8cd63" />; })}
            <ellipse cx={540} cy={1500} rx={420} ry={90} fill="#b8302c" stroke={INK} strokeWidth={9} /><ellipse cx={540} cy={1470} rx={420} ry={90} fill="#d9473d" stroke={INK} strokeWidth={9} />
            <g transform={`translate(540 1480) scale(${pop(f, T(SHOTS.montu[0]), 14)})`}><Dog f={f} s={2.05} proud={u > 0.95} ears={u > 0.95 ? 0.0 : 1} tongue={u <= 0.95} look={[0, 0]} tilt={u > 0.95 ? -4 : 0} /></g>
          </g>
        )}
        {(shot === 'drawer' || shot === 'kutta' || shot === 'cat') && <DrawerScene f={f} s={s} shot={shot} />}
        {shot === 'ring' && (
          <g>
            <rect width={1080} height={1920} fill="#e9b14c" />
            <g transform={`translate(540 960) scale(${lerp(1.1, 1.18, u / 0.65)})`}><CallScreen f={f}><Person spec={MA} x={0} y={-190 + (MA.H - MA.headR) * 1.15 + 14} scale={1.15} frame={f} expr="happy" look={[0, 0]} lArm={[10, 10]} rArm={[10, 10]} seed={5} /></CallScreen></g>
          </g>
        )}
        {shot === 'call' && S && (
          <g>
            <defs><clipPath id="amTop"><path d="M 0 0 L 1080 0 L 1080 930 L 0 1010 Z" /></clipPath><clipPath id="amBot"><path d="M 0 1010 L 1080 930 L 1080 1920 L 0 1920 Z" /></clipPath></defs>
            <g clipPath="url(#amTop)"><StallWorld f={f} S={S} /></g>
            <g clipPath="url(#amBot)"><CallKitchen f={f} s={s} /></g>
            <path d="M -10 1011 L 1090 929" stroke={INK} strokeWidth={26} /><path d="M -10 1011 L 1090 929" stroke="#fff7e2" strokeWidth={12} />
          </g>
        )}
        {(shot === 'ledger' || shot === 'cta') && (
          <g>
            <rect width={1080} height={1920} fill="#6e4a33" />
            {Array.from({length: 12}).map((_, i) => <line key={i} x1={0} x2={1080} y1={90 + i * 160} y2={90 + i * 160} stroke="#4a3022" strokeWidth={6} opacity={0.5} />)}
            {shot === 'ledger' && <Person spec={NURU} x={540} y={560 + (NURU.H - NURU.headR) * 1.5} scale={1.5} noLegs frame={f} expr={s > 79.9 ? 'smug' : 'deadpan'} talk={talkOf('NURU', f)} look={[0, 0.2]} lArm={[14, 40]} rArm={[14, 40]} seed={3} />}
            <g transform={`translate(540 ${shot === 'cta' ? lerp(800, 560, easeInOut(clamp(u / 0.4, 0, 1))) : 800 + (1 - turnIn) * 900}) rotate(${(1 - turnIn) * 14 - 1.5}) scale(${ledgerZ})`}><LedgerPage />
              {[-1, 1].map((d) => <g key={d}><ellipse cx={d * 470} cy={520} rx={58} ry={46} fill={NURU.skin} stroke={INK} strokeWidth={8} /></g>)}
            </g>
            {shot === 'cta' && <rect width={1080} height={560} fill="#14100e" opacity={0.35} />}
            {shot === 'cta' && s >= RUN - 0.05 && <g transform={`translate(${lerp(-320, 1400, (s - RUN) / 1.45)} 1660)`}><DogRun f={f} s={1.35} /></g>}
          </g>
        )}
      </svg>

      {/* on-screen text for sound-off viewers */}
      {shot === 'hook' && !thumb && (
        <>
          <div style={{position: 'absolute', top: 120, width: 1080}}>
            <div style={{...big, fontSize: 104, color: '#fff'}}>মা আমারে</div>
            <div style={{...big, fontSize: 132, color: '#ffd21f'}}>কুত্তার নামে ডাকে!</div>
          </div>
          <Sticker f={f - T(NAMES[0])} x={170} y={1010} text="সুমন!" bg="#a9def4" size={62} rot={-5} />
          <Sticker f={f - T(NAMES[1])} x={420} y={1080} text="রুবি!" bg="#ffd0d6" size={62} rot={3} />
          <Sticker f={f - T(NAMES[2])} x={700} y={1095} text="মন্টু!" bg="#f3cf9a" size={66} rot={-3} />
          <Sticker f={f - T(NAMES[3])} x={905} y={790} text="ওই, তুই!" bg="#ffd21f" size={62} rot={4} />
        </>
      )}
      {shot === 'count' && (
        <>
          <Sticker f={u * 60} x={200} y={1500} text="সুমন" bg="#a9def4" size={62} rot={-4} />
          <Sticker f={(u - 0.2) * 60} x={500} y={1520} text="রুবি" bg="#ffd0d6" size={62} rot={3} />
          <Sticker f={(u - 0.55) * 60} x={820} y={1500} text="মন্টু ???" bg="#f3cf9a" size={66} rot={-3} />
        </>
      )}
      {shot === 'montu' && u > 0.95 && <Sticker f={(u - 0.95) * 60} x={540} y={1590} text="মন্টু" bg="#fffdf6" size={96} rot={-3} />}
      {ageOf[shot] && <Sticker f={u * 60 + 4} x={210} y={150} text={ageOf[shot]} bg="#ffd21f" size={78} rot={-4} />}
      {shot === 'find' && <Sticker f={(u - 0.5) * 60} x={540} y={1530} text="১,৭০০+ মানুষের ওপর গবেষণা" bg="#cfe8ff" size={54} rot={-2} />}
      {bubbles}
      {shot === 'cta' && !thumb && (
        <div style={{position: 'absolute', top: 130, width: 1080}}>
          <div style={{...big, fontSize: 92, color: '#fff', transform: `scale(${pop(u * 60, 3, 12)})`}}>আপনার মা তাড়াহুড়ায়</div>
          <div style={{...big, fontSize: 124, color: '#ffd21f', transform: `scale(${pop(u * 60, 12, 12)})`}}>কার নামে ডাকে?</div>
          <div style={{...big, fontSize: 72, color: '#fff', marginTop: 14, transform: `scale(${pop(u * 60, 40, 12)})`}}>নামটা কমেন্টে লেখেন</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

export const ASOL_TOTAL = TOTAL;
