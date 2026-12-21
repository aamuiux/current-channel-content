import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Person, PersonProps, Arm} from './characters/Person';
import {INK, Spec, RAHIM as RAHIM0} from './characters/specs';
import {KUDDUS as KUDDUS0, FAZLU, HABIB, NURU} from './characters/kuddus';
import {SetDefs, Sky, Buildings, Ground, StallBack, Counter, Bench, LightOverlay, GlassCup} from './set/Stall';
import {Breath} from './set/EpProps';
import {
  mkPath, at, Ant, AntColumn, Trail, SugarJar, Note500, SugarGrains, Polythene, ChadorPocket,
  Wood, Crack, Hand, HANDS, HAND_Y, CRACK, ChadorCorner, GiantAntHead, SoundWord, NameTag, Label, BigTitle, MapPin, P,
} from './set/PipraProps';
import {clamp, prog, lerp, rnd, easeOut, pop, easeInOut} from './lib/anim';
import {FONT, FONT_DISPLAY, loadFonts} from './ui/fonts';
import {LINES, SHOTS, T, talkOf, lineActive, shotAt, MACRO, TOTAL, clipLen, Who} from './timelinePipra';

loadFonts();

// ---------- cast & layout (world coords = the 1080x1920 stall set) ----------
const KUDDUS: Spec = {...KUDDUS0, shawl: '#7a6a54'};       // winter chador with a pocket
const RAHIM: Spec = {...RAHIM0, id: 'RH'};
const POS = {
  NURU: {x: 575, y: 1560},
  KUDDUS: {x: 330, y: 1850},
  RAHIM: {x: 548, y: 1674 + 0.24 * RAHIM.H},
  FAZLU: {x: 765, y: 1674 + 0.24 * FAZLU.H},
  HABIB: {x: 968, y: 1674 + 0.24 * HABIB.H},
};
const JAR = {x: 712, y: 1222};
const CRACK_W = {x: 236, y: 1218};          // the crack in the counter top, world coords
const TOD = 1.9, LAMP = 0.8;

const head = (s: Spec, p: {x: number; y: number}, sit = false) => ({x: p.x, y: p.y - s.H + s.headR + (sit ? 0.17 * s.H : 0)});
const H = {
  NURU: head(NURU, POS.NURU),
  KUDDUS: head(KUDDUS, POS.KUDDUS),
  RAHIM: head(RAHIM, POS.RAHIM, true),
  FAZLU: head(FAZLU, POS.FAZLU, true),
  HABIB: head(HABIB, POS.HABIB, true),
};
const SPEC: Record<Who, Spec> = {NURU, KUDDUS, FAZLU, HABIB};

// ---------- camera ----------
type Cam = {x: number; y: number; z: number};
const lerpCam = (a: Cam, b: Cam, t: number): Cam => ({x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), z: Math.exp(lerp(Math.log(a.z), Math.log(b.z), t))});
const close = (h: {x: number; y: number}, z = 2.3, dy = 60): Cam => ({x: h.x, y: h.y + dy, z});
const WIDE: Cam = {x: 560, y: 1180, z: 1.12};
const JAR_CAM: Cam = {x: JAR.x - 20, y: JAR.y - 60, z: 3.4};

const camFor = (shot: string, u: number): Cam => {
  // u = 0..1 progress through the shot
  switch (shot) {
    case 'hide': return lerpCam({...JAR_CAM, z: 2.6, x: 660}, JAR_CAM, easeOut(u));
    case 'empty': return lerpCam({...JAR_CAM, z: 4.4}, {...JAR_CAM, z: 3.8}, easeOut(u));
    case 'shout': return lerpCam(close(H.NURU, 3.0, 40), close(H.NURU, 2.0, 120), easeOut(u * 1.4));
    case 's1': return lerpCam(close(H.FAZLU, 2.2), close(H.FAZLU, 2.35), u);
    case 's2': return lerpCam(close(H.HABIB, 2.2, 60), close(H.HABIB, 2.35, 60), u);
    case 's3': return lerpCam(close(H.RAHIM, 2.2), close(H.RAHIM, 2.3), u);
    case 's4': return lerpCam(close(H.KUDDUS, 2.2, 90), close(H.KUDDUS, 2.5, 70), u);
    case 'crack': return lerpCam({x: 420, y: 1000, z: 1.7}, {x: 400, y: 1040, z: 1.85}, u);
    case 'explain': return lerpCam({x: 650, y: 1030, z: 1.8}, {x: 660, y: 1020, z: 1.95}, u);
    case 'nose': return lerpCam(close(H.FAZLU, 2.4), close(H.FAZLU, 2.5), u);
    case 'mamaNose': return lerpCam(close(H.NURU, 2.3, 90), close(H.NURU, 2.5, 80), u);
    case 'lick': return lerpCam(close(H.KUDDUS, 3.0, 110), close(H.KUDDUS, 3.2, 110), u);
    case 'sweat': return lerpCam(close(H.KUDDUS, 2.8, 40), close(H.KUDDUS, 3.6, 20), easeInOut(u));
    case 'glare': return lerpCam(WIDE, {...WIDE, z: 1.2, y: 1200, x: 520}, u);
    case 'hop': return lerpCam({x: H.FAZLU.x - 40, y: 1500, z: 1.5}, {x: H.FAZLU.x - 40, y: 1500, z: 1.6}, u);
    case 'swear': return lerpCam(close(H.KUDDUS, 2.3, 80), close(H.KUDDUS, 2.6, 60), u);
    case 'climb': return lerpCam({x: 560, y: 1150, z: 2.4}, {x: 540, y: 1080, z: 2.8}, easeInOut(u));
    case 'drop': return lerpCam({x: 540, y: 1100, z: 2.3}, {x: 545, y: 1110, z: 2.2}, u);
    case 'oops': return lerpCam(close(H.NURU, 2.2, 110), close(H.NURU, 2.5, 90), u);
    case 'claim': return lerpCam({x: 380, y: 1260, z: 1.6}, {x: 380, y: 1240, z: 1.75}, u);
    case 'sigh': return lerpCam(close(H.NURU, 2.4, 90), close(H.NURU, 2.5, 90), u);
    case 'dance': return lerpCam({x: 420, y: 1250, z: 1.4}, {x: 400, y: 1300, z: 1.5}, u);
    case 'pocket': return lerpCam({x: 380, y: 1420, z: 1.9}, {x: 400, y: 1380, z: 1.7}, easeInOut(u));
    case 'flash': return lerpCam({x: 640, y: 1180, z: 2.0}, {x: 650, y: 1170, z: 2.15}, u);
    case 'freeze': return {x: 420, y: 1300, z: 1.5};
    case 'final': return lerpCam(close(H.NURU, 2.3, 90), close(H.NURU, 2.7, 70), u);
    default: return WIDE;
  }
};

