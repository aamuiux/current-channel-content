import env from './env-lomba.json';

// লম্বা চোর. 60 fps. Story starts on frame 0 with the two chalk marks on the bamboo post.
export const FPS = 60;
export const T = (s: number) => Math.round(s * FPS);

export type Who = 'NURU' | 'FAZLU' | 'HABIB' | 'NUSRAT' | 'UNCLE' | 'AMMA';
export type Line = {clip: keyof typeof env; at: number; who: Who; text: string};

export const LINES: Line[] = [
  {clip: 'LC_L01_FAZLU', at: 0.3, who: 'FAZLU', text: 'মামা, কেউ আমার লম্বা চুরি করতেছে!'},
  {clip: 'LC_L02_NURU', at: 3.0, who: 'NURU', text: 'লম্বা আবার চুরি হয় ক্যামনে?'},
  {clip: 'LC_L03_FAZLU', at: 5.0, who: 'FAZLU', text: 'সকালে এই দাগ। এখন দেখেন, এক আঙুল নিচে।'},
  {clip: 'LC_L04_FAZLU', at: 8.9, who: 'FAZLU', text: 'পরশু পাত্রী দেখা। শর্ত, ছেলে পাঁচ ফুট চার।'},
  {clip: 'LC_L05_AMMA', at: 13.2, who: 'AMMA', text: ''},                 // plays from the phone; its words show in the phone UI
  {clip: 'LC_L06_FAZLU', at: 17.4, who: 'FAZLU', text: 'চাচা! আপনে রাইতে আমার মাথায় পা দিয়া ঘুমান!'},
  {clip: 'LC_L07_HABIB', at: 20.8, who: 'HABIB', text: 'তোমার মাথা আমার পায়ের কাছে থাকে, আমি কী করমু?'},
  {clip: 'LC_L08_HABIB', at: 24.6, who: 'HABIB', text: 'আমারটাও নিছে!'},
  {clip: 'LC_L09_NURU', at: 27.0, who: 'NURU', text: 'আমার থিকাও।'},
  {clip: 'LC_L10_FAZLU', at: 28.2, who: 'FAZLU', text: 'এলাকায় লম্বা-চোর ঢুকছে!'},
  {clip: 'LC_L11_NUSRAT', at: 30.2, who: 'NUSRAT', text: 'চোর না, ফজলু ভাই। সারাদিন দাঁড়ায়া থাকলে মেরুদণ্ডের মাঝের নরম গদিগুলা চাইপা যায়।'},
  {clip: 'LC_L12_FAZLU', at: 37.0, who: 'FAZLU', text: 'মেরুদণ্ডে গদি? আমার পিঠে তোশক!?'},
  {clip: 'LC_L13_NUSRAT', at: 40.2, who: 'NUSRAT', text: 'রাতে শুইলে আবার ফুইলা ওঠে। সবাই সকালে প্রায় এক সেন্টিমিটার লম্বা থাকে।'},
  {clip: 'LC_L14_NUSRAT', at: 45.6, who: 'NUSRAT', text: 'নভোচারীরা তো মহাকাশে পাঁচ সেন্টিমিটার পর্যন্ত লম্বা হইয়া যায়।'},
  {clip: 'LC_L15_FAZLU', at: 49.8, who: 'FAZLU', text: 'মহাকাশ!'},
  {clip: 'LC_L16_NURU', at: 51.2, who: 'NURU', text: 'পাত্রী মহাকাশে থাকে না।'},
  {clip: 'LC_L17_FAZLU', at: 53.3, who: 'FAZLU', text: 'তাইলে পাত্রী দেখা সকাল ছয়টায়। আপনার দোকানে।'},
  {clip: 'LC_L18_FAZLU', at: 57.2, who: 'FAZLU', text: 'আস্তে চালান! গর্তে পড়লে এক মিলি কমবো!'},
  {clip: 'LC_L19_UNCLE', at: 64.4, who: 'UNCLE', text: 'আপনার আম্মার শর্ত, মাইয়া পাঁচ ফুট এক। তাই আমরাও সকাল সকাল।'},
  {clip: 'LC_L20_NURU', at: 72.2, who: 'NURU', text: 'দুইজনই সকালে লম্বা। বিয়াটা সাতটার আগে সাইরা ফালান।'},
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

// Shots (seconds). 'g' shots are full-screen graphics/inserts, the rest are the stall world.
export const SHOTS: Record<string, [number, number]> = {
  hook: [0, 2.9],        // the post: two chalk marks, Fazlu's head at the lower one
  mama: [2.9, 4.9],      // Mama with the chalk
  marks: [4.9, 8.8],     // Fazlu points: morning mark, now mark
  bio: [8.8, 13.1],      // phone: the bride's biodata, "পাত্র: কমপক্ষে ৫ ফুট ৪"
  voice: [13.1, 17.2],   // phone: Amma's voice message plays; Fazlu cuts it off
  accuse: [17.2, 20.7],  // Fazlu points at Habib chacha; the biscuit breaks into his tea
  bed: [20.7, 23.5],     // flash: the mess-room bed, Habib's feet at Fazlu's head
  measH: [23.5, 25.8],   // Mama measures Habib chacha: lower too
  measN: [25.8, 28.1],   // Mama measures himself: lower too
  thief: [28.1, 30.1],   // Fazlu: "এলাকায় লম্বা-চোর ঢুকছে!"
  nus: [30.1, 31.4],     // Nusrat walks in, laughing
  spine1: [31.4, 36.9],  // graphic: the spine as a stack of tea cups with soft cushions, squashed by the day
  tosh: [36.9, 40.1],    // Fazlu feels his back: "তোশক!?"
  spine2: [40.1, 45.5],  // graphic: the stack lies down, cushions puff back up
  astro: [45.5, 49.7],   // graphic: astronaut floating, +5 cm
  space: [49.7, 51.1],   // Fazlu's eyes light up
  mamaNo: [51.1, 53.2],  // Mama, deadpan, wiping a cup
  plan: [53.2, 56.4],    // Fazlu's plan
  van: [56.4, 60.1],     // dawn fog: Habib pedals a rickshaw-van, Fazlu lying flat on it
  meas2: [60.1, 63.5],   // at the post: exactly ৫ ফুট ৪. "টিং!"
  bride: [63.5, 69.0],   // a second van out of the fog: the bride lying flat, her uncle pedalling
  recall: [69.0, 69.8],  // flash: the voice message Fazlu cut off
  both: [69.8, 72.1],    // both lie back down on their vans, look at each other
  final: [72.1, 76.4],   // Mama's last line
  cta: [76.4, 81.0],     // the post again: "ফজলু" and "ভাবী" marks + CTA
};
export const TOTAL = T(81.0);
export const shotAt = (s: number) => {
  for (const [k, [a, b]] of Object.entries(SHOTS)) if (s >= a && s < b) return k;
  return 'cta';
};
export const GRAPHIC = new Set(['bio', 'voice', 'bed', 'spine1', 'spine2', 'astro', 'recall']);
export const DAWN = new Set(['van', 'meas2', 'bride', 'both', 'final', 'cta']);
