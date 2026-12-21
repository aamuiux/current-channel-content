import env from './env-pipra.json';

// পিঁপড়া সাক্ষী (ant witness). 60 fps, story starts at frame 0 with the note going under the sugar jar.
export const FPS = 60;
export const T = (s: number) => Math.round(s * FPS);

export type Who = 'NURU' | 'KUDDUS' | 'FAZLU' | 'HABIB';
export type Line = {clip: keyof typeof env; at: number; who: Who; text: string};

export const LINES: Line[] = [
  {clip: 'P_L18_KUDDUS_uff', at: 1.25, who: 'KUDDUS', text: ''},   // in the dark: only the sound word shows
  {clip: 'P_L01_NURU', at: 3.0, who: 'NURU', text: 'কেউ বেঞ্চ ছাড়বা না! চোর এই দোকানেই আছে।'},
  {clip: 'P_L02_FAZLU', at: 6.0, who: 'FAZLU', text: 'আমি অন্ধকারে কথা কইতেছিলাম, সবাই শুনছেন! কথা কইলে চুরি করা যায়?'},
  {clip: 'P_L03_HABIB', at: 10.9, who: 'HABIB', text: 'আমি আলোতেই চশমা ছাড়া দেখি না। অন্ধকারে কী চুরি করমু?'},
  {clip: 'P_L04_KUDDUS', at: 16.3, who: 'KUDDUS', text: 'আমি কিছু ধরি নাই! আমার হাত পকেটে আছিল!'},
  {clip: 'P_L05_NURU', at: 19.6, who: 'NURU', text: 'সাক্ষী আছে। ছয় বছর এই দোকানে থাকে, ভাড়া দেয় না।'},
  {clip: 'P_L06_NURU', at: 24.1, who: 'NURU', text: 'টাকা আছিল চিনির নিচে। যে ধরছে, তার গায়ে চিনি। পিঁপড়া গন্ধ পাইবো।'},
  {clip: 'P_L07_FAZLU', at: 29.2, who: 'FAZLU', text: 'পিঁপড়ার নাক আছে?'},
  {clip: 'P_L08_NURU', at: 30.8, who: 'NURU', text: 'আছে। মাথায়। দুইটা।'},
  {clip: 'P_L09_NURU', at: 37.0, who: 'NURU', text: 'একজন খুঁজে পায়, ফিরার পথে গন্ধ ফালায়। বাকিরা ওই গন্ধ ধইরা হাঁটে।'},
  {clip: 'P_L10_FAZLU', at: 42.3, who: 'FAZLU', text: 'পিঁপড়ার গুগল ম্যাপ!'},
  {clip: 'P_L11_NURU', at: 47.6, who: 'NURU', text: 'রাস্তা মুছলা, কুদ্দুস? গন্ধ মুছলে পিঁপড়া পথ হারায়... কিন্তু চোর ধরা পড়ে।'},
  {clip: 'P_L12_FAZLU', at: 53.4, who: 'FAZLU', text: 'মামা, দুনিয়ায় একজন মানুষের ভাগে পঁচিশ লাখ পিঁপড়া! আমার ভাগেরগুলা আমার পায়ে!'},
  {clip: 'P_L13_KUDDUS', at: 58.2, who: 'KUDDUS', text: 'আমি টাকা নেই নাই! চায়ের কাপের কসম!'},
  {clip: 'P_L14_NURU', at: 71.0, who: 'NURU', text: '...অন্ধকারে কে জানি চিনি ফালাইলো। আমি গামছা দিয়া মুছলাম। টাকাসহ।'},
  {clip: 'P_L15_KUDDUS', at: 75.9, who: 'KUDDUS', text: 'চোর কইছেন! মানহানি! ক্ষতিপূরণ: এক মাস চা ফ্রি!'},
  {clip: 'P_L16_NURU', at: 80.7, who: 'NURU', text: 'দিলাম।'},
  {clip: 'P_L17_NURU', at: 88.0, who: 'NURU', text: 'এক মাস চা ফ্রি। চিনি ছাড়া।'},
];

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