// ---------- arm helpers (from Ep1) ----------
type Pt = {x: number; y: number};
const lerpPt = (a: Pt, b: Pt, k: number): Pt => ({x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k)});
const ik = (s: Spec, x: number, y: number, side: 1 | -1, target: Pt): Arm => {
  const R = s.headR, Hh = s.H;
  const shoulderY = -Hh + R + R * 1.08;
  const L1 = Hh * 0.2, L2 = Hh * 0.185 + 4;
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
  const norm = (dg: number) => ((dg + 540) % 360) - 180;
  if (side === 1) return [norm(-deg(out.th1)), norm(deg(out.tht - out.th1))];
  return [norm(deg(out.th1)), norm(-deg(out.tht - out.th1))];
};

// ---------- macro paths (screen coords) ----------
const PATH1 = mkPath([[CRACK[0], CRACK[1]], [320, 740], [250, 930], [330, 1120], [300, 1300], [290, 1480], [232, 1640]]);
const CUT1: [number, number] = [520, 650];
const PATH2 = mkPath([[CRACK[0], CRACK[1]], [230, 900], [190, 1180], [420, 1190], [665, 1180], [905, 1190], [900, 860], [700, 420], [640, -80]]);
const PATH0 = mkPath([[CRACK[0], CRACK[1]], [260, 700], [430, 760], [560, 900], [520, 1100], [700, 1250], [880, 1180], [1000, 1300], [1150, 1320]]);
const PATH_END = mkPath([[232, 1660], [300, 1480], [330, 1200], [250, 930], [320, 740], [CRACK[0], CRACK[1]]]);

// world: ant line climbing Mama to the gamcha on his shoulder; and up Kuddus's leg into his pocket
const CLIMB = mkPath([[660, 1214], [600, 1214], [560, 1205], [548, 1160], [530, 1120], [512, 1090]]);
const KPOCKET = {x: POS.KUDDUS.x + 44, y: POS.KUDDUS.y - 352};
const LEG = mkPath([[230, 1858], [300, 1850], [318, 1760], [312, 1640], [330, 1560], [KPOCKET.x, KPOCKET.y + 30]]);

// ---------- bubble ----------
const Bubble: React.FC<{x: number; y: number; w: number; tx: number; ty: number; text: string; f: number; start: number; size?: number; name?: string}> = ({x, y, w, tx, ty, text, f, start, size = 52, name}) => {
  const k = pop(f, start, 10);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, transform: `scale(${0.6 + 0.4 * k})`, opacity: clamp(k * 1.4, 0, 1), transformOrigin: `${tx - x}px ${ty - y}px`}}>
      <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}>
        <path d={`M ${w / 2 - 34} 40 L ${tx - x} ${ty - y} L ${w / 2 + 34} 40`} fill="#fffdf6" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      </svg>
      <div style={{position: 'relative', background: '#fffdf6', border: `6px solid ${INK}`, borderRadius: 34, padding: '18px 30px 22px', fontFamily: FONT, fontWeight: 700, fontSize: size, lineHeight: 1.28, color: '#2b1d16', textAlign: 'center', boxShadow: '0 8px 0 rgba(43,29,22,0.25)'}}>
        {name && <div style={{position: 'absolute', top: -40, left: 24, background: '#d9473d', border: `5px solid ${INK}`, borderRadius: 14, padding: '0 16px 4px', fontSize: 34, color: '#fff7e2'}}>{name}</div>}
        {text}
      </div>
    </div>
  );
};
const NAME: Record<Who, string> = {NURU: 'নুরু মামা', KUDDUS: 'কুদ্দুস', FAZLU: 'ফজলু', HABIB: 'হাবিব চাচা'};

// ---------- the stall world ----------
type WorldProps = {f: number; frame: number; s: number; shot: string; cam: Cam; flash?: boolean};

