// @ts-nocheck: number work on small records, written by a script from the workbench where the bird's life is made.
export const COL = 2,
 TOP = 15,
 RAYON = 16;
const FOND = [31, 31, 30],
 CACHE = new Map();
export const tone = (c, a) => {
 const q = Math.max(0, Math.min(8, Math.round(a * 8)));
 if (q === 8) return c;
 const k = c + q;
 let v = CACHE.get(k);
 if (!v) {
  v = '#' + [1, 3, 5].map((i, j) => Math.round(FOND[j] + (parseInt(c.slice(i, i + 2), 16) - FOND[j]) * q / 8).toString(16).padStart(2, '0')).join('');
  CACHE.set(k, v);
 }
 return v;
};
export const LEAVES = [['#a5673a', '#c07f45', '#6e4526'], ['#8f7a35', '#b39a48', '#5f5122'], ['#8c4a30', '#ab6240', '#5c2f20'], ['#7c6a3a', '#9b8850', '#51441f'], ['#b5813a', '#d29d4e', '#775226'], ['#6f7a3e', '#8d9850', '#4a5229']];
export const PETALS = [['#e6b3bd', '#f3d0d6', '#a97a84'], ['#efd3d8', '#fbecee', '#b3949a']];
export function disc(x, y, r, c) {
 const out = [];
 let y0 = null,
  w0 = 0;
 for (let k = Math.ceil(r); k >= -Math.ceil(r); k--) {
  const v = r * r - (k - 0.5) ** 2,
   w = v > 0 ? Math.round(Math.sqrt(v)) : 0;
  if (w !== w0) {
   if (w0) out.push([x - w0, y0, w0 * 2, y0 - (y + k), c]);
   y0 = y + k;
   w0 = w;
  }
 }
 if (w0) out.push([x - w0, y0, w0 * 2, y0 - (y - Math.ceil(r)), c]);
 return out.filter(q => q[3] > 0);
}
export function sky(w, { r, between, odds, one, add, go, kill, note, W, H, nx }) {
 const N = Math.ceil(W / COL),
  edge = x => Math.min(x, W - x),
  ease = t => {
   t = Math.max(0, Math.min(1, t));
   return Math.sqrt(1 - (1 - t) * (1 - t));
  };
 const SHORE = Float32Array.from({ length: N }, (_, i) => ease((edge(i * COL + 1) - 9) / 44));
 const V = Float32Array.from({ length: 64 }, r),
  wave = x => {
   const i = Math.floor(x),
    t = x - i,
    u = t * t * (3 - 2 * t);
   return V[i & 63] * (1 - u) + V[i + 1 & 63] * u;
  };
 const HF = Math.max(1, Math.sqrt(H / 220));
 const s = {
  kind: '',
  force: 0,
  wind: 0,
  gust: 0,
  aim: null,
  wet: 0,
  snow: new Float32Array(N),
  deep: 0,
  P: [],
  balls: [],
  busy: false,
  last: '',
  hand: null,
  vor: null,
  hurry: 1,
  drop: 0
 };
 const P = s.P,
  put = p => {
   if (P.length < 210) {
    p = { t: 0, life: 9, vx: 0, vy: 0, ...p };
    P.push(p);
    return p;
   }
  };
 let due = 0;
 s.rive = x => {
  const e = edge(x);
  return e >= RAYON ? 0 : RAYON - Math.sqrt(Math.max(0, RAYON * RAYON - (RAYON - Math.max(0, e)) ** 2));
 };
 const birds = () => w.actors.filter(a => a.l.mode === 'perch');
 const under = (x, y) => birds().find(a => Math.abs(a.l.x - x) < 15 * a.size && y < a.l.floor + (40 - Math.abs(a.l.x - x) * 0.9) * a.size && y > a.l.floor);
 const pools = () => w.things.filter(t => t.k === 'flaque');
 const splash = (x, y, n = 2, c = '#86a9bd', v = 46) => {
  for (let i = 0; i < n; i++) put({
   k: 'eclat',
   x,
   y,
   vx: between(-v * 0.6, v * 0.6),
   vy: between(v * 0.6, v * 1.5),
   life: 0.28,
   c
  });
 };
 const powder = (x, y, n, vx = 0, v = 50) => {
  for (let i = 0; i < n; i++) put({
   k: 'poudre',
   x: x + between(-4, 4),
   y: y + between(0, 4),
   vx: vx + between(-22, 22),
   vy: between(v * 0.3, v),
   life: between(0.5, 1.1),
   s: r() < 0.35 ? 2 : r() < 0.6 ? 1.5 : 1
  });
 };
 s.powder = powder;
 const air = (x, y = 0) => s.wind * s.gust * (s.front !== undefined ? 1 : 0.35 + 1.15 * wave(x / 190 - s.wind * w.t * 1.15 + y / 260 + 20));
 function* pluie() {
  const q = s.hurry,
   top = s.presse ? one([0.5, 0.62]) : one([0.34, 0.5, 0.5, 0.62, 0.85]),
   lean = between(-60, 60);
  s.kind = 'pluie';
  s.slant = lean;
  for (let i = 0, n = 22; i < n; i++) {
   s.force = 0.012 + (i / n) ** 2 * 0.07;
   yield 0.5 * q;
  }
  const n = Math.max(3, Math.round(W / 125)),
   step = (nx - 90) / n;
  if (top > 0.4) for (let i = 0; i < n; i++) add({
   k: 'flaque',
   x: 50 + step * (i + between(0.15, 0.85)),
   size: 0,
   wide: one([0.7, 1, 1.5, 2.2, 3]),
   at: w.t + between(5, 26) * (s.presse ? 0.1 : 1)
  });
  for (let i = 0; i < 30; i++) {
   const u = i / 29;
   s.force = 0.08 + (top - 0.08) * u * u * (3 - 2 * u);
   yield 0.5 * q;
  }
  const t0 = w.t,
   end = w.t + between(35, 80);
  while (w.t < end) {
   s.force = top * (0.55 + 0.6 * wave((w.t - t0) / 7));
   s.slant = lean * (0.5 + wave(w.t / 9));
   yield 0.4;
  }
  const f = s.force;
  for (let i = 34; i >= 0; i--) {
   s.force = f * (i / 34) ** 1.6;
   yield 0.5;
  }
  s.force = 0;
  s.kind = '';
  w.rained = w.t;
  yield between(40, 80);
  for (const t of pools()) t.dry = true;
  yield 5;
 }
 function* vent() {
  const kind = s.wish ?? (s.presse ? 'vent' : one(['brise', 'brise', 'vent', 'vent', 'tourbillon', 'tempete'])),
   top = { brise: 0.34, vent: 0.56, tourbillon: 0.44, tempete: 0.95 }[kind],
   q = s.hurry;
  s.wish = null;
  s.petal = w.month === 4 || w.month === 5;
  s.kind = 'vent';
  if (s.presse) s.gust = 0;
  s.wind = odds(0.5) ? 1 : -1;
  s.aim = 0.1;
  s.fall = 1;
  yield between(7, 12) * q;
  const n = 4 + (r() * 4 | 0);
  for (let i = 0; i < n; i++) {
   const big = i === n >> 1;
   s.fall = 0.35;
   s.aim = top * (big ? 1 : between(0.45, 0.85));
   if (big && kind === 'tempete') {}
   yield between(2, 5.5);
   if (kind === 'tourbillon' && i % 2 === 0) {
    const d = s.wind,
     T = between(5, 8);
    s.vor = {
     x: d > 0 ? W * 0.12 : W * 0.88,
     v: d * W * 0.75 / T,
     t: 0,
     T,
     d: odds(0.5) ? 1 : -1
    };
    if (i === 0) {}
    yield T;
   }
   s.aim = between(0.03, 0.16);
   s.fall = 0.9;
   yield between(2.5, 7);
  }
  s.aim = 0.05;
  s.fall = 0;
  yield 5;
  s.aim = null;
  s.gust = 0;
  s.kind = '';
  s.wind = 0;
  yield between(16, 34);
  yield* souffle();
 }
 function* souffle(d = odds(0.5) ? 1 : -1) {
  s.aim = null;
  s.wind = d;
  const T = 2.4,
   t0 = w.t;
  while (w.t - t0 < T) {
   const q = (w.t - t0) / T;
   s.gust = Math.min(1, q * 5) * Math.min(1, (1 - q) * 3.5);
   s.front = d > 0 ? -40 + q * (W + 160) : W + 40 - q * (W + 160);
   yield 0;
  }
  s.gust = 0;
  s.wind = 0;
  s.front = undefined;
  s.snow.fill(0);
  s.balls.length = 0;
 }
 function* neige() {
  const q = s.hurry;
  s.kind = 'neige';
  for (let i = 0; i < 24; i++) {
   s.force = (i / 23) ** 1.4;
   yield 0.9 * q;
  }
  const end = w.t + between(110, 190);
  while (w.t < end) {
   s.force = 0.5 + 0.6 * wave(w.t / 11);
   s.slant = (wave(w.t / 14 + 9) - 0.5) * 34;
   yield 0.5;
  }
  for (let i = 24; i >= 0; i--) {
   s.force = i / 26;
   yield 0.7;
  }
  s.force = 0;
  s.kind = '';
  yield between(80, 150);
  yield* souffle();
 }
 const KINDS = { pluie, vent, neige, souffle };
 s.start = (k, d, vite) => {
  if (s.q) kill(s.q);
  s.kind = '';
  s.force = s.gust = s.wind = 0;
  s.aim = null;
  s.vor = null;
  s.front = undefined;
  s.busy = true;
  s.last = k;
  s.hurry = s.presse ? 0.12 : vite ? 0.4 : 1;
  if (k !== 'pluie') for (const t of pools()) t.dry = true;
  const q = go(function* () {
   yield* KINDS[k](d);
   s.busy = false;
   s.q = null;
  }(), null);
  s.q = q;
  return true;
 };
 s.leaf = (x, y) => put({
  k: 'feuille',
  x,
  y,
  vy: -10,
  z: 0.8,
  ph: r() * 6,
  c: r() * LEAVES.length | 0,
  sp: 1,
  life: 400,
  hold: between(0.3, 0.6)
 });
 s.strand = (x, y) => put({
  k: 'brin',
  x,
  y,
  vy: between(60, 130),
  vx: s.wind * 60,
  z: r(),
  ph: r() * 6,
  sp: between(0.9, 1.3)
 });
 s.stop = () => {
  s.kind = '';
  s.force = s.gust = s.wind = 0;
  s.aim = null;
  s.busy = false;
  P.length = 0;
  s.balls.length = 0;
  s.snow.fill(0);
  w.things = w.things.filter(t => t.k !== 'flaque');
 };
 s.fallen = () => P.reduce((n, p) => n + (p.k === 'feuille' && p.sol ? 1 : 0), 0);
 s.take = x => {
  let b = null;
  for (const p of P) if (p.k === 'feuille' && p.sol && p.x > 40 && p.x < nx - 50 && (!b || Math.abs(p.x - x) < Math.abs(b.x - x))) b = p;
  if (!b) return null;
  b.dead = true;
  return add({ k: 'feuille', x: b.x, y: 0, tint: b.c % 3 });
 };
 const at = x => Math.max(0, Math.min(N - 1, x / COL | 0));
 s.depth = x => s.snow[at(x)];
 const heap = (x, area, wide = 10) => {
  const i = at(x),
   n = Math.max(2, Math.round(wide / COL));
  let sum = 0;
  for (let j = -n; j <= n; j++) sum += (1 - (j / (n + 1)) ** 2) ** 2;
  for (let j = -n; j <= n; j++) {
   const k = i + j;
   if (k >= 0 && k < N) s.snow[k] = Math.min(34 * SHORE[k], s.snow[k] + area / COL * (1 - (j / (n + 1)) ** 2) ** 2 / sum);
  }
 };
 const dig = (x, wide, deep, floor = 0) => {
  const i = at(x),
   n = Math.round(wide / COL);
  let got = 0;
  for (let j = -n; j <= n; j++) {
   const k = i + j;
   if (k < 0 || k >= N) continue;
   const q = Math.max(0, Math.min(s.snow[k] - floor, deep * (1 - (j / (n + 1)) ** 2)));
   s.snow[k] -= q;
   got += q * COL;
  }
  return got;
 };
 s.touch = (x, y, dx) => {
  const d = Math.sign(dx),
   v = Math.min(60, Math.abs(dx));
  s.hand = { x, y, t: w.t };
  if (!d || s.held) return;
  if (y > -6 && y < s.depth(x) + 9) {
   const got = dig(x, 9, 0.7 + v * 0.3);
   if (got > 1) {
    heap(x + d * (15 + v * 0.35), got * 0.85, 11);
    powder(x, s.depth(x) + 3, Math.min(5, got / 14 | 0), d * v * 3, 30 + v * 2);
   }
  }
  for (const p of P) if ((p.k === 'flocon' || p.k === 'feuille') && Math.abs(p.x - x) < 24 && Math.abs(p.y - y) < 24) {
   p.vx += d * v * 1.6;
   p.vy += 14;
   if (p.sol && v > 3) {
    p.sol = false;
    p.vy = 30 + v * 3;
   }
  }
  for (const t of w.things) if (!t.held && !t.by && Math.abs(t.x - x) < 14 && y < t.y + 18) {
   if (t.k === 'flaque') {
    if (odds(0.4)) splash(x, 2, 2, '#9fc3d6', 36 + v * 2);
   } else if (t.k === 'feuille' || t.k === 'caillou') {
    t.vx = d * (30 + v * 4);
    t.vy = 40 + v * 2.5;
    t.y += 1;
   }
  }
 };
 const MAX = 15;
 s.grab = (x, y) => {
  let b = s.balls.filter(b => !b.gone && Math.hypot(b.x - x, b.y - y) < b.r + 9).sort((p, q) => Math.hypot(p.x - x, p.y - y) - Math.hypot(q.x - x, q.y - y))[0];
  if (!b) {
   if (y > s.depth(x) + 12 || y < -8 || s.depth(x) < 1.5 || s.balls.length > 7) return false;
   const got = dig(x, 8, 5);
   b = {
    x,
    y: s.depth(x) + 4,
    vx: 0,
    vy: 0,
    r: Math.max(3, Math.sqrt(got / Math.PI)),
    a: 0,
    t: 0
   };
   s.balls.push(b);
   powder(x, s.depth(x) + 2, 3, 0, 40);
  }
  for (const q of s.balls) if (q.on === b) q.on = null;
  b.on = null;
  b.face = false;
  b.owner = null;
  b.rest = 0;
  s.held = b;
  s.hold = { x, y };
  return true;
 };
 s.move = (x, y) => {
  if (s.held) s.hold = { x, y };
 };
 s.release = () => {
  const b = s.held;
  if (!b) return;
  s.held = null;
  b.vx = Math.max(-620, Math.min(620, b.vx));
  b.vy = Math.max(-300, Math.min(520, b.vy));
  b.thrown = Math.hypot(b.vx, b.vy) > 120;
 };
 s.toss = (x, y, vx, vy, R = 4.5) => {
  const b = { x, y, vx, vy, r: R, a: 0, t: 0, thrown: true, bird: true };
  s.balls.push(b);
  return b;
 };
 const burst = (b, soft) => {
  b.gone = true;
  powder(b.x, b.y, Math.min(16, 4 + b.r), b.vx * 0.25, 60 + b.r * 5);
  if (!soft) heap(b.x, b.r * b.r * 2.2, b.r * 1.6);
 };
 const gather = (b, dx) => {
  const g = dig(b.x, b.r * 0.75, Math.min(1.6, Math.abs(dx) * 0.16), 0.8);
  if (g > 0 && b.r < MAX) b.r = Math.min(MAX, Math.sqrt(b.r * b.r + g * 0.42 / Math.PI));
 };
 function balls(dt) {
  for (const b of s.balls) {
   b.t += dt;
   if (b.gone) continue;
   const x0 = b.x;
   if (b.owner) {
    b.a += (b.x - (b.px ?? b.x)) / b.r;
    gather(b, b.x - (b.px ?? b.x));
    b.px = b.x;
    b.y = s.depth(b.x) * 0.5 + b.r - 0.5;
    continue;
   }
   if (b.on) {
    if (b.on.gone) {
     b.on = null;
     continue;
    }
    b.x += (b.on.x + b.lean * b.on.r - b.x) * Math.min(1, dt * 9);
    b.y += (b.on.y + (b.on.r + b.r) * 0.86 - b.y) * Math.min(1, dt * 14);
    b.rest = (b.rest ?? 0) + dt;
    b.vx = b.vy = 0;
    continue;
   }
   const floor = () => s.snow[at(b.x)] * 0.72;
   if (b === s.held) {
    const f = floor() + b.r - 1,
     tx = Math.max(12, Math.min(W - 12, s.hold.x)),
     ty = Math.max(f, s.hold.y),
     k = Math.min(1, dt * 16),
     nx1 = b.x + (tx - b.x) * k,
     ny = b.y + (ty - b.y) * k;
    b.vx += ((nx1 - b.x) / dt - b.vx) * 0.35;
    b.vy += ((ny - b.y) / dt - b.vy) * 0.35;
    b.x = nx1;
    b.y = Math.max(f, ny);
    if (b.y < f + 3) {
     gather(b, b.x - x0);
     b.a += (b.x - x0) / b.r;
    }
    continue;
   }
   b.vx += air(b.x) * 900 * dt / b.r * 4;
   b.vy -= 880 * dt;
   b.x += b.vx * dt;
   b.y += b.vy * dt;
   const off = b.x < 9 || b.x > W - 9,
    f = off ? -200 : floor() + b.r - 1;
   if (b.x < 9) b.vx = Math.min(b.vx, -24);
   if (b.x > W - 9) b.vx = Math.max(b.vx, 24);
   if (b.y < f) {
    const hit = -b.vy,
     v = Math.hypot(b.vx, b.vy);
    b.y = f;
    if (hit > 330 || b.thrown && b.r < 7 && v > 230) {
     burst(b);
     continue;
    }
    b.vy = hit > 70 ? hit * 0.16 : 0;
    b.thrown = false;
    const i = at(b.x),
     k = Math.max(2, b.r / COL | 0),
     slope = (s.snow[Math.min(N - 1, i + k)] - s.snow[Math.max(0, i - k)]) / (2 * k * COL);
    if (s.balls.some(q => q.on === b)) b.vx *= 0.8;else if (Math.abs(b.vx) > 6 || Math.abs(slope) > 0.3) b.vx -= slope * 420 * dt;
    b.vx *= 1 - Math.min(0.9, dt * (Math.abs(b.vx) < 14 ? 6 : 1.5));
    if (Math.abs(b.vx) > 5) gather(b, b.x - x0);
    b.a += (b.x - x0) / b.r;
    b.rest = Math.abs(b.vx) < 3 ? (b.rest ?? 0) + dt : 0;
   }
   if (b.y < -40 || b.x < -30 || b.x > W + 30) b.gone = true;
   if (b.t > 0.12 && Math.hypot(b.vx, b.vy) > 90) {
    const a = birds().find(a => Math.abs(a.l.x - b.x) < 13 * a.size + b.r * 0.6 && b.y > a.l.floor - 2 && b.y - b.r < a.l.floor + 42 * a.size);
    if (a && !(b.bird && b.t < 0.5)) {
     a.snow = 1;
     const d = Math.sign(b.vx) || 1,
      big = b.r;
     burst(b, true);
     heap(a.l.x + d * 18, big * big * 1.4, 14);
     s.onHit?.(a, d, big);
    }
   }
  }
  for (let i = 0; i < s.balls.length; i++) for (let j = 0; j < s.balls.length; j++) {
   const a = s.balls[i],
    b = s.balls[j];
   if (a === b || a.gone || b.gone || a.on || a === s.held || a.on === b || b.on === a) continue;
   const dx = a.x - b.x,
    dy = a.y - b.y,
    d = Math.hypot(dx, dy) || 1,
    m = a.r + b.r;
   if (d > m) continue;
   if (dy > d * 0.5 && a.r <= b.r * 1.25 && !s.balls.some(q => q.on === b) && Math.hypot(a.vx, a.vy) < 330) {
    a.on = b;
    a.lean = Math.max(-0.1, Math.min(0.1, dx / b.r * 0.2));
    a.rest = 0;
    b.vx = 0;
    continue;
   }
   if (i < j || b.on) {
    const nx1 = dx / d,
     k = (m - d) / 2;
    a.x += nx1 * k;
    if (!b.on && b !== s.held && !b.owner) b.x -= nx1 * k;
    const v = (a.vx - b.vx) * nx1;
    if (v < 0) {
     a.vx -= v * nx1 * 0.6;
     if (b !== s.held && !b.owner) b.vx += v * nx1 * 0.6;
    }
   }
  }
  s.balls = s.balls.filter(b => !b.gone);
  for (const b of s.balls) if (b.on && !b.face && b.rest > 0.9 && b !== s.held && !s.balls.some(q => q.on === b)) {
   b.face = true;
   b.sinceFace = w.t;
   powder(b.x, b.y + b.r, 4, 0, 50);
   s.onSnowbird?.(b);
  }
 }
 s.step = dt => {
  const f = s.force;
  if (s.presse && w.t > s.presse) s.presse = 0;
  if (s.aim !== null) s.gust += (s.aim - s.gust) * Math.min(1, dt * (s.presse ? 2.4 : 0.9));
  if (s.vor) {
   const v = s.vor;
   v.t += dt;
   v.x += v.v * dt * (0.5 + wave(v.t * 0.8));
   if (v.t > v.T || v.x < -30 || v.x > W + 30) s.vor = null;
  }
  if (s.kind === 'pluie') {
   due += f * dt * W / 5.2 / HF;
   while (due > 1) {
    due--;
    const z = r();
    put({
     k: 'pluie',
     x: between(-60, W + 60),
     y: H + between(0, 20),
     vx: s.slant * (0.6 + 0.5 * z),
     vy: -(290 + 150 * z),
     z,
     end: z < 0.4 ? between(0, 5) : 0,
     life: 2
    });
   }
   s.wet = Math.min(1, s.wet + f * dt / (s.presse ? 2.5 : 16));
  } else s.wet = Math.max(0, s.wet - dt / 26);
  for (const t of pools()) {
   if (t.dry) {
    t.size -= dt / 5;
    if (t.size <= 0) t.gone = true;
   } else if (s.kind === 'pluie' && w.t > t.at) t.size = Math.min(1, t.size + dt * f / (s.presse ? 1.3 : 9));
   if (t.ring > 0) t.ring -= dt;
  }
  if (s.kind === 'pluie' && s.deep > 0) for (let i = 0; i < N; i++) s.snow[i] = Math.max(0, s.snow[i] - dt * 1.2 * f);
  if (s.kind === 'neige' && s.presse) {
   for (let i = 0; i < N; i++) if (s.snow[i] < 8) s.snow[i] += dt * 1.7 * SHORE[i] * (0.6 + 0.8 * wave(i * COL / 58 + 3)) * Math.min(1, f * 2);
   if (odds(dt * 14)) put({
    k: 'flocon',
    x: between(0, W),
    y: between(H * 0.2, H),
    vy: -30 * HF,
    z: r(),
    ph: r() * 6,
    life: 40
   });
  }
  if (s.kind === 'neige') {
   due += f * dt * W / 56 / HF;
   while (due > 1) {
    due--;
    const z = r();
    put({
     k: 'flocon',
     x: between(-20, W + 20),
     y: H + between(0, 14),
     vy: -(20 + 26 * z) * HF,
     z,
     ph: r() * 6,
     life: 40
    });
   }
  }
  if (s.kind === 'vent') {
   due += ((s.fall ?? 0) * 0.16 + s.gust * 1.25) * dt * Math.max(W, 560) / 43 * (0.25 + 1.5 * wave(w.t * 0.7)) * (s.presse ? 5 : 1);
   while (due > 1) {
    due--;
    const fromTop = odds(s.gust > 0.3 ? 0.22 : 0.7),
     z = Math.sqrt(r());
    put({
     k: 'feuille',
     x: fromTop ? between(-20, W + 20) : s.wind > 0 ? -8 : W + 8,
     y: fromTop ? H - between(0, 30) : odds(0.45) ? between(2, 34) : between(20, H * 0.8),
     z,
     ph: r() * 6,
     c: r() * (s.petal ? PETALS : LEAVES).length | 0,
     petal: s.petal,
     sp: between(0.75, 1.3),
     life: 400,
     hold: between(0.2, 0.62),
     w0: between(0.6, 1.5)
    });
   }
  }
  const room = Math.round(Math.max(13, W / 26));
  let ground = 0;
  for (const p of P) {
   p.t += dt;
   if (p.k === 'pluie') {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    const a = p.z > 0.4 && under(p.x, p.y);
    if (p.z > 0.4 && s.toit?.(p.x, p.y)) {
     p.dead = true;
     if (odds(0.5)) splash(p.x, p.y + 2, 1, '#b7d3e2', 38);
    } else if (a && !a.parapluie) {
     p.dead = true;
     if (odds(0.4)) splash(p.x, p.y + 2, 1, '#9fc3d6', 30);
     a.rained = Math.min(1, (a.rained ?? 0) + 0.02);
    } else if (a && p.y < a.l.floor + 34 * a.size) p.dead = true;else if (p.y <= p.end) {
     p.dead = true;
     if (p.z >= 0.4 && p.x > 8 && p.x < W - 8) {
      const t = pools().find(q => Math.abs(q.x - p.x) < 15 * q.size * q.wide);
      if (t) {
       t.ring = 0.5;
       t.rx = p.x;
      }
      if (odds(t ? 0.7 : 0.4)) splash(p.x, 1, t || odds(0.3) ? 2 : 1);
     }
    }
   } else if (p.k === 'eclat') {
    p.vy -= 420 * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.y < 0) p.dead = true;
   } else if (p.k === 'poudre') {
    p.vy -= 170 * dt;
    p.vx *= 1 - dt * 1.6;
    p.x += (p.vx + air(p.x) * 260) * dt;
    p.y += p.vy * dt;
    if (p.y < 0) p.dead = true;
   } else if (p.k === 'flocon') {
    p.vx += ((s.slant ?? 0) * (0.5 + p.z) + Math.sin(p.t * 1.1 + p.ph) * 11 + Math.sin(p.t * 0.43 + p.ph * 2) * 9 + air(p.x, p.y) * 240 - p.vx) * dt * 2;
    p.vy += (-(20 + 26 * p.z) * HF - p.vy) * dt * 2;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    const i = at(p.x),
     a = p.z > 0.4 && under(p.x, p.y);
    if (a) {
     p.dead = true;
     a.snow = Math.min(1, (a.snow ?? 0) + 0.045);
    } else if (p.y <= s.snow[i]) {
     if (edge(p.x) > 8) {
      p.dead = true;
      const lim = TOP * SHORE[i] * (0.62 + 0.55 * wave(p.x / 58 + 3));
      if (s.snow[i] < lim) heap(p.x, 17 * HF * (s.hurry < 1 ? 2.4 : 1) * (1 - s.snow[i] / (lim * 1.35)), 15);
     } else if (p.y < -s.rive(p.x) - 3) p.dead = true;
    }
   } else if (p.k === 'feuille' || p.k === 'brin') leaf(p, dt);
   if (p.sol) {
    ground++;
    if (!s.busy) p.life = Math.min(p.life, p.t + 3);
   }
   if (p.t > p.life || p.x < -70 || p.x > W + 70) p.dead = true;
  }
  function leaf(p, dt) {
   const g = air(p.x, p.y),
    G = Math.abs(g),
    v = s.vor;
   if (v && !p.o && p.k === 'feuille' && Math.abs(p.x - v.x) < 40 && p.y < 90) {
    p.o = {
     a: Math.atan2(0, p.x - v.x),
     h: p.y,
     up: between(9, 30),
     wob: r() * 6
    };
    p.sol = false;
   }
   if (p.o) {
    if (!v) {
     p.vx = Math.cos(p.o.a) * 60 + s.wind * 40;
     p.vy = between(-10, 30);
     p.o = null;
    } else {
     const o = p.o;
     o.a += dt * v.d * (7.5 - o.h * 0.03);
     o.h += o.up * dt * (0.4 + 0.6 * wave(v.t + o.wob));
     if (o.h > 120) o.up = -Math.abs(o.up);
     const R = 7 + o.h * 0.3,
      X = v.x + Math.cos(o.a) * R,
      k = Math.min(1, dt * 7);
     p.x += (X - p.x) * k;
     p.y += (Math.max(1, o.h + Math.sin(o.a + 1) * 5) - p.y) * k;
     p.back = Math.sin(o.a) > 0;
     return;
    }
   }
   if (p.sol) {
    p.y = s.snow[at(p.x)] + 1;
    if (G > p.hold || s.front !== undefined && (s.wind > 0 ? p.x < s.front : p.x > s.front)) {
     p.sol = false;
     p.vy = between(24, 80) + G * 70;
     p.vx = g * 120;
    } else if (G > p.hold * 0.7) {
     p.x += g * 34 * dt * (0.5 + 0.5 * Math.sin(p.t * 9 + p.ph));
     p.ph += dt * 1.5;
    }
    return;
   }
   const k = p.w0 ?? 1,
    vx = g * (150 + 230 * p.z) * p.sp + Math.sin(p.t * 1.7 * k + p.ph) * 20 * (1 - Math.min(1, G));
   p.vx += (vx - p.vx) * dt * 2.2;
   const lift = (Math.sin(p.x * 0.013 * k + p.ph + w.t * 1.2) * 0.6 + wave(p.x / 90 + p.ph) - 0.42) * 118 * G,
    fall = -(17 + 13 * k) + Math.cos(p.t * 1.7 * k + p.ph) * 9;
   p.vy += (lift + fall + (p.y < 18 ? 46 * G : 0) - p.vy) * dt * 2.8;
   p.x += p.vx * dt;
   p.y += p.vy * dt;
   if (p.y > H - 6 && p.vy > 0) p.vy = -14;
   const f0 = s.snow[at(p.x)] + 1;
   if (p.y < f0) {
    if (edge(p.x) < 14) {
     if (p.y < -20) p.dead = true;
    } else {
     p.y = f0;
     if (p.k === 'feuille' && G < p.hold * 0.8 && Math.abs(p.vx) < 46) {
      if (ground < room) {
       p.sol = true;
       p.face = r() * 3 | 0;
       p.vx = p.vy = 0;
      } else p.dead = s.kind !== 'vent';
     } else p.vy = Math.abs(p.vx) * between(0.1, 0.42) + 8;
    }
   }
  }
  for (let i = P.length - 1; i >= 0; i--) if (P[i].dead) P.splice(i, 1);
  if (s.kind === 'pluie' && s.force > 0.2) for (const a of w.actors) if (a.snow) a.snow = Math.max(0, a.snow - dt * 0.2);
  if (s.front !== undefined) for (const t of w.things) if (!t.held && (t.k === 'feuille' || t.k === 'brin') && !t.blown && (s.wind > 0 ? t.x < s.front : t.x > s.front)) {
   t.blown = true;
   t.gone = true;
   if (t.by) {
    t.by.aim = null;
    t.by = null;
   }
   put({
    k: t.k,
    x: t.x,
    y: t.y + 2,
    vy: 90,
    z: r(),
    ph: r() * 6,
    c: t.tint ?? 0,
    sp: 1.1,
    hold: 0,
    life: 6
   });
  }
  let sum = 0;
  for (let i = 0; i < N; i++) sum += s.snow[i];
  s.deep = sum / N;
  if (sum > 0) {
   const S = s.snow,
    k = Math.min(0.45, dt * 14);
   for (let n = 0; n < 2; n++) for (let i = 1; i < N; i++) {
    const d = S[i] - S[i - 1],
     m = Math.abs(d),
     q = m > 0.62 ? (m - 0.62) * k : 0,
     soft = d * Math.min(0.3, dt * 3.2);
    const v = Math.sign(d) * q + soft;
    S[i] -= v;
    S[i - 1] += v;
   }
   for (let i = 0; i < N; i++) {
    const m = 34 * SHORE[i];
    if (S[i] > m) S[i] = m;
    if (S[i] < 0.02) S[i] = 0;
   }
   for (const a of birds()) if (a.level === 0 && a.l.y < 3) {
    const n = 9 * a.size,
     i0 = at(a.l.x - n),
     i1 = at(a.l.x + n);
    let got = 0;
    for (let j = i0; j <= i1; j++) {
     const u = (j * COL + 1 - a.l.x) / n,
      m = 3 + u * u * 5;
     if (S[j] > m) {
      const q = Math.min(S[j] - m, dt * 50);
      S[j] -= q;
      got += q * COL;
     }
    }
    if (got > 0) {
     heap(a.l.x - n - 5, got * 0.35, 6);
     heap(a.l.x + n + 5, got * 0.35, 6);
    }
   }
   if (s.front !== undefined) for (let i = 0; i < N; i++) if (S[i] > 0 && (s.wind > 0 ? i * COL < s.front : i * COL > s.front)) {
    if (odds(0.11)) powder(i * COL, S[i], 1, s.wind * 120, 90);
    S[i] = 0;
   }
  }
  if (s.front !== undefined) for (const b of s.balls) if (s.wind > 0 ? b.x < s.front : b.x > s.front) {
   b.on = null;
   b.vx += s.wind * 900 * dt;
   b.vy = Math.max(b.vy, 40);
  }
  if (s.balls.length) balls(dt);
  for (const a of w.actors) {
   if (a.rained && s.kind !== 'pluie') a.rained = Math.max(0, a.rained - dt / 30);
   if (a.snow && a.l.mode !== 'perch') a.snow = 0;
  }
 };
 s.paint = () => {
  const back = [],
   front = [],
   side = x => Math.min(1, (x + 6) / 26, (W + 6 - x) / 26),
   high = y => Math.min(1, (H - y) / 90);
  if (s.wet > 0.05) back.push([14, 1, W - 28, 1, tone('#5b7a8c', s.wet * 0.7)]);
  for (const p of P) {
   const x = p.x,
    y = p.y,
    a = Math.min(side(x), high(y), p.sol ? (p.life - p.t) / 1.5 : 1);
   if (a <= 0.06) continue;
   if (p.k === 'pluie') {
    const L = 5 + 7 * p.z;
    (p.z < 0.55 ? back : front).push([x, y + L, 1, L, tone('#86a9bd', a * (0.3 + 0.55 * p.z))]);
   } else if (p.k === 'eclat') front.push([x, y + 1, 1, 1, p.c]);else if (p.k === 'poudre') front.push([x, y + p.s, p.s, p.s, tone('#e6edf4', Math.min(1, (p.life - p.t) * 3))]);else if (p.k === 'flocon') {
    const q = p.z > 0.82 ? 2.5 : p.z > 0.5 ? 2 : p.z > 0.22 ? 1.5 : 1;
    (p.z > 0.45 ? front : back).push([x, y + q, q, q, tone('#eef3f8', a * (0.4 + 0.6 * p.z))]);
   } else if (p.k === 'brin') front.push([x - 5, y + 2, 5, 1, '#94703f'], [x, y + 1 + Math.sin(p.t * 9) * 2, 5, 1, '#7a5838']);else if (p.k === 'feuille') {
    const [A, B, C] = (p.petal ? PETALS : LEAVES)[p.c].map(c => tone(c, a * (p.z < 0.4 ? 0.62 : 1))),
     L = p.back || p.z < 0.45 ? back : front,
     F = p.sol ? p.face : (p.t * (2.2 + Math.min(6, Math.hypot(p.vx, p.vy) * 0.05)) * p.sp + p.ph | 0) % 4;
    if (p.petal || p.z < 0.3) L.push([x, y + 2, F % 2 ? 2 : 3.5, F % 2 ? 2.5 : 1.5, A]);else if (p.sol) F === 0 ? L.push([x - 4, y + 1.5, 8, 2, C], [x - 3, y + 2.5, 5, 1.5, A]) : F === 1 ? L.push([x - 3, y + 1.5, 7, 2, A], [x + 1, y + 3, 3, 1.5, B]) : L.push([x - 4, y + 1, 9, 1.5, A], [x - 2, y + 1.5, 4, 1, B]);else if (F === 0) L.push([x - 4, y + 3, 8, 2, A], [x - 2, y + 4, 5, 1.5, B]);else if (F === 1) L.push([x - 1.5, y + 6, 3, 6, A], [x, y + 5, 1.5, 4, B]);else if (F === 2) L.push([x - 4, y + 2, 8, 1.5, C], [x - 2, y + 2.5, 4, 1, A]);else L.push([x - 3, y + 4, 4, 2.5, B], [x, y + 2, 4, 2, A]);
   }
  }
  for (const b of s.balls) {
   const L = disc(Math.round(b.x), Math.round(b.y), b.r, '#eef3f8'),
    q = b.r * 0.52,
    m = b.on || s.balls.some(k => k.on === b);
   L.push([b.x - b.r * 0.55, b.y - b.r * 0.55, b.r * 1.1, 1.5, '#cbd7e3'], [b.x + b.r * 0.35, b.y - b.r * 0.2, b.r * 0.4, 1.5, '#d8e1ea']);
   if (!m) L.push([b.x + Math.cos(-b.a) * q - 1, b.y + Math.sin(-b.a) * q + 1, 2, 1.5, '#c3d0dd'], [b.x + Math.cos(2.4 - b.a) * q - 1, b.y + Math.sin(2.4 - b.a) * q + 1, 2, 1.5, '#c3d0dd']);
   if (b.face) {
    const t = Math.min(1, (w.t - b.sinceFace) * 2),
     e = b.r * 0.34,
     o = b.on;
    L.push([b.x - e - 1, b.y + e + 1, 2, 2.5, '#26262b'], [b.x + e, b.y + e + 1, 2, 2.5, '#26262b'], [b.x - 1, b.y, 4 + b.r * 0.45 * t, 2, '#f09a3c'], [b.x - 1, b.y + b.r + 3, 1, 3, '#7a5838'], [b.x + 2, b.y + b.r + 4, 1, 4, '#7a5838']);
    if (o) L.push([o.x - o.r - 5 * t, o.y + o.r * 0.35 + 2, 7 * t, 1.5, '#7a5838'], [o.x + o.r - 2, o.y + o.r * 0.35 + 3, 7 * t, 1.5, '#7a5838'], [o.x - o.r - 6 * t, o.y + o.r * 0.35 + 4, 1.5, 3, '#94703f'], [o.x + o.r + 4 * t, o.y + o.r * 0.35 + 5, 1.5, 3, '#94703f']);
   }
   front.push(...L);
  }
  const S = s.snow;
  let top = 0;
  for (let i = 0; i < N; i++) if (S[i] > top) top = S[i];
  if (top > 0.3) {
   const level = (lift, step, c, soft) => {
    let open = new Map();
    const max = Math.ceil(top) + 1;
    for (let k = 0; k <= max; k += step) {
     const now = new Map();
     for (let i = 0; i < N;) {
      if (S[i] - lift < k + soft) {
       i++;
       continue;
      }
      let j = i;
      while (j < N && S[j] - lift >= k + soft) j++;
      if (j - i > 1) now.set(i * 4096 + j, open.get(i * 4096 + j) ?? k);
      i = j;
     }
     for (const [q, k0] of open) if (!now.has(q)) {
      const i = q / 4096 | 0,
       j = q % 4096;
      front.push([i * COL, k, Math.min(W, j * COL) - i * COL, k - k0, c]);
     }
     open = now;
    }
   };
   level(0, 1, '#8b9299', 0.3);
   level(0, 1, '#f3f7fa', 0.8);
   level(4, 3, '#dbe5ee', 0.5);
   for (const x of [10, W - 16]) if (S[at(x + 3)] > 0.6) front.push([x, 0, 6, 1, '#cfdbe6']);
  }
  return { back, front };
 };
 return s;
}
