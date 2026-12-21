import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Person, PersonProps, Arm} from './characters/Person';
import {INK, Spec, SALMA, MITA, GENT} from './characters/specs';
import {FAZLU, HABIB, NURU} from './characters/kuddus';
import {SetDefs, Sky, Buildings, Ground, StallBack, Counter, Bench, LightOverlay, GlassCup} from './set/Stall';
import {HeightPost, Ruler, Chalk, Van, PhoneBio, PhoneVoice, SpineGraphic, Astronaut, Fog, Sticker, BigText, jitter} from './set/LombaProps';
import {clamp, prog, lerp, rnd, easeOut, pop, easeInOut} from './lib/anim';
import {FONT, FONT_DISPLAY, loadFonts} from './ui/fonts';
import {LINES, SHOTS, T, talkOf, lineActive, shotAt, GRAPHIC, DAWN, TOTAL, Who} from './timelineLomba';

loadFonts();

// ---------- cast ----------
const NUSRAT: Spec = SALMA;
const BRIDE: Spec = {...MITA, id: 'BR', topColor: '#c8202e', topShade: '#9e1622', topAccent: '#e8b84a', bottomColor: '#c8202e', bottomAccent: '#e8b84a'};
const UNCLE: Spec = {...GENT, id: 'UN'};
const SPEC: Record<Who, Spec> = {NURU, FAZLU, HABIB, NUSRAT, UNCLE, AMMA: NUSRAT};
const NAME: Record<Who, string> = {NURU: 'নুরু মামা', FAZLU: 'ফজলু', HABIB: 'হাবিব চাচা', NUSRAT: 'নুসরাত', UNCLE: 'পাত্রীর মামা', AMMA: 'আম্মা'};

// ---------- layout (world) ----------
const GY = 1885;                  // ground line where people stand
const POST = {x: 420, y0: 760, y1: 1905};
const SPOT = 565;                 // where the measured person stands, right of the post
const MAMA_X = 205;
const BENCH = {x: 915, y: 1700};
const sitY = (s: Spec) => 1674 + 0.24 * s.H;
const top = (s: Spec) => GY - s.H + 4;                 // chalk height for a standing person (head top)
const FAZ_NOW = top(FAZLU), FAZ_AM = FAZ_NOW - 36;     // "এক আঙুল" difference, exaggerated for the eye
const HAB_NOW = top(HABIB), HAB_AM = HAB_NOW - 36;
const NUR_NOW = top(NURU), NUR_AM = NUR_NOW - 36;

type Cam = {x: number; y: number; z: number};
const lerpCam = (a: Cam, b: Cam, t: number): Cam => ({x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), z: Math.exp(lerp(Math.log(a.z), Math.log(b.z), t))});
const WIDE: Cam = {x: 560, y: 1230, z: 1.18};

// ---------- IK (from Ep1) ----------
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

// ---------- per-frame scene state ----------
type P = {spec: Spec; x: number; y: number; sit?: boolean; expr: PersonProps['expr']; look: [number, number]; lArm: Arm; rArm: Arm; talk: number; lHold?: React.ReactNode; rHold?: React.ReactNode; tilt?: number; sweat?: number; blush?: number; squash?: number; lying?: 1 | -1; scale?: number};