const World: React.FC<WorldProps> = ({f, frame, s, shot, cam, flash}) => {
  const st = (k: string) => SHOTS[k][0];
  const inShot = (k: string) => s >= SHOTS[k][0] && s < SHOTS[k][1];
  const after = (k: string) => s >= SHOTS[k][0];

  // ---------- Mama ----------
  const nTalk = talkOf('NURU', f);
  let nExpr: PersonProps['expr'] = 'deadpan';
  let nLook: [number, number] = [-0.6, 0.4];
  let nLArm: Arm = [8, 8], nRArm: Arm = [30, 70];
  let nRHold: React.ReactNode = null;
  let nTilt = 0, nSweat = 0;
  const NX = POS.NURU.x, NY = POS.NURU.y;
  if (inShot('hide')) {
    nExpr = 'smug'; nLook = [1, 0.8];
    const k = prog(s, 0.05, 0.55);
    nRArm = ik(NURU, NX, NY, 1, {x: lerp(JAR.x - 120, JAR.x - 30, k), y: JAR.y - 14});
    nRHold = k < 0.98 ? <g transform="translate(10 26)"><Note500 s={0.95} rot={-8} /></g> : null;
  }
  if (inShot('empty') || inShot('shout')) { nExpr = 'angry'; nLook = inShot('empty') ? [1, 0.8] : [0, 0.2]; nRArm = [40, 110]; nLArm = [40, 110]; }
  if (inShot('shout')) { nRArm = [120, 40]; nTilt = rnd(Math.floor(f / 3)) * 1.5; }
  if (s >= st('s1') && s < st('crack')) { nExpr = 'annoyed'; nLook = [0, 0.4]; nLArm = [30, 120]; nRArm = [30, 120]; }
  if (inShot('crack') || inShot('colony')) {
    nExpr = 'smug'; nLook = [-1, 0.6];
    const tap = Math.max(0, Math.sin((s - st('crack')) * 14)) * (s < st('crack') + 1.2 ? 1 : 0);
    nLArm = ik(NURU, NX, NY, -1, {x: CRACK_W.x + 40, y: CRACK_W.y - 10 - tap * 18});
  }
  if (inShot('explain')) {
    nExpr = 'smug'; nLook = [1, 0.5];
    nRArm = ik(NURU, NX, NY, 1, {x: JAR.x - 8, y: JAR.y - 130 + Math.sin(f * 0.15) * 4});
  }
  if (inShot('mamaNose')) { nExpr = 'deadpan'; nLook = [0.8, 0.3]; nRArm = [150, 60]; }
  if (s >= st('lick') && s < st('glare')) { nExpr = 'smug'; nLook = [-0.5, 0.8]; }
  if (inShot('glare') || inShot('hop') || inShot('swear')) { nExpr = 'annoyed'; nLook = [-1, 0.5]; nLArm = [30, 120]; nRArm = [30, 120]; }
  if (inShot('glare')) nRArm = ik(NURU, NX, NY, 1, {x: NX + 150, y: 1160});
  if (s >= st('retrace') && s < st('oops')) {
    nExpr = s < st('drop') ? 'confused' : 'shocked';
    nLook = s < st('drop') ? [-0.7, 1] : [-0.3, 1];
  }
  if (inShot('drop')) {
    const u = s - st('drop');
    const grab = prog(u, 0.0, 0.35);
    const shake = u > 0.35 && u < 1.1 ? Math.sin(u * 40) * 22 : 0;
    nLArm = ik(NURU, NX, NY, -1, lerpPt({x: NX - 120, y: 1300}, {x: 520 + shake, y: 1080 + shake * 0.4}, grab));
    nTilt = shake * 0.08;
  }
  if (inShot('oops')) { nExpr = 'shy'; nLook = [0.3, 0.9]; nSweat = 1; nLArm = [20, 140]; nRArm = [20, 140]; }
  if (inShot('claim')) { nExpr = 'worried'; nLook = [-1, 0.6]; nSweat = 0.6; }
  if (inShot('sigh')) { nExpr = 'sad'; nLook = [-0.6, 0.5]; nTilt = -4; }
  if (s >= st('dance') && s < st('final')) { nExpr = s < st('pocket') + 1.4 ? 'sad' : 'smug'; nLook = [-1, 0.7]; }
  if (s >= st('pocket') + 1.4 && s < st('final')) nRArm = ik(NURU, NX, NY, 1, {x: 520, y: 1205});
  if (inShot('final') || inShot('end')) { nExpr = 'smug'; nLook = [-0.4, 0.2]; nRArm = [150, 60]; nLArm = [20, 90]; }

  // ---------- Kuddus ----------
  const kTalk = talkOf('KUDDUS', f);
  let kExpr: PersonProps['expr'] = 'worried';
  let kLook: [number, number] = [0.8, -0.2];
  let kL: Arm = [14, 30], kR: Arm = [14, 30];
  let kTilt = 0, kSweat = 0, kLean = 0, kSquash = 0;
  const KX = POS.KUDDUS.x, KY = POS.KUDDUS.y;
  const kMouth: Pt = {x: H.KUDDUS.x + 18, y: H.KUDDUS.y + KUDDUS.headR * 0.58};
  if (s < st('s4')) { kExpr = 'worried'; kLook = [0.8, -0.3]; }
  if (inShot('s4')) { kExpr = kTalk > 0.05 ? 'pleading' : 'worried'; kLook = [0.3, -0.4]; kSweat = 0.5; }
  if (s >= st('crack') && s < st('lick')) { kExpr = 'worried'; kLook = [1, -0.6]; }
  if (inShot('lick')) {
    const u = s - st('lick');
    kExpr = 'smug'; kLook = [-1, 0];
    const up = prog(u, 0.0, 0.25), down = prog(u, 0.8, 1.05);
    kR = ik(KUDDUS, KX, KY, 1, lerpPt({x: KX + 150, y: KY - 380}, kMouth, up * (1 - down)));
    kTilt = -6 * up * (1 - down);
  }
  if (s >= st('hands') && s < st('glare')) { kExpr = 'worried'; kLook = [1, 0.5]; }
  if (inShot('sweat')) { kExpr = 'worried'; kSweat = 1; kLook = [0.2, 1]; kTilt = rnd(Math.floor(f / 3)) * 1.2; }
  if (inShot('glare') || inShot('hop')) { kExpr = 'worried'; kSweat = 1; kLook = inShot('glare') ? [0.6, -0.3] : [1, 0]; }
  if (inShot('swear')) { kExpr = 'pleading'; kLook = [0.6, -0.4]; kL = [120, 60]; kR = [120, 60]; kSweat = 0.8; }
  if (s >= st('retrace') && s < st('claim')) { kExpr = s < st('drop') ? 'worried' : 'surprised'; kLook = [1, -0.5]; }
  if (inShot('oops')) { kExpr = 'smug'; }
  if (inShot('claim')) {
    kExpr = 'happy'; kLook = [0.8, -0.4];
    const up = prog(s, st('claim'), st('claim') + 0.3);
    kL = [lerp(14, 150, up), lerp(30, 20, up)]; kR = [lerp(14, 150, up), lerp(30, 20, up)];
    kLean = 4;
  }
  if (inShot('sigh')) { kExpr = 'happy'; kL = [150, 20]; kR = [150, 20]; }
  const dancing = s >= st('dance') && s < st('freeze');
  if (dancing) {
    const ph = (s - st('dance')) * 7;
    kExpr = s < st('flash') ? 'laugh' : 'happy';
    kL = [130 + Math.sin(ph) * 30, 40 + Math.sin(ph + 1) * 30];
    kR = [130 - Math.sin(ph) * 30, 40 - Math.sin(ph + 1) * 30];
    kTilt = Math.sin(ph) * 7;
    kSquash = Math.abs(Math.sin(ph)) * 0.04;
  }
  if (s >= st('freeze') && s < st('end')) { kExpr = 'shocked'; kL = [130, 40]; kR = [130, 70]; kTilt = 5; kSweat = 1; kLook = [0.6, 0.4]; }
  const pocketGone = s >= st('pocket') + 1.4;

  // ---------- Fazlu, Habib, Rahim ----------
  const fTalk = talkOf('FAZLU', f), hTalk = talkOf('HABIB', f);
  let fExpr: PersonProps['expr'] = 'neutral', fLook: [number, number] = [-1, -0.2], fR: Arm = [30, 100], fL: Arm = [20, 60];
  let hExpr: PersonProps['expr'] = 'deadpan', hLook: [number, number] = [-1, -0.2], hR: Arm = [30, 100];
  let rExpr: PersonProps['expr'] = 'worried', rLook: [number, number] = [-0.6, -0.4], rL: Arm = [20, 60], rR: Arm = [20, 60];
  if (inShot('s1')) { fExpr = 'smug'; fLook = [-0.6, -0.3]; fL = [60, 120]; }
  if (inShot('s2')) { hExpr = 'deadpan'; hLook = [-0.8, -0.3]; }
  if (inShot('s3')) { rExpr = 'worried'; rL = [70, 80]; rR = [70, 80]; rLook = [0, -0.2]; }
  if (inShot('nose')) { fExpr = 'confused'; fLook = [-0.8, -0.5]; fL = [80, 140]; }
  if (inShot('glare')) { fExpr = 'annoyed'; hExpr = 'annoyed'; rExpr = 'annoyed'; fLook = [-1, 0]; hLook = [-1, 0]; rLook = [-1, 0]; }
  const fStand = inShot('hop');
  if (fStand) { fExpr = 'shocked'; fL = [110, 70]; fR = [110, 70]; }
  if (s >= st('claim') && s < st('final')) { fExpr = 'laugh'; hExpr = 'smug'; rExpr = 'happy'; }
  if (s >= st('freeze')) { fExpr = 'shocked'; hExpr = 'surprised'; rExpr = 'surprised'; }
  const hopY = fStand ? -Math.abs(Math.sin((s - st('hop')) * 9)) * 70 : 0;

  // ---------- props state ----------
  const noteUnder = s >= 0.55 && s < SHOTS.dark[0] + 0.5;  // note sits under the jar until the dark
  const jarWobble = inShot('flash') ? Math.sin((s - st('flash')) * 30) * 10 : 0;
  const wiped = after('empty') && s < st('drop');
  const noteOnCounter = after('drop') && s - st('drop') > 0.9;
  const noteFall = inShot('drop') ? prog(s - st('drop'), 0.5, 0.9) : noteOnCounter ? 1 : 0;
  const bagFly = prog(s, st('pocket') + 1.4, st('pocket') + 1.9);
  const bagOut = s >= st('pocket') + 1.4 && !inShot('flash');

  const world = `translate(540 960) scale(${cam.z}) translate(${-cam.x} ${-cam.y})`;
  const showFG = !(inShot('hide') || inShot('empty') || inShot('crack') || inShot('climb') || inShot('drop'));
  const mamaHeadExtra = <Breath R={NURU.headR} f={frame} amt={nTalk} dir={-1} />;

  // climbing ants (world)
  const climbHead = inShot('climb') ? (s - st('climb')) * 120 : after('drop') ? 999 : 0;
  const legHead = inShot('pocket') ? (s - st('pocket')) * 260 : 0;

  return (
    <g transform={world}>
      <Sky tod={TOD} f={frame} />
      <Buildings tod={TOD} />
      <Ground tod={TOD} />
      <StallBack tod={TOD} f={frame} lampOn={LAMP} />
      <Person spec={NURU} x={NX} y={NY} frame={frame} expr={nExpr} talk={nTalk} look={nLook} lArm={nLArm} rArm={nRArm} rHold={nRHold} tilt={nTilt} sweat={nSweat} seed={3} noLegs headExtra={mamaHeadExtra} />
      {inShot('climb') || (inShot('drop') && s - st('drop') < 0.4) ? (
        <g>{(() => {
          const n = 16;
          return Array.from({length: n}).map((_, i) => {
            const d = climbHead - i * 28;
            if (d < 0 || d > CLIMB.len) return null;
            const q = at(CLIMB, d, 1.5, i);
            return <Ant key={i} x={q.x} y={q.y} deg={q.deg} f={frame + i * 5} s={0.45} seed={i} />;
          });
        })()}</g>
      ) : null}
      <Counter tod={TOD} f={frame} cups={false} ledger={false} steam={0.8} />
      {/* sugar jar + the note */}
      {noteUnder && <g transform={`translate(${JAR.x - 44} ${JAR.y - 4})`}><Note500 s={0.62} rot={-6} /></g>}
      <g transform={`translate(${JAR.x} ${JAR.y})`}><SugarJar s={0.82} wobble={jarWobble} level={after('dark') ? 0.5 : 0.7} /></g>
      {wiped && <path d={`M ${JAR.x - 130} ${JAR.y - 4} q 60 -8 120 0 q 60 8 140 -2`} stroke="#d9e6ea" strokeWidth={7} opacity={0.5} fill="none" strokeLinecap="round" />}
      {after('empty') && s < st('end') && <SugarGrains x={JAR.x - 70} y={JAR.y - 6} n={10} spread={40} s={0.9} />}
      {/* crack in the counter top */}
      <g transform={`translate(${CRACK_W.x} ${CRACK_W.y})`}>
        <path d="M -26 -2 L -12 -8 L 0 -3 L 12 -9 L 26 -2 L 12 3 L -12 3 Z" fill="#2a160c" stroke={INK} strokeWidth={2.5} />
      </g>
      {inShot('colony') || inShot('crack') ? null : null}
      {(noteFall > 0) && (() => {
        const x = lerp(505, 470, noteFall), y = lerp(1150, 1214, noteFall * noteFall);
        return <g transform={`translate(${x} ${y})`}><Note500 s={0.5} rot={lerp(-40, 6, noteFall)} sugar={1} /></g>;
      })()}
      {inShot('drop') && s - st('drop') > 0.35 && s - st('drop') < 1.4 && <SugarGrains x={510} y={1120 + (s - st('drop')) * 80} n={14} spread={40} s={0.8} />}
      {/* bench + seated customers */}
      {showFG && <Bench x={760} y={1700} w={600} />}
      {showFG && <Person spec={RAHIM} x={POS.RAHIM.x} y={POS.RAHIM.y} frame={frame} sit expr={rExpr} look={rLook} lArm={rL} rArm={rR} seed={11} tilt={inShot('s3') ? rnd(Math.floor(f / 2)) * 1.4 : 0} />}
      {showFG && !fStand && <Person spec={FAZLU} x={POS.FAZLU.x} y={POS.FAZLU.y} frame={frame} sit expr={fExpr} talk={fTalk} look={fLook} lArm={fL} rArm={fR} rHold={<GlassCup s={1} full={0.7} steam={0.5} f={frame} />} seed={5} />}
      {showFG && fStand && (
        <g>
          <Person spec={FAZLU} x={POS.FAZLU.x - 40} y={1890 + hopY} frame={frame} expr={fExpr} talk={fTalk} look={[-0.4, 0.8]} lArm={fL} rArm={fR} seed={5} squash={hopY < -5 ? 0 : 0.04} />
          {Array.from({length: 9}).map((_, i) => {
            const yy = 1890 + hopY - 40 - ((i * 47 + frame * 2) % 300);
            return <Ant key={i} x={POS.FAZLU.x - 40 + (i % 2 ? 30 : -30) + rnd(i) * 10} y={yy} deg={-90} f={frame + i * 9} s={0.42} seed={i} />;
          })}
        </g>
      )}
      {showFG && <Person spec={HABIB} x={POS.HABIB.x} y={POS.HABIB.y} frame={frame} sit expr={hExpr} talk={hTalk} look={hLook} lArm={[20, 60]} rArm={hR} rHold={<GlassCup s={1} full={0.6} steam={0.5} f={frame} />} seed={8} />}
      {/* Kuddus in front */}
      {showFG && !flash && (
        <Person spec={KUDDUS} x={KX} y={KY} frame={frame} expr={kExpr} talk={kTalk} look={kLook} lArm={kL} rArm={kR} tilt={kTilt} sweat={kSweat} lean={kLean} squash={kSquash} seed={1}
          bodyExtra={<ChadorPocket x={44} y={-352} bulge={pocketGone ? 0 : 1} />} />
      )}
      {inShot('pocket') && (
        <g>{Array.from({length: 14}).map((_, i) => {
          const d = legHead - i * 32;
          if (d < 0 || d > LEG.len) return null;
          const q = at(LEG, d, 1.5, i);
          return <Ant key={i} x={q.x} y={q.y} deg={q.deg} f={frame + i * 5} s={0.4} seed={i} />;
        })}</g>
      )}
      {bagOut && (() => {
        const x = lerp(KPOCKET.x, 520, bagFly), y = lerp(KPOCKET.y - 20, 1200, bagFly) - Math.sin(bagFly * Math.PI) * 260;
        return <g transform={`translate(${x} ${y})`}><Polythene s={0.7} rot={lerp(0, 380, bagFly)} spill={bagFly >= 1 ? 1 : 0} /></g>;
      })()}
      {bagOut && bagFly >= 1 && Array.from({length: 10}).map((_, i) => {
        const tt = s - st('pocket') - 1.9;
        const q = {x: 560 + i * 26 - tt * 20, y: 1214};
        return <Ant key={i} x={q.x} y={q.y} deg={180} f={frame + i * 3} s={0.3} seed={i} />;
      })}
      {/* flashback: Kuddus at the jar in the dark */}
      {flash && (() => {
        const u = s - st('flash');
        const px = 600, py = 1850;
        const tgt = {x: JAR.x - 20, y: JAR.y - 120};
        return (
          <g>
            <Person spec={KUDDUS} x={px} y={py} frame={frame} expr={u < 0.55 ? 'smug' : 'shocked'} look={[1, 0.6]} rArm={ik(KUDDUS, px, py, 1, tgt)} lArm={ik(KUDDUS, px, py, -1, {x: JAR.x - 90, y: JAR.y - 40})}
              lHold={<g transform="translate(0 30)"><Polythene s={0.6} /></g>} seed={1} />
            {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={JAR.x - 60 - i * 8} y={JAR.y - 120 + ((frame * 6 + i * 30) % 90)} width={6} height={6} fill="#fff" />)}
          </g>
        );
      })()}
      <LightOverlay tod={TOD} lampOn={LAMP} f={frame} vignette={0.25} />
    </g>
  );
};