// Shots in seconds. kind: 'w' = world (stall set with a camera), 'm' = macro insert (counter top seen from above),
// 'k' = black (load-shedding), 'fb' = blue flashback insert.
export const SHOTS: Record<string, [number, number]> = {
  hide: [0, 0.75],        // Mama tucks the 500 note under the sugar jar
  dark: [0.75, 2.4],      // load-shedding: black, countdown, sound words (খসখস, ঠকঠক, উফ!, ঘষঘষ)
  empty: [2.4, 3.0],      // lights back: crash zoom on the jar, note gone, counter wiped
  shout: [3.0, 5.8],      // Mama: "কেউ বেঞ্চ ছাড়বা না!"
  s1: [5.8, 10.75],       // suspect 1: Fazlu
  s2: [10.75, 14.8],      // suspect 2: Habib
  s3: [14.8, 16.2],       // suspect 3: Rahim, silent, shows empty palms
  s4: [16.2, 19.3],       // suspect 4: Kuddus, hands in his chador
  crack: [19.3, 21.6],    // Mama taps the crack in the counter: "সাক্ষী আছে"
  colony: [21.6, 24.0],   // macro: ants file out of the crack
  explain: [24.0, 29.0],  // Mama at the jar: sugar on whoever touched it
  nose: [29.0, 30.7],     // Fazlu: "পিঁপড়ার নাক আছে?"
  mamaNose: [30.7, 32.1], // Mama deadpan: "আছে। মাথায়..."
  antenna: [32.1, 33.9],  // macro: giant ant head, antennae sniffing (...দুইটা)
  lick: [33.9, 35.0],     // Kuddus secretly licks his fingers clean
  hands: [35.0, 37.0],    // macro: four hands land on the counter
  scout: [37.0, 44.2],    // macro: scout ant, glowing scent trail, the column follows; map pin at "গুগল ম্যাপ"
  sweat: [44.2, 45.6],    // Kuddus sweats: the trail is heading for his chador
  wipe: [45.6, 47.4],     // macro: his finger wipes the trail, ants scatter
  glare: [47.4, 53.3],    // group: every head turns to Kuddus
  hop: [53.3, 58.1],      // Fazlu hops, ants on his feet; fact card
  swear: [58.1, 62.0],    // Kuddus: "চায়ের কাপের কসম!"
  retrace: [62.0, 66.0],  // macro: new scout, new trail, the column passes every hand and leaves toward Mama
  climb: [66.0, 68.6],    // world: the ant line climbs Mama to the gamcha on his shoulder
  drop: [68.6, 71.0],     // Mama shakes the gamcha: the sugary note drops out
  oops: [71.0, 75.7],     // Mama, very small voice
  claim: [75.7, 80.6],    // Kuddus: "মানহানি!"
  sigh: [80.6, 82.1],     // Mama: "দিলাম।"
  dance: [82.1, 84.2],    // Kuddus dances
  pocket: [84.2, 86.5],   // a second ant line climbs into his chador pocket; the sugar bag pops out
  flash: [86.5, 87.6],    // blue flashback: Kuddus pouring sugar in the dark, knocks the jar, "উফ!"
  freeze: [87.6, 88.0],   // Kuddus frozen mid-dance
  final: [88.0, 90.8],    // Mama: "এক মাস চা ফ্রি। চিনি ছাড়া।"
  end: [90.8, 96.5],      // macro: ants carry the sugar bag home; CTA caption
};
export const TOTAL = T(96.5);
export const shotAt = (s: number) => {
  for (const [k, [a, b]] of Object.entries(SHOTS)) if (s >= a && s < b) return k;
  return 'end';
};
export const MACRO = new Set(['colony', 'antenna', 'hands', 'scout', 'wipe', 'retrace', 'end']);
