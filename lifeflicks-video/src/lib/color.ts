// Time-of-day helpers. tod runs 0 (day) .. 1 (golden) .. 2 (dusk) .. 3 (night);
// arrays hold one value per key point and are interpolated linearly.

const seg = (tod: number, n: number) => {
  const t = Math.max(0, Math.min(n - 1, tod));
  const i = Math.min(n - 2, Math.floor(t));
  return [i, t - i] as const;
};

export const todNum = (tod: number, vals: number[]): number => {
  const [i, k] = seg(tod, vals.length);
  return vals[i] + (vals[i + 1] - vals[i]) * k;
};

const hex = (c: string) => {
  const h = c.replace('#', '');
  return [0, 2, 4].map((o) => parseInt(h.slice(o, o + 2), 16));
};

export const mix = (a: string, b: string, k: number) => {
  const A = hex(a), B = hex(b);
  return '#' + A.map((v, j) => Math.round(v + (B[j] - v) * k).toString(16).padStart(2, '0')).join('');
};

export const todPick = (tod: number, cols: string[]): string => {
  const [i, k] = seg(tod, cols.length);
  return mix(cols[i], cols[i + 1], k);
};
