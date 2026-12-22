import env from './env-ep3.json';

// শীতের গোসল পর্ব ৩: মানুষ, না ইট? 60 fps. Opens on a black screen and a splash, ends on a black screen and a pour (loop).
export const FPS = 60;
export const T = (s: number) => Math.round(s * FPS);

export type Who = 'NURU' | 'FAZLU' | 'HABIB' | 'NUSRAT' | 'KUDDUS';
/** `parts`: [seconds into the clip, bubble text]; the bubble swaps as he speaks, so a punchline is not printed early. */
export type Line = {clip: keyof typeof env; at: number; who: Who; parts: [number, string][]};
const L = (clip: keyof typeof env, at: number, who: Who, ...parts: ([number, string] | string)[]): Line =>
  ({clip, at, who, parts: parts.map((p) => (typeof p === 'string' ? [0, p] : p))});

export const LINES: Line[] = [
  L('E3_L01_NURU', 0.75, 'NURU'),                                            // the hook title already asks it
  L('E3_L02_FAZLU', 3.4, 'FAZLU', 'দশ লাখ মানুষ বইসা বইসা আন্ধার দেখছে!'),
  L('E3_L03_KUDDUS', 7.3, 'KUDDUS', 'কাইল পুকুরে ঝাঁপ দিছি আমি!', [1.7, 'দেন, সাত দিনের চা দেন!']),
  L('E3_L04_NURU', 10.8, 'NURU', 'ঝাঁপ কই? খালি তো নুসরাতের আঙুল।'),
  L('E3_L05_NUSRAT', 13.4, 'NUSRAT', 'ভাই, প্ল্যানে না ইট ফালানোর কথা আছিল?'),
  L('E3_L06_KUDDUS', 16.35, 'KUDDUS', 'ইট তো আমি জংলায় ফালাইয়া দিছি!'),
  L('E3_L07_NURU', 18.5, 'NURU', 'ও।', [0.7, 'ও। ইট তাইলে আছিল।']),
  L('E3_L08_KUDDUS', 20.65, 'KUDDUS', 'চিল্লানিটা শুনেন নাই?'),
  L('E3_L09_FAZLU', 22.55, 'FAZLU', [1.15, 'এই যে, আমিও চিল্লাইলাম। আমি কি ভিজা?']),
  L('E3_L10_NUSRAT', 26.7, 'NUSRAT', 'আওয়াজেই কিন্তু ধরা যায়। গরম আর ঠান্ডা পানির আওয়াজ আলাদা।'),
  L('E3_L11_NURU', 31.0, 'NURU', 'তিরিশ বছর চা ঢালি, আমি জানি না!'),
  L('E3_L12_NURU', 33.4, 'NURU', 'ফজলু, চোখ বন্ধ কর।'),
  L('E3_L13_FAZLU', 40.7, 'FAZLU', 'দুইয়েরটা চিকন। ওইটা ঠান্ডা।', [2.5, 'আর একেরটা...'], [3.4, 'উহ্‌! গরম, গরম!']),
  L('E3_L14_NURU', 46.05, 'NURU', 'আঙুল ডুবাইতে কে কইছে?'),
  L('E3_L15_HABIB', 47.85, 'HABIB', 'ছাড়ো তো আবার।'),
  L('E3_L16_HABIB', 52.1, 'HABIB', 'মানুষ।'),
  L('E3_L17_HABIB', 53.3, 'HABIB', 'দুইবার আওয়াজ হইছে।', [1.45, 'একবার পড়ছে, একবার উঠছে।'], [3.7, 'ইট তো আর নিজে উইঠা আসে না।']),
  L('E3_L18_FAZLU', 59.0, 'FAZLU', 'চাচা, আপনে এত কিছু জানেন ক্যামনে?'),
  L('E3_L19_HABIB', 61.9, 'HABIB', 'রোজ ভোরে ওই ঘাটেই গোসল করি।', [2.2, 'চল্লিশ বছর।']),
  L('E3_L20_NUSRAT', 65.2, 'NUSRAT', 'আগে কন নাই ক্যান?'),
  L('E3_L21_HABIB', 66.4, 'HABIB', 'কেউ তো জিগাও নাই।'),
  L('E3_L22_NURU', 68.0, 'NURU', 'চাচারে কোনোদিন চায়ের দাম দিতে দেখছো?'),
  L('E3_L23_KUDDUS', 74.4, 'KUDDUS', 'এইটা তো ঠান্ডা!'),
  L('E3_L24_NURU', 76.0, 'NURU', 'নিয়মে তো ঠান্ডাই লেখা আছিল।'),
];

