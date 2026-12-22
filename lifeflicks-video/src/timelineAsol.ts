import env from './env-asol.json';

// আসল মেয়ে না. 60 fps. Opens on the mother's name call; the last frame (Montu runs to her call) loops back to it.
export const FPS = 60;
export const T = (s: number) => Math.round(s * FPS);

export type Who = 'NURU' | 'FAZLU' | 'HABIB' | 'NUSRAT' | 'MA';
/** `parts`: [seconds into the clip, bubble text]; the bubble swaps as they speak, so a punchline is not printed early. */
export type Line = {clip: keyof typeof env; at: number; who: Who; parts: [number, string][]};
const L = (clip: keyof typeof env, at: number, who: Who, ...parts: ([number, string] | string)[]): Line =>
  ({clip, at, who, parts: parts.map((p) => (typeof p === 'string' ? [0, p] : p))});
const BAN = 'চুলার কাছে যাবি না! হাত পুড়বো!';

export const LINES: Line[] = [
  L('AM_L01_MA', 0.05, 'MA'),                                                // names pop up as stickers instead
  L('AM_L02_NUSRAT', 4.3, 'NUSRAT', 'মামা, আমি মনে হয় মায়ের আসল মেয়ে না!'),
  L('AM_L03_FAZLU', 8.65, 'FAZLU', 'মন্টু তোমার ছোট ভাই?'),
  L('AM_L04_NUSRAT', 10.55, 'NUSRAT', 'আরে না!', [1.0, 'মন্টু আমাগো কুত্তা!']),
  L('AM_L05_FAZLU', 13.75, 'FAZLU', 'হা হা হা!', [1.9, 'তোমার সিরিয়াল কুত্তারও পরে!']),
  L('AM_L06_NURU', 18.05, 'NURU', 'কান্দে না, মিতু।', [1.45, 'আর কী করে, ক।']),
  L('AM_L07_MA', 20.93, 'MA', BAN),                                          // one clip, four times, on purpose
  L('AM_L07_MA', 23.0, 'MA', BAN),
  L('AM_L07_MA', 25.07, 'MA', BAN),
  L('AM_L08_MA', 27.2, 'MA', 'এত বড় মাইয়া, এক কাপ চা বানাইতে পারে না!', [3.35, 'শ্বশুরবাড়ি গিয়া কি পানি খাওয়াবি?']),
  L('AM_L07_MA', 32.6, 'MA', BAN),
  L('AM_L09_NUSRAT', 35.88, 'NUSRAT', 'চুলায় গেলেও দোষ, না গেলেও দোষ!'),
  L('AM_L10_FAZLU', 38.65, 'FAZLU', 'হা হা হা!', [1.1, 'এই জন্যই তুমি রোজ মামার দোকানে চা খাও!']),
  L('AM_L11_HABIB', 43.05, 'HABIB', 'হ্যালো, রনি!', [1.25, 'না, জনি!'], [2.55, 'ধুর বাপ, তুই কোনটা?']),
  L('AM_L12_NUSRAT', 47.9, 'NUSRAT', 'এই যে, গবেষণা করছে!', [2.0, 'আপন মানুষের নাম মাথায় এক খোপে থাকে।'], [4.8, 'তাড়াহুড়ায় পাশেরটা উইঠা আসে।']),
  L('AM_L13_FAZLU', 54.52, 'FAZLU', 'কুত্তাও?'),
  L('AM_L14_NUSRAT', 55.38, 'NUSRAT', 'কুত্তাও আছে।', [1.8, 'খালি বিলাই নাই!']),
  L('AM_L15_MA', 59.0, 'MA', 'সুমন!', [0.76, 'রুবি!'], [1.52, 'মন্টু!'], [2.45, 'ধুর!'], [3.1, 'ভাত বাড়ছি, আয়!']),
  L('AM_L16_NUSRAT', 63.52, 'NUSRAT', 'আইতাছি মা!', [1.78, 'মন্টুর আগেই!']),
  L('AM_L17_NURU', 66.4, 'NURU', 'সাবধানে যাইস, মিতু।'),
  L('AM_L18_NUSRAT', 68.4, 'NUSRAT', 'মামা, আমি তো নুসরাত।', [2.28, 'মিতু কে?']),
  L('AM_L19_HABIB', 71.6, 'HABIB', 'মামার মাইয়া। রাজশাহী পড়ে।'),
  L('AM_L20_FAZLU', 74.7, 'FAZLU', 'মামা, আমার নাম তো কোনোদিন ভুল করলেন না!'),
  L('AM_L21_NURU', 78.1, 'NURU', 'তোর নাম তো খাতায় লেখা আছে।'),
];

