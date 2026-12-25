// @ts-nocheck: number work on small records, written by a script from the workbench where the bird's life is made.
import { picture } from "../perch";
import { high } from "../life";
import { sign, bug } from "../things";
import { tight, mix, ball } from "./family";
import { HELD } from "./gestures";
const r3 = n => Math.round(n * 1000) / 1000;
const grid = (rows, x, y, col, s = 2) => rows.flatMap((r, j) => [...r.matchAll(/(.)\1*/g)].filter(m => m[1] !== '.').map(m => [x + (m.index - r.length / 2) * s, y + (j - rows.length) * s, m[0].length * s, s, col[m[1]]]));
const EGG = '#9cc4b0',
 SPOT = '#a9775a';
function egg(e, n) {
 const x = e.x + (e.rock ? [0, 1, 0, -1][n >> 3 & 3] : 0),
  y = -8 - Math.round(e.tilt * 2),
  out = ball(x, y, 14, 17, EGG, 0.26),
  a = Math.round(e.turn * 5);
 for (const [sx, sy] of [[-4, -5], [2, -9], [4, -4], [-1, -12]]) {
  const q = ((sx + a + 5) % 11 + 11) % 11 - 5;
  if (Math.abs(q) < 5) out.push([x + q, y + sy, 2, 2, SPOT]);
 }
 out.push([x - 4, y - 13, 2, 3, '#d6ebdf']);
 const K = '#33403a';
 if (e.crack > 0) out.push([x - 5, y - 10, 4, 1, K], [x - 2, y - 12, 1, 3, K]);
 if (e.crack > 1) out.push([x - 1, y - 10, 3, 1, K], [x + 2, y - 12, 1, 3, K], [x + 3, y - 10, 3, 1, K]);
 if (e.crack > 2) out.push([x - 2, y - 14, 5, 5, '#2b2320'], [x - 1, y - 12 - (n >> 4 & 1), 3, 2, '#d9a53c']);
 return out;
}
function chick(c, n, t) {
 const T = t - c.doT,
  D = c.beg || c.full || c.pick ? '' : c.do;
 const g = c.age,
  W = Math.round(6 + 4 * g) * 2,
  H = Math.round(5 + 4.5 * g) * 2,
  open = c.beg || !!c.full,
  gulp = t - c.gulp < 0.9 ? Math.round(2 * Math.sin((t - c.gulp) * 10)) : 0;
 const sway = open ? [0, 1, 0, -1][(n >> 2) + (c.ph | 0) & 3] : 0,
  x = Math.round(c.x + sway + (c.shoveT > t ? c.shove * 3 : 0) + (D === 'pousse' ? 2 * Math.sin(T * 9) * (T < 0.8) : D === 'bouge' ? Math.sin(T * 5) * (T < 1.2) : 0)),
  y = Math.round(-7 - c.up * (19 + 5 * g)) + gulp,
  skin = mix('#cf9581', '#7a583c', Math.min(1, g * 1.4)),
  dark = mix(skin, '#2a1c12', 0.22),
  out = [];
 out.push([x - 3, y - 3, 7, -y - 1, dark], ...ball(x, y, W, H, skin));
 if (g > 0.3) out.push([x - W / 2 + 3, y - 4, W - 7, 3, mix(skin, '#c39a64', 0.55)]);
 if (g > 0.6) out.push([x - 4, y - 7, 2, 2, '#4d3727'], [x + 2, y - 6, 2, 2, '#4d3727']);
 const ey = y - Math.round(H * 0.5);
 if (open) {
  out.push(...grid(['Y.....Y', 'YO...OY', 'YOOOOOY', '.YRRRY.', '..YYY..'], x + 1, y - H + 5, { Y: '#ffdc7c', O: '#ff9340', R: '#cf4a2c' }));
  if (g > 0.35) out.push([x + 2, ey + 2, 3, 2, '#17141c']);
  if (c.full) for (const q of HELD.bout) out.push([x + q[0], y - H - 6 + q[1], q[2], q[3], q[4]]);
 } else {
  out.push([x - 2, y - H - 3, 1, 4, '#bfae98'], [x + 2, y - H - 4, 1, 5, '#bfae98']);
  const shut = g < 0.35 || Math.floor(t * 3 + c.ph) % 17 === 0 || c.up < 0.18 || D === 'dort' || D === 'boude',
   look = D === 'regarde' || D === 'suit' ? Math.sin(T * 1.3) > 0 ? 1 : -1 : -1;
  if (D === 'baille' && T < 0.9) {
   out.push([x - 3, ey + 2, 7, 6, '#ffdc7c'], [x - 2, ey + 3, 5, 4, '#cf4a2c']);
   return out.filter(d => d[2] > 0 && d[3] > 0);
  }
  if (g > 0.3 && D === 'etire' && T < 1.6) {
   const l = Math.round(9 * Math.sin(T / 1.6 * Math.PI));
   out.unshift([x + W / 2 - 3, y - H * 0.5 - (l >> 1), l + 3, 4, dark], [x + W / 2 + l - 2, y - H * 0.5 - (l >> 1) + 3, 3, 4, '#4d3727']);
  }
  if (g > 0.3 && D === 'bat' && T < 1.4) {
   const q = (n >> 2) % 2 ? -5 : 1;
   out.unshift([x - W / 2 - 6, y - H * 0.5 + q, 9, 4, dark], [x + W / 2 - 3, y - H * 0.5 + q, 9, 4, dark]);
  }
  if (look > 0) {
   out.push(shut ? [x + 1, ey + 2, 4, 1, '#5a3a30'] : [x + 2, ey, 4, 4, '#17141c'], [x + W / 2 - 3, ey + 4, 6, 2, '#f2cf6a'], [x + W / 2 - 3, ey + 6, 4, 1, '#c98f34']);
   if (!shut) out.push([x + 2, ey, 2, 1, '#fff']);
   return out.filter(d => d[2] > 0 && d[3] > 0);
  }
  if (D === 'toilette' && T < 2) {
   const q = (T * 5 | 0) % 2;
   out.push([x - 5, ey + 4, 4, 1, '#5a3a30'], [x - W / 2, ey + 8 + q, 5, 3, '#f2cf6a']);
   return out.filter(d => d[2] > 0 && d[3] > 0);
  }
  out.push(shut ? [x - 4, ey + 2, 4, 1, '#5a3a30'] : [x - 5, ey, 4, 4, '#17141c']);
  if (!shut) out.push([x - 5, ey, 2, 1, '#fff']);
  out.push([x - W / 2 - 3, ey + 4, 6, 2, '#f2cf6a'], [x - W / 2 - 1, ey + 6, 4, 1, '#c98f34']);
 }
 return out.filter(d => d[2] > 0 && d[3] > 0);
}
const LEAF = [['#a5673a', '#c07f45', '#6e4526'], ['#8f7a35', '#b39a48', '#5f5122'], ['#8c4a30', '#ab6240', '#5c2f20']];
function item(t, W) {
 if (t.k === 'goutte') return [[-1, -3, 2, 3, '#9fc3d6']];
 if (t.k === 'flaque') {
  const w = Math.round(30 * t.size * t.wide) * 2,
   j = Math.round(w * 0.14);
  if (w < 8) return [];
  const out = [[-w / 2 + j, -3, w - 2 * j, 1, '#7fa6ba'], [-w / 2, -2, w, 2, '#4f7488'], [-w / 2 + j * 0.6, 0, w - j * 1.5, 1, '#3d5b6c'], [-w / 2 + j * 1.6, -2, w * 0.2, 1, '#b4d3df']];
  if (t.ring > 0) {
   const q = Math.round((0.6 - t.ring) * 22) + 2,
    x = Math.max(-w / 2 + q, Math.min(w / 2 - q, (t.rx - t.x) * 2));
   out.push([Math.round(x - q), -2, q * 2, 1, '#a9cbd9']);
  }
  return out;
 }
 if (t.k === 'caillou') return [[-3, -4, 6, 4, '#8a8780'], [-2, -5, 3, 1, '#aaa79f']];
 if (t.k === 'ver') {
  const q = Math.sin(t.t * 9) > 0 ? 1 : 0;
  return [[-5, -2 - q, 4, 2, '#d08a7a'], [-1, -2, 4, 2, '#c07a6c'], [3, -3 + q, 3, 2, '#d08a7a']];
 }
 if (t.k === 'papillon') {
  const [a, b] = [['#e9b24a', '#f6d58a'], ['#8fb4e6', '#c4dbf6'], ['#e8e2d2', '#ffffff']][t.tint ?? 0],
   q = t.still ? Math.sin(t.t * 2.2) > 0.3 ? 1 : 0 : (t.t * 14 | 0) % 2;
  return q ? [[-1, -7, 2, 7, '#6b5f52'], [-7, -10, 6, 6, a], [1, -10, 6, 6, a], [-5, -4, 4, 4, b], [1, -4, 4, 4, b]] : [[-2, -7, 2, 7, '#6b5f52'], [-1, -13, 5, 6, a], [0, -8, 5, 4, a], [0, -4, 4, 3, b]];
 }
 const up = t.y > 1,
  f = up ? (t.t * 5 | 0) % 4 : 0;
 if (t.k === 'feuille') {
  const [a, b, c] = LEAF[t.tint ?? 0];
  return f === 1 ? [[-2, -6, 3, 6, a], [-1, -8, 1, 3, c]] : f === 3 ? [[-5, -2, 10, 2, c]] : [[-6, -3, 11, 3, a], [-4, -5, 7, 2, b], [-7, -2, 14, 1, c]];
 }
 if (t.k === 'brin') return [[-9, -3, 10, 2, '#94703f'], [0, -2, 10, 2, '#7a5838'], [-5, -5, 2, 3, '#a98352']];
 return [];
}
const caps = new WeakMap();
function cap(d, much) {
 let T = caps.get(d);
 if (!T) {
  T = [];
  const R = d.rects;
  let x0 = 1e9,
   x1 = -1e9;
  for (let i = 0; i < R.length; i += 5) {
   x0 = Math.min(x0, R[i]);
   x1 = Math.max(x1, R[i] + R[i + 2]);
  }
  const S = 5;
  for (let x = x0 + 6; x < x1 - 8; x += S) {
   let y = 1e9;
   for (let i = 0; i < R.length; i += 5) if (R[i] < x + S - 1 && R[i] + R[i + 2] > x + 1 && R[i + 2] > 3) y = Math.min(y, R[i + 1]);
   if (y < 1e9) T.push([x, y]);
  }
  const top = Math.min(...T.map(q => q[1]));
  T = T.filter(q => q[1] < top + 34);
  caps.set(d, T);
 }
 return T.filter((q, i) => i * 7 % 10 / 10 < much * 1.3).map(([x, y], i) => [x, y - 1, 5, 1 + Math.round(much * (i % 3 ? 2 : 1)), '#eef3f8']);
}
export function boxes(w, { W, H, px, cw, ch, clip }) {
 const X = px / cw,
  Y = px / ch,
  A = w.actors.filter(a => a.l.mode !== 'away'),
  n = A.length;
 const box = d => ({
  p: {
   left: r3(d[0] * X),
   top: r3(d[1] * Y),
   width: r3(d[2] * X + 0.1 / cw),
   height: r3(d[3] * Y + 0.1 / ch),
   backgroundColor: d[4]
  },
  children: []
 });
 const spot = (x, y, kids) => ({
  p: {
   left: r3(x * X + 0.06 / cw),
   top: r3(y * Y + 0.06 / ch),
   width: r3(X),
   height: r3(Y)
  },
  children: kids
 });
 const thing = (x, y, dots) => spot(Math.round(x / px), Math.round((H - y) / px), (clip ? dots.filter(d => {
  const c = x + (d[0] + d[2] / 2) * px;
  return c > 1 && c < W - 1;
 }) : dots).map(box));
 const N = w.nest,
  laid = N ? N.S.slice(0, Math.max(0, N.laid)) : [];
 if (N && N.wove !== N.laid) {
  N.wove = N.laid;
  N.kept = [tight(laid.flatMap(s => s.back), 6), tight(laid.flatMap(s => s.dots), 9)];
 }
 const inN = a => N && a.l.mode === 'perch' && a.floor !== null && a.floor <= 4.01 && Math.abs(a.l.x - w.nx) < 12,
  sat = A.filter(inN),
  free = A.filter(a => !inN(a)),
  over = sat.some(a => a.l.floor < 5);
 const Q = w.duel,
  tie = Q ? (() => {
   const a = [Q.a.x + 1, -(7 + Q.a.up * (19 + 5 * Q.a.age) + 17)],
    b = [Q.b.x + 1, -(7 + Q.b.up * (19 + 5 * Q.b.age) + 17)],
    j = Math.round(Math.sin((w.t - Q.t) * 14) * 2);
   return [0, 1, 2, 3].map(i => [Math.round(a[0] + (b[0] - a[0]) * i / 4) + j - (b[0] < a[0] ? 4 : 0), Math.round(a[1] + (b[1] - a[1]) * i / 4) + (i % 3 ? 1 : 0), 5, 2, i % 2 ? '#c07a6c' : '#e09a8a']);
  })() : [];
 const inside = !N || over ? [] : [...w.eggs.flatMap(e => egg(e, w.n)), ...w.chicks.flatMap(c => chick(c, w.n, w.t)), ...(w.shell ? [[w.shell.x - 4, -19, 8, 4, '#b9d8c8'], [w.shell.x - 3, -21, 4, 2, '#9cc4b0'], [w.shell.x - 2, -17, 5, 2, '#eef4ec']] : []), ...tie];
 const fixed = (N ? N.kept[0].length + N.kept[1].length : 0) + inside.length,
  gros = w.betes.L.filter(b => b.gros && b.t > 0).length,
  busy = w.sky.P.length,
  most = gros ? gros > 1 || busy > 40 ? 84 : 118 : busy > 40 && n < 3 ? Math.max(84, 150 - 40 * (n - 1) - (N ? 20 : 0)) : n < 2 && !N ? 190 : Math.max(70, Math.min(n > 1 ? 112 : 180, (290 - fixed) / n / 1.12 | 0));
 const bird = a => {
  const l = a.l,
   vole = l.mode === 'fly',
   d = clip && vole && a.a.pic && w.t - (a.vu ?? 0) < 0.044 ? a.a.pic : (a.vu = w.t, picture(a.a, a.u, n > 1 ? 2 : 0, most)),
   kids = [],
   bx = Math.round(d.beak[0] - d.x),
   by = Math.round(d.beak[1] - d.y),
   f = l.p.flip > 0.5 ? -1 : 1;
  const e = w.lueur ? Math.min(w.t - w.lueur.t, 1) : 1,
   feu = e < 0.9 ? 0.42 * Math.min(1, e * 14) * (1 - e / 0.9) ** 1.5 : 0,
   pal = feu > 0.03 ? d.pal.map(c => vire(c, w.lueur.c, Math.round(feu * 12) / 12)) : d.pal;
  for (let i = 0; i < d.rects.length; i += 5) kids.push(box([d.rects[i], d.rects[i + 1], d.rects[i + 2], d.rects[i + 3], pal[d.rects[i + 4]]]));
  if (a.snow > 0.12) for (const q of cap(d, a.snow)) kids.push(box(q));
  if (a.carry) for (const t of HELD[a.carry] ?? []) kids.push(box([bx + (f > 0 ? t[0] : -t[0] - t[2]), by + t[1], t[2], t[3], t[4]]));
  const low = Math.round((a.cache ?? 0) / px);
  if (low) {
   const max = -Math.round(d.y) - low;
   for (let i = kids.length - 1; i >= 0; i--) {
    const p = kids[i].p,
     t = p.top / Y,
     h = p.height / Y;
    if (t >= max) kids.splice(i, 1);else if (t + h > max) p.height = r3((max - t) * Y);
   }
  }
  const ox = Math.round(l.x / px + d.x),
   oy = low + Math.round((H - l.y - high(l)) / px + d.y);
  if (a.tug?.on) {
   const gx = Math.round(a.tug.x / px) - ox,
    gy = Math.round((H - l.floor) / px) - oy,
    k = 6,
    len = Math.hypot(bx - gx, by - gy),
    T = len > 26 ? 1 : 2;
   for (let i = 0; i < k; i++) {
    const p = i / k,
     q = (i + 1) / k,
     xa = gx + (bx - gx) * p,
     xb = gx + (bx - gx) * q,
     ya = gy + (by - gy) * p,
     yb = gy + (by - gy) * q;
    kids.push(box([Math.round(Math.min(xa, xb)), Math.round(Math.min(ya, yb)), Math.max(T, Math.round(Math.abs(xb - xa))), Math.max(2, Math.ceil(Math.abs(yb - ya))), i % 2 ? '#c07a6c' : '#d08a7a']));
   }
  }
  return spot(ox, oy, kids);
 };
 const bits = A.flatMap(a => a.l.bits.filter(b => b.t > 0).map(b => thing(b.x, b.y, sign(b.k))));
 for (const a of A) if (a.l.bug) bits.push(thing(a.l.x + a.l.bug.x, a.l.y + a.l.bug.y, bug(a.l.n)));
 const low = w.things.filter(t => !t.held && t.k !== 'flaque'),
  pool = w.things.filter(t => t.k === 'flaque');
 free.sort((a, b) => (a.busy ? 1 : 0) - (b.busy ? 1 : 0) || a.id - b.id);
 const petits = w.betes.paint(),
  sky = w.sky.paint(),
  air = L => spot(0, 0, (clip ? L.filter(q => q[0] > 0 && q[0] < W) : L).map(q => box([Math.round(q[0] / px), Math.round((H - q[1]) / px), Math.max(1, Math.round(q[2] / px)), Math.max(1, Math.round(q[3] / px)), q[4]])));
 return {
  p: { width: W / cw, height: H / ch },
  children: [spot(0, 0, petits.filter(b => b.back).map(b => thing(b.x, b.y, b.dots))), air(sky.back), thing(w.nx, 0, N ? N.kept[0] : []), thing(w.nx, 0, inside), spot(0, 0, sat.map(bird)), thing(w.nx, 0, N ? N.kept[1] : []), spot(0, 0, pool.map(t => thing(t.x, 0, item(t)))), spot(0, 0, free.map(bird)), spot(0, 0, low.map(t => thing(t.x, t.y, item(t)))), spot(0, 0, petits.filter(b => !b.back).map(b => thing(b.x, b.y, b.dots))), spot(0, 0, bits), air(sky.front)]
 };
}
const vire = (a, b, k) => /^#[0-9a-f]{6}$/i.test(a) ? '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('') : a;
export const count = b => (b.p.backgroundColor ? 1 : 0) + b.children.reduce((a, c) => a + count(c), 0);
export function paint(g, d, x, y, s, ink) {
 x = Math.round(x + d.x * s);
 y = Math.round(y + d.y * s);
 for (let i = 0; i < d.rects.length; i += 5) {
  g.fillStyle = ink ? ink(d.pal[d.rects[i + 4]]) : d.pal[d.rects[i + 4]];
  const a = Math.round(x + d.rects[i] * s),
   b = Math.round(y + d.rects[i + 1] * s);
  g.fillRect(a, b, Math.round(x + (d.rects[i] + d.rects[i + 2]) * s) - a, Math.round(y + (d.rects[i + 1] + d.rects[i + 3]) * s) - b);
 }
}
