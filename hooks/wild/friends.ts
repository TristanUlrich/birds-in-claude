// @ts-nocheck: number work on small records, written by a script from the workbench where the bird's life is made.
import * as B from "./cat";
import { G } from "./gestures";
const TAU = Math.PI * 2,
 clamp = (v, a = -1, b = 1) => Math.max(a, Math.min(b, v));
const REPOS = { oo: 1, pu: 0.6, o1: 1, queue: 1 },
 RAIDE = { sq: 260, o1: 90, tour: 60, lean: 200, y: 60, sombre: 12, k1: 40 },
 FREIN = { sq: 13, o1: 12, tour: 13, lean: 14, y: 13, sombre: 7 };
Object.assign(G, {
 tete1: () => [[0.1, { sq: 0.16, ft: -0.1 }], [0.09, { sq: -0.1, ft: 0.4, crest: 0 }], [0.2, { ft: 0.1, sq: 0 }]],
 affut: () => [[0.25, { sq: 0.2, lean: 0.24, tail: 0.2, gy: 0.3 }], ...Array.from({ length: 4 }, (_, i) => [0.1, { sway: i % 2 ? 0.09 : -0.09 }]), [0.1, { sway: 0 }]],
 innocent: () => [[0.3, { ft: 0.3, gy: -1, lid: 0.35 }], [0.4, { beak: 0.25, sway: 0.08 }], [0.3, { beak: 0 }], [0.4, { beak: 0.25, sway: -0.08 }], [0.3, { beak: 0, sway: 0 }], [0.3, { ft: 0, gy: 0, lid: 0 }]],
 rire: () => [[0.12, { lid: 1, beak: 0.5, ft: 0.2 }], ...Array.from({ length: 5 }, (_, i) => [0.09, { sq: i % 2 ? 0.09 : -0.03, beak: i % 2 ? 0.2 : 0.55 }]), [0.2, { lid: 0, beak: 0, ft: 0, sq: 0 }]]
});
export function amis(X, h) {
 const { w, F, S, r, between, odds, one, act, turn, hop, run, fly, to, free, here, side, note, sat, W, H, LO, HI, nx, bout, aim, cale, cueille, play, night, day, taken, clear } = h;
 const { scene, suis, fini, crane, cote, front, dans, pres, calme, saison, gobe, mange, pose, attend, mene, tombe, bond, descend, son } = h,
  { STEP, DRAW, BACK, DROIT, LIBRE, trait } = F.kit,
  kill = b => {
   b.gone = true;
  };
 const REACT = {};
 const vivre = (b, dt) => {
  const T = b.to ??= {},
   V = b.vs ??= {};
  const q = b.look?.();
  if (q) {
   T.gx = clamp((q[0] - b.x) / 44);
   T.gy = clamp(((b.oeilh ?? 25) - (q[1] - b.y)) / 40);
  }
  if (b.t > (b.cl ??= b.t + between(1, 3))) {
   b.cl = b.t + between(1.8, 5.5);
   b.clin = b.t + 0.13;
  }
  b.tic = b.t % 4.1 < 0.12 ? b.t % 8.2 < 4 ? 1 : -1 : 0;
  for (const k in T) {
   const v0 = b[k] ?? REPOS[k] ?? 0,
    d = T[k] - v0;
   V[k] = (V[k] ??= 0) + (d * (b.R?.[k] ?? RAIDE[k] ?? 150) - V[k] * (FREIN[k] ?? 17)) * dt;
   b[k] = v0 + V[k] * dt;
  }
  b.o = b.clin > b.t && !b.dort ? 0 : clamp(b.oo ?? 1, 0, 1);
  b.pg = Math.max(0, b.pg ?? 0);
  b.pd = Math.max(0, b.pd ?? 0);
  b.ph = (b.ph ?? 0) + dt * 11;
 };
 for (const k of ['chat']) {
  STEP[k] = (b, dt) => {
   vivre(b, dt);
   PLUS[k]?.(b, dt);
  };
  DROIT.add(k);
  BACK.add(k);
  DRAW[k] = b => {
   const n = Math.floor(b.t * 30);
   if (b._n !== n) {
    b._n = n;
    b._d = B[k](b);
   }
   return b._d;
  };
 }
 const PLUS = {};
 const ami = (k, o = {}) => F.add(k, {
   to: {},
   vs: {},
   gros: 1,
   ...o
  }),
  choc = (b, v = 4) => {
   b.vs.sq = (b.vs.sq ?? 0) + v;
  };
 w.tape = (x, y) => {
  const b = F.L.filter(b => REACT[b.k] && !b.gone && Math.abs(b.x - x) < 30 && y > b.y - 6 && y < b.y + 62 && (b.o1 ?? 1) > 0.25).sort((p, q) => Math.abs(p.x - x) - Math.abs(q.x - x))[0];
  if (b && !b.pris) {
   b.pris = 1;
   side(function* () {
    yield* REACT[b.k](b);
    b.pris = 0;
   }(), null);
   return true;
  }
  if (w.clics && !w.hero?.now) w.clics = null;
  if (w.clics) return w.clics(x, y) !== false;
  const a = w.hero;
  if (y < 44 || !a || !here(a) || a.now === X.picore.dit || F.L.some(b => b.k === 'graine1')) return false;
  F.add('graine1', {
   x: clamp(x, 16, W - 16),
   y,
   vx: 0,
   vy: 20
  });
  w.perform(a, 'picore');
  return true;
 };
 X.picore = {
  dit: "on",
  cool: 1,
  w: () => 0,
  *go(a) {
   const b = F.L.find(b => b.k === 'graine1' && !b.gone);
   if (!b) return;
   if (b.y > 60 && Math.abs(b.x - a.l.x) < 130) {
    if (yield* gobe(a, b, '', 0.85, 2)) {
     yield* act(a, 'avale');
     yield* act(a, 'joie');
    }
   } else {
    yield* suis(a, b, 1.6, () => b.y < 1);
    if (!b.gone && (yield* cueille(a, b, '', 2))) yield* act(a, 'avale');
   }
   a.l.b0 = 0;
   a.carry = '';
   sat(a, 'faim', 0.2);
  }
 };
 const OREILLES = 0.37,
  YEUX = 0.69,
  crete = b => Math.max(0, 78 - (1 - (b.o1 ?? 1)) * B.HAUT) / 2;
 const bete = (x, o = {}) => ami('chat', {
  x,
  y: 0,
  o1: 0,
  oo: 1,
  pu: 0.08,
  oeilh: 23,
  cl: 1e9,
  to: { o1: 0, pu: 0.08 },
  R: { o1: 220 },
  ...o
 });
 function* lent(b, k, v, secs) {
  const v0 = b[k] ?? 0;
  delete b.to[k];
  let t = 0;
  while (t < secs && !b.gone) {
   t += 1 / 60;
   const u = Math.min(1, t / secs);
   b[k] = v0 + (v - v0) * u * u * (3 - 2 * u);
   yield 1 / 60;
  }
  b[k] = b.to[k] = v;
  (b.vs ??= {})[k] = 0;
 }
 const oreille = (b, c = one(['og', 'od'])) => side(function* () {
   b.to[c] = 0.5;
   yield 0.09;
   b.to[c] = -0.05;
   yield 0.1;
   b.to[c] = 0;
  }(), null),
  plonge = b => {
   b.to.o1 = -0.05;
   b.look = null;
  };
 const clac = b => {
  b.to.gueule = 0;
  b.gueule = 0.1;
  b.vs.gueule = 0;
  choc(b, 3);
  S.P.push(...[-1, 1].map(s => ({ k: 'eclat', x: b.x + s * 5, y: 12, vx: s * 60, vy: 40, t: 0, life: 0.25, c: '#f5ecd9' })));
 };
 function* disparait(b, secs = 2.2) {
  yield* lent(b, 'o1', OREILLES, secs * 0.6);
  yield 0.5;
  oreille(b);
  yield 0.7;
  yield* lent(b, 'o1', -0.04, secs * 0.4);
  kill(b);
 }
 const haute = a => {
  const L = (w.lines ?? []).filter(q => !q.tmp && q.x1 - q.x0 > 60 && q.y > 40 && q.y < H - 50);
  if (!L.length) return null;
  const q = one(L),
   x = free(a, clamp(a.l.x, q.x0 + 26, Math.min(q.x1 - 26, W - 30)), q.y, q.x0 + 20, q.x1 - 20);
  return x === null ? null : [x, q.y];
 };
 function* fuit(a, b) {
  const g = haute(a);
  a.hold = null;
  a.busy = false;
  if (g) yield* fly(a, g[0], g[1]);else yield* fly(a, pose(a, b.x > W / 2 ? LO + 40 : nx - 60) ?? a.l.x);
  if (b && !b.gone) a.l.face = b.x > a.l.x ? 1 : 0;
 }
 STEP.chat0 = STEP.chat;
 STEP.chat = (b, dt) => {
  const m = S.hand && w.t - S.hand.t < 1.1 && Math.hypot(S.hand.x - b.x, S.hand.y - 25) < 170 && (b.o1 ?? 0) > 0.55 ? S.hand : null,
   l = b.look;
  if (m) {
   b.look = () => [m.x, m.y];
   b.pu = Math.min(1, (b.pu ?? 0) + dt * 1.5);
  }
  STEP.chat0(b, dt);
  b.look = l;
 };
 REACT.chat = function* (b) {
  if ((b.o1 ?? 0) < 0.3) return;
  const o = b.to.o1;
  b.to.or = 1;
  b.to.gueule = 1;
  b.to.fache = 1;
  b.trem = 0.6;
  b.to.o1 = Math.max(o, 0.9);
  yield 0.55;
  b.trem = 0;
  b.to.gueule = 0;
  b.to.o1 = 0.2;
  yield 1.6;
  b.to.or = 0;
  b.to.fache = 0;
  b.to.o1 = o;
 };
 for (const k of ['patte', 'queue']) {
  STEP[k] = (b, dt) => {
   vivre(b, dt);
   if (b.vers) {
    const d = b.vers() - b.x;
    b.v = (b.v ?? 0) + (clamp(d * 3, -(b.vite ?? 60), b.vite ?? 60) - (b.v ?? 0)) * dt * 5;
    b.x += b.v * dt;
   }
  };
  DRAW[k] = b => {
   const n = Math.floor(b.t * 40);
   if (b._n !== n) {
    b._n = n;
    b._d = B[k](b);
   }
   return b._d;
  };
  DROIT.add(k);
 }
 BACK.add('queue');
 STEP.griffure = b => {
  if (b.t > 0.34) kill(b);
 };
 DRAW.griffure = b => {
  const out = [],
   c = b.t < 0.1 ? '#f5ecd9' : b.t < 0.2 ? '#a59daa' : '#5a5262';
  for (const e of [-11, 0, 11]) for (let i = Math.floor(clamp(b.t * 5 - 0.6, 0, 1) * 13); i < Math.min(13, b.t * 130); i++) {
   const u = i / 12,
    n = u > 0.15 && u < 0.85 ? 3 : 2;
   out.push([Math.round(b.d * (-34 + 68 * u)), Math.round(-62 - 26 * Math.sin(Math.PI * (0.15 + u * 0.85)) + u * 34 + e), 5, n, c]);
  }
  return out;
 };
 DROIT.add('griffure');
 LIBRE.add('griffure');
 function* frappe(p, d, { haut = 74, bas = -8, T = 0.17 } = {}) {
  p.to = {};
  p.d = d;
  p.bx = 0;
  p.gr = 1;
  const pas1 = (x, y) => {
   p.hx = x;
   p.hy = y;
  };
  for (let t = 0; t < 0.2; t += 1 / 60) {
   const u = t / 0.2;
   pas1(-d * 34 * u, -8 - haut * u);
   yield 1 / 60;
  }
  for (let i = 0; i < 6; i++) {
   pas1(-d * (34 + i), -8 - haut - i % 2 * 2);
   yield 1 / 30;
  }
  F.add('griffure', { x: p.x, y: 0, d });
  for (let t = 0; t < T; t += 1 / 60) {
   const u = t / T;
   pas1(d * (-36 + 82 * u), -8 - haut * Math.cos(u * Math.PI / 2) + (bas + 8) * u);
   yield 1 / 60;
  }
  pas1(d * 46, bas);
  if (bas > -14) F.eclats(p.x + d * 23, 1, 7, '#8f8d85', 70);
 }
 function* rentre(p, T = 0.3) {
  const x = p.hx ?? 0,
   y = p.hy ?? -8;
  for (let t = 0; t < T; t += 1 / 60) {
   p.hx = x * (1 - t / T);
   p.hy = y + (22 - y) * t / T;
   yield 1 / 60;
  }
  kill(p);
 }
 const PEUR = { rond: 1, sq: -0.12, trem: 1, puff: -0.03, ft: 0.04, crest: 1.4 };
 scene('matou', "on", 2600, () => calme() ? night() ? 0.9 : 0.4 : 0, function* (a) {
  const s = cote(a);
  if (a.l.x < 110) yield* fly(a, pose(a, 150) ?? a.l.x);
  return { s };
 }, [['guet', 1.4, function* (a, { s }) {
  a.l.face = s > 0 ? 0 : 1;
  let d = 118;
  const b = bete(dans(a.l.x + s * d, 36), {
   look: () => [a.l.x, 26]
  });
  for (let i = 0; i < 2; i++) {
   side(act(a, i ? 'innocent' : 'toilette'), null);
   yield 0.7;
   yield* lent(b, 'o1', OREILLES, 1.5);
   oreille(b);
   yield 0.5;
   yield* lent(b, 'o1', YEUX, 1.1);
   if (!i) {}
   b.to.pu = 0.5;
   yield 0.9;
   yield attend(() => !a.busy, 4);
   a.hold = { turn: 0.9, rond: 1, sq: -0.05 };
   yield 0.32;
   plonge(b);
   yield 0.16;
   a.hold = null;
   yield* turn(a, b.x);
   yield* act(a, 'guette');
   yield* act(a, i ? 'penche' : 'hoche');
   a.l.face = s > 0 ? 0 : 1;
   yield 0.4;
   d -= 34;
   b.x = dans(a.l.x + s * d, 36);
   b.pu = 0.08;
   b.to.pu = 0.08;
   b.look = () => [a.l.x, 26];
  }
  b.x = a.l.x + s * 48;
  yield* lent(b, 'o1', YEUX, 1.7);
  side(lent(b, 'o1', 1, 1.6), null);
  b.to.pu = 1;
  yield 0.9;
  a.busy = true;
  a.hold = { crest: 0, sq: 0.05, lid: 0 };
  b.to.gueule = 0.16;
  yield 0.7;
  a.hold = { ...PEUR, trem: 0.4 };
  yield 0.8;
  a.hold = PEUR;
  a.l.face = s > 0 ? 1 : 0;
  yield 0.9;
  b.to.pu = 0.05;
  b.to.fache = 1;
  yield 0.35;
  b.to.lean = s * 0.1;
  b.to.or = 0.7;
  b.to.gueule = 1;
  yield 0.42;
  side(function* () {
   yield 0.1;
   b.to.lean = -s * 0.3;
   b.R.lean = 700;
   yield 0.09;
   clac(b);
   yield 0.3;
   b.to.lean = 0;
   b.to.or = 0;
  }(), null);
  yield* fuit(a, b);
  b.look = () => [a.l.x, a.l.y + 20];
  side(suis(a, b, 6, () => b.gone), null);
  b.to.pu = 0.6;
  yield 1.6;
  b.to.oo = 0.35;
  yield 0.8;
  yield* disparait(b, 3);
  yield* act(a, 'soupir');
 }], ['patte', 1.4, function* (a, { s }) {
  a.l.face = s > 0 ? 0 : 1;
  const x = dans(a.l.x + s * 54, 40),
   p = ami('patte', { x, d: -s, hx: 0, hy: 14, gr: 0, doigts: 0, gros: 0 });
  side(act(a, 'aile'), null);
  yield 0.6;
  yield* lent(p, 'hy', -8, 0.9);
  p.gr = 1;
  for (let i = 1; i < 5; i++) {
   p.doigts = i;
   F.eclats(x - 6 + i * 3, 1, 2, '#8f8d85', 26);
   if (i === 2) {
    yield attend(() => !a.busy, 4);
    a.hold = { turn: 0.7, rond: 1 };
   }
   yield 0.26;
  }
  a.hold = null;
  yield* turn(a, x);
  yield* act(a, 'guette');
  yield* pres(a, x, 27);
  yield* act(a, 'penche');
  a.busy = true;
  a.hold = { lean: 0.55, ft: -0.2, gy: 1, beak: 0.2 };
  yield 0.35;
  a.hold = { lean: 0.72, ft: -0.3, gy: 1 };
  yield 0.1;
  p.doigts = 0;
  a.hold = { lean: 0.1, rond: 1 };
  yield 0.3;
  yield* lent(p, 'hy', 20, 0.7);
  a.hold = null;
  a.busy = false;
  yield* act(a, 'fier');
  a.l.face = s > 0 ? 0 : 1;
  yield 0.8;
  const x0 = a.l.x;
  a.busy = true;
  p.x = x0 + s * 20;
  side(function* () {
   yield 0.36;
   a.hold = { sq: 0.36, lid: 0.4, crest: 0 };
   yield 0.36;
   a.hold = { sq: 0.1, rond: 1 };
  }(), null);
  yield* frappe(p, -s, { haut: 86, bas: -62 });
  yield 0.25;
  p.x = x0;
  side(function* () {
   yield 0.24;
   yield* bond(a, x0, 0.01, 0.62, 58);
  }(), null);
  yield* frappe(p, s, { haut: 46, bas: -10, T: 0.2 });
  yield 0.55;
  yield* rentre(p, 0.2);
  a.hold = PEUR;
  yield 0.9;
  const q = ami('patte', { x: x0 + s * 6, d: -s, hx: 0, hy: 14, gr: 1, gros: 0 });
  side(function* () {
   yield 0.3;
   yield* bond(a, dans(x0 + s * 52, 20), 0.01, 0.4, 30);
   a.l.face = s > 0 ? 0 : 1;
  }(), null);
  yield* frappe(q, -s, { haut: 80, bas: -8 });
  const x1 = q.hx;
  for (let i = 0; i < 9; i++) {
   q.hx = x1 + s * (i % 3) * 2.4;
   q.hy = -8 - i % 3;
   yield 0.09;
  }
  a.hold = null;
  a.busy = false;
  yield* turn(a, q.x + x1 / 2);
  yield* pres(a, q.x + x1 / 2, 25);
  yield* act(a, 'toc1');
  const b = bete(q.x + s * 2, {
   or: 1,
   pu: 1,
   to: { o1: 1, or: 1, pu: 1, gueule: 1, fache: 0 }
  });
  b.R.o1 = 500;
  side(rentre(q, 0.14), null);
  F.eclats(q.x, 2, 8, '#8f8d85', 90);
  side(function* () {
   const d = Math.sign(a.l.x - b.x) || -s;
   yield* bond(a, dans(b.x + d * 74, 16), 0.01, 0.4, 32);
   a.l.face = d > 0 ? 0 : 1;
   a.busy = true;
   a.hold = PEUR;
   yield 1.1;
   a.hold = null;
   a.busy = false;
  }(), null);
  yield 0.5;
  b.trem = 0.7;
  yield 0.6;
  b.trem = 0;
  b.to.gueule = 0;
  plonge(b);
  yield 0.5;
  kill(b);
  yield attend(() => !a.busy, 3);
  yield* act(a, 'fier');
 }], ['dessous', 1.6, function* (a, { s }) {
  const b = bete(a.l.x, {
   pu: 0.9,
   to: { pu: 0.9 }
  });
  a.busy = true;
  yield* lent(b, 'o1', OREILLES - 0.02, 1.8);
  let sur = true;
  mene(a, () => [b.x + (b.lean ?? 0) * 30, crete(b)], () => !sur || b.gone);
  side(lent(b, 'o1', 0.66, 2.6), null);
  a.hold = { sq: 0.08, wing: 0.25, rond: 1 };
  yield 0.9;
  a.hold = { turn: 1.4, gy: 0.4 };
  yield 0.6;
  oreille(b, 'og');
  yield 0.7;
  a.l.face = 1 - a.l.face;
  yield 0.5;
  oreille(b, 'od');
  a.hold = { ft: -0.2, turn: 0.6, sway: 0.08 };
  yield 0.9;
  b.to.gy = -1;
  b.to.gx = 0;
  a.hold = { lean: 0.5, ft: -0.55, fy: 6, gy: 1, tail: 0.4 };
  yield 1;
  b.to.pu = 0.06;
  yield 0.3;
  a.hold = { ...PEUR, lean: 0.4, ft: -0.4, gy: 1 };
  yield 1.1;
  a.hold = { ...PEUR, lean: 0 };
  yield 0.6;
  side(lent(b, 'o1', 0.8, 1), null);
  b.to.or = 0.35;
  b.to.gueule = 0.5;
  yield 0.7;
  sur = false;
  a.l.face = s > 0 ? 1 : 0;
  side(function* () {
   yield 0.24;
   b.R.o1 = 500;
   b.to.gueule = 1;
   b.to.o1 = 1.06;
   b.to.fache = 1;
   yield 0.16;
   clac(b);
   yield 0.5;
   b.to.o1 = 0.86;
   b.to.or = 0;
  }(), null);
  yield* bond(a, dans(a.l.x + s * 96, 24), 0.01, 0.56, 34);
  F.eclats(a.l.x, 1, 6, '#8f8d85', 60);
  const f = F.add('plume', { x: b.x, y: 22, d: -s, a: 0 });
  f.do = 'perche';
  f.sur = () => [b.x + 4, crete(b) - 27];
  f.pench = 0.6;
  a.hold = PEUR;
  a.busy = true;
  a.l.face = s > 0 ? 0 : 1;
  b.look = () => [a.l.x, 26];
  yield 1.3;
  b.to.gueule = 0.5;
  yield 0.2;
  f.do = '';
  f.lift = 60;
  f.life = 9;
  f.held = false;
  b.to.gueule = 0;
  yield 0.9;
  a.hold = { puff: 0.2, rond: 1 };
  b.to.oo = 0.4;
  yield 0.7;
  a.busy = false;
  yield* disparait(b, 2.6);
  a.hold = null;
  yield* act(a, 'sesecoue');
 }], ['aileron', 1.3, function* (a, { s }) {
  const q = ami('queue', {
   x: a.l.x + s * 150,
   h: 0,
   to: { h: 1 },
   gros: 0,
   vite: 62
  });
  let c = a.l.x + s * 60;
  q.vers = () => c;
  yield* suis(a, () => [q.x, 20], 2.6);
  c = a.l.x + s * 128;
  q.vite = 48;
  yield* suis(a, () => [q.x, 20], 1.5);
  q.to.h = 0.1;
  yield 0.9;
  c = q.x = a.l.x - s * 118;
  yield* act(a, 'guette');
  q.to.h = 1;
  c = a.l.x - s * 50;
  q.vite = 40;
  oreille;
  a.hold = { turn: 1, rond: 1 };
  yield 0.5;
  a.hold = null;
  yield* suis(a, () => [q.x, 20], 2.4);
  c = q.x;
  yield* act(a, 'affut');
  yield* pres(a, q.x, 24);
  a.busy = true;
  const f = a.l.face ? 1 : -1;
  a.hold = { lean: 0.3, beak: 0.8 };
  yield 0.16;
  a.hold = { lean: 0.36, beak: 0.05, sq: 0.1 };
  q.vif = 1;
  yield 0.4;
  for (let i = 0; i < 3; i++) {
   a.hold = { lean: -0.32, sq: 0.18, beak: 0.05, tail: -0.3, wing: 0.3 };
   q.x -= f * 3;
   yield 0.34;
   a.hold = { lean: 0.12, sq: 0.05, beak: 0.05 };
   yield 0.2;
  }
  const loin = a.l.x < W / 2 ? Math.min(nx - 50, a.l.x + 210) : Math.max(60, a.l.x - 210),
   b = bete(loin, {
    pu: 1,
    to: { o1: 1, pu: 1, or: 1, gueule: 1 }
   });
  b.R.o1 = 420;
  q.vif = 16;
  F.eclats(loin, 2, 8, '#8f8d85', 90);
  yield 0.45;
  b.to.gueule = 0;
  b.to.or = 0;
  b.look = () => [q.x, 20];
  yield 1;
  a.hold = { beak: 0.05, rond: 1, turn: 0.4 };
  b.to.fache = 1;
  b.look = () => [a.l.x, 26];
  yield* lent(b, 'pu', 0.04, 1);
  yield 0.6;
  a.hold = { beak: 0.4, rond: 1 };
  q.to.h = 0;
  q.vif = 3;
  yield 0.3;
  a.busy = false;
  a.hold = null;
  a.l.face = 1 - a.l.face;
  yield* act(a, 'innocent');
  kill(q);
  side(lent(b, 'o1', YEUX, 1.4), null);
  yield* act(a, 'innocent');
  a.hold = { gx: 1, turn: 0.9, rond: 1 };
  yield 0.8;
  a.hold = null;
  b.vers1 = 1;
  for (let i = 0; i < 40; i++) {
   b.x += (a.l.x + Math.sign(b.x - a.l.x) * 90 - b.x) * 0.012;
   yield 1 / 30;
  }
  yield* fuit(a, b);
  yield 0.8;
  yield* disparait(b, 3);
 }], ['face', 1.2, function* (a, { s }) {
  const b = bete(dans(a.l.x + s * 66, 40), {
   look: () => [a.l.x, 26]
  });
  if (Math.abs(b.x - a.l.x) < 58) yield* fly(a, pose(a, b.x - s * 66) ?? a.l.x);
  yield* lent(b, 'o1', OREILLES, 1.2);
  yield* turn(a, b.x);
  a.hold = { rond: 1, sq: -0.06 };
  yield* lent(b, 'o1', 1, 2.2);
  b.to.pu = 0.05;
  b.to.fache = 1;
  a.busy = true;
  const gros = { puff: 0.26, wing: 1, fan: 1, tail: 0.5, drape: 0.4, crest: 1.5, lean: 0.12 };
  for (let i = 0; i < 2; i++) {
   b.to.or = 1;
   b.to.gueule = 0.75 + i * 0.25;
   b.trem = 0.5;
   b.to.lean = -s * 0.14;
   a.hold = { ...gros, puff: 0.1, wing: 0.3, lean: -0.24, sq: 0.1, trem: 0.7 };
   yield 0.9;
   b.trem = 0;
   b.to.gueule = 0;
   b.to.lean = 0;
   yield 0.25;
   a.hold = { ...gros, beak: 1, lean: 0.24, shk: 0.4 };
   son?.(1400 + i * 200);
   b.to.o1 = 0.86 - i * 0.1;
   yield 0.7;
   a.hold = gros;
   yield 0.35;
  }
  yield* bond(a, b.x - s * 38 * a.size, 0.01, 0.26, 8);
  a.busy = true;
  a.l.face = s > 0 ? 1 : 0;
  a.hold = { ...gros, lean: -0.2 };
  yield 0.22;
  a.hold = { lean: 0.42, wing: 0.8, beak: 0 };
  yield 0.09;
  choc(b, 5);
  b.to.or = 0.8;
  b.to.oo = 0;
  b.to.pu = 0.9;
  F.eclats(b.x - s * 6, 14, 4, '#f5ecd9', 50);
  a.hold = { ...gros, lean: 0 };
  yield 0.5;
  b.to.oo = 1;
  b.look = null;
  b.to.gx = 0;
  yield 0.9;
  a.hold = { ...gros, puff: 0.3 };
  yield* lent(b, 'o1', YEUX, 0.8);
  b.to.oo = 0.5;
  yield 0.4;
  yield* lent(b, 'o1', -0.04, 0.9);
  kill(b);
  a.hold = null;
  a.busy = false;
  yield* act(a, 'fier');
  yield 0.3;
  yield* act(a, 'crepe');
 }], ['rien', 1, function* (a, { s }) {
  const x = a.l.x > W / 2 ? 64 : nx - 70,
   b = bete(x, {
    look: () => [a.l.x, a.l.y + 24]
   });
  void s;
  side(function* () {
   yield* act(a, 'toilette');
   yield* act(a, 'etire');
  }(), null);
  yield* lent(b, 'o1', OREILLES, 2.4);
  yield 0.8;
  yield* lent(b, 'o1', YEUX, 1.8);
  b.to.pu = 0.55;
  yield 2.4;
  b.to.oo = 0;
  yield 0.5;
  b.to.oo = 1;
  b.to.pu = 0.1;
  yield 2;
  oreille(b);
  yield 1;
  yield* lent(b, 'o1', OREILLES, 1.4);
  const c = a.l.x < W / 2 ? a.l.x + 120 : a.l.x - 120;
  for (let i = 0; i < 90 && Math.abs(b.x - c) > 20; i++) {
   b.x += Math.sign(c - b.x) * 1.5;
   yield 1 / 30;
  }
  yield 0.4;
  yield* lent(b, 'o1', -0.04, 0.9);
  kill(b);
  yield attend(() => !a.busy, 6);
  a.hold = { ft: 0.2, turn: 0.8, rond: 1 };
  yield 0.8;
  a.hold = null;
 }]]);
 STEP.point = (b, dt) => {
  const m = S.hand && w.t - S.hand.t < 1.6 ? S.hand : null;
  if (m) {
   b.tx = m.x;
   b.ty = m.y;
  } else if (b.t > (b.nx ?? 0) || Math.hypot(b.tx - b.x, b.ty - b.y) < 4) {
   b.nx = b.t + between(0.9, 2);
   b.tx = dans(b.x + one([-1, 1]) * between(70, 170), 40);
   b.ty = odds(0.75) ? 2 : between(20, 60);
  }
  const v = m ? 14 : 4.5;
  b.x += (b.tx - b.x) * Math.min(1, dt * v);
  b.y += (Math.max(2, b.ty) - b.y) * Math.min(1, dt * v);
  if (b.do === 'part') kill(b);
 };
 DRAW.point = b => {
  const q = Math.floor(b.t * 9) % 2;
  return [[-5 - q, -3, 10 + 2 * q, 6, '#5a1d1d'], [-3, -5 - q, 6, 10 + 2 * q, '#5a1d1d'], [-3, -3, 6, 6, '#ff4d42'], [-1, -1, 2, 2, '#ffd9d2']];
 };
 DROIT.add('point');
 LIBRE.add('point');
 function* pointrouge(a, b, secs) {
  const p = F.add('point', { x: a.l.x, y: 2, tx: a.l.x + 30, ty: 2 }),
   e = w.t + secs;
  let n = 0;
  const G1 = () => !p.gone && w.t < e;
  while (G1() && here(a)) {
   yield* suis(a, p, between(0.3, 0.8));
   const d = p.x - a.l.x,
    x = p.x - Math.sign(d) * 15;
   if (Math.abs(d) < 20 && p.y < 30) {
    yield* act(a, one(['toc1', 'coupdetete', 'surprend']));
    n++;
   } else if (Math.abs(d) > 16 && (!b || Math.abs(b.x - x) > 46) && x > LO && x < HI && !taken(a, x, 0)) {
    yield* Math.abs(d) > 34 ? run(a, x, 150) : hop(a, x, 5);
    if (p.y > 26 && Math.abs(p.x - a.l.x) < 30) yield* act(a, 'bondit');
   } else yield* act(a, 'affut');
  }
  p.do = 'part';
  return n;
 }
 const RB = 7.5;
 STEP.balle = (b, dt) => {
  b.vs ??= {};
  b.tape = (b.tape ?? 0) - dt;
  if (b.main) {
   const k = Math.min(1, dt * 18),
    x = b.x + (clamp(b.main[0], RB, W - RB) - b.x) * k,
    y = b.y + (Math.max(0, b.main[1] - RB) - b.y) * k;
   b.vx += ((x - b.x) / dt - b.vx) * 0.35;
   b.vy += ((y - b.y) / dt - b.vy) * 0.35;
   b.x = x;
   b.y = y;
   return;
  }
  if (b.do === 'part') {
   b.bas = (b.bas ?? 0) + dt * 16;
   if (b.bas > 18) kill(b);
   return;
  }
  b.vy -= 520 * dt;
  b.x += b.vx * dt;
  b.y += b.vy * dt;
  b.a = (b.a ?? 0) + b.vx * dt / RB;
  if (b.y < 0) {
   b.y = 0;
   if (b.vy < -40) {
    b.e = Math.min(1, -b.vy / 420);
    b.vy *= -0.66;
    if (b.e > 0.5) F.eclats(b.x, 1, 3, '#8f8d85', 34);
   } else b.vy = 0;
   b.vx *= b.vy ? 0.92 : 1 - dt * 0.7;
  }
  if (b.x < RB && b.vx < 0 || b.x > W - RB && b.vx > 0) b.vx *= -0.75;
  b.x = clamp(b.x, RB, W - RB);
  b.e = (b.e ?? 0) * (1 - dt * 12);
  for (const a of w.actors) if (a.l.mode === 'perch' && b.tape < 0 && b.vy < 20) {
   const top = a.l.floor + (a.l.p.lift ?? 0) + 36 * a.size,
    dx = b.x - a.l.x;
   if (Math.abs(dx) < 15 * a.size && b.y < top + 4 && b.y > top - 14) {
    b.tape = 0.25;
    b.y = top + 4;
    b.vy = Math.max(190, -b.vy * 0.86);
    b.vx = b.vx * 0.3 + dx * 3 + (b.vise ? (b.vise() - b.x) * 0.5 : 0);
    b.n = (b.n ?? 0) + 1;
    a.l.v.sq = 1;
    b.touche?.(a);
   }
  }
 };
 DRAW.balle = b => {
  const g = B.pile(),
   e = b.e ?? 0;
  g.P.sx = 1 + e * 0.28;
  g.P.sy = 1 - e * 0.28;
  const c = g.ell(0, -15, 15, 15),
   a = b.a ?? 0;
  g.met(c, '#b9433a');
  g.met(g.ell(-1, -16, 13, 13), '#d9584a', c);
  for (let i = 0; i < 2; i++) {
   const k = Math.cos(a + i * Math.PI / 2 * 2),
    q = Math.sin(a + i * Math.PI);
   if (q > -0.2) g.met(g.ell(k * 13, -15, 5.5 * Math.abs(q) + 1, 14), '#f5ead2', c);
  }
  g.met(g.ell(-5, -22, 4, 2.6), '#fbd0c4', c);
  return B.serre(g.out);
 };
 DROIT.add('balle');
 LIBRE.add('balle');
 w.balle = () => F.L.find(b => b.k === 'balle' && !b.gone && !b.do);
 w.saisit = (x, y) => {
  const b = w.balle();
  if (!b || Math.hypot(b.x - x, b.y + RB - y) > 20) return false;
  b.main = [x, y];
  b.vx = b.vy = 0;
  b.du = w.t;
  return true;
 };
 w.tient = (x, y) => {
  const b = w.balle();
  return !!b && Math.hypot(b.x - x, b.y + RB - y) < 20;
 };
 w.mene = (x, y) => {
  const b = w.balle();
  if (b?.main) b.main = [x, y];
 };
 w.lache = () => {
  const b = w.balle();
  if (!b?.main) return;
  b.main = null;
  b.vx = clamp(b.vx, -460, 460);
  b.vy = clamp(b.vy, -300, 460);
  b.du = w.t;
 };
 function* joue(a, b, secs, max = 150) {
  const e0 = w.t;
  let e = w.t + secs,
   mieux = 0;
  b.du = w.t;
  b.n = 0;
  const hors = x => {
   const c = b.autre;
   if (!c || Math.abs(x - c.x) > 54) return x;
   const d = Math.sign(a.l.x - c.x) || 1;
   return clamp(c.x + d * 54, LO, HI);
  };
  const vers = () => S.hand && w.t - S.hand.t < 20 ? S.hand.x : a.l.x > W / 2 ? W * 0.25 : W * 0.75;
  b.vise = () => clamp(vers(), a.l.x - 40, a.l.x + 40);
  b.touche = () => {
   if (b.n === 3 || b.n === 5 || b.n % 10 === 0 && b.n) {}
   mieux = Math.max(mieux, b.n);
   side(function* () {
    a.l.p.ft = 0.36;
   }(), null);
  };
  while (here(a) && !b.gone && !b.do && (w.t < e || w.t - b.du < 12) && w.t - e0 < max) {
   if (b.main) {
    b.n = 0;
    yield* suis(a, b, 0.7, () => !b.main);
    if (b.main && odds(0.6)) yield* act(a, 'affut');
    continue;
   }
   const g = 520,
    h = 38 * a.size,
    vole = b.y > 3 || b.vy > 60,
    D = b.vy * b.vy + 2 * g * Math.max(0, b.y - h);
   if (vole && b.y + b.vy * b.vy / 1040 > h) {
    const T = (b.vy + Math.sqrt(Math.max(0, D))) / g;
    let x = b.x + b.vx * T;
    if (x < RB) x = RB + (RB - x) * 0.75;
    if (x > W - RB) x = W - RB - (x - W + RB) * 0.75;
    x = hors(clamp(x, LO, HI));
    const d = x - a.l.x;
    a.busy = true;
    a.l.face = Math.abs(d) > 5 ? d > 0 ? 1 : 0 : a.l.face;
    if (Math.abs(d) > 3) {
     const v = Math.min(260, Math.max(60, Math.abs(d) / Math.max(0.1, T - 0.08)));
     a.l.x = a.l.home = a.goal = a.l.x + Math.sign(d) * Math.min(Math.abs(d), v / 60);
     a.hold = { marche: 1, lean: 0.14, ft: 0.36, gy: -1, wing: v > 170 ? 0.6 : 0.2 };
     a.l.p.pas = (a.l.p.pas ?? 0) + 0.3;
    } else a.hold = { ft: 0.42, gy: -1, sq: T < 0.16 ? 0.14 : 0, gx: 0 };
    yield 1 / 60;
    continue;
   }
   a.hold = null;
   a.busy = false;
   if (b.n) {
    if (b.n > 2) yield* act(a, 'joie');
    b.n = 0;
    b.du = w.t;
   }
   const s = Math.sign(vers() - b.x) || 1,
    x = hors(clamp(b.x - s * 24 * a.size, LO, HI));
   if (Math.abs(b.vx) > 90) {
    yield* suis(a, b, 0.4);
    continue;
   }
   if (Math.abs(a.l.x - x) > 6) {
    const y0 = a.l.x;
    yield* Math.abs(a.l.x - x) > 26 ? run(a, x, 150, true) : hop(a, x, 4);
    if (Math.abs(a.l.x - y0) < 2) yield 0.3;
    if (Math.abs(b.x - a.l.x) > 40) continue;
   }
   a.l.face = s > 0 ? 1 : 0;
   yield* act(a, one(['affut', 'penche']));
   if (b.main || Math.abs(b.x - a.l.x) > 40 || b.y > 6) continue;
   play(a.l, '!frappe', [[0.12, { lean: -0.16, ft: 0.2, sq: 0.08 }], [0.08, { lean: 0.4, ft: -0.1, beak: 0 }], [0.2, { lean: 0.05, ft: 0.2 }], [0.15, { lean: 0, ft: 0 }]]);
   yield 0.17;
   if (!b.main) {
    const loft = odds(0.6);
    b.vx = s * (loft ? between(20, 60) : between(110, 190));
    b.vy = loft ? between(250, 330) : between(90, 170);
    b.e = 0.6;
    b.tape = 0.12;
    son(180, { faux: 1 });
   }
   yield 0.3;
  }
  a.hold = null;
  a.busy = false;
  b.touche = b.vise = null;
  return mieux;
 }
 scene('balle', "on", 500, () => calme() ? 1.9 : 0, function* (a) {
  const s = cote(a),
   b = F.add('balle', {
    x: s > 0 ? W - 9 : 9,
    y: 60,
    vx: -s * between(120, 170),
    vy: 60,
    a: 0
   });
  yield* suis(a, b, 1.6);
  yield* act(a, 'surprend');
  return { b, s };
 }, [['joue', 2, function* (a, { b }) {
  const n = yield* joue(a, b, 26);
  if (n > 4) {
   yield* act(a, 'fier');
  } else yield* act(a, 'essouffle');
  b.do = 'part';
 }]]);
 STEP.graine1 = (b, dt) => {
  if (b.y > 0) {
   b.vy -= 240 * dt;
   b.vy = Math.max(-150, b.vy);
   b.x += (b.vx + Math.sin(b.t * 5) * 6) * dt;
   b.y += b.vy * dt;
   if (b.y <= 0) {
    b.y = 0;
    if (b.vy < -70) {
     b.vy = 45;
     b.y = 0.5;
     b.vx *= 0.4;
    }
   }
  } else {
   b.s = (b.s ?? 0) + dt;
   if (b.s > 14) kill(b);
  }
 };
 DRAW.graine1 = b => Math.floor(b.t * 7) % 2 && b.y > 0 ? [[-5, -5, 10, 5, '#d9a94e'], [-4, -6, 8, 7, '#d9a94e'], [-3, -4, 6, 1, '#7a5526'], [-3, -6, 3, 1, '#f6dc97']] : [[-3, -8, 6, 8, '#d9a94e'], [-2, -10, 4, 11, '#d9a94e'], [-1, -8, 1, 7, '#7a5526'], [1, -7, 1, 5, '#7a5526'], [-2, -8, 1, 3, '#f6dc97']];
 DROIT.add('graine1');
 LIBRE.add('graine1');
 scene('graines', "on", 500, () => calme() ? 1.3 : 0, null, [['pluie', 1, function* (a) {
  let n = 0,
   der = w.t,
   vu = 0;
  const jette = (x, y) => {
   if (F.L.filter(b => b.k === 'graine1').length < 12) {
    F.add('graine1', {
     x: clamp(x, 16, W - 16),
     y: Math.max(20, y),
     vx: 0,
     vy: 10
    });
    der = w.t;
    vu++;
   }
  };
  const f = (x, y) => {
   jette(x, y);
  };
  w.clics = f;
  yield* act(a, 'leve');
  const e = w.t + 70;
  while (here(a) && w.t < e && n < 9) {
   const L = F.L.filter(b => b.k === 'graine1' && !b.gone && !b.vain);
   if (!L.length) {
    if (w.t - der > (vu ? 9 : 2.4)) {
     if (vu && n > 3) break;
     jette(a.l.x + one([-1, 1]) * between(24, 90), H * 0.6);
    }
    yield* suis(a, () => S.hand && w.t - S.hand.t < 3 ? [S.hand.x, S.hand.y] : [a.l.x + front(a) * 40, 90], 0.5, () => F.L.some(b => b.k === 'graine1'));
    continue;
   }
   const b = L.sort((p, q) => Math.abs(p.x - a.l.x) - Math.abs(q.x - a.l.x))[0];
   if (b.y > 60 && Math.abs(b.x - a.l.x) < 130) {
    a.hold = null;
    if (yield* gobe(a, b, '', 0.85, 2)) {
     n++;
     yield* act(a, 'avale');
    }
   } else if (b.y < 2) {
    const ok = yield* cueille(a, b, '', 2);
    if (ok) {
     n++;
     yield* act(a, 'avale');
    } else b.vain = 1;
   } else yield* suis(a, b, 1.4, () => b.y < 1);
   if (n === 5) {
    n += 0.01;
   }
   a.l.b0 = 0;
  }
  w.clics = null;
  a.carry = '';
  sat(a, 'faim', 1);
  yield* act(a, 'repu');
  a.hold = { beak: 0.8, ft: 0.3 };
  yield 0.25;
  a.hold = null;
  F.add('bulle', {
   x: bout(a)[0],
   y: bout(a)[1],
   r: 3,
   R: 3,
   do: '',
   vx: front(a) * 14,
   vy: 16,
   up: 16,
   life: 2.4,
   ph: 0
  });
  yield* act(a, 'surprend');
 }]]);
 scene('pointrouge', "on", 600, () => calme() ? 1 : 0, null, [['seul', 1, function* (a) {
  yield* act(a, 'surprend');
  yield* pointrouge(a, null, 20);
  a.hold = { turn: 0.7 };
  yield 0.6;
  a.hold = null;
  yield* act(a, 'penche');
  yield* act(a, 'essouffle');
 }]]);
 void day;
 void clear;
 void mange;
 void tombe;
 void saison;
 return { ami, choc, lent };
}
