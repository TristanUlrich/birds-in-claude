// @ts-nocheck: number work on small records, written by a script from the workbench where the bird's life is made.
import { boxes as pack } from "../boule";
export const dice = seed => () => {
 seed = seed + 0x6d2b79f5 | 0;
 let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
 t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
 return ((t ^ t >>> 14) >>> 0) / 4294967296;
};
export const mix = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
export const HEN = { '#3b3646': '#5b4535', '#5c5570': '#79614d', '#2a2635': '#42322a', '#443e50': '#6f5644', '#38333f': '#806650', '#5a5368': '#5a4436', '#574f68': '#7d6450', '#4e475c': '#614a3a', '#322d3a': '#48362b', '#5c5470': '#806752', '#6d6480': '#92785f', '#ffa322': '#c08a42', '#e07c10': '#99682c', '#4a4456': '#6f5644', '#ffc22e': '#8f6c42', '#666070': '#806752' };
export const YOUNG = { '#3b3646': '#5e4431', '#5c5570': '#80603f', '#2a2635': '#463224', '#443e50': '#86603f', '#38333f': '#b07f4e', '#5a5368': '#6b4a30', '#574f68': '#956c48', '#4e475c': '#6b4c34', '#322d3a': '#4d3727', '#5c5470': '#b58a58', '#6d6480': '#c39a64', '#ffa322': '#caa04c', '#e07c10': '#a67c34', '#4a4456': '#86603f', '#ffc22e': '#7a5a3a', '#666070': '#80603f' };
export const dress = (b, map, id, grown = 1, black = 0) => {
 const at = (c, part) => {
  const m = map[c];
  return !m ? c : black && !'wv'.includes(part) ? mix(m, c, black) : black ? mix(m, c, black * 0.35) : m;
 };
 const layers = b.layers.map(([g, c, kind, a, w]) => {
  const p = g.toLowerCase();
  let n = a;
  if (p === 't' && grown < 1) n = a.map((v, i) => i % 2 ? 70 + (v - 70) * (0.62 + 0.38 * grown) : 70 + (v - 70) * (0.3 + 0.7 * grown));
  if (p === 'e' && grown < 1) {
   const z = 1 + 0.16 * (1 - grown);
   n = [31 + (a[0] - 31) * z, 40 + (a[1] - 40) * z, a[2] * z, a[3] * z];
  }
  if (p === 'k' && grown < 1) n = a.map((v, i) => i % 2 ? v : 19.5 + (v - 19.5) * (0.55 + 0.45 * grown));
  return w === undefined ? [g, at(c, p), kind, n] : [g, at(c, p), kind, n, w];
 });
 const V = { ...b.vol };
 for (const k of ['c', 'r', 'k']) V[k] = at(V[k], 'w');
 if (grown < 1) V.L *= 0.72 + 0.28 * grown;
 return {
  ...b,
  id,
  layers,
  vol: V,
  outline: mix(at(b.outline, 'b'), map['#443e50'], 0.4 * (1 - black)),
  lid: at('#574f68', 'f')
 };
};
const WOOD = ['#7a5838', '#94703f', '#684a30', '#a98352', '#8a6a44', '#5c422c'],
 SOFT = ['#b79a62', '#c6ab74', '#a2905a', '#93984f'];