const scene = (f: number, s: number, shot: string) => {
  const st = (k: string) => SHOTS[k][0];
  const u = s - st(shot);
  const people: Record<string, P | null> = {};
  const marks: {y: number; label?: string; k?: number; color?: string; side?: 1 | -1}[] = [];
  let ruler: {x1: number; x2: number; y: number} | null = null;
  let cam: Cam = WIDE;
  let vanA: {x: number; bump: number} | null = null, vanB: {x: number} | null = null;
  const dawn = DAWN.has(shot);

  // defaults (evening, day 1)
  const fT = talkOf('FAZLU', f), nT = talkOf('NURU', f), hT = talkOf('HABIB', f), sT = talkOf('NUSRAT', f), uT = talkOf('UNCLE', f);
  people.NURU = {spec: NURU, x: MAMA_X, y: GY, expr: 'deadpan', look: [1, 0.2], lArm: [10, 20], rArm: [30, 80], talk: nT, rHold: <g transform="translate(0 26)"><Chalk /></g>};
  people.FAZLU = {spec: FAZLU, x: SPOT, y: GY, expr: 'worried', look: [-0.8, 0], lArm: [12, 20], rArm: [12, 20], talk: fT};
  people.HABIB = {spec: HABIB, x: BENCH.x, y: sitY(HABIB), sit: true, expr: 'deadpan', look: [-1, 0], lArm: [20, 60], rArm: [30, 100], talk: hT, rHold: <GlassCup s={1} full={0.6} steam={0.5} f={f} />};
  people.NUSRAT = null;
  if (!dawn) {
    marks.push({y: FAZ_AM, label: 'ফজলু সকাল', side: 1}, {y: FAZ_NOW});
  }

  const mamaMarks = (y: number) => ik(NURU, MAMA_X, GY, 1, {x: POST.x - 6, y: y + 4});
  if (shot === 'hook') {
    cam = lerpCam({x: 450, y: FAZ_NOW + 150, z: 2.2}, {x: 450, y: FAZ_NOW + 160, z: 2.0}, easeOut(u / 2.9));
    people.FAZLU = {...people.FAZLU!, expr: 'shocked', look: [-1, -0.6], squash: 0};
    ruler = {x1: POST.x, x2: SPOT + 40, y: FAZ_NOW};
  }
  if (shot === 'mama') {
    cam = lerpCam({x: 380, y: 1260, z: 1.9}, {x: 390, y: 1250, z: 2.0}, u / 2);
    people.NURU = {...people.NURU!, look: [1, -0.3], rArm: mamaMarks(FAZ_NOW + Math.sin(u * 20) * 3)};
    ruler = {x1: POST.x, x2: SPOT + 40, y: FAZ_NOW};
  }
  if (shot === 'marks') {
    cam = lerpCam({x: 480, y: 1150, z: 2.3}, {x: 480, y: 1140, z: 2.4}, u / 3.9);
    const up = u < 1.6;
    people.FAZLU = {...people.FAZLU!, expr: 'annoyed', look: [-1, up ? -0.8 : -0.4], lArm: ik(FAZLU, SPOT, GY, -1, {x: POST.x + 22, y: up ? FAZ_AM : FAZ_NOW})};
  }
  if (shot === 'accuse') {
    cam = lerpCam({x: 740, y: 1380, z: 1.5}, {x: 760, y: 1390, z: 1.6}, u / 3.5);
    people.FAZLU = {...people.FAZLU!, expr: 'angry', look: [1, 0.3], rArm: [100, 10]};
    people.HABIB = {...people.HABIB!, expr: u < 0.4 ? 'deadpan' : 'surprised', look: [-1, -0.2], rHold: <g><GlassCup s={1} full={0.6} steam={0.5} f={f} />{u > 0.3 && u < 1.0 && <rect x={-8} y={-60 + (u - 0.3) * 80} width={16} height={8} fill="#d9a35a" stroke={INK} strokeWidth={2} />}</g>};
  }
  if (shot === 'measH') {
    cam = lerpCam({x: 450, y: 1250, z: 1.85}, {x: 450, y: 1240, z: 1.95}, u / 2.3);
    people.HABIB = {spec: HABIB, x: SPOT, y: GY, expr: u < 1.0 ? 'deadpan' : 'surprised', look: [-1, -0.7], lArm: [12, 20], rArm: [12, 20], talk: hT};
    people.FAZLU = {...people.FAZLU!, x: 760, expr: 'worried', look: [-1, 0]};
    marks.push({y: HAB_AM, label: 'চাচা সকাল', side: 1}, {y: HAB_NOW, k: clamp(u / 0.8, 0, 1)});
    people.NURU = {...people.NURU!, rArm: mamaMarks(HAB_NOW)};
    ruler = {x1: POST.x, x2: SPOT + 40, y: HAB_NOW};
  }
  if (shot === 'measN') {
    cam = lerpCam({x: 470, y: 1230, z: 1.85}, {x: 470, y: 1225, z: 1.95}, u / 2.3);
    people.NURU = {spec: NURU, x: SPOT, y: GY, expr: u < 1.0 ? 'deadpan' : 'surprised', look: [-1, -0.8], lArm: ik(NURU, SPOT, GY, -1, {x: POST.x + 4, y: NUR_NOW + 4}), rArm: [10, 20], talk: nT};
    people.FAZLU = {...people.FAZLU!, x: 760, expr: 'worried', look: [-1, -0.3]};
    marks.push({y: NUR_AM, label: 'মামা সকাল', side: 1}, {y: NUR_NOW, k: clamp(u / 0.8, 0, 1)});
    ruler = {x1: POST.x, x2: SPOT + 40, y: NUR_NOW};
  }
  if (shot === 'thief') {
    cam = lerpCam({x: SPOT, y: 1230, z: 2.2}, {x: SPOT, y: 1220, z: 2.4}, u / 2);
    const dart = Math.sin(u * 9) > 0 ? 1 : -1;
    people.FAZLU = {...people.FAZLU!, expr: 'shocked', look: [dart, 0.1], lArm: [40, 90], rArm: [40, 90], sweat: 1};
  }
  if (s >= st('nus') && s < st('van')) {
    people.NUSRAT = {spec: NUSRAT, x: lerp(1150, 790, easeOut(clamp((s - st('nus')) / 1.0, 0, 1))), y: GY, expr: 'laugh', look: [-1, 0], lArm: [12, 20], rArm: [30, 110], talk: sT};
  }
  if (shot === 'nus') cam = lerpCam({x: 690, y: 1250, z: 1.5}, {x: 700, y: 1240, z: 1.55}, u / 1.3);
  if (shot === 'tosh') {
    cam = lerpCam({x: SPOT + 40, y: 1260, z: 2.1}, {x: SPOT + 40, y: 1250, z: 2.25}, u / 3.2);
    people.FAZLU = {...people.FAZLU!, expr: 'confused', look: [0.5, 0.2], rArm: [70, 150 + Math.sin(u * 14) * 15], lArm: [70, 150 - Math.sin(u * 14) * 15]};
    people.NUSRAT = {...people.NUSRAT!, expr: 'laugh'};
  }
  if (shot === 'space') {
    cam = lerpCam({x: SPOT, y: 1200, z: 2.6}, {x: SPOT, y: 1190, z: 2.9}, u / 1.4);
    people.FAZLU = {...people.FAZLU!, expr: 'happy', look: [0.2, -1], lArm: [100, 40], rArm: [100, 40], blush: 0.6};
  }
  if (shot === 'mamaNo') {
    cam = lerpCam({x: MAMA_X + 60, y: 1250, z: 2.1}, {x: MAMA_X + 60, y: 1240, z: 2.2}, u / 2.1);
    people.NURU = {...people.NURU!, look: [1, 0.6], rHold: <GlassCup s={1.1} full={0} />, rArm: [40, 110], lArm: [50 + Math.sin(u * 10) * 12, 120]};
  }
  if (shot === 'plan') {
    cam = lerpCam({x: SPOT, y: 1250, z: 2.0}, {x: SPOT, y: 1240, z: 2.2}, u / 3.2);
    people.FAZLU = {...people.FAZLU!, expr: 'smug', look: [-0.6, -0.4], rArm: [150, 10], lArm: [20, 40]};
  }

  // ---------- dawn: vans ----------
  if (dawn) {
    marks.push({y: FAZ_AM, label: '৫ ফুট ৪', side: -1, color: '#f6c638', k: shot === 'meas2' ? clamp((u - 1.6) / 0.5, 0, 1) : 1});
    people.NURU = {...people.NURU!, expr: 'deadpan', look: [1, 0.2]};
    people.HABIB = null; people.NUSRAT = null;
  }
  if (shot === 'van') {
    people.FAZLU = null;
    const vx = lerp(-250, 420, easeInOut(clamp(u / 3.4, 0, 1)));
    cam = {x: vx + 60, y: 1420, z: 1.15};
    const bump = u > 1.5 && u < 1.9 ? Math.sin((u - 1.5) / 0.4 * Math.PI) * 40 : 0;
    vanA = {x: vx, bump};
    people.NURU = null;
  }
  if (shot === 'meas2') {
    cam = lerpCam({x: 470, y: 1200, z: 2.0}, {x: 470, y: 1150, z: 2.3}, u / 3.4);
    people.FAZLU = {...people.FAZLU!, y: GY - 24 * 0, expr: u < 2.3 ? 'worried' : 'laugh', look: [-1, -0.8], lArm: u < 2.3 ? [12, 20] : [150, 20], rArm: u < 2.3 ? [12, 20] : [150, 20]};
    people.NURU = {...people.NURU!, rArm: mamaMarks(FAZ_AM)};
    ruler = {x1: POST.x, x2: SPOT + 40, y: FAZ_AM};
  }
  if (shot === 'bride' || shot === 'both' || shot === 'final' || shot === 'cta' || shot === 'recall') {
    people.FAZLU = {...people.FAZLU!, expr: 'surprised', look: [1, 0], lArm: [12, 20], rArm: [12, 20]};
    const arrive = shot === 'bride' ? easeOut(clamp(u / 2.2, 0, 1)) : 1;
    vanB = {x: lerp(1900, shot === 'bride' ? 980 : 1000, arrive)};
    if (shot === 'bride') cam = lerpCam({x: 780, y: 1420, z: 0.95}, {x: 800, y: 1420, z: 1.0}, u / 5.5);
  }
  if (shot === 'both' || shot === 'final' || shot === 'cta') {
    people.FAZLU = null;
    vanA = {x: 300, bump: 0};
  }
  if (shot === 'both') cam = lerpCam({x: 650, y: 1560, z: 1.3}, {x: 650, y: 1600, z: 1.5}, u / 2.3);
  if (shot === 'final') {
    cam = lerpCam({x: MAMA_X + 60, y: 1240, z: 2.0}, {x: MAMA_X + 60, y: 1230, z: 2.3}, u / 4.3);
    people.NURU = {...people.NURU!, look: [1, 0.2], rHold: null, rArm: [20, 40]};
  }
  if (shot === 'cta') {
    cam = lerpCam({x: 470, y: FAZ_NOW + 260, z: 2.0}, {x: 470, y: FAZ_NOW + 260, z: 1.9}, u / 4.6);
    marks.length = 0;
    marks.push({y: FAZ_AM, label: 'ফজলু', side: 1}, {y: FAZ_NOW}, {y: top(BRIDE) - 24, label: 'ভাবী', side: -1, color: '#ffd0d6'}, {y: top(BRIDE)});
  }
  return {people, marks, ruler, cam, vanA, vanB, dawn};
};