// ---------- macro insert ----------
const Macro: React.FC<{f: number; frame: number; s: number; shot: string}> = ({f, frame, s, shot}) => {
  const u = s - SHOTS[shot][0];
  const handsOn = shot === 'scout' || shot === 'wipe' || shot === 'retrace' || shot === 'hands';
  const dropAt: Record<string, number> = {RAHIM: 0.1, HABIB: 0.45, FAZLU: 0.8, KUDDUS: 1.2};
  const ants: React.ReactNode[] = [];
  let trail: React.ReactNode = null;
  let extra: React.ReactNode = null;
  let kuddusHand: {x: number; y: number; finger: number} | null = null;

  if (shot === 'colony') {
    ants.push(<AntColumn key="c" path={PATH0} head={u * 300 + 60} n={14} gap={105} f={frame} s={1.25} />);
  }
  if (shot === 'scout' || shot === 'wipe') {
    const t = shot === 'scout' ? u : u + (SHOTS.wipe[0] - SHOTS.scout[0]);
    // 0-2 s: scout runs to the pocket; 2-2.5 sniff; 2.5-4.3 back to the crack laying scent; then the column
    const L = PATH1.len;
    let scout: {d: number; back: boolean} | null = null;
    if (t < 2.0) scout = {d: (t / 2.0) * L, back: false};
    else if (t < 2.5) scout = {d: L, back: false};
    else if (t < 4.3) scout = {d: L * (1 - (t - 2.5) / 1.8), back: true};
    const laid = t < 2.5 ? 0 : t < 4.3 ? L * ((t - 2.5) / 1.8) : L;
    const wipeT = SHOTS.wipe[0] - SHOTS.scout[0] + 0.55;
    const cut = t >= wipeT ? CUT1 : null;
    trail = <Trail path={PATH1} upto={L} from={L - laid} f={frame} cut={cut} />;
    if (scout) {
      const q = at(PATH1, scout.d, 4, 3);
      const sniff = t >= 2.0 && t < 2.5 ? Math.sin(t * 40) * 8 : 0;
      ants.push(<Ant key="sc" x={q.x} y={q.y} deg={q.deg + (scout.back ? 180 : 0) + sniff} f={frame} s={1.4} seed={2} />);
    }
    if (t >= 4.3) {
      const headD = (t - 4.3) * 150;
      for (let i = 0; i < 18; i++) {
        let d = headD - i * 105;
        if (d < 0) continue;
        if (cut && d > CUT1[0] - 40) d = Math.min(d, CUT1[0] - 40 + rnd(i) * 30);       // they stop at the gap
        const q = at(PATH1, d, 5, i);
        let x = q.x, y = q.y, deg = q.deg;
        if (cut) {
          const sc = clamp((t - wipeT) * 1.2, 0, 1);
          x += rnd(i * 3 + 1) * 120 * sc; y += rnd(i * 5 + 2) * 70 * sc;
          deg += rnd(i) * 180 * sc + Math.sin(frame * 0.3 + i) * 30 * sc;
        }
        ants.push(<Ant key={`a${i}`} x={x} y={y} deg={deg} f={frame + i * 7} s={1.25} seed={i} />);
      }
    }
    if (shot === 'scout' && u > 1.6 && u < 5.0) extra = <Label f={(u - 2.6) * 60} x={720} y={760} text="গন্ধের রাস্তা" />;
    if (shot === 'scout' && u > SHOTS.scout[1] - SHOTS.scout[0] - 1.9 - 0.01 && s >= 42.3) extra = <MapPin x={300} y={940} k={clamp((s - 42.3) * 5, 0, 1)} />;
    if (shot === 'wipe') {
      const k = prog(u, 0.15, 0.55);
      const back = prog(u, 1.0, 1.5);
      const fy = 1050;
      kuddusHand = {x: lerp(HANDS[0].x, lerp(250, 430, k), 1 - back) , y: lerp(HAND_Y, fy + 144, (k > 0 ? 1 : prog(u, 0, 0.15)) * (1 - back)), finger: 1 - back};
    }
  }
  if (shot === 'retrace') {
    const L = PATH2.len;
    const laid = clamp((u - 0.3) * 1600, 0, L);
    trail = <Trail path={PATH2} upto={laid} f={frame} />;
    if (u < 1.9) {
      const q = at(PATH2, u * 1500, 4, 1);
      ants.push(<Ant key="sc" x={q.x} y={q.y} deg={q.deg} f={frame} s={1.4} seed={4} />);
    }
    if (u > 1.0) ants.push(<AntColumn key="c2" path={PATH2} head={(u - 1.0) * 820} n={26} gap={105} f={frame} s={1.25} />);
  }
  if (shot === 'end') {
    const L = PATH_END.len;
    const hd = 160 + u * 210;
    ants.push(<AntColumn key="e" path={PATH_END} head={hd} n={12} gap={95} f={frame} s={1.25} />);
    const q = at(PATH_END, hd - 120, 2, 0);
    extra = <g transform={`translate(${q.x} ${q.y - 30}) rotate(${Math.sin(frame * 0.2) * 4})`}><Polythene s={1.5} /></g>;
  }

  return (
    <g>
      <Wood dark={shot === 'end' ? 0.1 : 0} />
      <Crack />
      {shot === 'antenna' ? (
        <g>
          <rect width={1080} height={1920} fill="#b98450" />
          <GiantAntHead f={frame} />
        </g>
      ) : (
        <g>
          {(handsOn || shot === 'end') && shot !== 'end' && <ChadorCorner bulge={1} />}
          {shot === 'end' && <ChadorCorner bulge={0} />}
          {trail}
          {ants}
          {handsOn && HANDS.map((h) => {
            const drop = shot === 'hands' ? easeOut(clamp((u - dropAt[h.who]) / 0.18, 0, 1)) : 1;
            if (h.who === 'KUDDUS' && kuddusHand) return <Hand key={h.who} x={kuddusHand.x} y={kuddusHand.y} sleeve={h.sleeve} accent={h.accent} skin={h.skin} finger={kuddusHand.finger} stripes />;
            return <Hand key={h.who} x={h.x} y={HAND_Y} sleeve={h.sleeve} accent={h.accent} skin={h.skin} drop={drop} stripes={h.who === 'KUDDUS'} />;
          })}
          {extra}
        </g>
      )}
    </g>
  );
};

