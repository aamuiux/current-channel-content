import env from './env-ep2.json';

// শীতের গোসল পর্ব ২ (পুকুরঘাট). 60 fps, no cold open: the board slap is frame 0.
export const FPS = 60;
export const T = (s: number) => Math.round(s * FPS);

export type Who = 'NURU' | 'KUDDUS' | 'FAZLU' | 'HABIB' | 'NUSRAT';
export type Line = {clip: keyof typeof env; at: number; who: Who; text: string};

// Clip start times (s). Word timings inside clips come from the envelopes (tools/envelopes_ep2.py).
export const LINES: Line[] = [
  {clip: 'E2_L01_KUDDUS', at: 0.2, who: 'KUDDUS', text: 'নুসরাত, লাইভ চালু কর! আজ পুকুরে প্রমাণ সহ গোসল হইব!'},
  {clip: 'E2_L02_KUDDUS', at: 4.95, who: 'KUDDUS', text: 'তিন কইলেই ক্যামেরা ঢাইকা দিবি।'},
  {clip: 'E2_L03_NUSRAT', at: 8.2, who: 'NUSRAT', text: 'হ্যালো গাইজ, লাইভে আছি! আজ শীতের সকালে কুদ্দুস ভাইয়ের ঠান্ডা পানিতে গোসল, পাবেন ৭ দিনের জন্য ফ্রি চা...'},
  {clip: 'E2_L04_NUSRAT', at: 16.0, who: 'NUSRAT', text: 'ভাইয়া, পাঁচ হাজার মানুষ দেখতেছে!'},
  {clip: 'E2_L05_KUDDUS', at: 20.0, who: 'KUDDUS', text: 'প্ল্যান বাতিল!'},
  {clip: 'E2_L06_NUSRAT', at: 22.0, who: 'NUSRAT', text: 'এখনই প্ল্যান মোতাবেক কাজ শুরু হবে!'},
  {clip: 'E2_L07_KUDDUS', at: 24.65, who: 'KUDDUS', text: 'এইবার সত্যি সত্যি!'},
  {clip: 'E2_L08_FAZLU', at: 26.45, who: 'FAZLU', text: ''},
  {clip: 'E2_L09_KUDDUS', at: 29.3, who: 'KUDDUS', text: ''},
  {clip: 'E2_L10_NUSRAT', at: 32.85, who: 'NUSRAT', text: 'প্ল্যান মতো ঢাইকা দিছি, ভাই!'},
  {clip: 'E2_L11_NURU', at: 35.5, who: 'NURU', text: 'প্রমাণ নাই... তো চা-ও নাই।'},
];

// Fazlu's count: word onsets inside E2_L08 (+0.00 এক, +0.93 দুই, +2.02 তি)
export const COUNT = [26.45, 27.38, 28.47];
// Kuddus says "পুকুরে" at +2.43 s into E2_L01
export const POOL_WORD = 0.2 + 2.43;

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

export const lineActive = (l: Line, f: number) => l.text !== '' && f >= T(l.at) - 2 && f < T(l.at) + clipLen(l.clip) + 14;

// Shots (seconds). loc: which set is on screen.
export const SHOTS = {
  hook: [0, 4.75],        // stall: Kuddus slaps the board, drags Nusrat in; Fazlu spits his tea
  plan: [4.75, 7.8],      // close-up, darker: the whispered plan + thought bubble (black camera, brick, mug)
  live1: [7.8, 11.2],     // pond, Nusrat's selfie live: Kuddus posing on the ghat, brick in his waist
  mama1: [11.2, 12.2],    // stall: Mama watching on his phone, Fazlu & Habib peeking
  live2: [12.2, 19.6],    // pond live: viewers jump to 5.1K, Kuddus gets greedy, brick into the bush, mug kicked away
  whisper: [19.6, 22.0],  // pond, outside view: "প্ল্যান বাতিল!" drowned by the chant, Nusrat misreads it
  live3: [22.0, 22.6],    // pond live: Nusrat announces
  mama2: [22.6, 23.15],   // stall: Mama's eyebrow at "প্ল্যান"
  live4: [23.15, 24.4],   // pond live: announcing; Kuddus back at the edge
  dive: [24.4, 26.3],     // pond live, zoomed: diver pose, "এইবার সত্যি সত্যি!"
  count: [26.3, 28.47],   // stall: Fazlu counts at the phone
  black: [28.47, 31.4],   // black screen (thumb over the lens): splash + scream. Keep as a separate file for পর্ব ৩
  ripple: [31.4, 32.45],  // pond, outside: everyone staring at the phone, big ripples behind them
  caught: [32.45, 38.0],  // stall: soaked Kuddus, Nusrat gives it away, Mama shows the black screen
  sneeze: [38.0, 38.85],  // stall: huge sneeze, falls flat like a plank
  floor: [38.85, 39.6],   // stall, low: splat in his own puddle
  huddle: [39.6, 41.9],   // everyone over the phone: upload stuck at 99%
  endCard: [41.9, 46.6],  // পর্ব ৩ teaser
} as const;
export type ShotName = keyof typeof SHOTS;
export const TOTAL = T(46.6);

export const shotAt = (f: number): ShotName => {
  const s = f / FPS;
  for (const k of Object.keys(SHOTS) as ShotName[]) if (s < SHOTS[k][1]) return k;
  return 'endCard';
};
export const S0 = (k: ShotName) => T(SHOTS[k][0]);
export const S1 = (k: ShotName) => T(SHOTS[k][1]);