// ---------- the world ----------
const World: React.FC<{f: number; s: number; shot: string; S: ReturnType<typeof scene>}> = ({f, s, shot, S}) => {
  const {cam, people, marks, ruler, dawn} = S;
  const tod = dawn ? 0.08 : 1.15;
  const world = `translate(540 960) scale(${cam.z}) translate(${-cam.x} ${-cam.y})`;
  const person = (key: string, p: P | null) => p && (
    <Person key={key} spec={p.spec} x={p.x} y={p.y} frame={f} sit={p.sit} expr={p.expr} talk={p.talk} look={p.look} lArm={p.lArm} rArm={p.rArm} lHold={p.lHold} rHold={p.rHold}
      tilt={p.tilt} sweat={p.sweat} blush={p.blush} squash={p.squash} seed={key.length * 3} />
  );
  // vans: Habib pedals A (Fazlu lying), the uncle pedals B (bride lying)
  const lying = (spec: Spec, look: [number, number], expr: PersonProps['expr'], talk: number, blush = 0) => (
    <g transform="translate(-520 -150) scale(0.84) translate(0 -140) rotate(90)">
      <Person spec={spec} x={0} y={0} frame={f} expr={expr} look={look} talk={talk} lArm={[10, 10]} rArm={[10, 10]} blush={blush} seed={7} />
    </g>
  );
  const rider = (spec: Spec, talk: number, expr: PersonProps['expr']) => (
    <Person spec={spec} x={300} y={-262 + 0.24 * spec.H + 6} frame={f} sit expr={expr} talk={talk} look={[1, 0]} lArm={[70, 60]} rArm={[70, 60]} seed={4} />
  );
  const lookEachOther = shot === 'both' || shot === 'final' || shot === 'cta';
  const fazLying = lying(FAZLU, lookEachOther ? [1, -0.4] : [-0.2, -1], lookEachOther ? 'shy' : shot === 'van' ? 'shocked' : 'smug', talkOf('FAZLU', f), lookEachOther ? 0.8 : 0);
  const fazCool = shot === 'van' ? (
    <g transform="translate(-520 -150) scale(0.84) translate(0 -140) rotate(90)">
      {/* sunglasses + thumbs-up drawn in the lying frame */}
      <rect x={-60} y={-FAZLU.H + FAZLU.headR - 20} width={120} height={32} rx={14} fill="#111" />
    </g>
  ) : null;
  const brideLying = lying(BRIDE, lookEachOther ? [1, -0.4] : [0, -1], lookEachOther ? 'shy' : 'neutral', 0, lookEachOther ? 0.8 : 0);
  return (
    <g transform={world}>
      <Sky tod={tod} f={f} />
      <Buildings tod={tod} />
      <Ground tod={tod} />
      <StallBack tod={tod} f={f} lampOn={dawn ? 0.5 : 0} />
      <Counter tod={tod} f={f} cups ledger steam={dawn ? 1.4 : 0.8} />
      {people.HABIB?.sit && <Bench x={BENCH.x} y={BENCH.y} w={330} />}
      {people.HABIB?.sit && person('HABIB', people.HABIB)}
      <HeightPost x={POST.x} y0={POST.y0} y1={POST.y1} marks={marks} />
      {person('NUSRAT', people.NUSRAT)}
      {person('NURU', people.NURU)}
      {people.HABIB && !people.HABIB.sit && person('HABIB', people.HABIB)}
      {person('FAZLU', people.FAZLU)}
      {ruler && <Ruler x1={ruler.x1} x2={ruler.x2} y={ruler.y} />}
      {S.vanA && (
        <Van x={S.vanA.x} y={GY + 10} f={shot === 'van' ? f : 0} bump={S.vanA.bump}
          rider={shot === 'van' ? rider(HABIB, 0, 'worried') : null}
          cargo={<g>{fazLying}{fazCool}</g>} />
      )}
      {S.vanB && (
        <Van x={S.vanB.x} y={GY + 10} f={shot === 'bride' && s - SHOTS.bride[0] < 2.2 ? f : 0} dir={-1}
          rider={shot === 'bride' ? <g transform="scale(-1 1)">{rider(UNCLE, talkOf('UNCLE', f), 'smug')}</g> : null}
          cargo={<g transform="scale(-1 1)">{brideLying}</g>} />
      )}
      <LightOverlay tod={tod} lampOn={dawn ? 0.15 : 0} f={f} vignette={0.2} />
    </g>
  );
};

