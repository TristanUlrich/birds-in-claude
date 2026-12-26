// @ts-nocheck: number work on small records, written by a script from the workbench where the bird's life is made.
import { stepping } from "../life";
import { inventions } from "./inventions";
import { amis } from "./friends";
import { fete } from "./party";
import { plus } from "./more";
import { corps } from "./body";
export function surprises(w, h) {
 const { play, aim, bout, profil, tete, add, r, between, odds, one, act, soft, turn, hop, run, fly, to, free, taken, clear, reach, here, ground, both, side, note, sat, salient, day, night, S, F, LO, HI, nx, W, H, px, thing, BRAINY, sing } = h;
 const cote = a => a.l.x > W / 2 ? -1 : 1,
  bec = a => reach(a, { ft: 0 }, a.l.face),
  front = a => a.l.face ? 1 : -1;
 const saison = (...m) => m.includes(w.month) ? 1 : 0.12,
  calme = () => !w.sky.busy && w.sky.deep < 1;
 function* pres(a, x, d, v) {
  const s = x > a.l.x ? 1 : -1,
   q = free(a, x - s * d);
  if (q === null) return false;
  if (Math.abs(q - a.l.x) > 5) yield* Math.abs(q - a.l.x) > 40 ? to(a, q, { v }) : hop(a, q, 3);
  yield* turn(a, x);
  return Math.abs(a.l.x - x) < d + 16;
 }
 const suivre = (a, b) => {
  if (b && !b.gone) a.l.face = b.x > a.l.x ? 1 : 0;
 };
 const dans = (x, m = 30) => Math.max(LO + 6, Math.min(nx - m, x));
 const X = {};
 const memo = {};
 w.variante = {};
 const histoire = (n, L) => {
  const P = L.filter(q => q[1] > 0),
   m = memo[n] ??= [],
   force = w.forcer?.[n],
   k = Math.max(0, P.length - (P.length > 3 ? 2 : 1)),
   vus = m.slice(-k),
   C = P.filter(q => !vus.includes(q[0]));
  let q = force && L.find(q => q[0] === force);
  if (!q) {
   let u = r() * C.reduce((s, x) => s + x[1], 0);
   q = C.find(x => (u -= x[1]) <= 0) ?? C[0] ?? P[0];
  }
  m.push(q[0]);
  if (m.length > 20) m.shift();
  w.variante[n] = q[0];
  return q[2]();
 };
 w.histoires = {};
 const scene = (n, dit, cool, rare, avant, L) => {
  w.histoires[n] = L.map(q => q[0]);
  X[n] = {
   dit,
   cool,
   rare,
   *go(a) {
    const c = avant ? yield* avant(a) : {};
    if (c === null) return;
    yield* histoire(n, L.map(([k, p, f]) => [k, typeof p === 'function' ? p(a, c) : p, () => f(a, c)]));
    a.hold = null;
    a.sur = null;
    a.aim = null;
    sat(a, 'ennui', 0.8);
   }
  };
 };
 const fini = (f, ok) => {
  side(function* () {
   while (!ok()) {
    f();
    yield 1 / 60;
   }
  }(), null);
 };
 function* cale(a, x, v = 34) {
  const l = a.l,
   e = w.t + 2;
  while (here(a) && Math.abs(x - l.x) > .4 && w.t < e) {
   const d = x - l.x;
   l.x += Math.sign(d) * Math.min(Math.abs(d), v / 60);
   l.home = a.goal = l.x;
   l.to.marche = Math.abs(d) > 2 ? 1 : 0;
   stepping(l, (l.face ? 1 : -1) * Math.sign(d) * v, 1 / 60);
   yield 1 / 60;
  }
  l.to.marche = 0;
 }
 function* cueille(a, b, carry, haut = 3) {
  if (!here(a) || b.gone) return false;
  yield* turn(a, b.x);
  const f = a.l.face,
   vise = () => aim(a, b.x, b.y + haut, f, a.l.floor);
  let A = vise();
  if (Math.abs(A.x - a.l.x) > 30) {
   yield* to(a, free(a, dans(A.x, 8)) ?? a.l.x);
   yield* turn(a, b.x);
  }
  if (b.gone || !here(a)) return false;
  A = vise();
  a.busy = true;
  a.hold = { lean: 0.14, sq: 0.09, gy: 1, tail: 0.12 };
  yield* cale(a, A.x, 40);
  yield 0.12;
  const P = { lean: A.lean, ft: A.ft, fy: A.fy, gy: 1 };
  a.hold = { ...P, beak: 0.65 };
  yield 0.26;
  a.hold = { ...P, beak: 0.1 };
  yield 0.07;
  if (b.gone) {
   a.hold = null;
   a.busy = false;
   return false;
  }
  b.gone = true;
  a.carry = carry;
  yield 0.09;
  a.hold = null;
  yield* act(a, [[0.2, { lean: 0.02, ft: 0.2, fy: 0, gy: 0, beak: 0.12, sq: 0.04 }], [0.12, { sq: -0.03 }], [0.25, { ft: 0.08, turn: 0.5, sq: 0 }], [0.2, { turn: 0, ft: 0, beak: 0.1 }]]);
  return true;
 }
 function* suis(a, b, secs = 2, ok = () => false) {
  const e = w.t + secs,
   C = () => {
    const p = typeof b === 'function' ? b() : [b.x, b.y];
    return p;
   };
  a.busy = true;
  const V = {
   at: w.t + between(0.7, 1.5),
   fin: 0
  };
  let f0 = a.l.face,
   dt = 0;
  while (here(a) && w.t < e && !b.gone && !ok()) {
   const [x, y] = C();
   if (Number.isNaN(x + y)) break;
   const dx = x - a.l.x,
    dy = y - a.l.floor - 32 * a.size,
    an = Math.atan2(dy, Math.abs(dx) + 14);
   if (Math.abs(dx) > 9) f0 = dx > 0 ? 1 : 0;
   if (f0 !== a.l.face && (dt += 0.05) > 0.12) {
    a.l.face = f0;
    dt = 0;
   }
   a.hold = {
    ft: Math.max(-0.3, Math.min(0.44, an * 0.42)),
    gy: Math.max(-1, Math.min(1, -an * 1.5)),
    gx: Math.abs(dx) < 16 ? -0.6 : 0.3,
    lean: an < -0.35 ? Math.min(0.24, -an * 0.2) : an > 0.5 ? -0.05 : 0.03,
    sq: an > 0.6 ? -0.05 : 0,
    rond: Math.hypot(dx, dy) < 44 ? 1 : 0,
    turn: Math.abs(dx) < 12 ? 0.35 : 0
   };
   vivant(a, V, Math.hypot(dx, dy));
   yield 0.05;
  }
  a.hold = null;
  a.busy = false;
  play0(a);
 }
 const VIES = {
  hausse: { sq: -0.12, ft: 0.08 },
  penche: { sway: 0.09, turn: 0.55 },
  penche2: { sway: -0.08, turn: -0.2, ft: 0.1 },
  queue: { tail: -0.32 },
  ailes: { wing: 0.5, sq: -0.04 },
  cligne: { lid: 1 },
  bec: { beak: 0.3, rond: 1 },
  tasse: { sq: 0.12, puff: 0.04 },
  tendu: { lean: 0.2, sq: 0.02, tail: 0.12 }
 };
 const vivant = (a, V, d) => {
  if (w.t > V.at) {
   const porte = d < 34 && !a.l.on;
   let q = one(['hausse', 'penche', 'penche2', 'queue', 'ailes', 'cligne', 'bec', 'tasse', 'tendu', 'pas', 'saut']);
   if (q === V.n || porte && (q === 'pas' || q === 'saut' || q === 'ailes')) q = 'penche';
   V.n = q;
   const vif = 0.6 + 0.6 * a.soul.joueur;
   if (q === 'saut') play(a.l, '!trepigne', [[0.12, { sq: 0.13 }], [0.2, { hop: 5 + 4 * a.soul.joueur, wing: 0.55, sq: -0.04 }], [0.13, { sq: 0.13, wing: 0.2 }], [0.14, { sq: 0, wing: 0 }]]);else if (q === 'pas') {
    const s = a.l.face ? 1 : -1,
     x = a.l.x + s * 7;
    if (d > 60 && a.floor === null && !taken(a, x, 0) && x > LO && x < HI) play(a.l, '!petitpas', [[0.3, { hop: 3, by: s * 5, lean: 0.12 }], [0.14, { sq: 0.06, lean: 0.08 }]]);
   } else {
    V.pose = VIES[q];
    V.fin = w.t + (q === 'cligne' ? 0.13 : q === 'ailes' || q === 'queue' ? 0.18 : between(0.5, 1.1));
   }
   V.at = Math.max(V.fin, w.t) + between(0.7, 2.1) / vif;
  }
  if (w.t < V.fin) Object.assign(a.hold, V.pose);else if (V.pose) {
   for (const k in V.pose) if (!(k in a.hold)) a.l.to[k] = 0;
   V.pose = null;
  }
 };
 const play0 = a => {
  const t = a.l.to;
  t.ft = t.gy = t.gx = t.lean = t.sq = t.rond = t.turn = t.sway = t.wing = t.lid = t.beak = t.puff = 0;
 };
 function* gobe(a, b, carry, luck = 0.8, dur = 3.6) {
  if (!here(a) || b.gone) return false;
  suivre(a, b);
  yield* act(a, 'ramasse');
  const chance = odds(luck),
   s = Math.sign(b.x - a.l.x) || 1,
   z = free(a, Math.max(LO, Math.min(HI, b.x + s * between(16, 60)))) ?? a.l.x,
   p = { x: b.x, y: b.y, v: 290 },
   e = w.t + dur;
  let on = true,
   ok = false,
   passe = false;
  side(function* () {
   while (on && !ok) {
    if (b.gone || w.t > e) {
     if (!passe) {
      p.x = a.l.x;
      p.y = a.l.y;
     }
     passe = true;
     break;
    }
    const d0 = Math.hypot(b.x - a.l.x, b.y - a.l.y - 24 * a.size),
     f = a.l.face ? 1 : -1;
    p.x = b.x - f * 15 * a.size;
    p.y = Math.min(H - 46 * a.size, b.y - 22 * a.size);
    if (d0 < 62) {
     const m = bout(a),
      d = Math.hypot(m[0] - b.x, m[1] - b.y);
     a.l.p.beak = Math.max(a.l.p.beak, 0.8);
     if (chance && d < 30) {
      b.x += (m[0] - b.x) * 0.24;
      b.y += (m[1] - b.y) * 0.24;
     }
     if (chance ? d < 5 : d < 13) {
      ok = chance;
      a.l.p.beak = 0;
      if (ok) {
       b.gone = true;
       a.carry = carry;
       F.eclats(m[0], m[1], 3, '#cfd6dc', 40);
      } else {
       b.vy = 70;
       b.at2 = undefined;
       passe = true;
      }
      p.x = a.l.x;
      p.y = a.l.y;
      break;
     }
    }
    yield 1 / 60;
   }
  }(), null);
  yield* fly(a, z, 0, [p]);
  on = false;
  return ok;
 }
 function* mange(a, dur = true) {
  if (dur) yield* act(a, 'assomme');
  yield* act(a, 'avale');
  a.carry = '';
  sat(a, 'faim', 0.6);
  if (odds(0.45)) yield* act(a, one(['essuie', 'fier', 'joie']));
 }
 const crane = (a, pese) => {
  let q = null;
  return () => {
   const m = tete(a);
   q = q && Math.hypot(m[0] - q[0], m[1] - q[1]) < 14 ? [q[0] + (m[0] - q[0]) * 0.4, m[1]] : m;
   if (pese) {
    a.l.p.crest = Math.min(a.l.p.crest ?? 1, 0.12);
    a.l.v.crest = 0;
   }
   return [q[0], q[1] - 0.5];
  };
 };
 const bec1 = (a, dx = 0, dy = 0) => () => {
  const m = bout(a);
  return [m[0] + dx * (a.l.face ? 1 : -1), m[1] + dy];
 };
 const grille = (a, sens) => {
  const P = profil(a),
   Q = sens > 0 ? P : [...P].reverse();
  return F.ligne(Q);
 };
 const derive = (a, v, ok) => fini(() => {
  const x = a.l.x + v() / 60;
  if (x > LO && x < HI && !taken(a, x, 0) && a.l.p.lift > 3) a.l.x = a.l.home = a.goal = x;
 }, ok);
 const venir = (b, ok, secs = 8) => {
  const e = w.t + secs;
  return () => ok() || b.gone || w.t > e;
 };
 const beau = (...m) => () => day() && calme() ? saison(...m) : 0;
 scene('scarabee', "on", 200, () => 1.6 * beau(3, 4, 5, 6, 7, 8, 9, 10)(), null, [['cueilli', 1.2, function* (a) {
  const b = yield* arrive(a);
  if (!b) return;
  b.droit = 1;
  yield* act(a, 'guette');
  b.vif = 5;
  yield* pres(a, b.x, 23 * a.size);
  if (b.gone) return;
  b.stop = 1;
  yield* cueille(a, b, 'insecte');
  b.stop = 0;
  b.droit = 0;
  if (b.gone) {
   yield* act(a, 'assomme');
   yield* act(a, 'avale');
   a.carry = '';
   sat(a, 'faim', 0.6);
   yield* act(a, one(['essuie', 'fier']));
  }
 }], ['auvol', 1.4, function* (a) {
  const b = yield* arrive(a);
  if (!b) return;
  yield* pres(a, b.x, 40);
  yield* act(a, 'guette');
  b.do = 'plane';
  b.cx = a.l.x;
  b.mini = 52;
  b.haut = 92;
  yield* suis(a, b, between(0.9, 1.6));
  if (yield* gobe(a, b, 'insecte', 0.85)) yield* mange(a);else {
   b.do = 'part';
   yield* suis(a, b, 2);
   yield* act(a, 'soupir');
  }
 }], ['course', 1, function* (a) {
  const b = yield* arrive(a);
  if (!b) return;
  b.do = 'plane';
  b.cx = a.l.x;
  b.vite = 96;
  for (let i = 0; i < 3 && !b.gone; i++) {
   yield* suis(a, b, between(0.5, 1.2));
   b.cx = b.x > W / 2 ? W * 0.3 : W * 0.7;
   if (yield* gobe(a, b, 'insecte', i * 0.42, 3)) {
    yield* mange(a);
    return;
   }
   yield* act(a, one(['penche', 'essouffle', 'sesecoue']));
  }
  b.do = 'part';
  yield* suis(a, b, 2);
  yield* act(a, 'boude');
 }], ['mort', 1, function* (a) {
  const b = yield* arrive(a);
  if (!b) return;
  yield* pres(a, b.x, 36);
  b.do = 'dos';
  b.until = b.t + 30;
  yield* act(a, 'penche');
  yield* pres(a, b.x, 25 * a.size);
  yield* act(a, 'guette');
  yield* act(a, 'toc');
  yield* act(a, one(['snobe', 'soupir']));
  yield between(0.4, 1);
  b.do = 'marche';
  b.vif = 30;
  b.d = Math.sign(b.x - a.l.x) || 1;
  b.droit = 1;
  yield 0.7;
  yield* act(a, 'surprend');
  b.droit = 0;
  if (odds(0.5)) {
   yield* run(a, free(a, b.x - b.d * 24) ?? a.l.x, 120);
   if (!b.gone) {
    b.do = 'plane';
    b.cx = b.x;
    if (yield* gobe(a, b, 'insecte', 0.6)) return yield* mange(a);
    b.do = 'part';
    yield* suis(a, b, 2);
   }
  } else {
   b.do = 'part';
   yield* suis(a, b, 2.4);
  }
 }], ['pince', 1, function* (a) {
  const b = yield* arrive(a);
  if (!b) return;
  b.stop = 1;
  yield* pres(a, b.x, 23 * a.size);
  yield* act(a, 'guette');
  yield* act(a, 'penche');
  b.do = 'perche';
  b.sur = bec1(a, 2, -4);
  a.sur = {
   lache: () => {
    b.do = 'lance';
    b.vx = (a.l.face ? -1 : 1) * between(40, 90);
    b.vy = 150;
   }
  };
  yield* act(a, 'coince');
  b.do = b.do === 'perche' ? 'part' : b.do;
  yield* act(a, 'essuie');
  yield* turn(a, b.x);
  yield* act(a, 'menace');
  b.do = 'part';
  yield* suis(a, b, 2);
 }], ['chapeau', 0.9, function* (a) {
  const s = cote(a),
   b = F.add('scarabee', { do: 'plane', x: s > 0 ? W + 14 : -14, y: H * 0.6, cx: a.l.x, mini: 60, haut: 100, life: 60 });
  yield* suis(a, b, 3);
  b.do = 'plane';
  const c = crane(a);
  fini(() => {
   if (b.do === 'plane') {
    b.px = c()[0];
    b.py = c()[1] + 3;
    b.nx = b.t + 1;
    if (Math.hypot(b.x - b.px, b.y - b.py) < 7) {
     b.do = 'perche';
     b.sur = crane(a, 1);
     a.l.v.sq = 0.5;
    }
   }
  }, () => b.gone || b.do !== 'plane');
  yield* act(a, 'penche');
  yield venir(b, () => b.do === 'perche', 5);
  if (b.do !== 'perche') {
   b.do = 'part';
   return;
  }
  yield* act(a, 'chatouille');
  yield* act(a, 'guette');
  yield* turn(a, a.l.x - front(a) * 40);
  yield* act(a, 'guette');
  yield* act(a, 'leve');
  yield* act(a, 'louche');
  b.do = 'part';
  b.at2 = undefined;
  yield* act(a, 'sursaut');
  yield* suis(a, b, 2);
 }], ['boulette', 1.1, function* (a) {
  const s = cote(a),
   x = dans(a.l.x + s * between(90, 130), 60),
   b = F.add('scarabee', { do: 'monte', boule: 1, x, y: -20, d: -s, life: 99 });
  b.fin = dans(x - s * 260, 60);
  yield 1.2;
  yield* suis(a, b, 14, () => Math.abs(b.x - a.l.x) < 56);
  const q = r();
  if (q < 0.5) {
   yield* act(a, 'surprend');
   const z = free(a, b.x + (b.x > a.l.x ? 1 : -1) * 60);
   if (z !== null) yield* fly(a, z, 0, [{ x: b.x, y: 56, v: 150 }]);
   yield* suis(a, b, 3);
   yield* act(a, 'reverence');
  } else {
   b.stop = 1;
   yield* act(a, 'guette');
   yield* act(a, 'penche');
   b.stop = 0;
   const z = free(a, a.l.x - s * 70);
   if (z !== null) yield* to(a, z);
   yield* suis(a, b, 4);
  }
 }], ['duel', 1, function* (a) {
  const b = yield* arrive(a);
  if (!b) return;
  b.droit = 1;
  b.life = b.t + 60;
  yield* pres(a, b.x, 40);
  b.stop = 1;
  b.d = Math.sign(a.l.x - b.x) || 1;
  yield* act(a, 'menace');
  if (b.gone || !here(a)) return;
  yield* turn(a, b.x);
  const f = a.l.face,
   s = f ? 1 : -1,
   A = aim(a, b.x - s * 5, 6, f, a.l.floor);
  a.busy = true;
  yield* cale(a, A.x, 40);
  const P = { lean: A.lean, ft: A.ft, fy: A.fy, gy: 1 },
   m = bout(a)[0];
  let front1 = true;
  a.hold = { ...P };
  yield 0.25;
  fini(() => {
   if (front1) {
    b.x += (bout(a)[0] + s * 6 - b.x) * 0.4;
    b.d = -s;
    b.leg = (b.leg ?? 0) + 0.12;
   }
  }, () => !front1 || b.gone);
  const x0 = a.l.x;
  for (let i = 0; i < 5; i++) {
   const g = i % 2 === 0,
    fort = i === 4 ? -1.6 : g ? 0.6 : -0.75;
   a.hold = {
    ...P,
    lean: P.lean + (g ? 0.06 : -0.05),
    sq: g ? 0.03 : 0.13,
    wing: g ? 0.25 : 0.55,
    tail: g ? 0.2 : -0.2,
    lid: g ? 0.35 : 0,
    rond: g ? 0 : 1
   };
   for (let k = 0; k < 18; k++) {
    const x = a.l.x + s * fort * 0.5;
    if (Math.abs(x - x0) < 22 && x > LO && x < HI && !taken(a, x, 0)) a.l.x = a.l.home = a.goal = x;
    stepping(a.l, fort * 12.5, 0.04);
    if (k % 6 === 0) F.eclats(a.l.x - s * 8, 1, 1, '#8f8d85', 24);
    yield 0.04;
   }
   yield between(0.1, 0.25);
  }
  front1 = false;
  a.hold = null;
  a.busy = false;
  yield* act(a, 'culbute');
  yield* turn(a, b.x);
  yield* act(a, 'reverence');
  b.stop = 0;
  b.droit = 0;
  b.do = 'part';
  yield* suis(a, b, 2);
 }]]);
 function* arrive(a) {
  const s = cote(a),
   x = dans(a.l.x + s * between(70, 130)),
   vol = odds(0.6),
   b = F.add('scarabee', vol ? {
    do: 'vol',
    x: s > 0 ? W + 14 : -14,
    y: H * between(0.35, 0.75),
    tx: x,
    d: -s
   } : {
    do: 'monte',
    x,
    y: -10,
    d: one([-1, 1])
   });
  b.life = 60;
  yield vol ? 0.3 : 0.9;
  yield* suis(a, b, 7, () => b.do === 'marche');
  yield between(0.2, 0.9);
  if (b.gone) return null;
  yield* suis(a, b, between(0.8, 2.2));
  return b.gone ? null : b;
 }
 function* file(a, o = {}) {
  const mid = free(a, Math.max(LO + 90, Math.min(nx - 130, a.l.x)));
  if (mid !== null && Math.abs(mid - a.l.x) > 12) yield* to(a, mid);
  const s = o.s ?? cote(a),
   x0 = dans(a.l.x - s * (o.d ?? 84), 40),
   b = F.add('fourmis', {
    x0,
    d: s,
    n: o.n ?? (W < 480 ? 8 : 11),
    charge: o.charge
   });
  b.long = Math.min(s > 0 ? nx - 50 - x0 : x0 - LO, between(190, 270));
  return b;
 }
 const tete1 = b => {
  const q = b.A.find(q => !q.gone && !q.peur && !q.fly && !q.on && q.s > 0);
  return q ? [q.x, Math.max(0, q.y)] : [b.x0, 0];
 };
 scene('coccinelle', "on", 500, () => 1.3 * beau(3, 4, 5, 6, 7, 8, 9, 10)(), null, [['tete', 1.2, function* (a) {
  const b = yield* grimpe(a);
  if (!b) return;
  yield venir(b, () => b.s >= b.fin - 1, 14);
  yield* act(a, 'louche');
  yield between(0.4, 1.4);
  b.d = front(a);
  b.do = 'part';
  b.at2 = undefined;
  a.hold = null;
  yield* act(a, 'leve');
  yield* suis(a, b, 2);
  yield* act(a, 'joie');
 }], ['bec', 1, function* (a) {
  const b = yield* grimpe(a);
  if (!b) return;
  yield venir(b, () => b.s >= b.fin - 1, 14);
  b.do = 'perche';
  b.sur = bec1(a, -4, 2);
  a.hold = { rond: 1, gx: -1, gy: 0 };
  yield 1;
  a.hold = null;
  yield* act(a, 'louche');
  yield* act(a, 'penche');
  yield* act(a, 'louche');
  b.do = 'part';
  b.at2 = undefined;
  yield* suis(a, b, 2.4);
 }]]);
 function* grimpe(a) {
  const f = front(a),
   L = grille(a, f),
   b = F.add('coccinelle', {
    do: 'monte',
    y: -6,
    x: Math.max(16, Math.min(W - 16, L.P[0][0] - f * between(18, 34))),
    d: f,
    life: 60
   });
  a.hold = { gy: 0 };
  const e = w.t + 14;
  yield () => {
   if (b.do === 'marche') {
    b.d = f;
    b.go = 1;
    b.pace = 1;
   }
   return b.gone || w.t > e || b.do === 'marche' && (b.x - L.P[0][0]) * f > -1;
  };
  if (b.gone || w.t > e) {
   b.do = 'part';
   a.hold = null;
   return null;
  }
  b.on = a;
  b.ax = a.l.x;
  b.L = L;
  b.s = 0;
  b.fin = L.len * 0.56;
  b.sens = f;
  b.do = 'grimpe';
  a.hold = { gy: 0.6, rond: 0 };
  yield 1.6;
  a.hold = { rond: 1, gx: -1 };
  return b;
 }
 const teinte = () => r() * 5 | 0;
 scene('bulles', "on", 700, () => !w.sky.busy ? 0.8 : 0, null, [['eclate', 1.2, function* (a) {
  const n = 5,
   c = a.l.x;
  side(function* () {
   for (let i = 0; i < n; i++) {
    const x = Math.max(20, Math.min(W - 24, c + between(-120, 120)));
    F.add('bulle', {
     do: 'gonfle',
     x,
     y0: 0,
     r: 0.6,
     R: between(4, 9),
     up: between(9, 16),
     ph: r() * 6,
     life: between(9, 15)
    });
    yield between(0.5, 1.5);
   }
  }(), null);
  yield 0.8;
  yield* suis(a, F.has('bulle') ?? a.l, 2.6);
  for (let i = 0; i < 4; i++) {
   const L = F.L.filter(b => b.k === 'bulle' && !b.do && b.y > 26 && b.y < 80 && Math.abs(b.x - a.l.x) < 110).sort((p, q) => Math.abs(p.x - a.l.x) - Math.abs(q.x - a.l.x)),
    b = L[0];
   if (!b) {
    const c = F.has('bulle');
    if (c) yield* suis(a, c, 1.2);else yield 0.5;
    continue;
   }
   if (Math.abs(b.x - a.l.x) > 22) yield* pres(a, b.x, 18);
   suivre(a, b);
   side(function* () {
    yield 0.5;
    const m = bout(a);
    if (Math.hypot(b.x - m[0], b.y - m[1]) < 34) {
     b.x += (m[0] - b.x) * 0.5;
     b.y += (m[1] - b.y) * 0.5;
     b.pop = true;
    }
   }(), null);
   yield* act(a, 'bondit');
   yield* act(a, one(['joie', 'louche', 'penche']));
  }
 }], ['surlebec', 1, function* (a) {
  const f = front(a),
   b = F.add('bulle', {
    do: 'gonfle',
    x: Math.max(20, Math.min(W - 24, a.l.x + f * 40)),
    y0: 0,
    r: 0.6,
    R: 8,
    up: 14,
    ph: 1,
    life: 60
   });
  yield* suis(a, b, 4, () => b.y > 56);
  const c = bec1(a, 1, 1);
  b.do = 'perche';
  b.sur = c;
  a.hold = { ft: 0.3, gx: -1, gy: -1, rond: 1 };
  yield 1.6;
  a.hold = { ft: 0.3, gx: -1, gy: -1, rond: 1, sway: 0.06 };
  yield 1.2;
  a.hold = { ft: 0.34, gx: -1, gy: -1, rond: 1, sway: -0.06, une: 1 };
  yield 1.4;
  a.hold = null;
  b.pop = true;
  yield* act(a, 'surprend');
  yield* act(a, one(['soupir', 'joie']));
 }], ['dedans', 1.2, function* (a) {
  const R = 31 * a.size,
   b = F.add('bulle', { do: 'gonfle', x: a.l.x, y0: 0, r: 2, R, lent: 0.9, tenue: 1, up: 0, ph: 0, life: 99 });
  fini(() => {
   if (b.do === 'gonfle') b.x = a.l.x;
  }, () => b.gone || b.do !== 'gonfle');
  yield* act(a, 'penche');
  yield* act(a, 'fige');
  yield* act(a, 'leve');
  if (b.gone) return;
  b.do = 'porte';
  b.w = 1;
  b.r = R;
  const s = cote(a);
  let v = 0;
  fini(() => {
   v = Math.min(26, v + 0.3);
   b.x = a.l.x;
   b.y = a.l.floor + (a.l.p.lift ?? 0) * a.l.k + 21 * a.size + 4;
  }, () => b.gone || b.do !== 'porte');
  derive(a, () => s * v, () => b.gone);
  a.busy = true;
  yield* act(a, 'flotte');
  b.pop = true;
  b.do = '';
  yield* act(a, 'chute');
  yield* act(a, 'tonk');
  yield* act(a, 'sesecoue');
 }]]);
 const a0 = () => w.hero;
 function* plane(a) {
  let o,
   best = 1e9,
   s = 1;
  for (let i = 0; i < 40; i++) {
   const k = one([-1, 1]),
    q = {
     x: k > 0 ? W + 20 : -20,
     y: H * between(0.35, 0.95),
     d: -k,
     a: between(-0.3, 0.25),
     v: between(60, 150),
     frein: between(9, 40)
    },
    x = F.prevoir(q),
    e = Number.isFinite(x) ? Math.abs(Math.abs(x - a.l.x) - 62) + (x < 50 || x > nx - 60 ? 400 : 0) : 5000;
   if (e < best) {
    best = e;
    o = q;
    s = k;
   }
   if (best < 14) break;
  }
  const b = F.add('avion', o);
  void s;
  yield* suis(a, b, 13, () => b.do === 'pose');
  if (b.gone || b.do !== 'pose') return null;
  if (b.x < 30 || b.x > nx - 40) {
   b.bas = 0;
   fini(() => {
    b.bas += 0.2;
    if (b.bas > 14) b.gone = true;
   }, () => b.gone);
   return null;
  }
  side(function* () {
   yield 40;
   b.bas = 0;
   while (!b.gone && b.bas < 14) {
    b.bas += 0.2;
    yield 1 / 60;
   }
   b.gone = true;
  }(), null);
  return b;
 }
 function* pousse(a, d = 34) {
  const s = cote(a),
   x = dans(a.l.x + s * d * a.size, 40),
   b = F.add('pissenlit', { x, h: 0, H: 27, stade: 0, n: 16, o: 1, d: 1 });
  yield* turn(a, x);
  yield* suis(a, () => F.fleur(b), 2.6);
  b.stade = 1;
  b.o = 0.2;
  let g = 0;
  fini(() => {
   b.o = Math.min(1, b.o + 0.012);
  }, () => b.o >= 1 || b.gone);
  yield* act(a, 'penche');
  yield between(1, 2);
  g = 1;
  fini(() => {
   b.o = Math.max(0.2, b.o - 0.02);
  }, () => b.o <= 0.2 || b.gone);
  yield 1;
  b.stade = 2;
  b.o = 0.25;
  fini(() => {
   b.o = Math.min(1, b.o + 0.02);
  }, () => b.o >= 1 || b.gone);
  void g;
  yield 0.7;
  return b;
 }
 const fane = b => {
  side(function* () {
   yield between(1.5, 4);
   b.do = 'fane';
  }(), null);
 };
 scene('champignon', "on", 1000, () => calme() ? (w.sky.wet > 0.1 ? 3 : 0.3) * saison(9, 10, 11, 5) : 0, null, [['pousse', 1.2, function* (a) {
  const b = F.add('champignon', { x: a.l.x, lent: 6 });
  a.busy = true;
  yield* act(a, 'chatouille');
  a.floor = 0;
  let on = true;
  fini(() => {
   if (a.floor !== null) a.floor = 15 * (b.g ?? 0);
  }, () => !on || b.gone);
  a.hold = { rond: 1, gy: 1, lean: 0.1 };
  a.busy = false;
  yield 3;
  a.hold = { rond: 1, wing: 0.3, sway: 0.05 };
  yield 2.6;
  a.hold = null;
  yield* act(a, 'fier');
  yield* act(a, 'petitchant');
  on = false;
  a.floor = null;
  yield* fly(a, free(a, dans(a.l.x + cote(a) * 60)) ?? a.l.x);
  b.w = 1.4;
  yield* turn(a, b.x);
  yield* act(a, 'joie');
  b.do = 'fane';
 }]]);
 scene('lucioles', "on", 500, () => night() || w.hour > 20 ? 2.4 * (w.sky.deep < 1 ? 1 : 0) * Math.max(0.3, saison(5, 6, 7, 8)) : 0, function* (a) {
  const n = W < 480 ? 7 : 11,
   B = [];
  for (let i = 0; i < n; i++) B.push(F.add('luciole', {
   x: between(20, W - 20),
   y: between(-6, 20),
   ph: r() * 6,
   life: between(50, 70),
   t: -i * 0.7
  }));
  yield 2.4;
  yield* suis(a, B[0], 3);
  return { B };
 }, [['lampe', 1.2, function* (a, { B }) {
  const b = B.filter(q => !q.gone).sort((p, q) => Math.abs(p.x - a.l.x) - Math.abs(q.x - a.l.x))[0];
  if (!b) return;
  const c = crane(a);
  b.sur = () => {
   const q = c();
   return [q[0], q[1] + 9];
  };
  b.devant = 1;
  yield* suis(a, b, 4, () => Math.hypot(b.x - c()[0], b.y - c()[1]) < 9);
  b.colle = 1;
  yield* act(a, 'louche');
  yield* act(a, 'fier');
  const z = free(a, dans(a.l.x + cote(a) * 100));
  if (z !== null) yield* run(a, z, 50);
  yield* act(a, 'penche');
  b.colle = 0;
  b.sur = null;
  b.devant = 0;
  yield* suis(a, b, 3);
 }], ['goute', 0.9, function* (a, { B }) {
  const b = B.find(q => !q.gone && q.y > 30) ?? B[0];
  if (yield* gobe(a, b, '', 1)) {
   const c = F.add('luciole', {
    x: a.l.x,
    y: 20,
    ph: 0,
    life: 7,
    colle: 1,
    devant: 1,
    sur: () => [a.l.x + front(a) * 3, a.l.y + 15 * a.size]
   });
   yield* act(a, 'gonfle');
   yield* act(a, 'louche');
   yield* act(a, 'crache1');
   c.sur = null;
   c.colle = 0;
   c.life = c.t + 9;
   yield* suis(a, c, 2);
  }
 }]]);
 scene('etoile', "on", 240, () => night() && !w.sky.busy ? 2 : 0, null, [['une', 1, function* (a) {
  const s = one([-1, 1]),
   e0 = F.add('etoile', {
    x: W / 2 - s * between(40, W * 0.3),
    y: H - 34,
    d: s
   });
  yield 0.1;
  yield* suis(a, () => [e0.x + s * 100, e0.y - 40], 1);
  yield* act(a, 'surprend');
  yield* act(a, 'leve');
  if (odds(0.5)) yield* act(a, 'petitchant');
 }], ['pluie', 0.8, function* (a) {
  const s = one([-1, 1]);
  side(function* () {
   for (let i = 0; i < 12; i++) {
    F.add('etoile', {
     x: between(10, W - 10),
     y: H - between(6, 60),
     d: s,
     g: between(0.4, 1)
    });
    yield between(0.15, 1.2);
   }
  }(), null);
  yield* act(a, 'surprend');
  yield* suis(a, () => [a.l.x + s * 90 * Math.sin(w.t * 1.4), H - 40], 6);
  yield* act(a, 'joie');
 }]]);
 const libre = (a, d) => {
  const x = a.l.x + d;
  return x > LO && x < HI && !taken(a, x, 0) && clear(a, x);
 };
 X.toctoc = {
  dit: "on",
  cool: 260,
  w: a => 0.45 * a.soul.hardi + 0.2,
  *go(a) {
   yield* act(a, 'penche');
   for (let i = 0, n = 1 + (r() * 2 | 0); i < n; i++) {
    yield* act(a, 'toc');
    yield* act(a, 'ecoute');
   }
   if (odds(0.5)) yield* act(a, 'hoche');
  }
 };
 X.equilibre = {
  dit: "on",
  cool: 320,
  w: a => 0.3 * a.soul.adroit + 0.12,
  *go(a) {
   yield* act(a, 'equilibre');
   if (odds(0.5 - 0.3 * a.soul.adroit)) yield* act(a, 'sursaut');else yield* act(a, 'joie');
  }
 };
 X.hoquet = {
  dit: "on",
  cool: 600,
  w: () => 0.12,
  *go(a) {
   const n = 3 + (r() * 4 | 0);
   for (let i = 0; i < n; i++) {
    yield* act(a, 'hic');
    yield between(0.5, 1.8);
    if (i === 1) yield* act(a, 'penche');
   }
   yield* act(a, 'gonfle');
  }
 };
 X.recule = {
  dit: "on",
  cool: 700,
  w: a => 0.16 * a.soul.joueur + 0.05,
  *go(a) {
   const f = front(a),
    d = -f * between(50, 80);
   if (!libre(a, d)) return;
   a.goal = a.l.home = a.l.x + d;
   yield* act(a, 'recule' + (f > 0 ? 'G' : 'D'));
   a.goal = a.l.home = a.l.x;
   yield* act(a, 'vrille');
  }
 };
 X.vrille = {
  dit: "on",
  cool: 400,
  w: a => 0.2 * a.soul.joueur,
  *go(a) {
   yield* act(a, 'vrille');
   if (odds(0.5)) yield* act(a, 'etourdi');
  }
 };
 X.reverence = {
  dit: "on",
  cool: 500,
  w: a => 0.14 * a.soul.liant,
  *go(a) {
   yield* act(a, 'reverence');
   yield* act(a, 'joie');
  }
 };
 X.danse = {
  dit: "on",
  cool: 420,
  w: a => 0.35 * a.soul.joueur * a.soul.bavard,
  *go(a) {
   yield* act(a, 'danse');
   if (odds(0.5)) yield* act(a, 'vrille');
   yield* act(a, 'danse');
  }
 };
 X.piquenez = {
  dit: "on",
  cool: 300,
  w: a => 0.9 * a.need.fatigue,
  *go(a) {
   yield* act(a, 'piquenez');
   sat(a, 'fatigue', 0.2);
  }
 };
 X.pompes = {
  dit: "on",
  cool: 600,
  w: a => 0.12 + 0.2 * a.soul.hardi,
  *go(a) {
   yield* act(a, 'pompes');
   yield* act(a, one(['bat', 'essouffle']));
  }
 };
 X.cache = {
  dit: "on",
  cool: 700,
  w: a => 0.3 * a.soul.joueur,
  *go(a) {
   if (!libre(a, 0.1)) return;
   yield* act(a, 'guette');
   a.cacheT = 30 * a.size;
   yield 1.2;
   a.busy = true;
   for (let i = 0; i < 2 + r() * 2; i++) {
    yield between(0.6, 1.6);
    a.cacheT = 21 * a.size;
    a.l.face = i % 2;
    yield between(0.9, 1.8);
    a.cacheT = 34 * a.size;
   }
   yield 0.8;
   a.busy = false;
   a.cacheT = 0;
   yield* act(a, 'joie');
   sat(a, 'ennui');
  }
 };
 X.derape = {
  dit: "on",
  cool: 120,
  w: a => w.sky.wet > 0.35 && !w.sky.kind ? 1.2 * (1.2 - a.soul.adroit) : 0,
  *go(a) {
   const s = cote(a);
   if (!libre(a, s * 90)) return;
   a.goal = a.l.home = a.l.x + s * 84;
   yield* act(a, 'derape' + (s > 0 ? 'D' : 'G'));
   a.goal = a.l.home = a.l.x;
   yield* act(a, 'sesecoue');
  }
 };
 X.tas = {
  dit: "on",
  cool: 60,
  w: a => S.fallen() > 6 ? 1.4 + a.soul.joueur : 0,
  *go(a) {
   let best = 0,
    x = a.l.x;
   for (let i = 0; i < 14; i++) {
    const q = between(LO, nx - 50),
     n = S.P.filter(p => p.sol && Math.abs(p.x - q) < 28).length;
    if (n > best && free(a, q) === q) {
     best = n;
     x = q;
    }
   }
   yield* turn(a, x);
   yield* act(a, 'guette');
   yield* fly(a, x, 0, [{
    x: (x + a.l.x) / 2,
    y: 66,
    v: 200
   }]);
   let n = 0;
   for (const p of S.P) if (p.sol && Math.abs(p.x - a.l.x) < 34) {
    p.sol = false;
    p.vy = between(90, 190);
    p.vx = (p.x - a.l.x) * 3;
    if (++n > 12) break;
   }
   salient(a, 1);
   yield* act(a, 'joie');
   if (odds(0.5)) yield* act(a, 'sesecoue');
  }
 };
 const neige = a => w.sky.depth(a.l.x) > 3 && w.sky.deep > 3;
 X.glisse = {
  dit: "on",
  cool: 60,
  w: a => neige(a) ? 0.8 + 1.6 * a.soul.joueur : 0,
  *go(a) {
   const s = cote(a);
   if (!libre(a, s * 120)) return;
   yield* turn(a, a.l.x + s * 60);
   yield* act(a, 'leve');
   a.goal = a.l.home = a.l.x + s * 112;
   let on = true;
   side(function* () {
    while (on) {
     if (a.l.p.lean > 0.5) S.powder(a.l.x + s * 14, 5, 2, s * 60, 50);
     yield 0.07;
    }
   }(), null);
   yield* act(a, 'glisse' + (s > 0 ? 'D' : 'G'));
   on = false;
   a.goal = a.l.home = a.l.x;
   yield* act(a, 'joie');
  }
 };
 function* roule(a, s, dist, R) {
  const x0 = a.l.x + s * (18 * a.size + 4);
  if (!S.grab(x0, S.depth(x0))) return null;
  const b = S.held;
  S.held = null;
  b.owner = a;
  b.px = b.x;
  yield* turn(a, x0 + s * 50);
  const v = 34,
   T = dist / v;
  let on = true;
  side(function* () {
   while (on && !b.gone) {
    b.x = a.l.x + s * (13 * a.size + b.r);
    yield 1 / 60;
   }
  }(), null);
  a.goal = a.l.home = a.l.x + s * dist;
  a.busy = true;
  const e = w.t + T;
  while (w.t < e && b.r < R && here(a)) {
   const nx1 = a.l.x + s * 26;
   if (nx1 < LO || nx1 > nx - 70 || taken(a, nx1, 0) || S.balls.some(q => q !== b && (q.x - b.x) * s > 0 && Math.abs(q.x - b.x) < q.r + b.r + 46)) break;
   yield* act(a, 'pousse' + (s > 0 ? 'D' : 'G'));
  }
  on = false;
  b.owner = null;
  b.vx = s * 6;
  a.busy = false;
  a.goal = a.l.home = a.l.x;
  return b;
 }
 X.roule = {
  dit: "on",
  cool: 160,
  w: a => neige(a) ? 0.7 + a.soul.adroit : 0,
  *go(a) {
   const s = cote(a);
   yield* act(a, 'tetedansneige');
   const b = yield* roule(a, s, 130, 12);
   if (b) {
    yield* act(a, 'essouffle');
    yield* act(a, 'penche');
   }
   sat(a, 'ennui');
  }
 };
 X.bonhomme = {
  dit: "on",
  cool: 900,
  w: a => neige(a) && !S.balls.some(b => b.face) ? 0.5 * a.soul.adroit : 0,
  *go(a) {
   const s = cote(a),
    b = yield* roule(a, s, 170, 12.5);
   if (!b) return;
   yield* act(a, 'essouffle');
   yield 0.6;
   const z = free(a, b.x - s * 128);
   if (z === null) return;
   yield* to(a, z);
   const c = yield* roule(a, s, 60, 7);
   if (!c || b.gone) return;
   c.vx = 0;
   b.vx = 0;
   yield* act(a, 'guette');
   const T = 0.8,
    x1 = b.x,
    y1 = b.y + b.r + c.r + 4;
   c.bird = true;
   c.t = -0.4;
   c.vx = (x1 - c.x) / T;
   c.vy = (y1 - c.y) / T + 440 * T;
   side(function* () {
    yield T;
    if (!c.gone && !b.gone) {
     c.x = b.x;
     c.y = b.y + (b.r + c.r) * 0.86;
     c.vx = c.vy = 0;
     c.on = b;
     c.lean = 0;
     c.rest = 0;
    }
   }(), null);
   yield* act(a, 'shoot');
   yield 1.6;
   yield* act(a, 'joie');
   yield* act(a, 'penche');
   sat(a, 'ennui');
  }
 };
 X.riposte = {
  dit: "on",
  cool: 1,
  w: () => 0,
  *go(a) {
   yield* act(a, 'surprend');
   yield* act(a, 'sesecoue');
   a.snow = 0;
   if (odds(0.75) && S.depth(a.l.x) > 1.5) {
    const q = S.hand,
     f = q && q.x < a.l.x ? 0 : 1;
    a.l.face = f;
    yield* act(a, 'menace');
    yield* act(a, 'tetedansneige');
    const m = bec(a),
     d = q ? q.x - a.l.x : 120;
    side(function* () {
     yield 0.42;
     const T = 0.62;
     S.toss(a.l.x + m[0], a.l.floor + m[1] + 6, Math.max(-420, Math.min(420, d / T)), Math.min(420, ((q?.y ?? 60) - 30) / T + 440 * T), 4.5);
    }(), null);
    yield* act(a, 'lanceboule');
    yield* act(a, 'joie');
   } else yield* act(a, 'boude');
  }
 };
 X.repond = {
  dit: "on",
  cool: 1,
  w: () => 0,
  *go(a) {
   const n = Math.min(6, w.coups ?? 1);
   w.coups = 0;
   yield* act(a, 'ecoute');
   for (let i = 0; i < n; i++) yield* act(a, 'toc1');
   yield* act(a, 'leve');
   yield* act(a, 'penche');
  }
 };
 X.calin = {
  dit: "on",
  cool: 1,
  w: () => 0,
  *go(a) {
   yield* act(a, 'calin');
   h.closer1?.(a);
  }
 };
 X.bouderie = {
  dit: "on",
  cool: 1,
  w: () => 0,
  *go(a) {
   yield* act(a, 'surprend');
   yield* act(a, 'snobe');
   yield* act(a, 'boude');
  }
 };
 X.admire = {
  dit: "on",
  cool: 60,
  w: a => S.balls.some(b => b.face) ? 1 : 0,
  *go(a) {
   const b = S.balls.find(b => b.face);
   if (!b) return;
   yield* pres(a, b.x, 44);
   yield* act(a, 'penche');
   yield* act(a, one(['reverence', 'petitchant', 'guette', 'parade']));
   yield* act(a, 'penche');
  }
 };
 const suite = plus(X, { ...h, w, lines: w.lines, scene, histoire, suis, fini, crane, bec1, cote, front, dans, pres, calme, saison, libre, neige, mange });
 const H1 = { ...h, w, scene, histoire, suis, fini, crane, bec1, cote, front, dans, pres, calme, saison, cale, cueille, gobe, mange, libre, vivant, ...suite },
  outils = inventions(X, H1);
 Object.assign(H1, outils);
 Object.assign(H1, amis(X, H1));
 fete(X, H1);
 corps(X, H1);
 return X;
}