// ---------- overlays ----------
const Countdown: React.FC<{u: number}> = ({u}) => {
  const n = Math.max(1, 10 - Math.floor(u / (1.65 / 10)));
  const BN = '০১২৩৪৫৬৭৮৯';
  const txt = String(n).split('').map((c) => BN[Number(c)]).join('');
  return <div style={{position: 'absolute', top: 120, right: 70, fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: 80, color: '#e2483c', opacity: 0.9}}>{txt}</div>;
};

const EndCard: React.FC<{u: number}> = ({u}) => {
  const k = pop(u * 60, 10, 14), k2 = pop(u * 60, 30, 14);
  const st: React.CSSProperties = {fontFamily: FONT_DISPLAY, fontWeight: 800, WebkitTextStroke: `12px ${INK}`, paintOrder: 'stroke fill', textAlign: 'center', lineHeight: 1.12, filter: 'drop-shadow(0 8px 0 rgba(0,0,0,0.4))'};
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 150, width: 1080, transform: `scale(${k})`, ...st, fontSize: 84, color: '#ffffff'}}>বাসায় পিঁপড়ার সারির ওপর<br />আঙুল দিয়ে দাগ টেনে দেখুন!</div>
      <div style={{position: 'absolute', top: 420, width: 1080, transform: `scale(${k2})`, ...st, fontSize: 96, color: '#f6c638'}}>কী হয়? কমেন্টে বলুন 👇</div>
    </AbsoluteFill>
  );
};

