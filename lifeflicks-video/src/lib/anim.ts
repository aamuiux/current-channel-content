// Small animation helpers used by the Life Flicks character kit.
// The kit imports blink, breathe, clamp and pop from here; the original file was not in the zip,
// so these are rebuilt from how Person.tsx uses them.

export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/** Eye openness 0..1 (1 = open). Blinks roughly every 3-4.5 s, each blink ~8 frames at 60fps. */
export const blink = (f: number, seed = 0): number => {
  const period = 200 + ((seed * 37) % 70);
  const t = (f + seed * 13) % period;
  if (t > 8) return 1;
  // close then open
  return Math.abs(t - 4) / 4;
};

/** Slow breathing value in -1..1. */
export const breathe = (f: number, seed = 0): number => Math.sin(f * 0.05 + seed * 1.7);

/** Ease-out-back pop from 0 to 1 starting at frame `start` over `dur` frames. */
export const pop = (f: number, start: number, dur = 12): number => {
  const t = clamp((f - start) / dur, 0, 1);
  const c1 = 1.70158, c3 = c1 + 1;
  return t === 0 ? 0 : 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

export const easeInOut = (t: number) => {
  const x = clamp(t, 0, 1);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};

export const easeOut = (t: number) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);

/** 0..1 progress of frame f between a and b, eased. */
export const prog = (f: number, a: number, b: number, ease = easeInOut) => ease((f - a) / (b - a));

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Deterministic pseudo-random in -1..1. */
export const rnd = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return (x - Math.floor(x)) * 2 - 1;
};