export function weave(seed) {
 const r = dice(seed * 7919 + 13),
  pick = (a, b) => a + (b - a) * r(),
  n = 9 + (r() * 14 | 0),
  few = Math.max(0, (16 - n) / 7),
  R = pick(45, 55),
  H = pick(24, 32),
  high = r() < 0.5 ? -1 : 1,
  lean = pick(0, 7),
  tint = r() * 0.4,
  S = [];
 const base = Math.max(3, Math.round(n * 0.3)),
  soft = Math.max(2, Math.round(n * 0.18)),
  wall = n - base - soft;
 for (let i = 0; i < n; i++) {
  const c = mix(WOOD[r() * WOOD.length | 0], '#6d5a48', tint),
   dots = [],
   back = [];
  if (i < base) {
   const g = i / Math.max(1, base - 1),
    w = (R * 2 - 38 + 28 * g) * pick(0.82, 1),
    x = -w / 2 + pick(-7, 7),
    y = -Math.round(g * 9),
    t = Math.ceil(12 / base) + 1,
    k = r() < 0.5 ? 2 : -2;
   dots.push([x, y - t, w * 0.45, t, c], [x + w * 0.42, y - t + (k > 0 ? 0 : -1), w * 0.36, t, mix(c, '#2a1c12', 0.18)], [x + w * 0.75, y - t, w * 0.25, t, c]);
   if (r() < 0.6) dots.push([k > 0 ? x - 8 : x + w - 2, y - t - 1, 10, 2, mix(c, '#e8c890', 0.2)]);
  } else if (i < base + wall) {
   const q = i - base,
    side = (q % 2 ? 1 : -1) * high,
    rows = Math.ceil(wall / 2),
    g = ((q >> 1) + 1) / rows,
    top = 9 + (H - 9 + (side === high ? lean : 0)) * g,
    t = Math.max(3, Math.round((H - 6) / rows * 0.75)),
    a = pick(4, 12),
    w = R * (0.86 + 0.14 * g) - a;
   for (const [f, l, up] of [[0, 0.4, 0.62], [0.32, 0.4, 0.8], [0.64, 0.36, 1]]) {
    const xa = a + w * f,
     ww = w * l;
    dots.push([side > 0 ? xa : -xa - ww, -top * up, ww, t, up === 1 ? mix(c, '#e8c890', 0.1) : up < 0.7 ? mix(c, '#2a1c12', 0.12) : c]);
   }
   if (r() < 0.55) {
    const o = pick(6, 11),
     xo = a + w - 3;
    dots.push([side > 0 ? xo : -xo - o, -top - pick(1, 4), o, 2, mix(c, '#e8c890', 0.24)]);
   }
   back.push([side > 0 ? -2 : -R * 0.74, -top * 0.96, R * 0.74 + 2, t, mix(c, '#1c130d', 0.45)]);
  } else {
   const s = SOFT[r() * SOFT.length | 0],
    w = pick(30, 48),
    x = pick(-R * 0.62, R * 0.62 - w);
   back.push([x, -H * 0.84 + i % 3 * 3, w, 3, mix(s, '#2c2019', 0.35)]);
   dots.push([x * 0.9, -H * pick(0.42, 0.6), w * 0.8, 2, mix(s, '#6d4e30', 0.25)]);
  }
  S.push({
   dots: dots.map(round),
   back: back.map(round)
  });
 }
 return { S, n, H };
}
export function tight(dots, loss) {
 if (!dots.length) return [];
 const X = 80,
  Y = 52,
  w = 160,
  h = 56,
  at = new Uint16Array(w * h),
  pal = [],
  n = c => {
   let i = pal.indexOf(c);
   if (i < 0) i = pal.push(c) - 1;
   return i + 1;
  };
 for (const [x, y, dw, dh, c] of dots) for (let j = Math.max(0, y + Y); j < Math.min(h, y + Y + dh); j++) at.fill(n(c), j * w + Math.max(0, x + X), j * w + Math.min(w, x + X + dw));
 const r = pack(at, w, h, pal.length, loss),
  out = [];
 for (let i = 0; i < r.length; i += 5) out.push([r[i] - X, r[i + 1] - Y, r[i + 2], r[i + 3], pal[r[i + 4]]]);
 return out;
}
const round = d => [Math.round(d[0]), Math.round(d[1]), Math.max(1, Math.round(d[2])), Math.max(1, Math.round(d[3])), d[4]];
export const ball = (x, y, w, h, col, egg = 0) => {
 const out = [];
 for (let i = 0; i < h; i += 2) {
  const v = (i + 1) / h * 2 - 1,
   r = Math.sqrt(Math.max(0, 1 - v * v)) * (v < 0 ? 1 - egg * -v : 1),
   q = Math.round(r * w / 2) * 2,
   z = out[out.length - 1];
  if (z && z[2] === q) z[3] += 2;else out.push([Math.round(x - q / 2), y - h + i, q, 2, col]);
 }
 return out.filter(d => d[2] > 0);
};
const S = {
 bow: [[0.3, { sq: 0.1, puff: 0.1 }], [0.55, { lean: 0.34, beak: 0.7, fan: 1, tail: -0.35, ft: -0.1 }], [0.35, { lean: 0.1, beak: 0.3 }], [0.55, { lean: 0.36, beak: 0.7 }], [0.4, { lean: 0, beak: 0, fan: 0, tail: 0, puff: 0, sq: 0, ft: 0 }]],
 accept: [[0.35, { ft: 0.2 }], [0.9, { ft: 0.36, tail: 0.5, sq: 0.04, beak: 0.2 }], [0.3, { ft: 0, tail: 0, sq: 0, beak: 0 }]],
 lay: [[0.28, { lean: 0.42, gy: 1 }], [0.16, { put: 1, beak: 0.5 }], [0.15, { lean: 0.52, sway: 0.05, beak: 0 }], [0.15, { lean: 0.38, sway: -0.05 }], [0.15, { lean: 0.5, sway: 0.04 }], [0.3, { lean: 0, sway: 0, gy: 0, ft: 0.14 }], [0.25, { ft: 0 }]],
 retake: [[0.28, { lean: 0.42, gy: 1 }], [0.16, { put: 1, beak: 0.5 }], [0.5, { lean: 0.1, ft: 0.2, beak: 0, gy: 0.4 }], [0.25, { lean: 0.46, beak: 0.5, take: 1 }], [0.35, { lean: 0.12, beak: 0.18, ft: 0.1 }], [0.28, { lean: 0.48, put: 1, beak: 0.5 }], [0.15, { sway: 0.05, beak: 0 }], [0.15, { sway: -0.05 }], [0.3, { lean: 0, sway: 0, ft: 0.12, gy: 0 }]],
 press: [[0.3, { sq: 0.17, tail: 0.3, fan: 0.5 }], [0.2, { sway: 0.09 }], [0.2, { sway: -0.09 }], [0.2, { sway: 0.09 }], [0.2, { sway: -0.07 }], [0.25, { sway: 0, tail: 0.1, fan: 0 }]],
 turnEgg: [[0.35, { lean: 0.4, gy: 1, beak: 0.15 }], [0.25, { lean: 0.5, roll1: 1 }], [0.25, { lean: 0.4 }], [0.25, { lean: 0.5, roll1: 1 }], [0.35, { lean: 0, gy: 0, beak: 0, ft: 0.1 }], [0.2, { ft: 0 }]],
 give: [[0.3, { lean: 0.42, gy: 1 }], [0.22, { lean: 0.5, beak: 0.6, put: 1 }], [0.2, { beak: 0 }], [0.35, { lean: 0, gy: 0, ft: 0.14 }], [0.2, { ft: 0 }]],
 take: [[0.24, { ft: 0.24, beak: 0.6 }], [0.26, { beak: 0, ft: 0.3 }], [0.16, { beak: 0.3 }], [0.16, { beak: 0, ft: 0.1 }], [0.6, { joie: 1, ft: 0 }], [0.1, { joie: 0 }]],
 beg: Array.from({ length: 7 }, () => [[0.1, { wing: 0.5, beak: 0.95, ft: 0.3, sq: 0.08, lean: -0.05 }], [0.1, { wing: 0.1, beak: 0.75 }]]).flat().concat([[0.2, { wing: 0, beak: 0, ft: 0, sq: 0, lean: 0 }]]),
 flap: [[0.2, { sq: 0.1 }], [0.7, { beats: 1, fly: 1, sq: -0.04 }], [0.2, { beats: 0, fly: 0, sq: 0.05 }], [0.2, { sq: 0 }]],
 tumble: [[0.14, { sq: 0.24, lean: 0.75, wing: 1, rond: 1 }], [0.4, { lean: 0.9, sq: 0.1, tail: 0.5 }], [0.25, { lean: 0.2, wing: 0.4 }], [0.5, { shk: 1, lean: 0, wing: 0, tail: 0, rond: 0, lid: 0.5 }], [0.3, { shk: 0, lid: 0, ft: 0.1 }], [0.2, { ft: 0 }]],
 dig: [[0.3, { lean: 0.2, ft: -0.05, gy: 1 }], [0.16, { lean: 0.6, beak: 0.3 }], [0.14, { beak: 0, lean: 0.4 }], [0.16, { lean: 0.62, beak: 0.3 }], [0.4, { lean: 0, beak: 0, ft: 0.2, gy: 0 }], [0.2, { ft: 0 }]],
 digBadly: [[0.3, { lean: 0.2, gy: 1 }], [0.2, { lean: 0.85, beak: 0.5, tail: 0.5 }], [0.3, { wing: 0.8, lean: 0.7 }], [0.3, { lean: -0.1, wing: 0.3, rond: 1 }], [0.4, { lean: 0, wing: 0, tail: 0, beak: 0 }], [0.4, { ft: 0.2, rond: 0, gy: 0 }], [0.2, { ft: 0 }]],
 look: [[0.7, { turn: 0.9, ft: 0.1 }], [0.4, { turn: 0.2, ft: -0.05 }], [0.2, { ft: 0 }]],
 tilt: [[0.7, { ft: 0.22, turn: 0.4 }], [0.6, { ft: -0.12 }], [0.2, { ft: 0 }]],
 tail: [[0.17, { tail: 0.36, sq: 0.03 }], [0.4, { tail: 0, sq: 0 }]],
 shake: [[0.3, { puff: 0.1, lid: 0.4 }], [0.6, { shk: 1 }], [0.3, { shk: 0, puff: 0, lid: 0 }]],
 blink: [[0.12, { lid: 1 }], [0.1, { lid: 0 }]],
 peek: [[0.5, { ft: -0.3, gy: 1, turn: 0.1, lean: 0.22 }], [0.5, { ft: -0.2 }], [0.3, { ft: 0, lean: 0, gy: 0 }]]
};
