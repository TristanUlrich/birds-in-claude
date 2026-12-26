// @ts-nocheck: number work on small records, written by a script from the workbench where the bird's life is made.
import { born, live, beat, play, flyTo, sign, sings, high, GESTURES } from "../life";
import { actor } from "../perch";
import { draw, steps, REST } from "../boule";
import { dice, dress, weave, tight, HEN, YOUNG } from "./family";
import { G, GAPE } from "./gestures";
import { fauna } from "./beasts";
import { surprises } from "./surprises";
import { sky } from "./weather";
import { MANIERES, manieres } from "./manners";
import { soul, words, body, shape, sizeOf, needs, NEEDS } from "./soul";
export const STEP = 1 / 60;
const RUNS = new Set('blackbird song-thrush wood-thrush hermit-thrush robin skylark woodlark wood-pigeon rock-dove collared-dove carrion-crow raven magpie australian-magpie herring-gull ground-hornbill curlew stone-curlew bittern lyrebird hoopoe'.split(' '));
const PAS = { 'wood-pigeon': 0.5, 'rock-dove': 0.58, 'collared-dove': 0.55, 'carrion-crow': 0.62, raven: 0.58, magpie: 0.75, 'australian-magpie': 0.65, 'herring-gull': 0.6, 'ground-hornbill': 0.48, curlew: 0.6, 'stone-curlew': 0.62, bittern: 0.3, lyrebird: 0.6, hoopoe: 0.62, skylark: 0.75, woodlark: 0.7 };
export const CHAPTERS = [['seul', 'Seul'], ['rencontres', 'Rencontres'], ['deux', 'La cour'], ['ensemble', 'À deux'], ['maison', 'L’endroit'], ['nid', 'Le nid'], ['oeufs', 'Les œufs'], ['couve', 'La couvaison'], ['eclot', 'L’éclosion'], ['nichee', 'Au nid'], ['dehors', 'Dehors'], ['envol', 'L’envol'], ['apres', 'Après']];
export function world(birds, o) {
 const {
   W,
   H,
   u,
   px,
   seed = 1,
   start = 'seul',
   chants = {},
   lines = [],
   id = 'blackbird',
   pace = 1
  } = o,
  r = dice(seed * 9973 + 7),
  k = u * px;
 const between = (a, b) => a + (b - a) * r(),
  one = L => L[r() * L.length | 0],
  odds = p => r() < p;
 const nx = o.nx ?? W - 52,
  LO = o.lo ?? 34,
  HI = o.hi ?? W - 32,
  out = o.out ?? 46,
  small = W < 480;
 const w = {
  t: 0,
  n: 0,
  W,
  H,
  nx,
  birds,
  actors: [],
  nest: null,
  eggs: [],
  chicks: [],
  things: [],
  journal: [],
  chapter: start,
  hero: null,
  run: [],
  look: null,
  hour: o.hour ?? 10,
  month: o.month ?? 12,
  touch: new Map(),
  album: [],
  lines
 };
 const note = (t, a) => {
  w.journal.push({ t: w.t, text: t, who: a?.name ?? '' });
  if (w.journal.length > 80) w.journal.shift();
  w.onNote?.(w.journal.at(-1));
 };
 let ids = 0;
 function make(b, x, p = {}) {
  const c = p.soul ?? soul(r),
   g = p.body ?? body(r),
   size = (p.size ?? 1) * sizeOf(g),
   kind = p.kind ?? b.id;
  const l = born(shape(b, g, `${b.id}#${++ids}`), k * size, W, H, x, true, r, 8);
  l.trip = 1e9;
  l.rest = 9;
  const a = {
   id: ids,
   kind,
   name: p.name ?? b.id,
   she: !!p.she,
   base: b,
   l,
   a: actor(l),
   u: u * size,
   size,
   soul: c,
   body: g,
   role: p.role ?? 'hero',
   need: needs(r),
   last: {},
   agenda: [],
   bond: new Map(),
   hold: null,
   floor: null,
   carry: '',
   eat: 0,
   goal: x,
   level: 0,
   soft: false,
   busy: false,
   duty: null,
   now: '',
   tug: null,
   reach: new Map(),
   grown: p.grown ?? 1
  };
  a.mots = words(c, a.she);
  w.actors.push(a);
  return a;
 }
 const drop = a => {
  w.actors = w.actors.filter(b => b !== a);
  w.run = w.run.filter(q => q.own !== a);
  if (a.duty) a.duty = null;
 };
 const here = a => a.l.mode === 'perch',
  ground = a => here(a) && a.level === 0;
 const bond = (a, b) => a.bond.get(b.id) ?? 0.12;
 const closer = (a, b, d) => {
  const v = Math.max(0, Math.min(1, bond(a, b) + d));
  a.bond.set(b.id, v);
  b.bond.set(a.id, v);
 };
 const day = () => w.hour >= 7 && w.hour < 19,
  night = () => w.hour >= 21.5 || w.hour < 5.5;
 const go = (g, own) => {
  const q = { g, own, wait: 0, until: null };
  w.run.push(q);
  return q;
 };
 const side = (g, own) => go(g, own);
 const kill = q => {
  w.run = w.run.filter(p => p !== q);
 };
 function* both(a, b) {
  let n = 2;
  const f = function* (g) {
   yield* g;
   n--;
  };
  go(f(a));
  go(f(b));
  const end = w.t + 40;
  yield () => n === 0 || w.t > end;
 }
 function* ask(a, f, max = 90) {
  let done = false;
  const t = {
   f,
   end: () => {
    done = true;
   }
  };
  a.agenda.push(t);
  const end = w.t + max;
  yield () => done || w.t > end || !w.actors.includes(a);
  a.agenda = a.agenda.filter(q => q !== t);
 }
 const tell = (a, f) => {
  if (w.actors.includes(a) && a.agenda.length < 3) a.agenda.push({
   f,
   end() {}
  });
 };
 const gap = (a, b) => 23 * (a.size + b.size) + 3;
 const others = (a, level) => w.actors.filter(b => b !== a && b.l.mode !== 'away' && b.level === level);
 const taken = (a, x, level) => level === 0 && w.nest && !w.nest.gone && Math.abs(x - nx) < 24 + 45 * a.size || others(a, level).some(b => Math.abs(b.goal - x) < gap(a, b));
 function free(a, x, level = 0, lo = LO, hi = HI) {
  x = Math.max(lo, Math.min(hi, x));
  if (!taken(a, x, level)) return x;
  for (let d = 4; d < W; d += 4) {
   const L = x - d,
    R = x + d;
   if (L >= lo && !taken(a, L, level)) return L;
   if (R <= hi && !taken(a, R, level)) return R;
  }
  return null;
 }
 const crowded = a => ground(a) && a.floor === null && !w.touch.has(a.id) && taken(a, a.l.x, 0);
 const clear = (a, x) => !others(a, 0).some(b => {
  const p = b.l.x - a.l.x,
   e = b.goal - x;
  return p * (b.l.x - x) < 0 || p * e < 0 || (b.goal - a.l.x) * e < 0;
 }) && !(w.nest && w.nest.laid > 0 && !w.nest.gone && (nx - a.l.x) * (nx - x) < 0);
 const AMPLE = ['lean', 'ft', 'sq', 'sway', 'puff', 'wing', 'tail', 'dx'],
  ampleur = a => {
   const g = 0.84 + r() * 0.34,
    m = 1.12 - 0.24 * (1 - a.soul.calme);
   return ([d, q]) => {
    const o = { ...q };
    for (const n of AMPLE) if (o[n] && Math.abs(o[n]) < (n === 'dx' ? 30 : 0.46)) o[n] *= g;
    return [d * (0.86 + r() * 0.3) * m, o];
   };
  };
 function* elan(a, x) {
  const l = a.l;
  if (a.carry === 'grand' || a.floor !== null && a.level === 'nid') return;
  if (Math.abs(x - l.x) > 8) l.face = x > l.x ? 1 : 0;
  const q = 0.8 + r() * 0.5;
  play(l, '!elan', [[0.13 * q, { sq: 0.1, ft: 0.16, gy: -0.8, tail: -0.12 }], [0.12 * q, { sq: 0.2, lean: 0.16, ft: -0.04, tail: -0.26, wing: 0.3 }], [0.3, {}]]);
  yield 0.24 * q;
 }
 function* act(a, name, face) {
  if (!here(a)) return;
  if (face !== undefined) a.l.face = face;
  const tag = '!' + name;
  a.busy = true;
  play(a.l, tag, (typeof name === 'string' && G[name] ? G[name](r) : name).map(ampleur(a)));
  const end = w.t + 24;
  yield () => a.l.doing !== tag || w.t > end;
  a.l.rest = 9;
  a.busy = false;
 }
 function* soft(a, name) {
  if (!here(a)) return;
  const g = GESTURES[name] ?? (G[name] && {
   make: () => G[name](r)
  });
  if (!g || g.no?.(a.l.b)) return;
  a.busy = true;
  const tag = '!' + name;
  play(a.l, tag, g.make(a.l).map(([d, q]) => [d, { ...q }]));
  const end = w.t + 14;
  yield () => a.l.doing !== tag || w.t > end;
  a.l.rest = 9;
  a.busy = false;
 }
 function* turn(a, b) {
  const x = typeof b === 'number' ? b : b.l.x,
   f = x > a.l.x ? 1 : 0;
  if (a.l.face !== f) {
   a.l.face = f;
   yield 0.22;
  }
 }
 function* settle(a, x) {
  for (let i = 0; i < 9; i++) {
   a.l.x += (x - a.l.x) * 0.4;
   yield STEP;
  }
  a.l.x = a.goal = a.l.home = x;
 }
 function* hop(a, x, h = 5) {
  const l = a.l,
   d = x - l.x,
   n = Math.max(1, Math.round(Math.abs(d) / 13));
  if (Math.abs(d) < 1) return;
  if (Math.abs(d) > 24 && a.level === 0 && a.floor === null && !w.touch.has(a.id) && !clear(a, x)) return yield* fly(a, free(a, x) ?? l.x);
  if (PAS[a.kind] && h === 5 && a.floor === null && Math.abs(d) > 5) return yield* walk(a, x, 52);
  a.goal = l.home = x;
  a.busy = true;
  play(l, '!hop', [[0.12, { flip: d > 0 ? 1 : 0 }], ...Array.from({ length: n }, () => [0.34 + r() * 0.1, {
   hop: h,
   by: d / n / (l.k / 0.42)
  }]), [0.14, {}]]);
  yield () => l.doing !== '!hop';
  a.busy = false;
  if (Math.abs(l.x - x) < 14) yield* settle(a, x);
 }
 function* run(a, x, v = 78, sure = false) {
  const l = a.l,
   d = x - l.x;
  if (Math.abs(d) > 12 && !sure && !w.touch.has(a.id) && !clear(a, x)) return yield* fly(a, free(a, x) ?? l.x);
  if (Math.abs(d) < 16 || !RUNS.has(a.kind)) return yield* hop(a, x);
  yield* walk(a, x, v);
 }
 function* walk(a, x, v) {
  const l = a.l,
   d = x - l.x,
   lent = PAS[a.kind] ?? 1,
   vif = v > 90 || lent === 1;
  v *= lent;
  a.goal = l.home = x;
  a.busy = true;
  play(l, '!run', [[0.12, { flip: d > 0 ? 1 : 0, lean: 0.1 }], [Math.abs(d) / v, {
   marche: 1,
   go: Math.sign(d) * v,
   lean: vif ? 0.2 : 0.07,
   ft: vif ? 0.1 : 0,
   tail: 0.06
  }], [0.2, { marche: 0, go: 0, fx: 0, sway: 0, lean: vif ? -0.04 : 0, tail: vif ? 0.24 : 0 }], [0.2, { lean: 0, tail: 0, ft: 0 }]]);
  yield () => l.doing !== '!run';
  a.busy = false;
  if (Math.abs(l.x - x) < 14) yield* settle(a, x);
 }
 const rim = (x = nx - 19) => {
  if (!w.nest) return 0;
  const at = (x - nx) / px;
  let top = 0;
  for (const s of w.nest.S.slice(0, Math.max(0, w.nest.laid))) for (const d of s.dots) if (d[2] > 12 && d[0] <= at + 5 && d[0] + d[2] >= at - 5) top = Math.max(top, -d[1]);
  return top * px;
 };
 const nestLedge = { x0: nx - 32, x1: nx + 32, y: 0 };
 function* fly(a, x, y = 0, path) {
  const l = a.l,
   on = y === 'nid';
  if (on) {
   y = rim(x);
   nestLedge.y = y;
   if (y < 8.5) y = 0;
  }
  if (!on && y === 0 && here(a) && !w.touch.has(a.id)) {
   const near = () => others(a, 0).some(b => Math.abs(b.l.x - x) < gap(a, b) * 0.8 && Math.abs(b.goal - x) >= gap(a, b) * 0.8);
   if (near()) {
    a.goal = x;
    a.busy = true;
    const e = w.t + 4;
    yield () => !near() || w.t > e;
   }
  }
  a.busy = true;
  a.hold = null;
  a.floor = null;
  a.goal = x;
  a.level = on ? 'nid' : y;
  if (here(a)) l.floor = l.y;
  if (here(a)) {
   const g = a.goal;
   yield* elan(a, path?.[0]?.x ?? x);
   a.goal = g;
  }
  const d = Math.abs(x - l.x);
  l.home = Math.max(30, x);
  flyTo(l, path ?? (d > 40 ? [{
   x: (l.x + x) / 2 + between(-14, 14),
   y: Math.min(H - 40, Math.max(l.y, y) + Math.min(90, 20 + d * between(0.18, 0.34))),
   v: between(205, 260)
  }] : []), x, y);
  const end = w.t + 20;
  yield () => here(a) || w.t > end;
  if (on) a.floor = rim(x);
  play(l, '!land', a.kind === 'blackbird' || odds(0.3) ? [[0.15, { sq: 0.1 }], ...G.queue()] : [[0.16, { sq: 0.1 }], [0.3, { sq: 0 }]]);
  yield 0.45;
  a.busy = false;
  a.l.x = x;
 }
 function* to(a, x, { v, near = 0, level = 0 } = {}) {
  if (!here(a)) return;
  const s = free(a, x, 0);
  if (s === null) return;
  const d = Math.abs(s - a.l.x);
  if (a.level !== 0 || a.floor !== null || !clear(a, s) || d > 210) return yield* fly(a, s);
  if (d < 5) return;
  if (d < 44 || !v && odds(0.3)) yield* hop(a, s);else yield* run(a, s, v ?? between(62, 96));
 }
 const edge = s => s > 0 ? W + out : -out;
 function* off(a, secs, s = odds(0.6) ? 1 : -1) {
  const l = a.l;
  a.busy = true;
  a.hold = null;
  a.floor = null;
  a.level = 'air';
  a.goal = -999;
  flyTo(l, [{
   x: l.x + s * between(40, 90),
   y: H * between(0.34, 0.5)
  }, {
   x: edge(s),
   y: H * between(0.45, 0.85),
   wait: 1e9
  }], l.x);
  const end = w.t + 15;
  yield () => l.mode === 'away' || w.t > end;
  l.mode = 'away';
  l.gone = 1e9;
  a.carry = '';
  w.loin && (w.cote = -s);
  yield typeof secs === 'number' ? Math.max(secs * pace, w.loin ?? 0) : secs;
 }
 function* back(a, x, {
  y = 0,
  carry = '',
  s = odds(0.6) ? 1 : -1,
  far = 0
 } = {}) {
  const l = a.l;
  if (w.cote && a === w.hero) {
   s = w.cote;
   w.cote = 0;
  }
  let p = y === 0 ? free(a, x, 0) : x;
  if (p === null) p = LO;
  l.mode = 'fly';
  l.x = edge(s) - s * 6;
  l.y = H * between(0.45, 0.75);
  l.vx = -s * 190;
  l.vy = 0;
  l.face = l.p.flip = l.to.flip = s > 0 ? 0 : 1;
  l.far = far;
  l.p.fly = 1;
  a.carry = carry;
  yield* fly(a, p, y, [{
   x: W / 2 + s * W * between(0.16, 0.32),
   y: H * between(0.42, 0.62)
  }]);
 }
 function* sing(a, long = 4.2) {
  const c = one(chants[a.kind] ?? []),
   l = a.l;
  if (!c) return yield* act(a, 'petitchant');
  const from = Math.max(0, (c.e.search(/[1-9]/) - 4) / c.e.length * c.dur),
   s = Math.min(long, c.dur - from);
  a.busy = true;
  play(l, '!chant', [[s + 1, { ft: 0.12 }]]);
  sings(l, c.e, from, c.dur);
  w.onSing?.(a, c.f, from, s);
  salient(a, 1);
  yield s;
  l.song = null;
  play(l, '!fin', [[0.4, { ft: 0 }]]);
  yield 0.4;
  a.busy = false;
 }
 const salient = (a, force = 0.6) => {
  for (const b of w.actors) if (b !== a && b.soft && here(b) && r() < force * (0.5 + 0.5 * b.soul.liant)) b.see = {
   x: a.l.x,
   y: a.l.y,
   at: w.t + between(0.15, 0.8)
  };
 };
 function bout(a) {
  const l = a.l,
   d = draw(l.b, steps(l.p, a.u), a.u, 2, 8);
  return [l.x + d.beak[0] * px, l.y + high(l) - d.beak[1] * px];
 }
 function tete(a) {
  const l = a.l,
   d = draw(l.b, steps(l.p, a.u), a.u, 2, 8),
   R = d.rects,
   Y = new Map();
  for (let i = 0; i < R.length; i += 5) {
   const x = R[i] + d.x;
   if (x > 34 * a.size || x + R[i + 2] < -34 * a.size) continue;
   for (let k = 0; k < R[i + 3]; k++) {
    const y = Math.round(R[i + 1] + d.y + k);
    let q = Y.get(y);
    if (!q) Y.set(y, q = [0, 1e9, -1e9]);
    q[0] += R[i + 2];
    q[1] = Math.min(q[1], x);
    q[2] = Math.max(q[2], x + R[i + 2]);
   }
  }
  for (const y of [...Y.keys()].sort((p, q) => p - q)) {
   const q = Y.get(y);
   if (q[0] >= 19 * a.size) return [l.x + (q[1] + q[2]) / 2 * px, l.y + high(l) - y * px];
  }
  return [l.x, l.y + high(l) + 36 * a.size];
 }
 function profil(a) {
  const l = a.l,
   d = draw(l.b, steps(l.p, a.u), a.u, 2, 8),
   R = d.rects,
   m = 32 * a.size,
   H0 = [];
  for (let x = -m; x <= m; x += 3) {
   let y = 0;
   for (let i = 0; i < R.length; i += 5) {
    const q = R[i] + (d.x ?? 0);
    if (R[i + 2] > 3 && q <= x + 1 && q + R[i + 2] >= x) y = Math.max(y, -(R[i + 1] + (d.y ?? 0)));
   }
   H0.push(y);
  }
  const T = H0.map((v, i) => Math.min(v, ((H0[i - 1] ?? v) + (H0[i + 1] ?? v)) / 2 + 2)),
   P = [[l.x - m * px, l.floor]];
  T.forEach((v, i) => {
   if (v > 6) P.push([l.x + (-m + i * 3) * px, l.floor + v * px]);
  });
  P.push([P.at(-1)[0], l.floor]);
  return P;
 }
 function reach(a, pose, face) {
  if (a.floor !== null) pose = { ...pose, bas: 60 };
  const key = JSON.stringify(pose) + face;
  let v = a.reach.get(key);
  if (!v) {
   const d = draw(a.l.b, steps({ ...REST, tail: a.l.b.q, ...pose, flip: face }, a.u), a.u, 2, 8);
   v = [d.beak[0] * px, -d.beak[1] * px];
   a.reach.set(key, v);
  }
  return v;
 }
 function aim(a, mx, my, face, floor = 0) {
  let best = null;
  for (let i = 0; i <= 18; i++) {
   const lean = -0.1 + i * 0.055,
    dip = Math.max(0, Math.min(1, lean / 0.5)),
    pose = { lean, beak: 0.6, ft: -0.34 * dip, fy: 4 * dip },
    q = reach(a, pose, face),
    e = Math.abs(floor + q[1] - my) + Math.abs(lean) * 1.2;
   if (!best || e < best.e) best = {
    e,
    lean,
    ft: pose.ft,
    fy: pose.fy,
    x: mx - q[0]
   };
  }
  return best;
 }
 function* feed(a, b, beg = true) {
  if (!here(a) || !here(b)) return;
  w.touch.set(a.id, b.id);
  w.touch.set(b.id, a.id);
  const led = b.duty;
  b.duty = a;
  b.hold = null;
  const f = a.l.x < b.l.x ? 1 : 0,
   pose = beg ? GAPE : { beak: 0.6, ft: 0.2 };
  b.l.face = 1 - f;
  const m = reach(b, pose, 1 - f),
   A = aim(a, b.l.x + m[0], b.l.floor + m[1], f);
  if (w.actors.some(c => c !== a && c !== b && ground(c) && Math.abs(c.l.x - A.x) < gap(a, c) * 0.8) || !clear(a, A.x)) {
   w.touch.delete(a.id);
   w.touch.delete(b.id);
   b.duty = led;
   yield* act(a, 'avale');
   a.carry = '';
   return;
  }
  if (Math.abs(A.x - a.l.x) > 60) yield* run(a, A.x - (f ? 14 : -14));
  yield* turn(a, b);
  const q = go(function* () {
   for (;;) {
    if (beg) yield* act(b, 'reclame');else yield 1;
   }
  }(), null);
  yield* hop(a, A.x, 3);
  a.l.face = f;
  yield between(0.1, 0.5);
  kill(q);
  b.busy = true;
  play(b.l, '!gueule', [[9, { ...pose, wing: beg ? 0.3 : 0 }]]);
  yield 0.24;
  a.busy = true;
  play(a.l, '!donne', [[0.3, { lean: A.lean, ft: A.ft, fy: A.fy, beak: 0.25, gy: 1 }], [0.2, { lean: A.lean, beak: 0.6 }], [0.1, { cue: 'dedans' }], [0.16, { lean: A.lean + 0.05 }], [0.16, { lean: A.lean - 0.02 }], [0.16, { lean: A.lean + 0.04, beak: 0.2 }], [0.4, { lean: 0, beak: 0, gy: 0, ft: 0.1, fy: 0 }], [0.2, { ft: 0 }]]);
  a.to = b;
  yield 0.95;
  b.busy = false;
  const g = act(b, 'avale');
  yield* g;
  b.carry = '';
  b.need.faim = 0;
  yield () => a.l.doing !== '!donne';
  a.busy = false;
  a.to = null;
  closer(a, b, 0.03);
  w.touch.delete(a.id);
  w.touch.delete(b.id);
  b.duty = led;
  const x = free(a, a.l.x);
  if (x !== null && Math.abs(x - a.l.x) > 4) yield* hop(a, x);
 }
 const BRAINY = new Set(['magpie', 'raven', 'carrion-crow', 'kea', 'australian-magpie', 'song-thrush']);
 const pool = () => w.things.find(t => t.k === 'flaque' && !t.by && !t.gone && !t.dry && t.size * t.wide > 0.6);
 const near = (a, x, d = 60) => Math.abs(a.l.x - x) < d;
 const thing = k => w.things.find(t => t.k === k && !t.by && !t.gone) ?? (k === 'feuille' ? w.sky.take(w.hero?.l.x ?? W / 2) : null),
  about = k => w.things.some(t => t.k === k && !t.by && !t.gone) || k === 'feuille' && w.sky.fallen() > 0;
 const add = t => {
  const q = { x: 0, y: 0, vx: 0, vy: 0, t: 0, life: 1e9, ...t };
  w.things.push(q);
  return q;
 };
 const partner = (a, min = 0) => {
  const L = w.actors.filter(b => b !== a && b.soft && !b.duty && !b.agenda.length && ground(b) && b.floor === null && bond(a, b) >= min);
  return L.length ? one(L) : null;
 };
 function* duo(a, b, g) {
  if (!b || b.duty || !b.soft) return;
  b.duty = a;
  w.run = w.run.filter(q => q.own !== b);
  b.soft = false;
  b.busy = false;
  b.hold = null;
  b.now = "on";
  const seq = function* () {
   yield* g;
  }();
  let v;
  try {
   while (!(v = seq.next()).done) yield v.value;
  } finally {
   b.duty = null;
   w.touch.delete(a.id);
   w.touch.delete(b.id);
   if (w.actors.includes(b) && !w.run.some(q => q.own === b)) go(mind(b), b);
  }
 }
 const wanted = { faim: a => a.need.faim, ennui: a => a.need.ennui };
 const sat = (a, n, v = 1) => {
  a.need[n] = Math.max(0, a.need[n] - v);
 };
 const male = a => !a.she && a.grown >= 1;
 const ACTS = {
  cherche: {
   dit: "on",
   cool: 12,
   w: a => 0.5 + 3.4 * a.need.faim * (0.6 + 0.8 * a.soul.gourmand) * (w.sky.kind === 'pluie' ? 0.35 : w.sky.wet > 0.2 ? 1.8 : w.sky.deep > 3 ? 0.6 : 1),
   *go(a) {
    const n = 1 + (r() * 3 | 0) + (a.need.faim > 0.7 ? 1 : 0);
    let x = a.l.x,
     s = odds(0.5) ? 1 : -1;
    for (let i = 0; i < n; i++) {
     if (x + s * 60 > HI - 10 || x + s * 60 < LO + 10) s = -s;
     x += s * between(26, 88);
     yield* to(a, x);
     x = a.l.x;
     if (a.agenda.length > 1) return;
     yield* act(a, 'ecoute');
     if (odds(0.2)) s = -s;
     const q = r(),
      luck = 0.24 + 0.3 * a.soul.adroit;
     if (q < luck) {
      if (yield* tug(a)) return;
      continue;
     }
     if (q < 0.75) {
      yield* act(a, 'picore');
      sat(a, 'faim', 0.12);
     } else yield* act(a, a.grown < 1 ? 'rateur' : 'rate');
    }
   }
  },
  salue: {
   dit: "on",
   cool: 1,
   w: () => 0,
   *go(a) {
    yield* act(a, 'sursaut');
    yield* act(a, 'penche', 0);
    closerAll(a, 0);
   }
  },
  ver: {
   dit: "on",
   cool: 9,
   w: () => 0,
   *go(a) {
    yield* to(a, a.l.x + (a.l.x > W / 2 ? -1 : 1) * between(40, 90));
    yield* act(a, 'ecoute');
    if (!(yield* tug(a))) {
     yield* act(a, 'ecoute');
     yield* tug(a, true);
     yield* act(a, 'avale');
     a.carry = '';
    }
   }
  },
  feuilles: {
   dit: "on",
   cool: 20,
   w: a => about('feuille') ? 2.2 + a.need.ennui : 0,
   *go(a) {
    for (let i = 0; i < 3; i++) {
     const t = thing('feuille');
     if (!t || t.y > 2) return;
     t.by = a;
     const s = t.x > a.l.x ? 1 : -1,
      x = free(a, t.x - s * 21 * a.size);
     if (x === null) {
      t.by = null;
      return;
     }
     yield* to(a, x);
     yield* turn(a, t.x);
     a.aim = t;
     yield* act(a, 'feuille');
     a.aim = null;
     t.by = null;
     if (odds(0.4)) {
      yield* act(a, 'picore');
      sat(a, 'faim', 0.3);
      return;
     }
    }
   }
  },
  bain: {
   dit: "on",
   cool: 60,
   w: a => pool() && w.sky.kind !== 'neige' ? 1.5 + 5 * a.need.sale * (0.5 + a.soul.soigneux) : 0,
   *go(a) {
    const t = pool();
    if (!t) return;
    t.by = a;
    const x = free(a, t.x - 30 * (a.l.x < t.x ? 1 : -1));
    if (x !== null) yield* to(a, x);
    yield* turn(a, t.x);
    yield* act(a, 'penche');
    if (odds(0.6)) yield* act(a, 'tremper');
    const y = free(a, t.x);
    if (y === null || Math.abs(y - t.x) > 10) {
     t.by = null;
     return;
    }
    yield* hop(a, t.x);
    a.aim = t;
    yield* act(a, 'bain');
    salient(a);
    if (odds(0.7)) yield* act(a, 'bain');
    a.aim = null;
    t.by = null;
    t.used = (t.used ?? 0) + 1;
    yield* to(a, free(a, t.x + (odds(0.5) ? 1 : -1) * 62) ?? t.x);
    yield* act(a, 'sesecoue');
    yield* act(a, 'toilette');
    a.need.sale = 0;
   }
  },
  boit: {
   dit: "on",
   cool: 70,
   w: a => pool() ? 1.1 : 0,
   *go(a) {
    const t = pool();
    if (!t) return;
    t.by = a;
    const s = a.l.x < t.x ? 1 : -1,
     x = free(a, t.x - s * (16 * t.wide * t.size + 14));
    if (x !== null) {
     yield* to(a, x);
     yield* turn(a, t.x);
     a.aim = t;
     yield* act(a, 'bois');
    }
    a.aim = null;
    t.by = null;
   }
  },
  abrite: {
   dit: "on",
   cool: 14,
   w: a => w.sky.kind === 'pluie' ? 2.2 * (1.3 - a.soul.hardi) : 0,
   *go(a) {
    yield* act(a, 'dosrond');
   }
  },
  douche: {
   dit: "on",
   cool: 40,
   w: a => w.sky.kind === 'pluie' && w.sky.force > 0.25 ? 1 + 2.4 * a.soul.soigneux * a.soul.hardi : 0,
   *go(a) {
    yield* act(a, 'douche');
    if (odds(0.5)) yield* act(a, 'goutteauvol');
    a.need.sale = 0;
   }
  },
  goutte: {
   dit: "on",
   cool: 45,
   w: a => w.sky.kind === 'pluie' ? 0.6 + 1.6 * a.soul.joueur : 0,
   *go(a) {
    yield* act(a, 'goutteauvol');
    if (odds(0.4)) yield* act(a, 'joie');
   }
  },
  tientbon: {
   dit: "on",
   cool: 7,
   w: a => w.sky.kind === 'vent' && w.sky.gust > 0.4 ? 4 : 0,
   *go(a) {
    const f = w.sky.wind > 0 ? 0 : 1;
    if (w.sky.gust > 0.7 && a.level === 0 && odds(0.4) && clear(a, a.l.x + w.sky.wind * 40) && !taken(a, a.l.x + w.sky.wind * 27, 0) && a.l.x + w.sky.wind * 30 > LO && a.l.x + w.sky.wind * 30 < HI) yield* act(a, 'souleve', f);else yield* act(a, 'tientbon', f);
   }
  },
  happe: {
   dit: "on",
   cool: 20,
   w: a => w.sky.kind === 'vent' ? 1.4 * a.soul.joueur + 0.8 * a.soul.adroit : 0,
   *go(a) {
    const f = w.sky.wind > 0 ? 0 : 1;
    a.l.face = f;
    const near = () => w.sky.P.find(p => p.k === 'feuille' && Math.abs(p.x - a.l.x - (f ? 20 : -20)) < 22 && p.y > a.l.floor + 14 && p.y < a.l.floor + 62),
     e = w.t + 5;
    yield () => near() || w.t > e;
    const p = near();
    yield* act(a, 'bondit', f);
    if (p && odds(0.3 + 0.5 * a.soul.adroit)) {
     p.dead = true;
     a.carry = 'feuille';
     yield* act(a, 'joie');
     yield* act(a, 'penche');
     a.carry = '';
     w.sky.leaf(a.l.x + (f ? 14 : -14), a.l.floor + 20);
    } else yield* act(a, one(['boude', 'penche', 'hoche']));
   }
  },
  plonge: {
   dit: "on",
   cool: 38,
   w: a => w.sky.depth(a.l.x) > 3 ? 0.8 + 2 * a.soul.joueur : 0,
   *go(a) {
    yield* act(a, 'tetedansneige');
    if (odds(0.4)) {
     yield between(0.2, 0.8);
     yield* act(a, 'tetedansneige');
    }
   }
  },
  fraye: {
   dit: "on",
   cool: 50,
   w: a => w.sky.deep > 3 ? 1.6 * a.soul.hardi + 0.4 : 0,
   *go(a) {
    const s = a.l.x > W / 2 ? -1 : 1,
     n = 3 + (r() * 3 | 0);
    for (let i = 0; i < n; i++) {
     const x = a.l.x + s * between(18, 30);
     if (x < LO || x > HI || taken(a, x, 0) || !clear(a, x)) break;
     yield* hop(a, x, 8);
     w.sky.powder(a.l.x, 5, 4, s * 40, 60);
     if (odds(0.3)) yield* act(a, one(['guette', 'picore', 'leve']));
    }
    sat(a, 'ennui', 0.5);
   }
  },
  flocon: {
   dit: "on",
   cool: 30,
   w: a => w.sky.kind === 'neige' ? 1.6 : 0,
   *go(a) {
    yield* act(a, 'flocon');
   }
  },
  frissonne: {
   dit: "on",
   cool: 45,
   w: a => w.sky.kind === 'neige' || w.sky.deep > 3 ? 1.2 * (1.2 - a.soul.hardi) + 0.3 : 0,
   *go(a) {
    yield* act(a, 'frisson');
   }
  },
  sebroue: {
   dit: "on",
   cool: 3,
   w: a => (a.snow ?? 0) > 0.6 ? 9 : (a.rained ?? 0) > 0.7 && w.sky.kind !== 'pluie' ? 6 : 0,
   *go(a) {
    yield* act(a, 'sesecoue');
    a.snow = 0;
    a.rained = 0;
   }
  },
  papillon: {
   dit: "on",
   cool: 400,
   w: () => 0,
   rare: () => day() && !w.sky.busy && w.sky.deep < 1 ? w.month > 3 && w.month < 10 ? 1.8 : 0.1 : 0,
   *go(a) {
    const s = odds(0.5) ? 1 : -1,
     t = add({
      k: 'papillon',
      x: s > 0 ? -10 : W + 10,
      y: H * 0.5,
      tx: a.l.x,
      ty: a.l.floor + 74,
      tint: r() * 3 | 0
     });
    yield* turn(a, t.x);
    yield* act(a, 'suitdesyeux');
    const e = w.t + 9;
    yield () => Math.abs(t.x - a.l.x) < 16 || w.t > e;
    const q = r();
    if (q < 0.4) {
     t.on = a;
     yield 0.7;
     yield* act(a, 'louche');
     yield between(0.4, 1.6);
     if (odds(0.5)) yield* act(a, 'louche');
     t.on = null;
     t.tx = s > 0 ? W + 60 : -60;
     t.ty = H * 0.8;
     yield* act(a, 'sursaut');
    } else if (q < 0.75) {
     for (let i = 0; i < 2 + r() * 2; i++) {
      yield* turn(a, t.x);
      yield* act(a, 'bondit');
      t.tx = a.l.x + between(-70, 70);
      t.ty = a.l.floor + between(60, 100);
      yield between(0.6, 1.4);
     }
     t.tx = s > 0 ? W + 60 : -60;
     t.ty = H * 0.8;
     yield* act(a, 'suitdesyeux');
    } else {
     t.tx = s > 0 ? W + 60 : -60;
     t.ty = H * 0.7;
     yield* act(a, 'suitdesyeux');
     yield* act(a, 'hoche');
    }
    sat(a, 'ennui');
   }
  },
  bord: {
   dit: "on",
   cool: 170,
   w: a => 0.35 + 0.7 * a.soul.hardi,
   *go(a) {
    const right = !w.nest && odds(0.5),
     x = free(a, right ? HI + 6 : LO - 8, 0, LO - 8, HI + 6);
    if (x === null || Math.abs(x - (right ? HI + 6 : LO - 8)) > 4) return;
    yield* Math.abs(x - a.l.x) > 160 || !clear(a, x) ? fly(a, x) : run(a, x);
    yield* act(a, 'bord', right ? 1 : 0);
    yield* hop(a, free(a, a.l.x + (right ? -1 : 1) * 22) ?? a.l.x);
   }
  },
  caillou: {
   dit: "on",
   cool: 220,
   w: a => (BRAINY.has(a.kind) || a.grown < 1 ? 1.4 : 0) * a.need.ennui,
   *go(a) {
    yield* act(a, 'picore');
    const f = a.l.face ? 1 : -1,
     t = add({ k: 'caillou', x: a.l.x + f * 22 * a.size });
    t.by = a;
    yield* act(a, 'guette');
    const n = 1 + (r() * 2 | 0);
    for (let i = 0; i < n; i++) {
     a.aim = t;
     yield* act(a, 'lance');
     salient(a);
     yield 0.8;
     const d = t.x > a.l.x ? 1 : -1,
      x = free(a, t.x - d * 21 * a.size);
     if (x === null) break;
     yield* to(a, x);
     yield* turn(a, t.x);
    }
    a.aim = t;
    yield* act(a, 'enterre');
    a.aim = null;
    a.carry = '';
    t.gone = true;
    sat(a, 'ennui');
   }
  },
  longe: {
   dit: "on",
   cool: 40,
   w: a => a.level !== 0 && a.floor === null ? 1.3 : 0,
   *go(a) {
    const q = lines.find(q => q.y === a.level);
    if (!q) return;
    const s = a.l.x > (q.x0 + q.x1) / 2 ? -1 : 1,
     n = 2 + (r() * 4 | 0);
    for (let i = 0; i < n; i++) {
     const x = a.l.x + s * between(16, 34);
     if (x < q.x0 + 14 || x > q.x1 - 14 || taken(a, x, a.level)) break;
     yield* hop(a, x, 4);
     if (odds(0.4)) yield* act(a, one(['penche', 'guette', 'leve']));
    }
   }
  },
  soleil: {
   dit: "on",
   cool: 160,
   w: a => day() ? 0.5 + 0.5 * a.soul.calme : 0,
   *go(a) {
    yield* soft(a, 'sun');
   }
  },
  toilette: {
   dit: "on",
   cool: 45,
   w: a => 0.3 + 2.4 * a.need.sale * (0.4 + 1.2 * a.soul.soigneux),
   *go(a) {
    yield* act(a, 'toilette');
    sat(a, 'sale', 0.6);
    if (odds(0.4)) yield* soft(a, 'stretchWing');
   }
  },
  chante: {
   dit: "on",
   cool: 50,
   w: a => male(a) ? 2.2 * a.soul.bavard * (night() ? 0.1 : w.hour < 9 || w.hour > 17 ? 1.7 : 0.8) : 0,
   *go(a) {
    const g = perchFor(a);
    if (g && odds(0.75)) yield* fly(a, g[0], g[1]);
    const n = 1 + (r() * 3 | 0);
    for (let i = 0; i < n; i++) {
     yield* sing(a);
     yield between(0.8, 2.4);
     if (odds(0.4)) yield* act(a, 'leve');
    }
    sat(a, 'ennui', 0.4);
    closerAll(a, 0.01);
   }
  },
  marmonne: {
   dit: "on",
   cool: 90,
   w: a => 0.9 * a.soul.bavard * a.soul.calme,
   *go(a) {
    yield* act(a, 'petitchant');
    yield between(0.4, 1.2);
    yield* act(a, 'petitchant');
   }
  },
  perche: {
   dit: "on",
   cool: 70,
   w: a => a.level === 0 && perchFor(a) ? 0.5 + 0.9 * a.soul.hardi : 0,
   *go(a) {
    const g = perchFor(a);
    if (!g) return;
    yield* fly(a, g[0], g[1]);
    yield* act(a, 'leve');
    yield* rest(a, between(6, 16));
    if (odds(0.6)) yield* act(a, 'penche');
   }
  },
  descend: {
   dit: "on",
   cool: 4,
   w: a => a.level !== 0 && a.floor === null ? 1.6 : 0,
   *go(a) {
    yield* fly(a, free(a, between(LO, HI)) ?? LO);
   }
  },
  part: {
   dit: "on",
   cool: 100,
   w: a => a.role === 'guest' || S.kind ? 0 : a.grown < 0.8 ? 0 : 0.35 + 1.1 * a.need.ennui * a.soul.hardi,
   *go(a) {
    const s = odds(0.6) ? 1 : -1;
    yield* act(a, 'leve');
    yield* off(a, between(9, 45), s);
    a.need.faim *= 0.5;
    yield* back(a, between(LO, HI), {
     s: odds(0.6) ? s : -s,
     carry: ''
    });
    if (a.carry) {
     const c = a.carry;
     a.carry = '';
     add({
      k: c,
      x: a.l.x + (a.l.face ? 12 : -12),
      y: 14,
      vy: -20
     });
    }
    sat(a, 'ennui', 0.8);
   }
  },
  dort: {
   dit: "on",
   cool: 90,
   w: a => (night() ? 5 : 0.1) + 1.8 * a.need.fatigue ** 2,
   *go(a) {
    yield* act(a, 'baille');
    a.hold = { lid: 1, puff: 0.12, fy: 3, ft: -0.1, turn: a.soul.calme > 0.5 ? 1.1 : 0.2 };
    const end = w.t + between(14, 40) * (night() ? 3 : 1);
    a.soft = true;
    yield () => w.t > end || a.agenda.length || a.startle;
    a.soft = false;
    a.hold = null;
    sat(a, 'fatigue', 0.7);
    if (a.startle) {
     a.startle = 0;
     yield* act(a, 'sursaut');
    } else {
     yield* act(a, 'baille');
     yield* soft(a, 'stretchWing');
    }
   }
  },
  joue: {
   dit: "on",
   cool: 35,
   w: a => 3 * a.soul.joueur * a.need.ennui * (a.grown < 1 ? 1.8 : 0.7),
   *go(a) {
    const t = thing('feuille') ?? thing('brin');
    if (!t || t.y > 2) {
     yield* soft(a, one(['flutter', 'hunt']));
     sat(a, 'ennui', 0.4);
     return;
    }
    t.by = a;
    const s = t.x > a.l.x ? 1 : -1,
     x = free(a, t.x - s * 21 * a.size);
    if (x !== null) {
     yield* to(a, x);
     yield* turn(a, t.x);
     a.aim = t;
     yield* act(a, 'lance');
     salient(a);
     if (odds(0.6)) {
      yield 0.5;
      yield* act(a, 'joie');
     }
    }
    a.aim = null;
    t.by = null;
    a.carry = '';
    sat(a, 'ennui', 0.7);
   }
  },
  alerte: {
   dit: "on",
   cool: 150,
   w: a => 0.7 * (1 - a.soul.calme) * (1 - a.soul.hardi * 0.6),
   *go(a) {
    for (const b of w.actors) if (b !== a && here(b) && b.soft) {
     b.startle = 1;
     tell(b, function* () {
      b.startle = 0;
      yield between(0.1, 0.4);
      yield* act(b, one(['fige', 'fige', 'leve']));
     });
    }
    yield* act(a, odds(0.6) ? 'fige' : 'alarme');
   }
  },
  lit: {
   dit: "on",
   cool: 60,
   w: () => 0.7,
   *go(a) {
    yield* act(a, 'leve');
    yield* act(a, 'penche');
   }
  },
  suit: {
   dit: "on",
   cool: 40,
   duo: 1,
   w: (a, b) => {
    const x = b.l.x + Math.sign(b.l.x - a.l.x) * 44;
    return x < LO + 20 || x > HI - 20 ? 0 : 1.4 * bond(a, b) + 0.6 * a.need.seul;
   },
   *go(a, b) {
    const n = 2 + (r() * 2 | 0),
     s0 = Math.sign(b.l.x - a.l.x) || 1;
    for (let i = 0; i < n; i++) {
     const x = b.l.x + s0 * between(40, 78);
     if (x < LO + 20 || x > HI - 20) break;
     side(function* () {
      yield between(0.35, 0.9);
      yield* to(a, b.goal - s0 * gap(a, b));
     }(), null);
     yield* to(b, x);
     yield 0.9;
     yield () => here(a) && !a.busy;
     yield* both(act(b, one(['ecoute', 'picore'])), function* () {
      yield between(0.3, 1);
      yield* act(a, one(['ecoute', 'picore', 'penche']));
     }());
    }
    closer(a, b, 0.05);
    sat(a, 'seul', 0.6);
    sat(b, 'seul', 0.6);
   }
  },
  cote: {
   dit: "on",
   cool: 60,
   duo: 1,
   w: (a, b) => bond(a, b) > 0.35 ? 2.4 * bond(a, b) * a.need.seul + 0.5 : 0,
   *go(a, b) {
    yield* beside(a, b);
    yield* act(a, 'penche');
    a.hold = { lid: 0.7, puff: 0.1, fy: 2 };
    yield between(1, 2.4);
    b.hold = { lid: 0.75, puff: 0.1, fy: 2 };
    yield between(7, 18);
    if (odds(0.4)) {
     a.hold = null;
     yield* act(a, 'baille');
     yield between(0.4, 1);
     b.hold = null;
     yield* act(b, 'baille');
    }
    a.hold = b.hold = null;
    closer(a, b, 0.06);
    sat(a, 'seul');
    sat(b, 'seul');
   }
  },
  imite: {
   dit: "on",
   cool: 45,
   duo: 1,
   w: (a, b) => 0.9 * a.soul.liant,
   *go(a, b) {
    const g = one(['toilette', 'baille', 'sesecoue', 'essuie']);
    yield* both(act(b, g), function* () {
     yield between(0.8, 1.7);
     yield* turn(a, b);
     yield* act(a, g);
    }());
    closer(a, b, 0.02);
   }
  },
  cause: {
   dit: "on",
   cool: 35,
   duo: 1,
   w: (a, b) => 0.5 + 1.2 * a.soul.liant * a.need.seul,
   *go(a, b) {
    yield* closeTo(a, b, 6);
    const n = 2 + (r() * 3 | 0);
    for (let i = 0; i < n; i++) {
     const [x, y] = i % 2 ? [b, a] : [a, b];
     yield* both(act(x, one(['petitchant', 'hoche', 'penche'])), function* () {
      yield between(0.5, 1.1);
      yield* act(y, one(['penche', 'hoche']));
     }());
    }
    closer(a, b, 0.05);
    sat(a, 'seul', 0.8);
    sat(b, 'seul', 0.8);
   }
  },
  chat: {
   dit: "on",
   cool: 80,
   duo: 1,
   w: (a, b) => bond(a, b) > 0.3 && !(w.eggs.length || w.chicks.length) ? 2 * a.soul.joueur * a.need.ennui * (a.grown < 1 ? 2 : 1) : 0,
   *go(a, b) {
    yield* closeTo(a, b, 2);
    yield* act(a, 'pic');
    const n = 2 + (r() * 2 | 0);
    let s = b.l.x > a.l.x ? 1 : -1;
    for (let i = 0; i < n; i++) {
     const x = s > 0 ? HI - 10 : LO + 10,
      g = gap(a, b) + 6;
     {
      const e = free(b, x);
      if (e === null || Math.abs(e - b.l.x) < 50) break;
      b.goal = e;
      const foot = odds(0.5) && clear(b, e) && (b.l.x - a.l.x) * s > 0 && a.level === 0;
      side(function* () {
       yield 0.25;
       const f = free(a, e - s * g);
       if (f !== null && Math.abs(f - e) >= g * 0.95) yield* foot ? run(a, f, 130, true) : fly(a, f);
      }(), null);
      {
       yield* foot ? run(b, e, 130) : fly(b, e);
      }
      yield () => here(a) && !a.busy;
     }
     s = -s;
     if (i < n - 1) {
      yield* act(b, 'hoche');
      const z = free(b, a.l.x + s * (g + 20));
      if (z !== null) yield* fly(b, z);
     }
    }
    yield* both(act(a, 'joie'), act(b, 'penche'));
    closer(a, b, 0.06);
    sat(a, 'ennui');
    sat(b, 'ennui');
   }
  },
  place: {
   dit: "on",
   cool: 110,
   duo: 1,
   w: (a, b) => a.role === 'guest' ? 0 : 0.8 * a.soul.hardi * (1 - bond(a, b)) + 0.2,
   *go(a, b) {
    const x = b.l.x,
     s = x > W / 2 ? -1 : 1,
     z = free(b, x + s * between(60, 110));
    if (z === null || Math.abs(z - x) < gap(a, b)) return;
    yield* act(a, 'leve');
    const q = go(function* () {
     yield 0.12;
     b.goal = z;
     yield* fly(b, z);
     yield* act(b, b.soul.calme > 0.5 ? 'cede' : 'pic', x > z ? 1 : 0);
    }(), null);
    b.goal = z;
    yield* fly(a, x, 0, [{
     x: (a.l.x + x) / 2,
     y: 74,
     v: 170
    }]);
    yield () => !w.run.includes(q);
    closer(a, b, -0.03);
   }
  },
  vole: {
   dit: "on",
   cool: 120,
   duo: 1,
   w: (a, b) => 1.3 * a.soul.gourmand * a.need.faim * (1 - bond(a, b) * 0.6),
   *go(a, b) {
    yield* tug(b, true);
    b.carry = 'ver';
    yield* turn(a, b);
    yield* closeTo(a, b, -4);
    if (Math.abs(a.l.x - b.l.x) > gap(a, b) + 10) {
     yield* act(b, 'avale');
     b.carry = '';
     sat(b, 'faim');
     return;
    }
    w.touch.set(a.id, b.id);
    w.touch.set(b.id, a.id);
    yield* act(a, 'pic');
    a.carry = b.carry;
    b.carry = '';
    yield* act(b, 'sursaut');
    yield* turn(b, a);
    if (b.soul.hardi > 0.42) {
     yield* both(act(a, 'face'), act(b, 'face'));
     if (b.soul.hardi > a.soul.hardi) {
      yield* both(act(a, 'bagarre'), act(b, 'bagarre'));
      b.carry = a.carry;
      a.carry = '';
     }
    }
    const [win, lose] = a.carry ? [a, b] : [b, a];
    w.touch.clear();
    const s = lose.l.x > win.l.x ? 1 : -1;
    yield* both(act(win, 'avale'), to(lose, lose.l.x + s * 70));
    win.carry = '';
    sat(win, 'faim');
    lose.l.face = s > 0 ? 1 : 0;
    yield* act(lose, 'boude');
    closer(a, b, -0.08);
   }
  },
  offre: {
   dit: "on",
   cool: 120,
   duo: 1,
   w: (a, b) => bond(a, b) > 0.6 && a.grown >= 1 ? 0.9 + a.soul.liant : 0,
   *go(a, b) {
    yield* tug(a, true);
    a.carry = 'ver';
    if (!clear(a, b.l.x)) yield* fly(a, free(a, b.l.x + (a.l.x > b.l.x ? 50 : -50)) ?? a.l.x);
    yield* act(b, 'penche', a.l.x > b.l.x ? 1 : 0);
    yield* feed(a, b, b.grown < 1);
    closer(a, b, 0.08);
    if (odds(0.5)) {
     b.l.signT = -99;
     sign(b.l, 'heart');
    }
   }
  },
  ciel: {
   dit: "on",
   cool: 100,
   duo: 1,
   w: () => 0.5,
   *go(a, b) {
    const f = odds(0.5) ? 1 : 0;
    yield* both(act(a, 'leve', f), function* () {
     yield between(0.3, 0.8);
     yield* act(b, 'leve', f);
    }());
   }
  },
  frere: {
   dit: "on",
   cool: 14,
   duo: 1,
   w: (a, b) => a.grown < 0.75 && b.grown >= 1 && b.kind === a.kind ? 2 + 3 * a.need.faim : 0,
   *go(a, b) {
    yield* closeTo(a, b, 8);
    yield* turn(a, b);
    const s = b.l.x > a.l.x ? 1 : -1,
     x = free(b, b.l.x + s * between(24, 60));
    if (x !== null && Math.abs(x - b.l.x) > 8) yield* to(b, x);
    const q = r();
    yield* both(act(b, 'ecoute'), act(a, one(['penche', 'guette', 'hoche'])));
    if (q < 0.2) {
     yield* act(b, 'rate');
     yield* act(b, 'leve');
     yield* act(a, one(['boude', 'penche']));
     return;
    }
    yield* tug(b, true);
    b.carry = 'ver';
    if (!clear(b, a.l.x)) {
     yield* act(b, 'avale');
     b.carry = '';
     return;
    }
    if (q < 0.4 && a.grown > 0.55) {
     yield* act(b, 'penche', a.l.x > b.l.x ? 1 : 0);
     b.carry = '';
     const t = add({
      k: 'ver',
      x: b.l.x + (a.l.x > b.l.x ? 22 : -22),
      y: 3
     });
     yield* act(b, 'leve');
     const d = t.x > a.l.x ? 1 : -1,
      z = t.x - d * 21 * a.size;
     if (Math.abs(z - a.l.x) < 90) {
      w.touch.set(a.id, b.id);
      yield* hop(a, z, 4);
      a.aim = t;
      yield* act(a, 'attrape');
      w.touch.delete(a.id);
     }
     t.gone = true;
     a.aim = null;
     yield* act(a, 'joie');
     a.soul.adroit = Math.min(0.95, a.soul.adroit + 0.03);
    } else yield* feed(b, a);
    a.need.faim = 0;
    closer(a, b, 0.04);
   }
  },
  apprend: {
   dit: "on",
   cool: 40,
   duo: 1,
   w: (a, b) => a.grown < 0.95 && b.grown >= 1 ? 2.2 : 0,
   *go(a, b) {
    yield* closeTo(a, b, 8);
    for (let i = 0; i < 2; i++) {
     yield* both(act(b, 'ecoute'), function* () {
      yield 0.7;
      yield* act(a, 'ecoute', b.l.face);
     }());
     yield* both(act(b, 'picore'), function* () {
      yield 0.9;
      yield* act(a, r() < a.grown ? 'picore' : 'rateur');
     }());
    }
    if (odds(0.5)) yield* act(b, 'penche', a.l.x > b.l.x ? 1 : 0);
    a.soul.adroit = Math.min(0.95, a.soul.adroit + 0.03);
   }
  },
  courtise: {
   dit: "on",
   cool: 55,
   duo: 1,
   w: (a, b) => w.court && male(a) && b.she && a.role !== 'guest' ? 2.6 : 0,
   *go(a, b) {
    yield* courtship(a, b);
   }
  }
 };
 const closerAll = (a, d) => {
  for (const b of w.actors) if (b !== a) closer(a, b, d);
 };
 function perchFor(a) {
  const L = lines.filter(q => !q.tmp && q.x1 - q.x0 > 60 && q.y > 40 && q.y < H - 50);
  if (!L.length || a.floor !== null) return null;
  const q = one(L),
   x = free(a, between(q.x0 + 26, Math.min(q.x1 - 26, W - 30)), q.y, q.x0 + 20, q.x1 - 20);
  return x === null ? null : [x, q.y];
 }
 function* tug(a, keep) {
  const q = r(),
   n = w.essaiVer ?? (keep ? q < 0.65 ? 'tire' : 'tirelong' : q < 0.5 ? 'tire' : q < 0.72 ? 'tirelong' : q < 0.88 ? 'tiretombe' : 'tirerate');
  a.tug = { x: 0 };
  yield* act(a, n);
  a.tug = null;
  if (n === 'tirerate') {
   a.carry = '';
   if (odds(0.5)) yield* act(a, 'boude');
   return false;
  }
  if (!keep) {
   yield* act(a, 'avale');
   a.carry = '';
   if (odds(0.6)) yield* act(a, 'essuie');
   sat(a, 'faim');
   salient(a, 0.4);
  }
  return true;
 }
 function* closeTo(a, b, more = 4) {
  if (!here(a) || !here(b)) return;
  const s = a.l.x < b.l.x ? -1 : 1,
   d = gap(a, b) + more;
  let x = b.l.x + s * d;
  if (x < LO || x > HI || more >= 0 && taken(a, x, 0)) x = b.l.x - s * d;
  if (x < LO || x > HI || w.actors.some(c => c !== a && c !== b && ground(c) && Math.abs(c.goal - x) < gap(a, c) * 0.8)) return;
  if (more >= 0) {
   const f = free(a, x);
   if (f === null) return;
   x = f;
  }
  if (clear(a, x) && a.level === 0) yield* Math.abs(x - a.l.x) > 44 ? run(a, x) : hop(a, x);else yield* fly(a, x);
  yield* turn(a, b);
 }
 function* beside(a, b) {
  yield* closeTo(a, b, 0);
  if (Math.abs(a.l.x - b.l.x) > 90) return;
  w.touch.set(a.id, b.id);
  w.touch.set(b.id, a.id);
  const s = a.l.x < b.l.x ? -1 : 1,
   x = b.l.x + s * (gap(a, b) - 9);
  yield* hop(a, x, 2);
  a.l.face = b.l.face = s < 0 ? 0 : 1;
 }
 function* courtship(a, b) {
  const v = bond(a, b),
   s = a.l.x < b.l.x ? -1 : 1;
  yield* closeTo(a, b, 16);
  yield* act(a, 'parade');
  salient(a);
  if (r() > v + 0.15) {
   yield* act(b, 'refuse');
   if (odds(0.5)) {
    yield* to(b, b.l.x - s * between(50, 90));
    yield* turn(a, b);
    yield* act(a, 'penche');
   }
   closer(a, b, 0.03);
   return;
  }
  const z = b.l.x - s * (gap(a, b) + 14);
  if (z > LO && z < HI && !taken(a, z, 0)) yield* fly(a, z);
  yield* turn(a, b);
  yield* turn(b, a);
  yield* act(a, 'parade');
  if (odds(0.5)) {
   yield* act(a, 'petitchant');
   yield* act(a, 'parade');
  }
  if (r() < v) {
   yield* act(b, 'accepte');
   a.l.signT = -99;
   sign(a.l, 'heart');
   w.accepted = (w.accepted ?? 0) + 1;
   yield* act(a, 'joie');
   closer(a, b, 0.12);
  } else {
   yield* act(b, 'penche');
   closer(a, b, 0.05);
  }
 }
 const POSES = [[{}, 3], [{ sq: 0.04, puff: 0.05, fy: 1.5 }, 3], [{ sq: 0.05, puff: 0.07, fy: 3, rentre: 1, dy: 5 }, 3], [{ sq: 0.06, puff: 0.1, fy: 4, rentre: 1, dy: 5, lid: 0.35 }, 2.5], [{ une: 1, puff: 0.05, sway: 0.03 }, 1.5]];
 const MINI = [['look', 4], ['glances', 2], ['tilt', 4], ['tail', 1.5], ['peer', 1]],
  SOIN = [['shake', 1], ['preenWing', 3], ['preenBreast', 3], ['stretchWing', 1.5], ['scratch', 1.5], ['fluff', 2], ['turnRound', 1.5], ['yawn', 0.8], ['own', 1.2]];
 function* rest(a, secs) {
  const M = MANIERES[a.kind] ?? {},
   tenue = () => {
    const L = typeof M.poses === 'function' ? M.poses({ night }) : M.poses;
    return some(...(L && odds(0.7) ? L : POSES));
   },
   petits = [...MINI, ...(M.mini ?? [])];
  const end = w.t + secs,
   stir = w.sky.kind ? 0.6 : 1;
  let soin = w.t + between(14, 34) * stir,
   pose = w.t + 1.2;
  a.soft = true;
  const wants = () => a.agenda.length || a.startle || a.see && w.t > a.see.at;
  while (w.t < end && !a.agenda.length && !a.startle && here(a)) {
   const stop = Math.min(end, w.t + between(3.5, 11) * stir * (0.7 + 0.6 * a.soul.calme));
   yield () => w.t >= stop || wants() || w.t > pose && !a.hold;
   if (a.see && w.t > a.see.at) {
    const s = a.see;
    a.see = null;
    a.hold = null;
    if (Math.abs(s.x - a.l.x) > 14) a.l.face = s.x > a.l.x ? 1 : 0;
    a.soft = false;
    yield* act(a, s.y > a.l.y + 40 ? 'leve' : one(['penche', 'hoche', 'penche']));
    a.soft = true;
    pose = w.t + between(2, 5);
    continue;
   }
   if (wants() || w.t >= end) break;
   if (w.t > pose && !a.hold) {
    a.hold = tenue();
    pose = w.t + between(20, 45);
    continue;
   }
   if (w.t > soin) {
    a.hold = null;
    soin = w.t + between(24, 60) * stir;
    const L = SOIN.filter(q => !(a.recent ?? []).includes(q[0])),
     n = some(...L);
    a.recent = [n, ...(a.recent ?? [])].slice(0, 4);
    yield* soft(a, n);
    pose = w.t + between(1.5, 5);
    continue;
   }
   if (a.hold?.lid && odds(0.6)) continue;
   if (w.t > pose) {
    a.hold = null;
    pose = w.t + between(1, 4);
   }
   yield* soft(a, some(...petits));
  }
  a.hold = null;
  a.soft = false;
 }
 const repos = a => between(40, 105) * (MANIERES[a.kind]?.calme ?? 1) * (0.65 + 0.7 * a.soul.calme) * pace * (w.sky.kind ? 0.35 : w.sky.deep > 3 || w.sky.wet > 0.3 ? 0.6 : 1) * (w.actors.length > 1 ? 0.4 : 1);
 const SIMPLE = new Set(['cherche', 'toilette', 'soleil', 'dort', 'marmonne', 'lit', 'chante', 'perche', 'descend', 'longe', 'bord', 'piquenez', 'grattouille', 'equilibre', 'installe', 'reve', 'vise', 'coince', 'voix', 'dessous', 'pattes', 'echo', 'patteglisse', 'unoeil', 'rentretete', 'boit', 'bain', 'abrite', 'sebroue', 'frissonne', 'flocon', 'tientbon']);
 function choose(a) {
  const L = [],
   simple = w.actors.length < 2 && a.level === 0 && odds(0.75);
  let sum = 0;
  for (const n in ACTS) {
   const A = ACTS[n];
   let b = null;
   if (simple && !SIMPLE.has(n) && !n.startsWith('m_')) continue;
   if (a.role === 'guest' && ['chat', 'vole', 'offre', 'part', 'courtise', 'frere', 'apprend'].includes(n)) continue;
   if (a.level !== 0 && !['chante', 'marmonne', 'descend', 'toilette', 'dort', 'lit', 'soleil', 'longe', 'abrite', 'douche', 'goutte', 'tientbon', 'flocon', 'frissonne', 'sebroue', 'hoquet', 'piquenez', 'equilibre', 'danse'].includes(n)) continue;
   if (A.duo) {
    b = partner(a);
    if (!b) continue;
   }
   const fresh = 1 - Math.exp(-(w.t - (a.last[n] ?? -999)) / (A.cool * 2)),
    v = (A.w ? Math.max(0, A.w(a, b)) : 0) * fresh ** 2 * (a.taste?.[n] ?? 1) * (MANIERES[a.kind]?.gout?.[n] ?? 1) * (n.startsWith('m_') ? 2.6 : 1);
   if (v > 0.001) {
    L.push([n, v, b]);
    sum += v;
   }
  }
  let q = r() * sum;
  return L.find(x => (q -= x[1]) <= 0) ?? L[0];
 }
 function* perform(a, n, b) {
  const A = ACTS[n];
  a.last[n] = w.t;
  a.now = "on";
  a.depuis = w.t;
  if (b) {
   b.last[n] = w.t - A.cool * 0.5;
   yield* duo(a, b, A.go(a, b));
  } else {
   yield* A.go(a);
  }
  a.now = '';
 }
 function* mind(a) {
  yield between(0.1, 0.8);
  for (;;) {
   a.soft = false;
   a.busy = false;
   if (a.duty) {
    yield () => !a.duty;
    continue;
   }
   if (a.agenda.length) {
    const t = a.agenda.shift();
    a.now = '';
    yield* t.f(a);
    t.end();
    continue;
   }
   if (!here(a)) {
    yield () => here(a) || a.agenda.length;
    continue;
   }
   if (a.startle) {
    a.startle = 0;
    yield* act(a, 'fige');
   }
   if (crowded(a)) {
    const x = free(a, a.l.x);
    if (x !== null && Math.abs(x - a.l.x) > 3) {
     yield* hop(a, x);
     continue;
    }
   }
   if (a.post) {
    yield* a.post(a);
    continue;
   }
   yield* rest(a, a.begun ? repos(a) : between(6, 14));
   a.begun = true;
   if (a.agenda.length) continue;
   if (w.pause && a === w.hero) continue;
   const c = choose(a);
   if (c) yield* perform(a, c[0], c[2]);
  }
 }
 const wake = a => {
  if (!w.run.some(q => q.own === a)) go(mind(a), a);
 };
 function* rest2(a, ok) {
  while (!ok()) {
   yield* soft(a, one(['look', 'glances', 'tilt', 'sky', 'stretchWing', 'shake']));
   const e = w.t + between(0.4, 2);
   yield () => ok() || w.t > e;
  }
 }
 w.perform = (a, n) => {
  const A = ACTS[n];
  if (!a || a.agenda.length > 1 || A.duo && w.actors.length < 2) return false;
  a.agenda.unshift({
   end() {},
   *f() {
    let b = null;
    if (a.level === 'nid') yield* offNest(a);
    if (n === 'longe') {
     if (a.level === 0) {
      const g = perchFor(a);
      if (!g) return;
      yield* fly(a, g[0], g[1]);
     }
    } else if (a.level !== 0 && !['descend', 'riposte', 'calin', 'bouderie', 'repond', 'admire'].includes(n)) yield* fly(a, free(a, a.l.x) ?? W / 2);
    const need = {
     bain: ['pluie', () => pool()],
     boit: ['pluie', () => pool()],
     douche: ['pluie', () => S.force > 0.2],
     goutte: ['pluie', () => S.force > 0.2],
     abrite: ['pluie', () => S.force > 0.2],
     parapluie: ['pluie', () => S.force > 0.2],
     derape: ['pluie', () => S.wet > 0.35],
     glisse: ['neige', () => S.deep > 3.5],
     roule: ['neige', () => S.deep > 5],
     bonhomme: ['neige', () => S.deep > 6],
     tas: ['vent', () => S.fallen() > 8],
     feuilles: ['vent', () => S.fallen() > 2],
     tientbon: ['vent', () => S.gust > 0.28],
     happe: ['vent', () => S.gust > 0.25],
     plonge: ['neige', () => S.depth(a.l.x) > 3],
     fraye: ['neige', () => S.deep > 4],
     flocon: ['neige', () => S.force > 0.6],
     langue: ['neige', () => S.force > 0.6],
     terrier: ['neige', () => S.deep > 5],
     flaques: ['pluie', () => w.things.some(t => t.k === 'flaque' && t.size > 0.45 && t.x > LO + 10 && t.x < nx - 40)],
     surf: ['vent', () => S.gust > 0.2],
     masque: ['vent', () => S.gust > 0.18],
     cerfvolant: ['vent', () => S.gust > 0.15]
    }[n];
    if (need && !need[1]()) {
     S.presse = w.t + 20;
     if (S.kind !== need[0]) S.start(need[0], undefined, true);
     const e = w.t + 90;
     a.now = "on";
     yield* rest2(a, () => need[1]() || w.t > e);
     a.now = '';
     S.presse = false;
    }
    if (A.duo) {
     const end = w.t + 25,
      L = () => w.actors.find(q => q !== a && ground(q) && q.soft && !q.duty && q.floor === null && (n !== 'frere' && n !== 'apprend' || q.grown > a.grown));
     yield () => L() || w.t > end;
     b = L();
     if (!b) return;
    }
    yield* perform(a, n, b);
   }
  });
  return true;
 };
 function cut(a) {
  w.run = w.run.filter(q => q.own !== a);
  a.soft = a.busy = false;
  a.hold = null;
  a.aim = null;
  a.tug = null;
  a.to = null;
  w.touch.delete(a.id);
  play(a.l, '!stop', [[0.1, {}]]);
 }
 w.prends = a => {
  cut(a);
  a.agenda = [];
  a.libre = false;
  a.carry = '';
  a.now = '';
  a.floor = null;
  a.level = 0;
  w.clics = null;
  w.lueur = null;
  for (const b of w.betes.L) if (!b.gone && !b.cede) b.cede = w.t;
 };
 w.repose = a => {
  a.floor = null;
  a.level = a.l.on ? a.l.floor : 0;
  a.goal = a.l.x;
  a.agenda = [];
  wake(a);
 };
 w.laisse = (a, ok) => {
  a.agenda = a.agenda.filter(t => !t.libre);
  a.agenda.unshift({
   libre: 1,
   end() {},
   *f() {
    a.busy = false;
    a.hold = null;
    a.floor = null;
    a.libre = true;
    a.l.rest = 0.1;
    yield () => !ok();
    a.libre = false;
    a.carry = '';
    if (!here(a)) {
     const e = w.t + 20;
     yield () => here(a) || w.t > e;
    }
    a.level = a.l.on ? a.l.floor : 0;
    a.goal = a.l.home = a.l.x;
    if (here(a) && a.level === 0 && (a.l.x > HI + 2 || a.l.x < LO - 2)) yield* hop(a, a.l.x > HI ? HI : LO);
   }
  });
 };
 w.entre = a => {
  a.l.mode = 'away';
  a.l.gone = 1e9;
  a.agenda.unshift({
   end() {},
   *f() {
    yield 0.6;
    yield* back(a, a.l.home, { far: 0.7 });
    yield* act(a, 'sesecoue');
   }
  });
 };
 w.quitte = a => {
  a.leave = true;
 };
 const kid = (p = {}) => {
  const g = p.grown ?? 0.55,
   b = birds[id];
  return dress(b, YOUNG, `${id}-jeune-${Math.round(g * 100)}`, g < 0.7 ? 0 : g, p.black ?? 0);
 };
 const NAMES = {
  h: [id === 'blackbird' ? 'Le merle' : o.names?.[id] ?? id],
  f: ['La merlette'],
  y: ['Le jeune']
 };
 const hero = () => {
  const a = make(birds[id], small ? W * 0.45 : W * 0.6, {
   name: NAMES.h[0],
   role: 'hero',
   kind: id
  });
  if (o.x) a.l.x = a.goal = a.l.home = Math.max(LO, Math.min(HI, o.x));
  a.taste = { ...o.taste };
  w.hero = a;
  wake(a);
  return a;
 };
 const lady = () => {
  const a = make(dress(birds[id], HEN, `${id}-elle`), 60, {
   name: NAMES.f[0],
   she: true,
   role: 'mate',
   kind: id
  });
  a.l.mode = 'away';
  a.l.gone = 1e9;
  a.goal = -999;
  a.level = 'air';
  w.mate = a;
  return a;
 };
 const young = (x, g, c, b0) => {
  const a = make(kid({ grown: g }), x, {
   name: NAMES.y[0],
   role: 'young',
   kind: id,
   grown: g,
   size: 0.6 + 0.4 * g,
   soul: c,
   body: b0
  });
  w.young = a;
  for (const b of w.actors) if (b !== a) closer(a, b, 0.6);
  return a;
 };
 function regrow(a, g, black) {
  const S = 0.6 + 0.4 * g;
  a.grown = g;
  a.size = S * sizeOf(a.body);
  a.l.b = shape(kid({ grown: g, black }), a.body, `${id}-j${a.id}-${g}-${black}`);
  a.l.k = k * a.size;
  a.u = u * a.size;
  a.a.seen.clear();
  a.a.key = '';
  a.a.loss = 0;
  a.reach.clear();
 }
 const newNest = laid => {
  const N = weave(seed * 31 + (w.broods ?? 0) * 7 + 1);
  w.nest = { ...N, laid: laid === undefined ? 0 : laid < 0 ? N.n : laid, wove: -1 };
 };
 const hopTo = function* (a, dx) {
  const l = a.l,
   x = nx + dx;
  a.busy = true;
  l.face = x > l.x ? 1 : 0;
  play(l, '!side', [[0.1, {}], [0.4, {
   hop: 4,
   by: (x - l.x) / (l.k / 0.42)
  }]]);
  a.goal = x;
  if (a.floor !== null && a.floor > 4) a.floor = rim(x);
  yield () => l.doing !== '!side';
  l.x = x;
  a.busy = false;
 };
 const into = function* (a) {
  a.busy = true;
  play(a.l, '!in', [[0.14, { sq: 0.1 }], [0.22, { hop: 3 }], [0.3, { sq: 0.12 }]]);
  yield 0.3;
  a.floor = Math.min(4, rim());
  yield 0.35;
  a.busy = false;
  a.hold = { sq: 0.12, puff: 0.07 };
 };
 const upTo = function* (a) {
  a.hold = null;
  a.floor = rim();
  play(a.l, '!up', [[0.2, { sq: -0.06 }], [0.3, { sq: 0 }]]);
  yield 0.5;
 };
 const E = s => s * (nx + 26 > W - 26 ? 17 : 19);
 const nestFree = a => !w.actors.some(b => b !== a && b.level === 'nid' && b.l.mode !== 'away');
 function* onto(a, s = -1) {
  yield () => nestFree(a);
  if (a.level === 'nid') return;
  yield* fly(a, nx + E(s), 'nid');
 }
 function* offNest(a, x) {
  if (a.level !== 'nid') return;
  a.hold = null;
  if (a.floor <= 4.01) yield* upTo(a);
  yield* fly(a, free(a, x ?? nx - between(80, 170)) ?? LO);
 }
 function* sit(a) {
  yield* hopTo(a, 0);
  yield* into(a);
 }
 function* visitNest(a) {
  if (!nestFree(a)) {
   yield* act(a, 'penche', 1);
   return;
  }
  yield* onto(a);
  a.l.face = 1;
  yield* act(a, 'examine');
  if (odds(0.5)) yield* act(a, 'penche');
  yield between(0.5, 1.6);
  yield* offNest(a);
 }
 function* meanwhile(M, F, n) {
  const q = r(),
   c = M.soul;
  if (q < 0.34) {
   yield between(0.4, 1.3);
   yield* off(M, between(1, 4), 1);
   yield () => here(F) || w.t > n;
   yield between(0.3, 1.4);
   yield* back(M, nx - between(80, 170));
  } else if (q < 0.52) {
   const g = perchFor(M);
   if (g) yield* fly(M, g[0], g[1]);
   yield* act(M, 'leve');
   if (odds(0.4 + c.bavard * 0.5)) yield* sing(M);
   yield* rest(M, between(2, 6));
  } else if (q < 0.64) {
   yield* visitNest(M);
  } else if (q < 0.64 + 0.16 * (1.2 - c.adroit)) {
   yield* off(M, between(2, 6));
   yield* back(M, nx - 74, { carry: 'grand', s: 1 });
   yield* turn(M, F);
   yield* act(M, 'penche', 1);
   if (here(F) && F.soft) tell(F, function* () {
    yield* act(F, 'refuse');
   });
   yield 1;
   const t = add({ k: 'brin', x: M.l.x + 8, y: 14, vy: -10 });
   t.life = t.t + 60;
   M.carry = '';
   yield* act(M, 'hoche');
  } else yield* perform(M, one(['cherche', 'cherche', 'toilette', 'marmonne']), null);
 }
 function* trip(F, what, n) {
  const s = odds(0.7) ? 1 : -1;
  yield* offNest(F, nx - between(60, 120));
  yield* off(F, between(2.5, 9), s);
  if (odds(0.14)) {
   yield* back(F, nx - between(70, 130), { s, carry: '' });
   yield* act(F, 'leve');
   return 0;
  }
  if (nestFree(F)) yield* back(F, nx + E(-1), {
   y: 'nid',
   carry: what,
   s: odds(0.7) ? s : -s
  });else {
   yield* back(F, nx - 90, { carry: what });
   yield* act(F, 'pic', 1);
   for (const b of w.actors) if (b.level === 'nid' && b !== F) tell(b, function* () {
    yield* offNest(b);
   });
   yield* onto(F);
  }
  F.l.face = 1;
  if (odds(0.1)) {
   F.carry = '';
   add({ k: 'brin', x: nx - 40, y: 18, vy: 0, life: 50 });
   yield* act(F, 'penche', 0);
   return 0;
  }
  F.puts = n;
  yield* act(F, w.nest.laid > 1 && odds(0.3) ? 'reprend' : 'pose');
  F.puts = 0;
  if (odds(0.35)) {
   yield* sit(F);
   yield* act(F, 'tasse', 0);
   if (odds(0.6)) yield* act(F, 'tasse', 1);
   yield* upTo(F);
   yield* hopTo(F, E(-1));
  }
  if (odds(0.35)) yield* act(F, 'examine');
  return n;
 }
 const rise = v => {
  for (const c of w.chicks) c.goal = v * (0.8 + 0.3 * Math.max(c.faim, 0.2)) + (v > 0.1 && v < 0.9 ? 0.25 * c.age : 0);
 };
 const NIDS = n => [[0], [0], [-7, 7], [-12, 1, 13], [-18, -6, 6, 18]][n] ?? [0];
 const some = (...L) => {
  let q = r() * L.reduce((s, x) => s + x[1], 0);
  return (L.find(x => (q -= x[1]) <= 0) ?? L[0])[0];
 };
 const chickAt = (x, p = {}) => ({
  x: x * 0.95,
  age: 0,
  up: 0.1,
  goal: 0.2,
  beg: false,
  faim: r(),
  ph: r() * 9,
  gulp: -9,
  do: '',
  doT: 0,
  brave: r(),
  ...p
 });
 function* nursery() {
  for (;;) {
   yield between(0.9, 3.2);
   if (!w.chicks.length) return;
   if (w.actors.some(a => a.level === 'nid' && a.l.mode !== 'away')) continue;
   const c = one(w.chicks),
    g = c.age,
    L = g < 0.3 ? [['dort', 6], ['baille', 2], ['bouge', 3]] : g < 0.65 ? [['dort', 3], ['baille', 2], ['bouge', 2], ['regarde', 3], ['pousse', 2], ['etire', 2]] : [['regarde', 4], ['pousse', 2], ['etire', 3], ['bat', 3], ['toilette', 3], ['dort', 1], ['baille', 1], ['suit', 2]];
   c.do = some(...L);
   c.doT = w.t;
   const up = { dort: 0.02, baille: 0.3, bouge: 0.14, regarde: 0.5 + 0.35 * c.brave, pousse: 0.3, etire: 0.45, bat: 0.62, toilette: 0.4, suit: 0.55 }[c.do];
   c.goal = up * (0.6 + 0.4 * g);
   if (c.do === 'pousse') {
    const d = w.chicks.find(q => q !== c && Math.abs(q.x - c.x) < 16);
    if (d) {
     d.shove = Math.sign(d.x - c.x) || 1;
     d.shoveT = w.t + 0.3;
     if (odds(0.5)) {
      d.do = 'regarde';
      d.doT = w.t;
      d.goal = 0.4;
     }
    }
   }
   if (c.do === 'dort' && odds(0.4)) for (const q of w.chicks) {
    q.do = 'dort';
    q.doT = w.t;
    q.goal = 0.02;
   }
  }
 }
 function* dip(a, C, food) {
  a.carry = food;
  C.pick = true;
  yield 0.3;
  const m = mouth(C),
   A = aim(a, m[0], m[1], 1, a.l.floor),
   x = Math.max(nx - 33, Math.min(nx - 8, A.x));
  a.l.face = 1;
  a.floor = rim(nx + E(-1));
  yield* settle(a, x);
  a.busy = true;
  play(a.l, '!donne', [[0.32, { lean: A.lean - 0.06, ft: A.ft, fy: A.fy, beak: 0.2, gy: 1 }], [0.2, { lean: A.lean, beak: 0.6 }], [0.12, { cue: 'gueule' }], [0.17, { lean: A.lean + 0.06 }], [0.17, { lean: A.lean - 0.02 }], [0.17, { lean: A.lean + 0.05 }], [0.45, { lean: 0, beak: 0, gy: 0, ft: 0.1, fy: 0 }], [0.2, { ft: 0 }]]);
  a.toChick = C;
  yield () => a.l.doing !== '!donne';
  a.busy = false;
  a.toChick = null;
  a.carry = '';
  C.pick = false;
 }
 const wakeUp = () => {
  rise(1);
  for (const c of w.chicks) {
   c.do = '';
   c.beg = c.faim > 0.25 || r() < 0.5;
  }
  if (!w.chicks.some(c => c.beg)) w.chicks[0].beg = true;
 };
 const fed = c => {
  c.faim = 0;
  c.beg = false;
  c.gulp = w.t;
 };
 function* feedNest(a, food = 'ver') {
  if (!w.chicks.length) return;
  const empty = food === 'ver' && odds(0.09);
  yield* back(a, nx + E(-1), { y: 'nid', carry: empty ? '' : food });
  for (const c of w.chicks) {
   if (r() < 0.3) c.late = between(0.3, 0.9);
  }
  wakeUp();
  yield between(0.3, 0.7);
  if (empty) {
   yield* act(a, 'examine');
   yield* act(a, 'refuse');
   for (const c of w.chicks) c.beg = false;
   rise(0.3);
   return;
  }
  if (w.essaiRepas) for (const c of w.chicks) c.beg = true;
  const L = w.chicks.filter(c => c.beg).sort((p, q) => q.faim - p.faim),
   C = L[0],
   D = L[1],
   v = w.essaiRepas ?? some(['un', 5], ['deux', D ? 3 : 0], ['tire', D && Math.abs(C.x - D.x) < 20 && C.age > 0.25 ? 2 : 0], ['gros', C.age < 0.6 ? 2 : 0.5], ['repu', 1]);
  if (v === 'deux') {
   yield* dip(a, C, 'ver');
   fed(C);
   a.carry = 'bout';
   yield* act(a, 'penche', 1);
   yield* dip(a, D, 'bout');
   fed(D);
  } else if (v === 'tire') {
   yield* dip(a, C, 'ver');
   w.duel = { a: C, b: D, t: w.t };
   yield* act(a, 'penche', 1);
   yield between(0.8, 1.6);
   w.duel = null;
   const W1 = r() < 0.5 ? C : D,
    L1 = W1 === C ? D : C;
   fed(W1);
   L1.beg = false;
   L1.do = 'boude';
   L1.doT = w.t;
   L1.goal = 0.12;
   yield* act(a, 'hoche');
  } else if (v === 'gros') {
   yield* dip(a, C, 'ver');
   C.full = '';
   a.carry = 'ver';
   yield* act(a, 'penche', 1);
   yield* dip(a, C, 'ver');
   if (odds(0.5)) {
    C.full = '';
    a.carry = 'bout';
    yield* act(a, 'avale');
    yield* dip(a, C, 'bout');
   }
   fed(C);
  } else if (v === 'repu') {
   C.beg = false;
   C.do = 'dort';
   C.doT = w.t;
   C.goal = 0.03;
   yield* act(a, 'penche', 1);
   const Q = w.chicks.find(c => c !== C);
   if (Q) {
    Q.beg = true;
    yield* dip(a, Q, 'ver');
    fed(Q);
   } else {
    yield* act(a, 'avale');
    a.carry = '';
   }
  } else {
   yield* dip(a, C, food);
   fed(C);
  }
  yield 0.4;
  for (const c of w.chicks) c.beg = false;
  rise(0.35);
  yield between(0.3, 0.9);
  const q = r();
  if (q < 0.26) {
   yield* act(a, 'examine');
   a.carry = 'sac';
  } else if (q < 0.5) yield* act(a, 'examine');else if (q < 0.62) {
   yield* act(a, 'pose');
  } else if (q < 0.72) yield* act(a, 'petitchant');
 }
 const mouth = C => {
  const g = C.age,
   w0 = Math.round(6 + 4 * g) * 2,
   h0 = Math.round(5 + 4.5 * g) * 2;
  return [nx + (C.x + 1) * px, (7 + C.up * (19 + 5 * g) + h0 + 1) * px];
 };
 w.mouth = mouth;
 function* brood(a, secs) {
  a.now = "on";
  yield* onto(a);
  rise(0);
  for (const c of w.chicks) c.beg = false;
  yield 0.4;
  yield* sit(a);
  a.hold = { sq: 0.12, puff: 0.17, lid: 0.4 };
  const end = w.t + secs * pace;
  while (w.t < end) {
   yield between(3, 8);
   if (odds(0.4)) yield* act(a, one(['penche', 'tasse', 'hoche']), odds(0.5) ? 1 : 0);
  }
  yield* upTo(a);
  yield* hopTo(a, E(-1));
  a.now = '';
 }
 const SCENES = {
  frontiere: {
   p: (M, R) => 1.2,
   *go(M, R, d) {
    yield* turn(M, R);
    yield* act(M, 'alarme', R.l.x > M.l.x ? 1 : 0);
    {
     const f = free(M, R.l.x - d * (gap(M, R) + 24));
     if (f !== null) yield* run(M, f, 120);
    }
    ;
    yield* act(M, 'menace', d > 0 ? 1 : 0);
    yield* act(R, 'menace', d > 0 ? 0 : 1);
    for (let i = 0; i < 2; i++) {
     const z = Math.max(LO + 60, Math.min(HI - 60, M.l.x - d * between(50, 100)));
     const zR = z + d * (gap(M, R) + 16);
     if (!clear(M, z) || !clear(R, zR) || w.actors.some(b => b !== M && b !== R && ground(b) && (Math.abs(b.goal - z) < gap(M, b) || Math.abs(b.goal - zR) < gap(R, b)))) break;
     yield* both(run(M, z, 70), function* () {
      yield 0.2;
      yield* run(R, zR, 70);
     }());
     yield* turn(M, R);
     yield* turn(R, M);
     yield 0.4;
    }
    if (odds(0.6)) {
     yield* closeTo(M, R, 0);
     w.touch.set(M.id, R.id);
     w.touch.set(R.id, M.id);
     yield* both(act(M, 'face', d > 0 ? 1 : 0), act(R, 'face', d > 0 ? 0 : 1));
     yield* both(act(M, 'bagarre'), act(R, 'bagarre'));
     w.touch.clear();
    } else yield* act(M, 'menace');
   }
  },
  duel: {
   p: M => 0.5 + 1.6 * M.soul.bavard,
   *go(M, R, d) {
    const g = perchFor(M);
    if (g && odds(0.6)) yield* fly(M, g[0], g[1]);
    for (let i = 0; i < 2 + r() * 2; i++) {
     yield* turn(M, R);
     yield* sing(M, 3);
     yield* act(R, i ? 'penche' : 'gonfle', d > 0 ? 0 : 1);
     yield* chants[R.kind]?.length ? sing(R, 2.4) : act(R, 'petitchant');
     yield between(0.3, 0.9);
    }
    yield* act(M, 'gonfle');
    yield* sing(M, 4);
   }
  },
  charge: {
   p: M => 0.4 + 1.6 * M.soul.hardi,
   *go(M, R, d) {
    yield* act(M, 'charge', d > 0 ? 1 : 0);
    const f = R.l.x - d * (gap(M, R) + 8);
    if (clear(M, f)) yield* run(M, f, 190);
    yield* both(act(M, 'menace', d > 0 ? 1 : 0), act(R, 'sursaut'));
   }
  },
  poursuite: {
   p: M => 0.4 + 1.2 * M.soul.joueur,
   *go(M, R, d) {
    yield* act(M, 'alarme', d > 0 ? 1 : 0);
    const x = M.l.x;
    yield* both(off(R, 1, d), function* () {
     yield 0.3;
     yield* off(M, 1.6, d);
    }());
    if (odds(0.6)) {
     yield* both(back(R, W * 0.5 + d * W * 0.2, { s: -d }), function* () {
      yield 0.5;
      yield* back(M, W * 0.5 - d * W * 0.12, { s: -d });
     }());
     yield* turn(M, R);
     yield* act(M, 'menace');
    } else {
     yield* back(M, x, { s: d });
     R.out = true;
    }
   }
  },
  ignore: {
   p: M => 0.3 + 1.2 * M.soul.calme,
   *go(M, R, d) {
    yield* act(M, 'snobe', d > 0 ? 0 : 1);
    yield* act(R, 'snobe', d > 0 ? 1 : 0);
    yield* both(act(M, 'picore'), function* () {
     yield 0.7;
     yield* act(R, 'picore');
    }());
    yield* both(act(M, 'toilette'), act(R, 'ecoute'));
    yield* turn(M, R);
    yield* act(M, 'gonfle');
    yield* act(R, 'hoche');
    return 'paix';
   }
  },
  cede: {
   p: M => 0.2 + 1.8 * (1 - M.soul.hardi) ** 2,
   *go(M, R, d) {
    yield* act(R, 'menace', d > 0 ? 0 : 1);
    yield* act(M, 'cede');
    const g = perchFor(M);
    if (g) yield* fly(M, g[0], g[1]);else {
     const f = free(M, M.l.x - d * 120);
     if (f !== null) yield* to(M, f);
    }
    yield* turn(M, R);
    yield* both(act(M, 'penche'), function* () {
     yield* act(R, 'ecoute');
     yield* tug(R);
    }());
    yield* act(R, 'queue');
    R.proud = true;
    return 'paix';
   }
  },
  cachette: {
   p: () => 0.8,
   *go(M, R, d) {
    M.l.face = d > 0 ? 0 : 1;
    yield* both(act(M, 'toilette'), function* () {
     yield* act(R, 'fige');
     yield* act(R, 'surlapointe', d > 0 ? 0 : 1);
     R.goal = R.l.home = R.l.x;
    }());
    yield* turn(M, R);
    yield* act(M, 'sursaut');
    yield* both(act(M, 'alarme'), act(R, 'cede'));
   }
  }
 };
 let lastScene = '';
 const EVENTS = {
  vent: { dit: "on" },
  pluie: { dit: "on" },
  neige: { dit: "on" },
  souffle: { dit: "on" },
  rival: {
   dit: "on",
   *go() {
    const M = w.hero;
    if (!M || M.grown < 1 || w.actors.length > 3 || w.actors.some(a => a.role === 'rival')) return;
    const R = make(birds[id], 60, { name: 'L’intrus', role: 'rival', kind: id });
    R.l.mode = 'away';
    R.goal = -999;
    R.level = 'air';
    closer(R, M, -1);
    const s = M.l.x > W / 2 ? -1 : 1;
    yield* back(R, s < 0 ? LO + 20 : nx - 90, { s });
    let over = false;
    yield* act(R, one(['queue', 'leve', 'gonfle']));
    tell(M, function* () {
     if (M.l.mode === 'away') {
      yield* back(M, W / 2);
     }
     if (M.level !== 0 || M.floor !== null) {
      M.hold = null;
      yield* fly(M, free(M, W * 0.55) ?? W / 2);
     }
     const d = R.l.x > M.l.x ? 1 : -1,
      n = some(...Object.keys(SCENES).filter(k => k !== lastScene).map(k => [k, SCENES[k].p(M, R)]));
     lastScene = n;
     M.now = "on";
     const v = yield* SCENES[n].go(M, R, d);
     const e = R.l.x > M.l.x ? 1 : -1,
      wins = v !== 'paix' && r() < 0.75 + 0.2 * M.soul.hardi;
     if (here(R)) {
      if (v !== 'paix') yield* act(R, one(['cede', 'cede', 'refuse']));
      side(function* () {
       yield 0.35;
       if (wins && odds(0.4)) {
        yield* off(M, 2 + 3 * r(), e);
        yield* back(M, W * between(0.4, 0.7), { s: e });
       }
       over = true;
      }(), null);
      yield* off(R, 0, e);
      yield () => over;
     }
     over = true;
     yield* turn(M, W / 2);
     const q = r();
     if (q < 0.4) yield* sing(M);else if (q < 0.65) {
      yield* act(M, 'gonfle');
      yield* act(M, 'petitchant');
     } else if (q < 0.85) {
      yield* act(M, 'sesecoue');
      yield* act(M, 'toilette');
     } else yield* act(M, 'joie');
     M.now = '';
     M.need.ennui = 0;
    });
    if (M.agenda.length === 0) over = true;
    const end = w.t + 80;
    yield () => over || w.t > end;
    yield () => R.l.mode === 'away' || w.t > end + 20;
    if (R.l.mode !== 'away') yield* off(R, 0);
    drop(R);
   }
  }
 };
 w.scenes = SCENES;
 w.scene = n => {
  for (const k in SCENES) if (k !== n) SCENES[k].p = () => 0;
  lastScene = '';
 };
 w.events = EVENTS;
 w.acts = ACTS;
 const S = w.sky = sky(w, {
  r,
  between,
  odds,
  one,
  add,
  go,
  kill,
  note,
  W,
  H,
  nx,
  rim: () => rim()
 });
 const F = w.betes = fauna(w, { r, between, odds, one, W, H, nx, S, lines });
 Object.assign(ACTS, surprises(w, {
  ACTS,
  play,
  bout,
  profil,
  tete,
  add,
  flyTo,
  off,
  back,
  r,
  between,
  odds,
  one,
  act,
  soft,
  turn,
  hop,
  run,
  fly,
  to,
  free,
  taken,
  clear,
  reach,
  aim,
  here,
  ground,
  both,
  side,
  note,
  sat,
  salient,
  day,
  night,
  S,
  F,
  LO,
  HI,
  nx,
  W,
  H,
  px,
  thing,
  BRAINY,
  sing,
  closer1: a => {
   a.need.seul = 0;
   a.need.ennui = 0;
  }
 }));
 manieres(ACTS, {
  w,
  S,
  act,
  hop,
  run,
  fly,
  free,
  taken,
  clear,
  between,
  one,
  sat,
  LO,
  HI,
  H,
  cote: a => {
   const s = odds(0.5) ? 1 : -1,
    x = a.l.x + s * 70;
   return x < LO + 10 || x > HI - 10 ? -s : s;
  }
 });
 w.happen = n => {
  if (n === 'rival') {
   go(EVENTS.rival.go(), null);
  } else S.start(n, undefined, true);
 };
 S.onHit = (a, d, big) => {
  a.touche = (a.touche ?? 0) + 1;
  if (a.soft || !a.agenda.length) {
   a.agenda = a.agenda.slice(0, 1);
   w.perform(a, 'riposte');
   a.startle = 1;
  }
 };
 S.onSnowbird = () => {
  for (const a of w.actors) if (ground(a)) w.perform(a, 'admire');
 };
 let tapT = null;
 w.knock = x => {
  w.coups = (w.coups ?? 0) + 1;
  for (let i = 0; i < 4; i++) S.P.push({
   k: 'eclat',
   x: x + between(-5, 5),
   y: 1,
   vx: between(-30, 30),
   vy: between(30, 70),
   t: 0,
   life: 0.3,
   c: '#8f8d85'
  });
  const a = w.hero;
  if (!a || !here(a)) return;
  a.see = { x, y: a.l.y, at: w.t + 0.1 };
  if (tapT) kill(tapT);
  tapT = go(function* () {
   yield 1.1;
   tapT = null;
   if (w.coups > 1) w.perform(a, 'repond');else w.coups = 0;
  }(), null);
 };
 const seen = [];
 function* petits() {
  if (o.surprises === 0) return;
  const pace = o.pace ?? 1,
   rare = 1 / (o.surprises ?? 1);
  yield between(240, 480) * pace * rare;
  for (;;) {
   const a = w.hero,
    quiet = a && ground(a) && a.floor === null && !a.agenda.length && !w.chicks.length && !w.actors.some(q => q !== a && q.l.mode !== 'away');
   if (quiet) {
    const L = Object.keys(ACTS).filter(n => ACTS[n].rare && !seen.includes(n)).map(n => [n, ACTS[n].rare() * (1 - Math.exp(-(w.t - (a.last[n] ?? -9999)) / ACTS[n].cool))]).filter(q => q[1] > 0);
    if (L.length) {
     const n = some(...L);
     seen.push(n);
     if (seen.length > 11) seen.shift();
     w.perform(a, n);
    }
   }
   yield (quiet ? between(420, 900) : between(25, 50)) * pace * rare;
  }
 }
 function* weather() {
  if (o.surprises === 0) return;
  yield between(600, 1100) * pace;
  for (;;) {
   const cold = w.month === 12 || w.month < 3;
   if (!S.busy) S.start(some(['pluie', 3], ['vent', 3], ['neige', cold ? 3 : 0]));
   yield between(1500, 2700) * pace;
  }
 }
 function* passing() {
  yield between(140, 300) * pace;
  for (;;) {
   if (!(w.chicks.length || w.eggs.length || S.busy || night() || w.actors.length > 2) && odds(0.55)) w.happen('rival');
   yield between(260, 520) * pace;
  }
 }
 function* tidy() {
  for (;;) {
   yield 20;
   const L = w.things.filter(t => (t.k === 'feuille' || t.k === 'brin') && t.t > 60);
   if (L.length > 0 && L.some(t => t.t > 90) && !S.busy && !S.gust) S.start('souffle');
  }
 }
 w.visit = (kind, long = 70) => {
  if (w.actors.some(a => a.role === 'guest')) return null;
  const size = { wren: 0.76, robin: 0.84, 'great-tit': 0.84, goldfinch: 0.84, raven: 1.18, 'golden-eagle': 1.24, 'bald-eagle': 1.24, 'eagle-owl': 1.2, 'ground-hornbill': 1.2 }[kind] ?? 1,
   a = make(birds[kind], 60, {
    name: o.names?.[kind] ?? kind,
    role: 'guest',
    size,
    kind
   });
  a.l.mode = 'away';
  a.l.gone = 1e9;
  a.goal = -999;
  a.level = 'air';
  go(function* () {
   const s = (w.hero?.l.x ?? 0) > W / 2 ? -1 : 1;
   yield* back(a, s < 0 ? W * 0.28 : W * 0.72, { s, far: 0.7 });
   salient(a, 1);
   w.onSee?.(a);
   yield* soft(a, 'own');
   wake(a);
   const end = w.t + long;
   yield () => w.t > end || a.leave;
   const t0 = w.t;
   if (a.duty) yield () => !a.duty || w.t > t0 + 20;
   cut(a);
   yield* act(a, 'leve');
   yield* off(a, 0);
   w.onGone?.(a);
   drop(a);
  }(), null);
  return a;
 };
 w.meet = a => {
  if (!a || a.role !== 'guest' || a.met || !here(a)) return false;
  a.met = true;
  w.album.push(a.kind);
  w.onMeet?.(a);
  const b = a.duty;
  cut(a);
  if (b) a.duty = null;
  go(function* () {
   yield* act(a, 'sursaut');
   a.l.face = 0;
   yield* act(a, 'penche');
   a.l.signT = -99;
   sign(a.l, 'heart');
   yield* act(a, 'joie');
   yield* soft(a, 'own');
   yield* mind(a);
  }(), a);
  return true;
 };
 const T = s => s * pace;
 const calm = function* (min, max) {
  const e = w.t + T(between(min, max));
  yield () => w.t > e;
 };
 function* gone(F, text) {
  const M = w.hero;
  if (F.l.mode !== 'away') {
   const e = w.t + 20;
   yield () => !F.duty || w.t > e;
   cut(F);
   w.run = w.run.filter(q => q.own !== F);
   yield* act(F, 'leve');
   yield* off(F, 0);
  }
  drop(F);
  w.mate = null;
  w.court = false;
  tell(M, function* () {
   yield* act(M, 'leve');
   yield* act(M, one(['boude', 'penche', 'petitchant']));
  });
  return 'seul';
 }
 function* passante() {
  const F = lady(),
   M = w.hero;
  const s = M.l.x > W / 2 ? -1 : 1;
  yield* back(F, s < 0 ? LO + between(6, 60) : nx - between(20, 80), { s, far: 0.5 });
  salient(F, 1);
  const q = r(),
   d = F.l.x > M.l.x ? 1 : 0;
  if (q < 0.25) {
   yield* act(F, 'penche');
   yield* act(F, 'leve');
  } else if (q < 0.5) {
   yield* act(F, 'ecoute');
   yield* tug(F);
   yield* act(F, 'essuie');
  } else if (q < 0.75) {
   wake(F);
   yield* calm(18, 40);
  } else {
   let done = false;
   tell(M, function* () {
    if (here(M) && M.level === 0) {
     yield* act(M, 'gonfle', d);
     yield* act(M, 'parade', d);
     yield* act(M, 'petitchant');
    }
    done = true;
   });
   const e = w.t + 16;
   yield () => done || w.t > e;
   yield* act(F, 'refuse');
  }
  yield* gone(F, 'Elle repart');
 }
 const C = {
  *seul() {
   yield* calm(200, 380);
   if (w.hero.kind !== 'blackbird' || night() || S.busy) return 'seul';
   const q = r();
   if (q < 0.6) return 'seul';
   if (q < 0.84) {
    yield* passante();
    return 'seul';
   }
   return 'rencontres';
  },
  *rencontres() {
   const F = w.mate ?? lady(),
    n = 2 + (r() * 3 | 0),
    M = w.hero;
   for (let i = 0; i < n; i++) {
    const s = i ? odds(0.5) ? 1 : -1 : M.l.x > W / 2 ? -1 : 1;
    yield* back(F, s < 0 ? LO + between(6, 60) : nx - between(20, 80), { s, far: 0.5 });
    yield* turn(F, M);
    salient(F, 1);
    if (i === 0) {
     yield* act(F, one(['fige', 'queue', 'penche']));
     if (here(M)) tell(M, function* () {
      yield* act(M, 'penche', F.l.x > M.l.x ? 1 : 0);
      yield* to(M, M.l.x + (F.l.x > M.l.x ? 1 : -1) * 40);
      yield* act(M, one(['queue', 'gonfle', 'petitchant']));
     });
     yield between(4, 7);
    } else {
     wake(F);
     yield* calm(28 + 14 * i, 46 + 18 * i);
     const e = w.t + 20;
     yield () => !F.duty || w.t > e;
     cut(F);
     w.run = w.run.filter(q => q.own !== F);
    }
    closer(F, M, 0.07);
    if (i < n - 1 || odds(0.5)) {
     yield* act(F, 'leve');
     yield* off(F, between(18, 50));
     if (odds(0.22) && start !== 'rencontres') return yield* gone(F, 'Elle n’est pas revenue');
    }
   }
   return 'deux';
  },
  *deux() {
   const F = w.mate ?? lady(),
    M = w.hero;
   if (F.l.mode === 'away') yield* back(F, W * 0.3);
   wake(F);
   if (bond(F, M) < 0.4) closer(F, M, 0.4 - bond(F, M));
   w.court = true;
   w.accepted = 0;
   const e0 = w.t + T(120),
    e1 = w.t + T(280);
   yield () => w.accepted >= 2 && w.t > e0 || w.t > e1;
   w.court = false;
   if (!w.accepted || w.accepted < 2 && odds(0.4)) return yield* gone(F, `${F.name} s’en va, ce ne sera pas lui`);
   closer(F, M, 0.2);
   return 'ensemble';
  },
  *ensemble() {
   const F = w.mate,
    M = w.hero;
   if (!F) return 'seul';
   if (F.l.mode === 'away') yield* back(F, W * 0.35);
   wake(F);
   if (bond(F, M) < 0.7) closer(F, M, 0.7 - bond(F, M));
   yield* calm(170, 320);
   if (S.busy) yield* calm(40, 80);
   return odds((w.broods ?? 0) > 1 ? 0.2 : 0.5) ? 'maison' : 'ensemble';
  },
  *maison() {
   const F = w.mate,
    M = w.hero;
   w.court = true;
   const spots = [W * 0.12, W * 0.42, nx - 4].map(x => Math.max(LO, Math.min(HI, x)));
   for (let i = 0; i < 3; i++) {
    yield* ask(F, function* () {
     const x = free(F, spots[i]);
     if (x !== null) yield* Math.abs(x - F.l.x) > 90 || F.level !== 0 ? fly(F, x) : to(F, x);
     yield* act(F, 'examine', i === 2 ? 0 : odds(0.5) ? 1 : 0);
     F.hold = { sq: 0.14, puff: 0.06 };
     yield 1.2;
     yield* act(F, 'tasse', 1);
     yield* act(F, 'tasse', 0);
     yield* act(F, 'leve');
     F.hold = null;
     if (i < 2) {
      yield* act(F, 'refuse');
      yield* to(F, F.l.x + between(40, 80));
     } else {
      if (odds(0.5)) yield* act(F, 'tasse');
      yield* act(F, 'hoche');
     }
    });
    tell(M, function* () {
     yield* to(M, F.l.x + (F.l.x > W / 2 ? -1 : 1) * 70);
     yield* turn(M, F);
     yield* act(M, 'penche');
    });
    yield* calm(14, 34);
   }
   return 'nid';
  },
  *nid() {
   const F = w.mate,
    M = w.hero;
   if (!w.nest) newNest();
   w.court = false;
   for (const a of [F, M]) if (a.level === 0 && Math.abs(a.l.x - nx) < 60) tell(a, function* () {
    yield* to(a, nx - between(90, 150));
   });
   const N = w.nest.n;
   let left = N,
    n = 0,
    trips = 7 + (r() * 4 | 0),
    fail = odds(0.2) && start !== 'nid' ? 3 + (r() * 4 | 0) : -1;
   while (left > 0 && n < 26) {
    const f = 1 - left / N,
     what = f < 0.34 ? 'brin' : f < 0.72 ? odds(0.4) ? 'boue' : 'brin' : 'herbe',
     k0 = Math.min(left, Math.max(1, Math.round(N / trips + between(-0.8, 0.8))));
    let got = 0,
     end = w.t + 40;
    if (n % 1 === 0) tell(M, function* () {
     yield* meanwhile(M, F, end);
    });
    yield* ask(F, function* () {
     F.now = "on";
     got = yield* trip(F, what, k0);
     F.now = '';
    });
    left = N - w.nest.laid;
    n++;
    if (n === fail) {
     yield* ask(F, function* () {
      yield* offNest(F);
     });
     yield* sweep();
     yield* calm(10, 25);
     if (odds(0.5)) return 'ensemble';
     newNest();
     left = N;
     continue;
    }
    if (odds(0.45)) {
     yield* ask(F, function* () {
      yield* offNest(F);
     });
     yield* calm(8, 26);
    }
   }
   w.nest.laid = N;
   yield* ask(F, function* () {
    yield* onto(F);
    yield* sit(F);
    for (let i = 0; i < 3; i++) yield* act(F, 'tasse', i % 2);
    yield* upTo(F);
    yield* hopTo(F, E(-1));
    yield* act(F, 'examine', 1);
    yield* offNest(F);
   });
   yield* calm(15, 35);
   return 'oeufs';
  },
  *oeufs() {
   const F = w.mate,
    n = some([1, 2], [2, 3], [3, 3], [4, 2]),
    X = NIDS(n);
   for (let i = 0; i < n; i++) {
    yield* ask(F, function* () {
     F.now = "on";
     yield* onto(F);
     yield* sit(F);
     F.hold = { sq: 0.14, puff: 0.1, lid: 0.3 };
     yield T(between(6, 11));
     yield* act(F, 'tasse', 0);
     F.hold = { sq: 0.16, puff: 0.15, lid: 0.8 };
     yield T(between(4, 8));
     play(F.l, '!pond', [[0.5, { sq: 0.2, tail: 0.3, rond: 1 }], [0.6, { sq: 0.1, tail: 0.1 }], [0.6, { rond: 0, sq: 0.15, tail: 0 }]]);
     yield 1.8;
     w.eggs.push({
      x: X[i],
      turn: r() * 2,
      crack: 0,
      rock: 0,
      tilt: r()
     });
     yield between(2, 5);
     yield* upTo(F);
     yield* hopTo(F, E(-1));
     yield* act(F, 'examine', 1);
     yield* offNest(F);
     F.now = '';
    });
    tell(w.hero, visitNest);
    yield* calm(22, 55);
   }
   return 'couve';
  },
  *couve() {
   const F = w.mate,
    M = w.hero,
    n = 3;
   for (let i = 0; i < n; i++) {
    yield* ask(F, function* () {
     F.now = "on";
     yield* onto(F);
     if (odds(0.6)) yield* act(F, 'tourneoeuf', 1);
     yield* sit(F);
     F.hold = { sq: 0.16, puff: 0.14, lid: 0.35 };
     const end = w.t + T(between(32, 55));
     let calls = 0;
     while (w.t < end) {
      yield between(3, 7);
      const q = r();
      if (q < 0.25) yield* act(F, 'tasse', odds(0.5) ? 1 : 0);else if (q < 0.4) {
       F.l.face = 1 - F.l.face;
      } else if (q < 0.55) yield* act(F, 'penche');else if (q < 0.7) F.hold = { sq: 0.16, puff: 0.15, lid: 0.95 };else if (q < 0.82) F.hold = { sq: 0.16, puff: 0.14, lid: 0.3 };else if (!calls++) {
       yield* upTo(F);
       yield* hopTo(F, E(-1));
       yield* act(F, 'tourneoeuf', 1);
       yield* sit(F);
       F.hold = { sq: 0.16, puff: 0.14, lid: 0.4 };
      }
     }
     yield* upTo(F);
     yield* hopTo(F, E(-1));
     yield* soft(F, 'stretchWing');
     yield* offNest(F);
     F.now = '';
     F.need.faim = 0.9;
    }, 160);
    tell(F, function* () {
     yield* perform(F, 'cherche', null);
     if (odds(0.5)) yield* off(F, between(4, 12)), yield* back(F, W * 0.4);
    });
    tell(M, odds(0.4) ? function* () {
     M.now = "on";
     yield* onto(M);
     yield* sit(M);
     M.hold = { sq: 0.14, puff: 0.1, lid: 0.2 };
     yield between(5, 11);
     yield* act(M, 'leve');
     yield* offNest(M);
     M.now = '';
    } : visitNest);
    yield* calm(18, 34);
   }
   return 'eclot';
  },
  *eclot() {
   const F = w.mate;
   yield* ask(F, function* () {
    yield* onto(F);
    yield* act(F, 'examine', 1);
   });
   const dud = w.eggs.length > 1 && odds(0.25) ? w.eggs.at(-1) : null;
   for (const e of [...w.eggs]) {
    if (e === dud) {
     continue;
    }
    for (const c of [1, 2, 3]) {
     e.rock = 1;
     yield between(0.8, 1.8);
     e.crack = c;
     yield 0.4;
     e.rock = 0;
     if (c === 1) {
      if (F.soft) F.see = { x: nx, y: 0, at: w.t };
     }
     yield T(between(1.6, 4.5));
    }
    e.rock = 1;
    yield 1.2;
    w.eggs = w.eggs.filter(q => q !== e);
    const c = chickAt(e.x);
    w.chicks.push(c);
    if (w.chicks.length === 1) go(nursery(), null);
    w.shell = { x: e.x };
    yield T(between(2, 4));
    const who = odds(0.7) ? F : w.hero;
    yield* ask(who, function* () {
     yield* onto(who);
     yield* act(who, 'examine', 1);
     yield* act(who, 'pose');
     w.shell = null;
     who.carry = 'coquille';
     yield 0.4;
     yield* off(who, between(2, 5));
     yield* back(who, W * between(0.3, 0.6));
    });
    w.shell = null;
    yield* calm(5, 16);
   }
   return 'nichee';
  },
  *nichee() {
   const F = w.mate,
    M = w.hero,
    rounds = 9 + (r() * 6 | 0),
    grow = go(function* () {
     for (;;) {
      yield 0.5;
      for (const c of w.chicks) c.age = Math.min(1, c.age + 0.5 / T(230));
     }
    }(), null);
   for (let i = 0; i < rounds; i++) {
    const a = i % 2 ? M : odds(0.7) ? F : M,
     warm = i < 6 && a === F;
    yield* ask(a, function* () {
     a.now = "on";
     yield* offNest(a);
     yield* off(a, between(4, 11));
     yield () => nestFree(a);
     yield* feedNest(a, odds(0.8) ? 'ver' : 'bout');
     a.now = '';
     if (warm && odds(0.7)) yield* brood(a, between(9, 20));
     if (a.carry === 'sac') {
      yield* off(a, 3);
      yield* back(a, W * between(0.3, 0.6));
     } else yield* offNest(a);
    }, 120);
    if (odds(0.5)) yield* calm(4, 16);
   }
   kill(grow);
   for (const c of w.chicks) c.age = 1;
   return 'dehors';
  },
  *dehors() {
   const F = w.mate,
    M = w.hero;
   let keep = null,
    n = w.chicks.length;
   for (const c of [...w.chicks]) {
    const last = w.chicks.length === 1;
    yield () => nestFree({});
    w.chicks = w.chicks.filter(q => q !== c);
    const Y = young(nx + E(-1), 0.5, soul(r, F?.soul, M.soul), body(r, F?.body, M.body));
    Y.l.floor = Y.l.y = Y.floor = rim(nx + E(-1));
    Y.level = 'nid';
    Y.need.faim = 0.8;
    Y.l.face = 0;
    yield* act(Y, 'leve');
    yield* act(Y, 'bat');
    yield* act(Y, 'examine', 0);
    yield between(0.6, 1.6);
    if (Y.soul.hardi < 0.5) {
     yield* act(Y, 'refuse');
     yield* act(Y, 'bat');
    }
    yield* act(Y, 'bat');
    yield* fly(Y, free(Y, nx - between(66, 110)) ?? W / 2, 0, []);
    yield* act(Y, 'culbute');
    wake(Y);
    keep = Y;
    if (!last) {
     yield* calm(12, 22);
     if (F) {
      const e = w.t + 25;
      yield () => !Y.duty || w.t > e;
      cut(Y);
      w.run = w.run.filter(q => q.own !== Y);
      side(off(Y, 0, -1), Y);
      yield 0.5;
      yield* ask(F, function* () {
       yield* off(F, 8, -1);
       yield* back(F, W * 0.35, { s: -1 });
      });
      const e2 = w.t + 12;
      yield () => Y.l.mode === 'away' || w.t > e2;
      drop(Y);
     }
    }
   }
   if (!keep) keep = w.young ?? young(nx - 80, 0.5);
   wake(keep);
   go(scatter(), null);
   yield* calm(120, 180);
   return 'envol';
  },
  *envol() {
   const Y = w.young,
    M = w.hero,
    S1 = [[0.7, 0.15], [0.85, 0.35], [1, 0.62], [1, 0.9]];
   for (let i = 0; i < 4; i++) {
    yield* ask(Y, function* () {
     yield* act(Y, 'toilette');
     yield* act(Y, 'sesecoue');
     regrow(Y, ...S1[i]);
    });
    yield* calm(28, 55);
    if (i === 1) {
     yield* ask(Y, function* () {
      yield* off(Y, between(8, 16));
      yield* back(Y, W * 0.5);
      yield* act(Y, 'joie');
     });
    }
   }
   w.broods = (w.broods ?? 0) + 1;
   const F = w.mate,
    leaves = a => function* () {
     const e = w.t + 25;
     yield () => !a.duty || w.t > e;
     w.run = w.run.filter(q => q.own !== a);
     w.actors = w.actors.filter(q => q !== a);
    }();
   if (odds(0.5)) {
    yield* ask(Y, function* () {
     if (here(M) && ground(M)) {
      yield* closeTo(Y, M, 4);
      yield* act(Y, 'penche');
     }
     yield* off(Y, 0, 1);
    });
    yield* leaves(Y);
    w.young = null;
    M.see = { x: W, y: 90, at: w.t + 0.4 };
    return F ? 'ensemble' : 'seul';
   }
   if (F) {
    yield* ask(F, function* () {
     yield* act(F, 'penche');
     yield* off(F, 0, -1);
    });
    yield* leaves(F);
    w.mate = null;
   }
   yield* ask(M, function* () {
    if (here(Y) && ground(Y)) {
     yield* closeTo(M, Y, 4);
     yield* act(M, 'penche');
     yield between(1, 2);
    }
    yield* off(M, 0, -1);
   });
   yield* leaves(M);
   w.old = M;
   M.role = 'old';
   Y.see = { x: 0, y: 90, at: w.t + 0.4 };
   Y.role = 'hero';
   Y.grown = 1;
   Y.name = NAMES.h[0];
   Y.she = false;
   w.hero = Y;
   w.young = null;
   return 'apres';
  },
  *apres() {
   yield* calm(35, 70);
   if (w.old) {
    const M = w.old;
    w.actors.push(M);
    M.name = 'L’ancien';
    yield* back(M, W * 0.3, { s: -1 });
    wake(M);
    closer(M, w.hero, 0.8);
    yield* calm(45, 90);
    const e = w.t + 25;
    yield () => !M.duty || w.t > e;
    cut(M);
    w.run = w.run.filter(q => q.own !== M);
    yield* act(M, 'leve');
    yield* off(M, 0);
    drop(M);
    w.old = null;
   }
   return 'seul';
  }
 };
 function* scatter() {
  if (!w.nest) return;
  yield* calm(35, 80);
  yield () => nestFree({});
  yield* sweep();
 }
 function* sweep() {
  const N = w.nest;
  if (!N) return;
  S.start('souffle', -1);
  const e = w.t + 1.6;
  yield () => (S.front ?? W) < nx + 40 || w.t > e;
  while (N.laid > 0 && w.nest === N) {
   for (let i = 0; i < 2 && N.laid > 0; i++) {
    N.laid--;
    S.strand(nx + between(-30, 26), Math.min(26, 6 + N.laid * 0.7));
   }
   yield 0.03;
  }
  w.eggs = [];
  w.nest = null;
 }
 function* arc() {
  let c = start;
  for (;;) {
   w.chapter = c;
   w.since = w.t;
   w.onChapter?.(c);
   c = yield* C[c]();
  }
 }
 const at = CHAPTERS.findIndex(q => q[0] === start),
  after = n => at >= CHAPTERS.findIndex(q => q[0] === n);
 const M0 = hero();
 if (start !== 'seul' && start !== 'apres') {
  if (start !== 'envol') {
   const F = lady();
   F.bond.set(M0.id, Math.min(0.75, 0.12 + at * 0.16));
   M0.bond.set(F.id, F.bond.get(M0.id));
   if (after('deux')) {
    F.l.mode = 'perch';
    F.l.x = F.goal = F.l.home = W * 0.28;
    F.level = 0;
    wake(F);
   }
  }
 }
 if (after('oeufs') && !after('envol')) newNest(-1);
 const X0 = NIDS(some([1, 1], [2, 3], [3, 3], [4, 2]));
 if (start === 'couve' || start === 'eclot') w.eggs = X0.map(x => ({
  x,
  turn: r() * 2,
  crack: 0,
  rock: 0,
  tilt: r()
 }));
 if (start === 'nichee' || start === 'dehors') w.chicks = X0.map(x => chickAt(x, { age: start === 'dehors' ? 1 : 0.02 }));
 if (start === 'envol') {
  const Y = young(W * 0.4, 0.5);
  wake(Y);
 }
 if (!o.solo) {
  go(arc(), null);
  go(passing(), null);
 }
 go(weather(), null);
 go(tidy(), null);
 go(petits(), null);
 if (w.chicks.length) go(nursery(), null);
 const CUES = {
  tire: a => {
   if (a.tug) {
    const f = a.l.face,
     q = reach(a, { lean: 0.62, beak: 0.3, ft: -0.36, fy: 5 }, f);
    a.tug.x = a.l.x + q[0];
    a.tug.on = true;
   }
  },
  casse: a => {
   if (a.tug) a.tug.on = false;
   a.carry = 'ver';
  },
  perdu: a => {
   if (a.tug) a.tug.on = false;
  },
  mange: a => {
   if (a.aim) a.aim.gone = true;
   a.aim = null;
  },
  cache: a => {
   a.carry = '';
   if (a.aim) {
    a.aim.held = false;
    a.aim.gone = true;
   }
  },
  ride: a => {
   if (a.aim) {
    a.aim.ring = 0.6;
    a.aim.rx = a.l.x + (a.l.face ? 20 : -20);
   }
  },
  poudre: a => {
   const q = reach(a, { lean: 0.8, ft: -0.36, fy: 5 }, a.l.face);
   w.sky.powder(a.l.x + q[0], 5, 4, 0, 90);
  },
  avale: a => {
   a.carry = a.carry === 'ver' ? 'bout' : '';
  },
  feuille: a => {
   const t = a.aim;
   if (t) {
    t.vx = (a.l.face ? 1 : -1) * between(25, 60) * (odds(0.5) ? -1 : 1);
    t.vy = between(70, 130);
    t.spin = 1;
   }
  },
  saisit: a => {
   const t = a.aim;
   if (t) {
    t.held = true;
    a.carry = t.k === 'brin' ? 'brin' : t.k;
   }
  },
  lance: a => {
   const t = a.aim;
   if (t) {
    a.carry = '';
    t.held = false;
    const q = reach(a, { ft: 0.42 }, a.l.face);
    t.x = a.l.x + q[0];
    t.y = a.l.floor + q[1];
    t.vx = (a.l.face ? 1 : -1) * between(8, 26);
    t.vy = between(110, 170);
   }
  },
  eclabousse: a => {
   const x = a.aim?.x ?? a.l.x;
   for (let i = 0; i < 5; i++) add({
    k: 'goutte',
    x: x + between(-14, 14),
    y: 5,
    vx: between(-60, 60),
    vy: between(60, 150),
    life: 1.2
   });
  },
  gouttes: a => {
   if (a.snow > 0.15) {
    w.sky.powder(a.l.x, a.l.floor + 30, 9, 0, 80);
    a.snow = 0;
    return;
   }
   for (let i = 0; i < 5; i++) add({
    k: 'goutte',
    x: a.l.x + between(-14, 14),
    y: between(12, 30),
    vx: between(-80, 80),
    vy: between(10, 90),
    life: 1
   });
  },
  pose: a => {
   a.held = a.carry;
   a.carry = '';
   if (w.nest && a.puts) {
    if (a.l.doing === '!reprend' && !a.again) {
     a.again = 1;
     w.nest.laid++;
    } else {
     w.nest.laid = Math.min(w.nest.n, w.nest.laid + a.puts - (a.again ? 1 : 0));
     a.again = 0;
    }
   }
  },
  reprend: a => {
   a.carry = a.held;
   if (w.nest && a.puts) {
    w.nest.laid--;
    a.again = 0;
   }
  },
  poc: a => {
   const q = reach(a, { lean: 0.62, ft: -0.36, fy: 5 }, a.l.face);
   for (let i = 0; i < 3; i++) S.P.push({
    k: 'eclat',
    x: a.l.x + q[0],
    y: a.l.floor + 2,
    vx: between(-46, 46),
    vy: between(30, 80),
    t: 0,
    life: 0.3,
    c: '#8f8d85'
   });
  },
  roule: () => {
   const e = one(w.eggs);
   if (e) e.turn += 0.55;
  },
  dedans: a => {
   if (a.to) {
    a.to.carry = a.carry === 'ver' ? 'bout' : a.carry;
    a.carry = '';
   }
  },
  gueule: a => {
   if (a.toChick) {
    a.toChick.full = a.carry;
    a.toChick.fullT = w.t;
    a.carry = '';
   }
  }
 };
 const borne = (v, m) => Math.max(-m, Math.min(m, v));
 function souple(a, dt) {
  const l = a.l,
   p = l.p,
   v = l.v,
   y = l.y + (p.lift ?? 0) * l.k,
   s = a.sp ??= {
    x: l.x,
    y,
    vx: 0,
    vy: 0,
    t: 0,
    tv: 0,
    m: 0,
    mv: 0,
    b: 0,
    bv: 0,
    e: 0,
    ph: r() * 6,
    gx: 0,
    gy: 0,
    ft: 0,
    tf: 0,
    next: 1,
    sway: 0,
    ts: 0,
    poids: 3
   };
  const k = Math.min(1, dt * 24),
   ux = borne((l.x - s.x) / dt, 420),
   uy = borne((y - s.y) / dt, 420),
   ax = (ux - s.vx) * k,
   ay = (uy - s.vy) * k;
  s.x = l.x;
  s.y = y;
  s.vx += ax;
  s.vy += ay;
  const f = l.face ? 1 : -1,
   pas = (n, vn, w0, z, F) => {
    s[vn] += (F - w0 * w0 * s[n] - 2 * z * w0 * s[vn]) * dt;
    s[n] += s[vn] * dt;
   };
  pas('t', 'tv', 12, 0.32, 5.5 * v.lean - 0.16 * s.vy);
  pas('m', 'mv', 13, 0.28, -9 * v.ft + 1.4 * v.fy - 0.35 * s.vy - 0.12 * f * s.vx);
  pas('b', 'bv', 17, 0.3, 0);
  s.bv += (Math.abs(ax) + Math.abs(ay)) * 0.0035;
  const vole = l.mode !== 'perch';
  s.e = Math.max(0, Math.min(1, s.e + (vole ? 0.16 : Math.abs(s.vx) > 45 ? 0.2 : -0.13) * dt));
  s.ph += dt * (2.1 - 0.7 * a.need.fatigue + 7 * s.e);
  const X = l.extra ??= {};
  X.tail = borne(s.t, 0.3);
  X.meche = borne(s.m, 0.8);
  X.sq = borne(s.b, 0.05);
  if (vole) {
   X.puff = X.fy = X.gx = X.gy = X.ft = X.sway = X.beak = 0;
   return;
  }
  const c = Math.sin(s.ph);
  X.puff = (0.004 + 0.022 * s.e) * (c + 1);
  X.fy = 0.7 * s.e * c;
  X.beak = s.e > 0.6 && !a.carry && !l.song && p.beak < 0.2 ? 0.22 + 0.1 * c : 0;
  if (w.t > s.next) {
   const vif = p.lid < 0.35 && !(a.hold?.lid > 0.2);
   s.next = w.t + between(0.5, vif ? 2.6 : 5);
   if (vif && odds(0.75)) {
    s.gx = between(-0.9, 0.5);
    s.gy = between(-0.7, 0.6);
    s.tf = a.busy ? 0 : -s.gy * 0.09;
   } else s.gx = s.gy = s.tf = 0;
  }
  if (w.t > s.poids) {
   s.poids = w.t + between(3, 9);
   s.ts = a.busy || odds(0.35) ? 0 : between(-0.05, 0.05);
  }
  s.ft += (s.tf - s.ft) * Math.min(1, dt * 7);
  s.sway += (s.ts - s.sway) * Math.min(1, dt * 2.4);
  const libre = !a.busy && Math.abs(l.to.gx) < 0.1 && Math.abs(l.to.gy) < 0.1;
  X.gx = libre ? s.gx : 0;
  X.gy = libre ? s.gy : 0;
  X.ft = libre ? s.ft : 0;
  X.sway = a.busy ? 0 : s.sway;
 }
 w.step = () => {
  w.t += STEP;
  w.n++;
  for (const q of [...w.run]) {
   if (!w.run.includes(q)) continue;
   if (q.wait > 0) {
    q.wait -= STEP;
    if (q.wait > 0) continue;
   } else if (q.until) {
    if (!q.until()) continue;
    q.until = null;
   }
   let v;
   if (o.doux) try {
    v = q.g.next();
   } catch (e) {
    w.faute = String(e);
    v = { done: true };
    if (q.own === w.hero) q.own.casse = true;
   } else v = q.g.next();
   if (v.done) {
    w.run = w.run.filter(p => p !== q);
    continue;
   }
   if (typeof v.value === 'number') q.wait = v.value;else q.until = v.value;
  }
  if (w.hero?.now && !w.hero.libre && w.t - (w.hero.depuis ?? w.t) > 75 && w.actors.length < 2 && here(w.hero)) {
   w.faute = 'long: ' + w.hero.now;
   w.hero.depuis = w.t;
   w.hero.casse = true;
  }
  if (w.hero?.casse) {
   w.hero.casse = false;
   w.prends(w.hero);
   if (here(w.hero)) w.repose(w.hero);
  }
  for (const b of F.L) if (b.cede) {
   b.y -= STEP * 260;
   if (w.t - b.cede > 1) b.gone = true;
  }
  S.step(STEP);
  F.step(STEP);
  if (S.front !== undefined) F.sweep();
  const parent = w.actors.some(a => a.level === 'nid' && a.l.mode === 'perch');
  for (const c of w.chicks) {
   if (!parent) c.beg = false;
   if (c.late > 0) {
    c.late -= STEP;
    continue;
   }
   c.up += ((c.goal ?? 0.3) - c.up) * STEP * 5;
   c.faim = Math.min(1, c.faim + STEP / 40);
   if (c.full && w.t - c.fullT > 0.7) c.full = '';
  }
  for (const t of w.things) {
   t.t += STEP;
   if (t.held || t.k === 'flaque') continue;
   if (t.k === 'goutte') {
    t.vy -= 420 * STEP;
    t.x += t.vx * STEP;
    t.y += t.vy * STEP;
    if (t.y <= 0) t.gone = true;
    continue;
   }
   if (t.k === 'papillon') {
    const q = t.on;
    if (q) {
     const h = reach(q, { ft: 0 }, q.l.face);
     t.tx = q.l.x + h[0] * 0.35;
     t.ty = q.l.floor + h[1] + 8.5 * q.size;
    }
    const dx = t.tx - t.x,
     dy = t.ty - t.y,
     d = Math.hypot(dx, dy),
     v = q && d < 3 ? 0 : Math.min(q ? 60 : 75, 20 + d);
    if (v) {
     t.x += dx / (d || 1) * v * STEP + (q ? 0 : Math.sin(t.t * 3.1) * 26 * STEP);
     t.y += dy / (d || 1) * v * STEP + Math.sin(t.t * 7) * (q ? 8 : 34) * STEP;
    }
    t.still = !v;
    if (t.x < -50 || t.x > W + 50 || t.t > 60) t.gone = true;
    continue;
   }
   if (t.y > 0 || t.vy > 0) {
    const heavy = t.k !== 'feuille';
    t.vy = Math.max(heavy ? -220 : -34, t.vy - (heavy ? 400 : 90) * STEP);
    t.x += (t.vx + Math.sin(t.t * 2.6 + (t.sway ?? 0)) * (heavy ? 0 : 22)) * STEP;
    t.y = Math.max(0, t.y + t.vy * STEP);
    if (t.y === 0) {
     t.vx = t.vy = 0;
     t.x = Math.max(LO - 10, Math.min(nx - 40, t.x));
    }
   }
  }
  if (w.things.some(t => t.gone)) w.things = w.things.filter(t => !t.gone);
  nestLedge.y = w.nest ? rim() : -99;
  const ledges = w.nest ? [...lines, nestLedge] : lines;
  for (const a of w.actors) {
   const l = a.l;
   l.p.bas = a.floor !== null ? 60 : S.deep > 2 ? S.depth(l.x) / l.k : 0;
   for (const n in NEEDS) a.need[n] = Math.min(1, a.need[n] + NEEDS[n] * STEP * (n === 'seul' ? 0.5 + a.soul.liant : n === 'ennui' ? 0.6 + 0.7 * a.soul.joueur : 1));
   l.ledges = ledges;
   l.trip = 1e9;
   if (!a.libre) l.rest = 9;else if (l.carry) a.carry = 'brin';
   l.nest = w.nichoir ?? null;
   if (!a.libre) l.quiet = 0;
   if (l.mode === 'away' && !a.libre) continue;
   if (l.mode === 'perch' && a.floor !== null) {
    l.on = false;
    l.floor += (a.floor - l.floor) * Math.min(1, STEP * 9);
   }
   if (a.hold && !(l.doing || '').startsWith('!')) Object.assign(l.to, a.hold, {
    tail: l.b.q + (a.hold.tail ?? 0)
   });
   a.cache = (a.cache ?? 0) + ((a.cacheT ?? 0) - (a.cache ?? 0)) * Math.min(1, STEP * 5);
   if (l.mode !== 'perch') a.cacheT = a.cache = 0;
   const x = l.x;
   live(l, STEP);
   souple(a, STEP);
   if (l.mode === 'perch' && l.floor > 1 && Math.abs(l.x - x) > 6) l.x = x;
   if (a.level === 0 && l.mode === 'perch' && !l.go && !l.air && !a.busy) a.goal = l.x;
   if (l.to.cue) {
    const c = l.to.cue;
    l.to.cue = 0;
    (a.sur?.[c] ?? CUES[c])?.(a);
   }
   if (w.n % (l.mode === 'perch' ? 2 : 3) === 0) beat(l);
  }
 };
 w.ledgeOf = () => rim();
 w.sizeGap = gap;
 w.make = make;
 w.wake = wake;
 return w;
}
export { tight };