// ---------- composition ----------
export const Lomba: React.FC<{at?: number; thumb?: boolean; camOverride?: {x: number; y: number; z: number}}> = ({at: atFrame, thumb = false, camOverride}) => {
  const cur = useCurrentFrame();
  const f = atFrame ?? cur;
  const s = f / 60;
  const shot = shotAt(s);
  const [a, b] = SHOTS[shot];
  const u = s - a;
  const graphic = GRAPHIC.has(shot);
  const S = scene(f, s, shot);
  if (camOverride) S.cam = camOverride;
  const cam = S.cam;

  // head positions on screen for bubble tails
  const headOf = (who: Who): {x: number; y: number; R: number} | null => {
    const sp = SPEC[who];
    let wx: number, wy: number;
    const p = S.people[who];
    if (p) { wx = p.x; wy = p.y - sp.H + sp.headR + (p.sit ? 0.17 * sp.H : 0); }
    else if (who === 'FAZLU' && S.vanA) { wx = S.vanA.x - 520 + 0.84 * (sp.H - sp.headR); wy = GY + 10 - 150 - 0.84 * 140 - S.vanA.bump; }
    else if (who === 'UNCLE' && S.vanB) { wx = S.vanB.x - 300; wy = GY + 10 - 262 + 0.24 * sp.H + 6 - sp.H + sp.headR + 0.17 * sp.H; }
    else return null;
    return {x: 540 + cam.z * (wx - cam.x), y: 960 + cam.z * (wy - cam.y), R: sp.headR * cam.z};
  };

  const bubbles = thumb ? null : LINES.map((l, i) => {
    if (!lineActive(l, f)) return null;
    const len = l.text.length;
    const size = len > 50 ? 48 : 54;
    const w = len > 28 ? 860 : len > 14 ? 640 : 460;
    const lines = Math.ceil(len / (w / (size * 0.62)));
    const bh = lines * size * 1.28 + 50;
    const h = graphic ? null : headOf(l.who);
    let x = (1080 - w) / 2, y = 130, tx = 540, ty = 2100, name: string | undefined;
    if (h && h.x > 0 && h.x < 1080 && h.y > 0 && h.y < 1920) {
      x = clamp(h.x - w / 2, 40, 1040 - w);
      tx = h.x;
      const headTop = h.y - h.R * 1.1;
      if (headTop - bh - 60 > 110) { y = Math.max(120, headTop - bh - 60); ty = headTop - 10; }
      else { y = 120; ty = Math.max(y + bh + 30, headTop - 10); }
    } else {
      name = NAME[l.who];
      y = graphic ? 1860 - bh : 1500 - bh; tx = 540; ty = 2100;
    }
    return <Bubble key={i} x={x} y={y} w={w} tx={tx} ty={ty} text={l.text} f={f} start={T(l.at)} size={size} name={name} />;
  });

  return (
    <AbsoluteFill style={{background: '#14100e'}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute'}}>
        <SetDefs tod={S.dawn ? 0.08 : 1.15} />
        <defs><linearGradient id="tapeShade" x1="0" x2="1"><stop offset="0" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.6" /></linearGradient></defs>
        {!graphic && <World f={f} s={s} shot={shot} S={S} />}
        {!graphic && S.dawn && <Fog amt={shot === 'van' || shot === 'bride' ? 1 : 0.5} f={f} />}
        {(shot === 'spine1' || shot === 'spine2') && (
          <SpineGraphic f={f} squash={shot === 'spine1' ? easeInOut(clamp((u - 0.6) / 2.5, 0, 1)) : 1 - easeInOut(clamp((u - 1.4) / 2, 0, 1))} lie={shot === 'spine2' ? easeInOut(clamp(u / 1.2, 0, 1)) : 0} />
        )}
        {shot === 'astro' && <Astronaut u={u} f={f} />}
        {shot === 'bed' && (
          <g>
            <rect width={1080} height={1920} fill="#2a2440" />
            <rect x={40} y={620} width={1000} height={620} rx={20} fill="#3a3256" />
            <rect x={60} y={1120} width={960} height={70} rx={14} fill="#a8703f" stroke={INK} strokeWidth={6} />
            <rect x={80} y={1060} width={920} height={70} rx={20} fill="#e9e2cf" stroke={INK} strokeWidth={5} />
            <g transform="translate(120 960) scale(1.05) rotate(90) translate(0 0)"><Person spec={FAZLU} x={0} y={0} frame={f} expr="worried" look={[0, 1]} lArm={[10, 10]} rArm={[10, 10]} seed={2} /></g>
            <g transform="translate(960 1040) scale(1.05) rotate(-90)"><Person spec={HABIB} x={0} y={0} frame={f} expr="happy" look={[0, 1]} lArm={[10, 10]} rArm={[10, 10]} seed={3} /></g>
            {[0, 1, 2].map((i) => { const t = ((f * 0.02 + i * 0.33) % 1); return <text key={i} x={760 + i * 40} y={900 - t * 140} fontSize={70} opacity={1 - t} fontFamily={FONT_DISPLAY} fill="#cfd8ff">z</text>; })}
          </g>
        )}
        {(shot === 'bio' || shot === 'voice' || shot === 'recall') && <rect width={1080} height={1920} fill="#2b2622" />}
      </svg>
      {shot === 'bio' && <PhoneBio u={u} />}
      {shot === 'voice' && <PhoneVoice u={u} f={f} cut={3.75} />}
      {shot === 'recall' && <div style={{filter: 'sepia(0.5)'}}><PhoneVoice u={1.0} f={f} cut={3.75} /></div>}
      {shot === 'recall' && <div style={{position: 'absolute', inset: 0, background: 'rgba(255,230,180,0.12)'}} />}

      {/* on-screen text (sound-off viewers) */}
      {shot === 'hook' && !thumb && (
        <>
          <Sticker f={u * 60 - 4} x={175} y={960 + cam.z * (FAZ_AM - cam.y) - 112} text="সকালে →" size={56} rot={-3} />
          <Sticker f={u * 60 - 14} x={175} y={960 + cam.z * (FAZ_NOW - cam.y) + 24} text="রাতে →" size={56} bg="#ffd0d6" rot={2} />
        </>
      )}
      {shot === 'bio' && <Sticker f={u * 60 - 6} x={540} y={130} text="পরশু পাত্রী দেখা" size={60} />}
      {shot === 'bed' && <Sticker f={u * 60 - 4} x={540} y={300} text="মেসের রাত" bg="#cfd8ff" size={52} rot={-2} />}
      {shot === 'measN' && u > 1.0 && <BigText f={(u - 1.0) * 60} top={150} lines={[{t: 'সবাই খাটো হইতেছে!?', c: '#f6c638', s: 96}]} />}
      {shot === 'spine1' && <Sticker f={u * 60 - 10} x={540} y={130} text="মেরুদণ্ডের নরম গদি" size={58} />}
      {shot === 'spine2' && <Sticker f={u * 60 - 10} x={540} y={130} text="রাতে ঘুমালে আবার ফোলে" size={58} bg="#cfe8ff" />}
      {shot === 'astro' && <Sticker f={u * 60 - 50} x={540} y={150} text="মহাকাশে +৫ সেমি" size={64} />}
      {shot === 'van' && <Sticker f={u * 60 - 4} x={540} y={140} text="সকাল ৬টা" size={64} bg="#fff3d6" />}
      {shot === 'meas2' && u > 2.3 && <BigText f={(u - 2.3) * 60} top={1380} lines={[{t: 'টিং!', c: '#f6c638', s: 150}, {t: 'ঠিক ৫ ফুট ৪!', c: '#ffffff', s: 104}]} />}
      {bubbles}
      {shot === 'cta' && !thumb && (
        <div style={{position: 'absolute', top: 1380, left: 60, width: 960, textAlign: 'center', fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: 70, lineHeight: 1.15, color: '#fff', WebkitTextStroke: `12px ${INK}`, paintOrder: 'stroke fill', transform: `scale(${pop(u * 60, 8, 14)})`}}>
          আজ রাতে নিজেকে মাপেন,<br />কাল সকালে আবার।<br /><span style={{color: '#f6c638'}}>কতটা বাড়লো, কমেন্টে বলেন</span>
        </div>
      )}
    </AbsoluteFill>
  );
};

export const LOMBA_TOTAL = TOTAL;
