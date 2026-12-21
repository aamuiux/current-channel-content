import env from './env.json';

export const FPS = 60;
export const INTRO = 4 * 60;  // v3: 4 s cold open (rule card + Kuddus tips the cup-wash bucket on his head)
export const DUR = 35 * FPS; // story timeline (frames after the intro)
export const TOTAL = INTRO + DUR; // 2340 frames = 39 s
export const T = (s: number) => Math.round(s * FPS);

// Voice lines: clip name, start time (s), speaker, bubble text.
export type Line = {clip: keyof typeof env; at: number; who: 'NURU' | 'KUDDUS' | 'FAZLU' | 'HABIB'; text: string};
export const LINES: Line[] = [
  {clip: 'L01_NURU', at: 0.35, who: 'NURU', text: 'গোসল করছো? মাথায় চা-পাতা ক্যান?'},
  {clip: 'L02_KUDDUS', at: 2.3, who: 'KUDDUS', text: 'হারবাল শ্যাম্পু!'},
  {clip: 'L03_FAZLU', at: 6.1, who: 'FAZLU', text: 'কুদ্দুস তো গরমকালেও গোসল করে না!'},
  {clip: 'L04_HABIB', at: 11.0, who: 'HABIB', text: 'নুরু, কাপ ধোয়ার বালতিটা খালি ক্যান?'},
  {clip: 'L05_KUDDUS', at: 15.8, who: 'KUDDUS', text: 'পানি তো ঠান্ডাই আছিল! নিয়মে লেখা নাই কোন পানি!'},
  {clip: 'L06a_NURU', at: 19.9, who: 'NURU', text: 'ঠিক।'},
  {clip: 'L06b_NURU', at: 21.0, who: 'NURU', text: 'তাইলে লেখা নাই কোন চা-ও।'},
  {clip: 'L06c_NURU', at: 24.25, who: 'NURU', text: 'লও, ফ্রি চা।'},
  {clip: 'L07_KUDDUS', at: 29.75, who: 'KUDDUS', text: 'হুম... দেইখা নিবো পরের বার!'},
];

const E = env as Record<string, number[]>;
export const clipLen = (clip: string) => E[clip].length;

/** Mouth openness 0..1 for a speaker at frame f. */
export const talkOf = (who: Line['who'], f: number) => {
  let v = 0;
  for (const l of LINES) {
    if (l.who !== who) continue;
    const i = f - T(l.at);
    const a = E[l.clip];
    if (i >= 0 && i < a.length) v = Math.max(v, a[i]);
  }
  return v;
};

/** Is a line on screen (with a short tail after the audio ends)? */
export const lineActive = (l: Line, f: number) => f >= T(l.at) - 2 && f < T(l.at) + clipLen(l.clip) + 14;

// Shot boundaries (frames)
export const SH = {
  hook: [0, 342],
  pull: [342, 369],
  wide: [369, 636],
  habib1: [636, 714],
  bucket: [714, 816],
  habib2: [816, 924],
  turn: [924, 1176],
  pour: [1176, 1530],
  gulp: [1530, 1662],
  zoomIn: [1662, 1686],
  slapHold: [1686, 1704],   // 27.7-28.4 the leaf-slap gag lands
  board: [1704, 1776],      // 28.4-29.6 Mama chalks "(প্রমাণ সহ)" under the rule
  plot: [1776, 1857],       // 29.6-30.95 Kuddus eyes the kettle: "ঠিক আছে মামা..."
  kettle: [1857, 1884],     // 30.95-31.4 cut: the steaming kettle
  plot2: [1884, 1950],      // 31.4-32.5 "...দেইখা নিবো পরের বার!"
  endCard: [1950, 2100],    // 32.5-35 পর্ব ২ teaser card
} as const;