// ---------- composition ----------
export const Pipra: React.FC<{at?: number; thumb?: boolean}> = ({at: atFrame, thumb = false}) => {
  const cur = useCurrentFrame();
  const frame = atFrame ?? cur;
  const f = frame;
  const s = f / 60;
  const shot = shotAt(s);
  const [a, b] = SHOTS[shot];
  const u = clamp((s - a) / (b - a), 0, 1);
  const macro = MACRO.has(shot);
  const cam = camFor(shot, u);
  // impact shake on cuts that land hard
  const shake = (shot === 'empty' && s - a < 0.2) || (shot === 'shout' && s - a < 0.25) ? rnd(f) * 10 : 0;
  const cs = {...cam, x: cam.x + shake};

  // bubbles
  const bubbles = LINES.map((l, i) => {
    if (!lineActive(l, f)) return null;
    const start = T(l.at);
    const sp = SPEC[l.who];
    const hp = H[l.who];
    const sx = 540 + cs.z * (hp.x - cs.x), sy = 960 + cs.z * (hp.y + sp.headR * 0.55 - cs.y);
    const len = l.text.length;
    const size = len > 50 ? 48 : 54;
    const w = len > 28 ? 860 : len > 14 ? 640 : 460;
    const lines = Math.ceil(len / (w / (size * 0.62)));
    const bh = lines * size * 1.28 + 50;
    let x = clamp(sx - w / 2, 40, 1040 - w);
    let y = 130;
    let tx = sx, ty = sy;
    let name: string | undefined;
    const onScreen = !macro && sx > 0 && sx < 1080 && sy > 0 && sy < 1920;
    if (!onScreen) {
      name = NAME[l.who];
      x = (1080 - w) / 2;
      if (macro && l.who === 'NURU') { y = 170; tx = 540; ty = -120; }
      else if (macro) { y = 300; tx = l.who === 'FAZLU' ? 420 : 175; ty = 2100; y = 1000 - bh; }
      else { tx = clamp(sx, 60, 1020); ty = sy < 0 ? -100 : 2050; y = sy < 0 ? 150 : 1500 - bh; }
    } else {
      // above the head when there is room, else below it
      const headTop = sy - sp.headR * cs.z * 1.6;
      if (headTop - bh - 40 > 110) y = Math.max(120, headTop - bh - 40);
      else y = Math.min(1880 - bh, sy + sp.headR * cs.z * 0.9 + 80);
      if (y < sy && y + bh > sy - 60) y = 120;
      if (y < sy) ty = Math.max(y + bh + 30, sy - sp.headR * cs.z * 1.5);
    }
    return <Bubble key={i} x={x} y={y} w={w} tx={tx} ty={ty} text={l.text} f={f} start={start} size={size} name={name} />;
  });

  const dark = shot === 'dark';
  const flash = shot === 'flash';

  return (
    <AbsoluteFill style={{background: '#120d0b'}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute'}}>
        <SetDefs tod={TOD} />
        <defs>
          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={9} /></filter>
          <linearGradient id="mamaSide" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#2b1a10" stopOpacity="0.75" />
            <stop offset="1" stopColor="#2b1a10" stopOpacity="0" />
          </linearGradient>
        </defs>
        {macro ? <Macro f={f} frame={frame} s={s} shot={shot} /> : !dark && <World f={f} frame={frame} s={s} shot={shot} cam={cs} flash={flash} />}
        {flash && <rect width={1080} height={1920} fill="#1d3a7a" opacity={0.55} style={{mixBlendMode: 'multiply'}} />}
        {flash && <rect width={1080} height={1920} fill="#0a1636" opacity={0.25} />}
      </svg>
      {flash && <div style={{position: 'absolute', inset: 0, boxShadow: 'inset 0 0 220px 80px rgba(5,10,30,0.9)'}} />}
      {flash && <SoundWord f={(s - 86.95) * 60} x={540} y={420} text="উফ!" color="#9fd2ff" size={150} rot={-8} life={36} />}
      {flash && <div style={{position: 'absolute', top: 90, left: 60, fontFamily: FONT, fontWeight: 700, fontSize: 44, color: '#cfe3ff', opacity: 0.9}}>১০ সেকেন্ড আগে...</div>}

      {dark && (
        <AbsoluteFill style={{background: '#000'}}>
          <Countdown u={s - SHOTS.dark[0]} />
          <div style={{position: 'absolute', top: 120, left: 70, fontFamily: FONT, fontWeight: 700, fontSize: 52, color: '#e2483c', opacity: 0.9}}>লোডশেডিং!</div>
          <SoundWord f={(s - 0.85) * 60} x={330} y={620} text="খসখস" size={92} rot={-8} life={34} />
          <SoundWord f={(s - 1.08) * 60} x={720} y={860} text="ঠকঠক!" size={100} rot={6} life={32} />
          <SoundWord f={(s - 1.3) * 60} x={420} y={1120} text="উফ!" color="#f6c638" size={130} rot={-4} life={36} />
          <SoundWord f={(s - 1.8) * 60} x={680} y={1380} text="ঘষঘষ" size={92} rot={5} life={34} />
        </AbsoluteFill>
      )}
      {shot === 'hide' && <Label f={(s - 0.05) * 60} x={540} y={230} text="৫০০ টাকা, চিনির নিচে" size={64} />}
      {(shot === 'empty' || shot === 'shout') && <BigTitle f={(s - SHOTS.empty[0]) * 60} a="১০ সেকেন্ডে" b="৫০০ টাকা উধাও!" top={shot === 'shout' ? 1440 : 150} />}
      {shot === 's1' && <NameTag f={(s - a) * 60} n="১" name="ফজলু" color="#c79c1c" />}
      {shot === 's2' && <NameTag f={(s - a) * 60} n="২" name="হাবিব চাচা" color="#6d7068" />}
      {shot === 's3' && <NameTag f={(s - a) * 60} n="৩" name="রহিম রিকশাওয়ালা" color="#8a7a52" />}
      {shot === 's4' && <NameTag f={(s - a) * 60} n="৪" name="কুদ্দুস" color="#a8423b" />}
      {shot === 'antenna' && <Label f={(s - a - 0.2) * 60} x={540} y={1560} text="শুঁড় = নাক 👃" size={64} />}
      {shot === 'lick' && <Label f={(s - a - 0.3) * 60} x={540} y={1540} text="চুপিচুপি..." bg="#e2e8ee" size={52} rot={3} />}
      {!thumb && bubbles}
      {shot === 'end' && <EndCard u={s - a} />}
    </AbsoluteFill>
  );
};

export const PIPRA_TOTAL = TOTAL;