// Moments the picture and tools/mix_asol.py share (seconds).
export const NAMES = [0.08, 0.98, 1.88, 3.0];         // hook: সুমন, রুবি, মন্টু, "আরে ওই, তুই!"
export const SPRAY = 13.76;                           // Fazlu's tea
export const TOPPLE = 39.6;                           // Habib chacha goes off the bench
export const GRAB = 52.75;                            // the hand darts into the drawer
export const RUN = 82.2;                              // Montu hears his name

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
  if (f >= end - 6 && Object.values(SHOTS).some(([s0]) => T(s0) > T(l.at) && T(s0) >= end - 6 && f >= T(s0))) return null; // never carry a finished line over a cut
  if (!l.parts.length || f < T(l.at) - 2 || f >= end + 14) return null;
  let cur = l.parts[0];
  for (const p of l.parts) if (f >= T(l.at + p[0])) cur = p;
  return {text: cur[1], start: T(l.at + cur[0])};
};

export const SHOTS: Record<string, [number, number]> = {
  hook: [0, 4.25],          // the mother in the kitchen doorway, four heads pop up; the dog before Nusrat
  sulk: [4.25, 8.6],        // stall: Nusrat drops onto the bench
  count: [8.6, 10.5],       // Fazlu counts on his fingers
  montu: [10.5, 13.3],      // Montu, very proud
  laugh: [13.3, 17.95],     // half a second of silence, then the tea goes everywhere
  mitu: [17.95, 20.85],     // Mama calls her Mitu; his eyes go to the photo
  b6: [20.85, 22.95],       // the ban, age 6
  b12: [22.95, 25.02],      // same mother, same finger, age 12
  b18: [25.02, 27.1],       // age 18
  b20: [27.1, 32.15],       // age 20: guests, empty cups, now it is the opposite
  b4: [32.15, 34.6],        // she steps to the stove; the finger again
  freeze: [34.6, 35.8],     // she looks at us
  both: [35.8, 38.6],
  burst: [38.6, 42.55],     // everyone; Habib chacha falls off the bench
  phoneH: [42.55, 47.15],   // he answers from the ground and gets his own names wrong
  stare: [47.15, 47.8],
  find: [47.8, 49.75],
  drawer: [49.75, 54.45],   // graphic: the drawer in the head
  kutta: [54.45, 55.3],     // Fazlu looks in
  cat: [55.3, 58.3],        // Montu is inside, the cat is not
  ring: [58.3, 58.95],
  call: [58.95, 63.45],     // split screen
  go: [63.45, 66.2],
  sabdhan: [66.2, 68.2],
  who: [68.2, 71.35],
  photo: [71.35, 73.75],
  soft: [73.75, 74.6],
  hope: [74.6, 77.75],
  ledger: [77.75, 80.4],
  cta: [80.4, 83.8],
};
export const TOTAL = T(83.8);
export const shotAt = (s: number) => {
  for (const [k, [a, b]] of Object.entries(SHOTS)) if (s >= a && s < b) return k;
  return 'cta';
};
export const KITCHEN = new Set(['hook', 'b6', 'b12', 'b18', 'b20', 'b4', 'freeze']);
export const GRAPHIC = new Set(['montu', 'drawer', 'kutta', 'cat', 'ring', 'ledger', 'cta']);