// Sound events the picture follows (seconds); tools/mix_ep3.py uses the same numbers.
export const SPLASH1 = 0.12, SPLASH1B = 1.72;      // hook: the fall, then the small second sound nobody notices
export const POUR1 = 36.0, POUR2 = 38.4;           // eyes closed: ১ (hot), ২ (cold)
export const SPLASH2 = 49.3, SPLASH2B = 50.9;      // Habib chacha listens again
export const POUR3 = 71.1;                         // Kuddus's tea (the cold sound again)
export const POUR4 = 81.3;                         // CTA (cold again)

const E = env as Record<string, number[]>;
export const clipLen = (clip: string) => E[clip].length;
export const talkOf = (who: Who, f: number) => {
  let v = 0;
  for (const l of LINES) {
    if (l.who !== who) continue;
    const i = f - T(l.at);
    const a = E[l.clip];
    if (i >= 0 && i < a.length) v = Math.max(v, a[i]);
  }
  return v;
};
/** Bubble text showing now, with the frame it started on. */
export const bubbleNow = (l: Line, f: number): {text: string; start: number} | null => {
  const end = T(l.at) + clipLen(l.clip);
  if (f >= end - 3 && Object.values(SHOTS).some(([s0]) => T(s0) > T(l.at) && T(s0) >= end - 3 && f >= T(s0))) return null; // never carry a finished line over a cut
  if (!l.parts.length || f < T(l.at) - 2 || f >= T(l.at) + clipLen(l.clip) + 14) return null;
  if (f < T(l.at + l.parts[0][0]) - 2) return null;
  let cur = l.parts[0];
  for (const p of l.parts) if (f >= T(l.at + p[0])) cur = p;
  return {text: cur[1], start: T(l.at + cur[0])};
};

export const SHOTS: Record<string, [number, number]> = {
  hook: [0, 3.2],          // black, thumb in the corner, sound wave: "মানুষ পড়ছে, না ইট?"
  phone: [3.2, 7.2],       // the black is Nusrat's phone, everyone bent over it
  claim: [7.2, 10.7],      // Kuddus in three blankets points at the board
  finger: [10.7, 13.3],    // Mama looks: only Nusrat's thumb
  plan: [13.3, 16.3],      // Nusrat lets the brick slip
  blurt: [16.3, 18.3],     // Kuddus jumps up and gives himself away
  oh: [18.3, 20.6],        // Mama
  heard: [20.6, 22.4],     // Kuddus: the scream on the phone
  scream: [22.4, 26.6],    // Fazlu screams too
  sound: [26.6, 30.9],     // Nusrat: you can tell from the sound
  cups: [30.9, 35.0],      // Mama sets two cups down
  blind: [35.0, 40.6],     // black: the viewer listens to ১ and ২
  verdict: [40.6, 46.0],   // Fazlu guesses, dips a finger in ১
  who: [46.0, 47.7],
  again: [47.7, 49.0],     // Habib chacha puts his cup down
  listen: [49.0, 51.9],    // phone at his ear, eyes shut, the wave: big, then small
  manush: [51.9, 53.2],
  explain: [53.2, 57.0],   // wave labelled পড়ছে / উঠছে
  brick: [57.0, 58.9],     // the brick on the pond floor, not getting up
  ask: [58.9, 61.6],
  wring: [61.6, 65.1],     // he wrings the wet gamcha that has been dripping since the start
  why: [65.1, 67.9],
  never: [67.9, 70.7],     // Mama: ever seen him pay?
  pour: [70.7, 73.6],      // Kuddus gets his tea; the pour sounds like ২
  sip: [73.6, 75.9],
  rule: [75.9, 78.4],      // Mama underlines "ঠান্ডা"
  teaser: [78.4, 81.0],    // "নতুন অফার আসছে..."
  cta: [81.0, 84.6],       // black again: "এইটা গরম, না ঠান্ডা?"
};
export const TOTAL = T(84.6);
export const shotAt = (s: number) => {
  for (const [k, [a, b]] of Object.entries(SHOTS)) if (s >= a && s < b) return k;
  return 'cta';
};
export const GRAPHIC = new Set(['hook', 'phone', 'blind', 'brick', 'cta']);
