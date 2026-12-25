// @ts-nocheck: number work on small records, written by a script from the workbench where the bird's life is made.
import { inventions } from "./inventions";
import { objets } from "./objects";
import { G } from "./gestures";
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
   l.to.marche = Math.abs(d) > 2 ? .7 : 0;
   l.p.pas = (l.p.pas ?? 0) + .25;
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
    a.l.p.pas = (a.l.p.pas ?? 0) + 0.2;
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
 scene('fourmis', "on", 300, () => 1.1 * beau(4, 5, 6, 7, 8, 9)(), null, [['bain', 1, function* (a) {
  const b = yield* file(a);
  yield* suis(a, () => tete1(b), 9, () => Math.abs(tete1(b)[0] - a.l.x) < 30);
  let on = true;
  side(function* () {
   while (on && !b.gone) {
    for (const q of b.A) if (!q.on && !q.fly && !q.gone && q.y > -4 && Math.abs(q.x - a.l.x) < 11) {
     q.on = a;
     q.u = Math.max(-1, Math.min(1, (q.x - a.l.x) / 15));
     q.h = 0;
     q.tu = undefined;
     q.load = null;
    }
    yield 0.05;
   }
  }(), null);
  yield* act(a, 'accroupi');
  yield* act(a, 'fourmibain');
  if (odds(0.6)) yield* act(a, 'fourmibain');
  on = false;
  side(function* () {
   yield 0.55;
   for (const q of b.A) if (q.on) {
    q.fly = true;
    q.fx = q.x;
    q.fy = q.y;
    q.fvx = between(-95, 95);
    q.fvy = between(50, 130);
    q.on = null;
   }
  }(), null);
  yield* act(a, 'sesecoue');
  yield* act(a, 'soupir');
  sat(a, 'sale', 0.8);
 }], ['montagne', 1.3, function* (a) {
  const s = cote(a),
   b = yield* file(a, { s, charge: 0.6 });
  yield* act(a, 'baille');
  yield* turn(a, a.l.x + s * 50);
  a.hold = { sq: 0.05, lid: 0.9, puff: 0.06, ft: -0.08 };
  yield 1.4;
  const L = grille(a, s);
  b.pont = {
   a,
   x: a.l.x,
   x0: L.P[0][0],
   x1: L.P.at(-1)[0],
   L
  };
  yield venir(b, () => b.A.some(q => q.dos), 12);
  yield 1.6;
  a.hold = { sq: 0.05, puff: 0.06, rond: 1, gy: -1, gx: -1 };
  const e = w.t + 26;
  while (w.t < e && b.A.some(q => !q.gone && (q.dos || (b.x0 + b.d * q.s - a.l.x) * s < 0)) && b.pont) {
   yield between(0.8, 1.6);
   a.hold = {
    sq: 0.05,
    puff: 0.06,
    rond: 1,
    gy: one([-1, 0, 1]),
    gx: one([-1, 0, 1])
   };
  }
  a.hold = null;
  yield 0.3;
  if (b.pont) b.pont.fini = true;
  yield* act(a, 'frisson1');
  yield* act(a, 'chatouille');
 }], ['croque', 1.3, function* (a) {
  const b = yield* file(a, { charge: 0.2 });
  yield* suis(a, () => tete1(b), 10, () => Math.abs(tete1(b)[0] - a.l.x) < 44);
  for (let i = 0, n = 3 + (r() * 3 | 0); i < n; i++) {
   const Q = b.A.filter(q => !q.gone && !q.fly && q.y > -2),
    q = Q.sort((p, c) => Math.abs(Math.abs(p.x - a.l.x) - 23 * a.size) - Math.abs(Math.abs(c.x - a.l.x) - 23 * a.size))[0];
   if (!q) break;
   if (Math.abs(Math.abs(q.x - a.l.x) - 23 * a.size) > 12) yield* pres(a, q.x, 23 * a.size, 120);
   suivre(a, q);
   a.sur = {
    croc: () => {
     const m = bout(a),
      c = b.A.filter(q => !q.gone && !q.fly && Math.abs(q.x - m[0]) < 15).sort((p, q) => Math.abs(p.x - m[0]) - Math.abs(q.x - m[0]))[0];
     if (c) {
      c.gone = true;
      F.eclats(m[0], 2, 2, '#96674a', 40);
      a.gob = 1;
     }
    }
   };
   a.gob = 0;
   yield* act(a, 'croc');
   if (i === 1) F.panique(b, a.l.x);
  }
  a.sur = null;
  sat(a, 'faim', 0.4);
  yield* act(a, 'avale');
  yield* act(a, one(['essuie', 'fier']));
 }], ['baie', 1.3, function* (a) {
  const s = cote(a),
   x = dans(a.l.x + s * between(60, 90), 60),
   c = F.add('baie', { x, y: H - 4, vx: 0, vy: -30 });
  yield* suis(a, c, 1.6);
  yield* act(a, one(['toilette', 'soupir']));
  yield* turn(a, a.l.x - s * 40);
  if (c.gone) return;
  c.gone = true;
  const b = F.add('convoi', { x: c.x, n: 5, d: s, y: 0, fin: s > 0 ? nx - 60 : LO + 10 });
  yield 1.4;
  yield* turn(a, b.x);
  yield* suis(a, b, 1.2);
  yield* act(a, 'surprend');
  if (odds(0.6)) {
   yield* pres(a, b.x + b.d * 6, 23 * a.size, 120);
   if (b.gone) return;
   b.stop = 1;
   const avant = b.x;
   yield* cueille(a, b, 'baiefourmi', 5);
   if (b.gone && a.carry) {
    const f = F.add('fourmis', { x0: avant, d: b.d, n: 0, long: 0 });
    f.A = Array.from({ length: 4 }, (_, i) => ({
     x: b.x + (i - 1.5) * 5,
     y: 0,
     dir: i % 2 ? 1 : -1,
     peur: 2.4 + i * 0.3,
     fuite: i % 2 ? 1 : -1,
     sonne: 0.4
    }));
   }
   if (a.carry) {
    yield* act(a, 'louche');
    a.carry = 'baie';
    F.eclats(bout(a)[0], bout(a)[1] - 6, 2, '#96674a', 30);
    yield* act(a, 'avale');
    a.carry = '';
    sat(a, 'faim', 0.7);
   }
  } else {
   for (let i = 0; i < 2; i++) {
    yield* pres(a, b.x, 38);
    yield* act(a, one(['guette', 'penche']));
   }
   yield* suis(a, b, 6);
   yield* act(a, 'reverence');
  }
 }], ['nez', 1, function* (a) {
  const f = front(a),
   b = yield* file(a, { n: 1, s: f, charge: 0 });
  b.long = 400;
  yield* soft(a, 'preenBreast');
  const L = grille(a, f),
   P = L.P.slice(0, Math.ceil(L.P.length * 0.62));
  b.pont = {
   a,
   x: a.l.x,
   x0: P[0][0],
   x1: 9999,
   L: F.ligne(P)
  };
  a.hold = { gy: 0 };
  yield venir(b, () => b.A[0].dos, 9);
  a.hold = { rond: 1, gy: -1, gx: -1 };
  yield venir(b, () => (b.A[0].s ?? 0) > Math.abs(P[0][0] - b.x0) + b.pont?.L.len - 3 || !b.pont, 8);
  if (!b.pont) return;
  a.hold = null;
  b.gone = true;
  const c = F.add('fourmis', { n: 1, x0: 0, d: f, long: 0 }),
   q = c.A[0];
  q.y = 50;
  q.x = a.l.x;
  q.on = null;
  fini(() => {
   if (!q.fly && !q.peur) {
    const m = bout(a);
    q.x = m[0] - f * 5;
    q.y = m[1] + 2;
    q.dir = f;
    q.s = 0;
    q.porte = 1;
    c.fardeau = { v: 6 };
   }
  }, () => q.fly || q.gone || c.gone);
  yield* act(a, 'louche');
  yield* act(a, 'louche');
  side(function* () {
   yield 1.5;
   q.porte = 0;
   q.fly = true;
   q.fx = q.x;
   q.fy = q.y;
   q.fvx = f * 230;
   q.fvy = 120;
  }(), null);
  yield* act(a, 'eternue');
  yield* act(a, 'essuie');
 }], ['bouchon', 1, function* (a) {
  const s = cote(a),
   b = yield* file(a, { s, d: 100 });
  yield* turn(a, b.x0);
  const but = a.l.x - s * 24 * a.size;
  yield* suis(a, () => tete1(b), 9, () => (tete1(b)[0] - but) * s > -4);
  b.stop = true;
  yield* act(a, 'fier');
  yield* suis(a, () => tete1(b), 2.4);
  yield* act(a, one(['guette', 'menace']));
  if (odds(0.5)) {
   yield* act(a, 'alarme');
   F.panique(b, a.l.x);
   yield* suis(a, () => tete1(b), 1.6);
   yield* act(a, 'joie');
  } else {
   yield* act(a, 'chatouille');
   a.busy = true;
   b.stop = false;
   const e = w.t + 13;
   let i = 0;
   while (here(a) && w.t < e && b.A.some(q => !q.gone && !q.fly && (q.x - a.l.x) * s < 14 && (q.x - a.l.x) * s > -60)) {
    a.hold = { une: 1, sway: i % 2 ? 0.07 : -0.05, wing: i % 3 === 1 ? 0.45 : 0.12, gy: 1, ft: -0.14, rond: i % 4 === 2 ? 1 : 0 };
    i++;
    yield between(0.4, 0.8);
   }
   a.hold = null;
   a.busy = false;
   yield* act(a, 'reverence');
   yield* suis(a, () => tete1(b), 2);
  }
 }]]);
 scene('escargot', "on", 700, () => calme() || w.sky.wet > 0.1 ? 0.5 + 2 * w.sky.wet : 0, function* (a) {
  if (F.has('escargot')) return null;
  const s = cote(a),
   b = F.add('escargot', {
    do: 'monte',
    y: -17,
    x: dans(a.l.x + s * between(62, 100), 60),
    d: -s
   });
  b.fin = dans(b.x - s * between(130, 260), 60);
  yield 1.6;
  yield* suis(a, b, 14, () => b.do === '');
  return { b, s };
 }, [['peur', 1, function* (a, { b }) {
  yield* pres(a, b.x, 36);
  yield* act(a, 'guette');
  b.peur = 7;
  yield 0.4;
  yield* act(a, 'penche');
  yield* pres(a, b.x, 28);
  yield* act(a, 'toc');
  b.peur = 6;
  yield between(0.6, 1.4);
  yield* act(a, 'soupir');
  yield* suis(a, b, 7, () => b.in < 0.2);
  yield* act(a, 'surprend');
  b.peur = 5;
  yield* act(a, one(['boude', 'snobe']));
 }], ['saute', 1, function* (a, { b }) {
  yield* pres(a, b.x, 40);
  yield* act(a, 'penche');
  for (let i = 0; i < 2; i++) {
   const z = free(a, b.x + (b.x > a.l.x ? 1 : -1) * 48);
   if (z === null) break;
   yield* fly(a, z, 0, [{ x: b.x, y: 50, v: 150 }]);
   b.peur = Math.max(b.peur ?? 0, i ? 0 : 1.6);
   yield* turn(a, b.x);
   yield* act(a, i ? 'fier' : 'guette');
  }
 }], ['monture', 1.2, function* (a, { b, s }) {
  yield* pres(a, b.x, 38);
  yield* act(a, 'guette');
  b.peur = 2.5;
  const y = 11;
  yield* fly(a, b.x - b.d * -1, 0, [{ x: b.x, y: 46, v: 130 }]);
  a.floor = y;
  let on = true;
  b.vif = 7;
  fini(() => {
   if (here(a)) {
    a.l.x = a.l.home = a.goal = b.x - b.d * 1;
    b.peur = Math.min(b.peur, 0.4);
   }
  }, () => !on || b.gone || a.floor === null);
  a.l.face = b.d > 0 ? 1 : 0;
  yield 1;
  yield* act(a, 'fier');
  yield 2.5;
  yield* act(a, one(['leve', 'penche']));
  yield 2;
  yield* act(a, 'piquenez');
  on = false;
  b.vif = 3.4;
  b.peur = 3;
  const z = free(a, a.l.x + s * 60) ?? free(a, a.l.x);
  a.floor = null;
  yield* fly(a, z ?? a.l.x);
  yield* turn(a, b.x);
  yield* act(a, 'reverence');
 }], ['course', 1, function* (a, { b }) {
  yield* pres(a, b.x, 40);
  yield* turn(a, a.l.x + b.d * 40);
  yield* act(a, 'ramasse');
  const z = free(a, b.x + b.d * 110);
  if (z !== null) yield* run(a, z, 130, true);
  yield* act(a, 'joie');
  yield* turn(a, b.x);
  yield* suis(a, b, 2.4);
  yield* act(a, 'baille');
  const D = b.d,
   but = a.l.x + D * 52;
  b.fin = dans(but + D * 60, 20);
  a.busy = true;
  a.hold = { lid: 1, puff: 0.13, fy: 3, ft: -0.1 };
  b.peur = 0;
  b.vif = Math.max(9, Math.min(26, Math.abs(but - b.x) / 6));
  const e = w.t + 11;
  yield () => (b.x - but) * D > 0 || b.gone || w.t > e;
  b.vif = 5;
  a.hold = null;
  a.busy = false;
  yield* act(a, 'sursaut');
  yield* act(a, 'penche');
  yield* turn(a, b.x);
  yield* act(a, 'surprend');
  yield* act(a, one(['reverence', 'boude']));
 }], ['curling', 1, function* (a, { b }) {
  yield* pres(a, b.x, 25 * a.size);
  b.peur = 9;
  yield 0.6;
  yield* act(a, 'toc1');
  yield* act(a, 'penche');
  const f = Math.sign(b.x - a.l.x) || 1;
  a.sur = {};
  side(function* () {
   yield 0.36;
   b.glisse = f * 130;
   for (let i = 0; i < 8 && Math.abs(b.glisse) > 20; i++) {
    F.eclats(b.x - f * 7, 1, 1, '#8f8d85', 30);
    yield 0.12;
   }
  }(), null);
  yield* act(a, 'shoot');
  yield* suis(a, b, 2.4);
  yield* act(a, one(['joie', 'surprend']));
  yield* pres(a, b.x, 40, 120);
  yield* act(a, 'reverence');
 }]]);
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
 }], ['mauvaise', 1, function* (a) {
  const s = cote(a),
   b = F.add('coccinelle', {
    do: 'vol',
    x: s > 0 ? W + 10 : -10,
    y: 90,
    tx: dans(a.l.x + s * 60),
    life: 60,
    d: -s
   });
  yield* suis(a, b, 6, () => b.do === 'marche');
  yield* pres(a, b.x, 23 * a.size, 110);
  if (b.gone) return;
  b.do = 'marche';
  b.pace = 9;
  b.go = 0;
  yield* cueille(a, b, 'coccinelle');
  if (!a.carry) return;
  yield 0.3;
  a.sur = {
   crache: () => {
    a.carry = '';
    const m = bout(a),
     f = front(a);
    F.add('coccinelle', {
     do: 'lance',
     x: m[0],
     y: m[1],
     vx: f * 120,
     vy: 60,
     d: f,
     life: 9
    });
   }
  };
  yield* act(a, 'crache');
  a.carry = '';
  a.sur = null;
  yield* act(a, 'essuie');
 }], ['famille', 0.9, function* (a) {
  const f = front(a),
   L = grille(a, f);
  let n = 0;
  for (let i = 0; i < 4; i++) {
   F.add('coccinelle', {
    do: 'vol',
    x: f > 0 ? -20 - i * 18 : W + 20 + i * 18,
    y: between(60, 120),
    tx: a.l.x - f * between(20, 26),
    ty: 1,
    life: 90,
    d: f,
    i
   });
  }
  const B = F.L.filter(b => b.k === 'coccinelle' && b.i !== undefined);
  yield* suis(a, B[0], 2.4);
  a.hold = { rond: 1 };
  side(function* () {
   const e = w.t + 26;
   while (w.t < e && B.some(b => !b.gone && b.do !== 'grimpe' && b.do !== 'part')) {
    for (const b of B) if (b.do === 'marche') {
     b.on = a;
     b.ax = a.l.x;
     b.L = L;
     b.sens = f;
     b.s = 0;
     b.fin = L.len * (0.52 - 0.09 * n++);
     b.do = 'grimpe';
    }
    yield 0.1;
   }
  }(), null);
  for (let i = 0; i < 6; i++) {
   yield 1.7;
   a.hold = {
    rond: 1,
    gx: one([-1, 1]),
    gy: one([-1, 0])
   };
  }
  a.hold = null;
  for (const b of B) {
   if (!b.gone) {
    b.do = 'part';
    b.at2 = b.t + r() * 0.5;
   }
  }
  yield* act(a, 'sesecoue');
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
 scene('araignee', "on", 600, () => calme() ? 0.9 : 0, function* (a) {
  const f = front(a),
   low = 48 * a.size + 6,
   b = F.add('araignee', {
    x0: Math.max(20, Math.min(W - 20, a.l.x + f * between(22, 32))),
    y: H,
    want: low + 20,
    low,
    next: 4
   });
  yield* suis(a, b, 11, () => b.y < low + 30);
  return { b, f, low };
 }, [['yoyo', 1, function* (a, { b, low }) {
  for (let i = 0, n = 1 + (r() * 3 | 0); i < n; i++) {
   side(function* () {
    yield 0.42;
    b.y += 26;
    b.want = low + 34;
   }(), null);
   yield* act(a, 'bondit');
   yield* suis(a, b, between(0.8, 2));
   b.want = low + 4;
  }
  b.up = true;
  yield* suis(a, b, 1.2);
  yield* act(a, one(['boude', 'soupir']));
 }], ['balancoire', 1.2, function* (a, { b, low }) {
  b.want = low - 8;
  b.next = 99;
  yield* suis(a, b, 2);
  for (let i = 0; i < 3; i++) {
   const f = Math.sign(b.x0 - a.l.x) || 1;
   suivre(a, { x: b.x0 });
   side(function* () {
    yield 0.18;
    b.av += f * 1.9;
   }(), null);
   yield* act(a, 'coupdetete');
   yield* suis(a, b, between(1, 1.8));
  }
  yield* act(a, 'joie');
  b.up = true;
  yield* suis(a, b, 1.4);
 }], ['festin', 1, function* (a, { b }) {
  b.next = 99;
  yield* act(a, 'guette');
  if (yield* gobe(a, b, 'araignee', 0.85)) yield* mange(a, false);else {
   b.up = true;
   yield* act(a, 'soupir');
  }
 }], ['chapeau', 1, function* (a, { b }) {
  b.next = 99;
  const c = crane(a);
  let la = false;
  fini(() => {
   const q = c();
   b.a = (b.a ?? 0) * 0.97;
   b.x0 += (q[0] - b.x0) * 0.06;
   b.want = q[1] - 6;
   if (Math.abs(b.x - q[0]) < 5 && b.y < q[1] + 3) {
    la = true;
    b.sur = crane(a, 1);
   }
  }, () => la || b.gone || b.up || b.do);
  a.hold = { gy: -1, ft: 0.1 };
  yield venir(b, () => la, 8);
  a.hold = null;
  if (!la) return;
  yield* act(a, 'louche');
  yield* act(a, 'chatouille');
  yield* act(a, 'guette');
  yield* act(a, 'louche');
  b.sur = null;
  b.a = b.av = 0;
  b.up = true;
  b.vy = 100;
  yield* act(a, 'sursaut');
  yield* suis(a, b, 1.2);
  yield* act(a, 'sesecoue');
 }], ['coupe', 0.8, function* (a, { b }) {
  b.next = 99;
  b.want = b.low + 10;
  yield* suis(a, b, 1.4);
  side(function* () {
   yield 0.45;
   b.do = 'tombe';
   b.vx = 0;
   b.vy = 0;
  }(), null);
  yield* act(a, 'bondit');
  yield* act(a, 'surprend');
  yield* suis(a, b, 2);
  yield* act(a, one(['hoche', 'joie']));
 }]]);
 scene('grenouille', "on", 700, () => w.sky.kind !== 'neige' && w.sky.kind !== 'vent' && w.sky.deep < 1 ? (w.sky.wet > 0.1 ? 4 : 0.15) * saison(3, 4, 5, 6, 7, 8, 9, 10) : 0, function* (a) {
  const s = cote(a),
   b = F.add('grenouille', {
    x: dans(a.l.x + s * between(90, 140), 70),
    y: -14,
    d: -s,
    air: true,
    vy: 150,
    vx: -s * 20,
    max: 5 + (r() * 3 | 0)
   });
  yield* turn(a, b.x);
  yield* act(a, 'sursaut');
  return { b, s };
 }, [['imite', 1, function* (a, { b }) {
  const e = w.t + 20;
  let n = 0;
  while (!b.gone && w.t < e) {
   yield* suis(a, b, between(0.8, 1.8));
   if (n < 3) {
    n++;
    yield* act(a, 'grenouille');
   }
   if (Math.abs(b.x - a.l.x) < 42 && !b.air) b.saute = true;
  }
 }], ['chapeau', 1.4, function* (a, { b }) {
  yield* suis(a, b, 9, () => !b.air && Math.abs(b.x - a.l.x) < 90 && b.n > 0);
  if (b.gone || b.air) return;
  b.stop = 1;
  b.d = Math.sign(a.l.x - b.x) || 1;
  yield* turn(a, b.x);
  yield 0.5;
  const c = crane(a),
   x0 = b.x,
   T = 0.6;
  let u = 0;
  b.air = true;
  b.sur = () => {
   u = Math.min(1, u + 1 / 60 / T);
   const q = c();
   return [x0 + (q[0] - x0) * u, q[1] * u + 130 * u * (1 - u)];
  };
  a.hold = { rond: 1, ft: 0.3, gy: -1, sq: 0.05 };
  yield () => u >= 1;
  const p = crane(a, 1);
  let g = 0,
   vg = 0,
   saut = 0,
   lx = a.l.x;
  b.air = false;
  b.d = a.l.face ? 1 : -1;
  b.sur = () => {
   const q = p(),
    v = (a.l.x - lx) * 60;
   lx = a.l.x;
   vg += (-g * 90 - vg * 9 - v * 3 - (a.l.p.sway ?? 0) * 300) / 60;
   g = Math.max(-5, Math.min(5, g + vg / 60));
   saut = Math.max(0, saut - 1 / 14);
   b.d = a.l.face ? 1 : -1;
   return [q[0] + g, q[1] - 0.5 + Math.sin(saut * Math.PI) * 5];
  };
  a.hold = { sq: 0.24, lid: 0.6, ft: -0.12, wing: 0.35 };
  yield 0.13;
  a.hold = { sq: 0.07, rond: 1, ft: -0.05 };
  yield 0.7;
  a.hold = { sq: 0.06, rond: 1, gy: -1, gx: -1 };
  yield 1;
  a.hold = { sq: 0.06, rond: 1, gy: -1, gx: 1 };
  yield 0.7;
  a.hold = { sq: 0.06, sway: 0.13, gy: -1, rond: 1 };
  yield 0.8;
  a.hold = { sq: 0.06, sway: -0.12, gy: -1, rond: 1 };
  yield 0.8;
  a.hold = { sq: 0.05, lid: 0.35 };
  yield 0.5;
  const s = a.l.face ? 1 : -1,
   z = free(a, dans(a.l.x + s * 74));
  if (z !== null) {
   a.hold = null;
   yield* run(a, z, 40, true);
  }
  a.hold = { sq: 0.06, ft: 0.05 };
  for (let i = 0; i < 2; i++) {
   saut = 1;
   a.l.v.sq = 0.5;
   yield 0.55;
  }
  a.hold = { sq: 0.1, lid: 0.55, gy: -1 };
  yield 0.8;
  a.hold = { sq: 0.26, lid: 1, ft: -0.1 };
  yield 0.16;
  const q = p();
  b.sur = null;
  b.x = q[0];
  b.y = q[1];
  b.d = s;
  b.air = true;
  b.vy = 150;
  b.vx = s * 85;
  b.stop = 0;
  a.hold = { sq: -0.1, crest: 1.3, rond: 1 };
  yield 0.2;
  a.hold = null;
  yield* act(a, 'sursaut');
  yield* suis(a, b, 1.5);
  yield* act(a, 'sesecoue');
  yield* act(a, one(['reverence', 'boude']));
 }], ['langue', 1.1, function* (a, { b, s }) {
  b.max = 99;
  yield venir(b, () => !b.air, 2);
  b.stop = 1;
  yield* pres(a, b.x, 66);
  b.d = Math.sign(a.l.x - b.x) || 1;
  if (b.gone || !here(a)) return;
  const f = front(a),
   mi = () => [a.l.x + f * 33, 25];
  const c = F.add('scarabee', {
   do: 'plane',
   x: s > 0 ? W + 10 : -10,
   y: 80,
   cx: mi()[0],
   mini: 26,
   haut: 44,
   life: 99
  });
  fini(() => {
   c.px = mi()[0] + Math.sin(w.t * 3) * 5;
   c.py = mi()[1] + Math.sin(w.t * 4.3) * 4;
   c.nx = c.t + 1;
  }, () => c.gone || c.do !== 'plane');
  yield* suis(a, c, 5, () => Math.hypot(c.x - mi()[0], c.y - mi()[1]) < 12);
  if (c.gone) return;
  a.hold = { sq: 0.17, lean: 0.2, gy: 0, tail: -0.25, rond: 1 };
  yield 0.55;
  a.hold = { sq: 0.2, lean: 0.24, tail: 0.3, rond: 1 };
  yield 0.3;
  a.hold = { sq: -0.08, lean: 0.5, ft: 0.05, beak: 0.9, wing: 0.7 };
  b.langue = { x: c.x, y: c.y, t: 0 };
  const p = [c.x, c.y];
  c.do = 'perche';
  c.sur = () => {
   const u = b.langue ? Math.max(0, (b.langue.t - 0.17) / 0.17) : 1;
   return [p[0] + (b.x - p[0]) * u, p[1] + (7 - p[1]) * u];
  };
  yield 0.2;
  a.hold = { lean: 0.55, ft: 0.02, beak: 0, wing: 0.3 };
  yield 0.14;
  c.gone = true;
  yield 0.3;
  a.hold = null;
  yield* act(a, 'louche');
  yield* turn(a, b.x);
  yield* act(a, 'surprend');
  yield* act(a, one(['boude', 'reverence']));
  b.stop = 0;
  b.max = 0;
  b.next = 0;
  yield* suis(a, b, 2);
 }], ['saute', 1, function* (a, { b }) {
  b.max = 9;
  for (let i = 0; i < 4 && !b.gone; i++) {
   b.stop = 1;
   yield venir(b, () => !b.air, 2);
   const d = Math.sign(b.x - a.l.x) || 1,
    z = free(a, b.x + d * 46);
   if (z === null) break;
   yield* fly(a, z, 0, [{ x: b.x, y: 48, v: 150 }]);
   yield* act(a, 'grenouille1');
   b.d = d;
   b.stop = 0;
   b.next = 0;
   yield 0.1;
   b.vx = d * 130;
   b.vy = 190;
   yield* suis(a, b, 1.1);
  }
  yield* act(a, 'joie');
 }]]);
 scene('gland', "on", 600, () => calme() ? 0.35 + saison(9, 10, 11) : 0, function* (a) {
  const b = F.add('gland', { x: a.l.x, y: H - 4, vy: -40 }),
   e = w.t + 3;
  yield () => b.hit || b.gone || w.t > e;
  if (b.hit) {
   yield* act(a, 'tonk');
  }
  yield () => Math.abs(b.vx) < 14 && b.y === 0 || b.gone || w.t > e + 4;
  if (b.gone) return null;
  yield* suis(a, b, 1);
  return { b };
 }, [['vengeance', 1, function* (a, { b }) {
  yield* act(a, 'menace');
  for (let i = 0, n = 2 + (r() * 2 | 0); i < n && !b.gone; i++) {
   if (!(yield* pres(a, b.x, 21 * a.size, 100))) break;
   const f = Math.sign(b.x - a.l.x) || 1;
   side(function* () {
    yield 0.34;
    b.vx = f * between(70, 130);
    b.vy = between(60, 130);
   }(), null);
   yield* act(a, 'shoot');
   yield* suis(a, b, 0.9);
  }
  yield* act(a, 'fier');
  b.do = 'descend';
 }], ['jongle', 1.2, function* (a, { b }) {
  yield* pres(a, b.x, 14);
  b.sage = 1;
  const n = 3 + (r() * 4 | 0);
  b.vx = 0;
  b.vy = 300;
  b.y = 1;
  let on = true;
  fini(() => {
   b.vx = (a.l.x + front(a) * 7 - b.x) * 3;
  }, () => !on || b.gone);
  for (let i = 0; i < n; i++) {
   const e = w.t + 1.6;
   a.hold = { ft: 0.42, gy: -1, sq: 0.04 };
   yield () => b.vy < 0 && b.y + b.vy * 0.2 - 12 < 47 * a.size || w.t > e;
   a.hold = null;
   side(function* () {
    yield 0.2;
    b.y = Math.max(b.y, 44 * a.size);
    b.vy = between(255, 300);
    F.eclats(b.x, b.y, 1, '#cfd6dc', 20);
   }(), null);
   yield* act(a, 'coupdetete');
  }
  on = false;
  b.vx = between(-50, 50);
  if (odds(0.5)) yield* act(a, 'tonk');
  yield* act(a, 'joie');
  b.sage = 0;
  b.do = 'descend';
 }], ['cache', () => BRAINY.has(w.hero.kind) ? 2.4 : 0.5, function* (a, { b }) {
  yield* act(a, 'penche');
  yield* pres(a, b.x, 21 * a.size);
  a.aim = b;
  yield* act(a, 'enterre');
  a.aim = null;
  b.gone = true;
  a.carry = '';
  yield* act(a, 'fier');
 }], ['ecureuil', 1.4, function* (a, { b }) {
  b.vx = 0;
  b.sage = 1;
  yield* pres(a, b.x, 24 * a.size);
  if (b.gone) return;
  yield* act(a, 'guette');
  const s = b.x > a.l.x ? 1 : -1,
   q = F.add('ecureuil', { do: 'file', x: s > 0 ? W + 24 : -24, d: -s, vif: 210 });
  q.but = b.x + s * 22;
  yield* suis(a, q, 6, () => q.do === 'assis');
  q.d = -s;
  q.tic = 1;
  yield* act(a, 'penche');
  if (!here(a) || q.gone || b.gone) return;
  yield* turn(a, b.x);
  const f = a.l.face,
   A = aim(a, b.x, 8, f, a.l.floor);
  a.busy = true;
  yield* cale(a, A.x, 40);
  const P = { lean: A.lean, ft: A.ft, fy: A.fy, gy: 1 };
  a.hold = { ...P, beak: 0.5 };
  yield 0.24;
  a.hold = { ...P, beak: 0.12 };
  b.gone = true;
  q.porte = 1;
  yield 0.1;
  let tient = true;
  const m0 = bout(a)[0];
  q.x = m0 + s * 7;
  fini(() => {
   if (tient) q.x += (bout(a)[0] + s * 7 - q.x) * 0.45;
  }, () => !tient || q.gone);
  const x0 = a.l.x;
  for (let i = 0, n = 4 + (r() * 2 | 0); i < n; i++) {
   const g = i % 2 === 0,
    fort = 1 + i * 0.25;
   a.hold = {
    ...P,
    beak: 0.12,
    lean: P.lean - (g ? 0.13 : -0.05) * fort,
    sq: g ? 0.12 : 0.02,
    wing: g ? 0.35 + i * 0.1 : 0.1,
    tail: g ? 0.3 : 0,
    lid: g ? 0.3 : 0
   };
   for (let k = 0; k < 10; k++) {
    const x = a.l.x + (g ? -s : s) * 0.38 * fort;
    if (Math.abs(x - x0) < 9) a.l.x = a.l.home = a.goal = x;
    yield 0.035;
   }
   yield between(0.08, 0.22);
  }
  tient = false;
  a.hold = null;
  a.busy = false;
  q.porte = 1;
  q.do = 'file';
  q.d = s;
  q.vif = 130;
  q.but = q.x + s * 26;
  yield* act(a, 'culbute');
  yield () => q.do === 'assis' || q.gone;
  q.d = -s;
  q.croque = 1;
  yield* suis(a, q, 1.8);
  yield* act(a, 'penche');
  q.croque = 0;
  q.tic = 0;
  q.do = 'file';
  q.but = undefined;
  q.d = s;
  q.vif = 190;
  yield* suis(a, q, 2);
  yield* act(a, 'soupir');
 }], ['pluie', 0.8, function* (a, { b }) {
  const B = [b];
  yield* act(a, 'leve');
  for (let i = 0; i < 6; i++) {
   B.push(F.add('gland', {
    x: Math.max(30, Math.min(nx - 60, a.l.x + between(-110, 110))),
    y: H - 4,
    vy: -60
   }));
   yield between(0.12, 0.4);
  }
  yield* act(a, 'tremble');
  yield* act(a, 'sesecoue');
  yield* suis(a, one(B), 1.5);
  for (const c of B) {
   c.do = 'descend';
   yield 0.2;
  }
  yield* act(a, 'soupir');
 }]]);
 scene('baie', "on", 400, () => calme() ? 1 : 0, function* (a) {
  const s = cote(a),
   b = F.add('baie', {
    x: dans(a.l.x + s * between(50, 90)),
    y: H - 4,
    vx: -s * between(4, 16),
    vy: -30
   });
  yield* suis(a, b, 3, () => b.t > 1.4 && Math.abs(b.vx) < 9);
  return { b, s };
 }, [['lancee', 1.3, function* (a, { b }) {
  yield* pres(a, b.x, 22 * a.size, 100);
  yield* cueille(a, b, 'baie');
  let c;
  a.sur = {
   envoie: () => {
    if (!a.carry) return;
    a.carry = '';
    const m = bout(a);
    c = F.add('baie', {
     x: m[0],
     y: m[1],
     vx: 0,
     vy: 146,
     bec: () => bout(a)
    });
   },
   regobe: () => {
    if (c) c.gone = true;
   },
   avale: () => {
    a.carry = '';
   }
  };
  yield* act(a, 'envoie');
  a.sur = null;
  a.carry = '';
  yield* act(a, 'fier');
  sat(a, 'faim', 0.7);
 }], ['roule', 1, function* (a, { b }) {
  for (let i = 0; i < 3; i++) {
   yield* pres(a, b.x, 22 * a.size, 120);
   const f = Math.sign(b.x - a.l.x) || 1;
   side(function* () {
    yield 0.4;
    b.vx = f * between(60, 95);
   }(), null);
   yield* act(a, 'rate');
   yield* suis(a, b, 1);
  }
  yield* act(a, 'boude');
  yield* pres(a, b.x, 22 * a.size);
  yield* cueille(a, b, 'baie');
  b.gone = true;
  yield* act(a, 'avale');
  a.carry = '';
  yield* act(a, 'joie');
  sat(a, 'faim', 0.7);
 }], ['tropgrosse', 1, function* (a, { b }) {
  yield* pres(a, b.x, 22 * a.size);
  yield* cueille(a, b, 'baie');
  yield* act(a, 'coince');
  yield* act(a, 'essouffle');
  a.sur = {
   avale: () => {
    a.carry = '';
   }
  };
  yield* act(a, 'avale');
  a.carry = '';
  yield* act(a, 'gonfle');
  yield* act(a, 'hic');
  yield 0.6;
  yield* act(a, 'hic');
  sat(a, 'faim');
 }]]);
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
 }], ['souffle', 1.3, function* (a) {
  const n = 3 + (r() * 2 | 0);
  for (let i = 0; i < n; i++) {
   yield* act(a, i ? 'inspire' : 'penche');
   if (!i) yield* act(a, 'inspire');
   let b;
   const m = bec1(a, 1, 0);
   a.sur = {
    souffle: () => {
     b = F.add('bulle', {
      do: 'gonfle',
      r: 0.8,
      R: between(5, 6 + i * 3),
      lent: 3.4,
      tenue: 1,
      src: () => {
       const q = m();
       return [q[0] + front(a) * (b?.r ?? 1), q[1] - (b?.r ?? 1)];
      },
      up: between(9, 15),
      dx: front(a) * 10,
      ph: r() * 6,
      life: between(9, 14)
     });
    }
   };
   yield* act(a, 'expire');
   if (b) b.tenue = 0;
   if (b && i === n - 1) {
    yield* suis(a, b, 4);
   } else yield 0.2;
  }
  a.sur = null;
  yield* act(a, 'fier');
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
 scene('ballon', "on", 1500, () => calme() && a0().size < 1.1 ? 0.6 : 0, function* (a) {
  const s = -cote(a),
   hi = 62 * a.size + 28,
   b = F.add('ballon', {
    x: s > 0 ? -28 : W + 28,
    y: hi + 30,
    want: hi,
    dx: s * 74,
    vx: s * 74,
    d: s,
    teinte: teinte()
   });
  fini(() => {
   b.dx = s * (20 + Math.min(54, Math.max(0, Math.abs(b.x - a.l.x) - 30) * 0.6));
  }, () => b.gone || Math.abs(b.x - a.l.x) < 26);
  const loin = Math.abs(b.x - a.l.x) - 190;
  if (loin > 0) yield loin / 74;
  yield* suis(a, b, 20, () => Math.abs(b.x - a.l.x) < 26);
  if (b.gone) return null;
  b.dx = 0;
  return { b, s, hi };
 }, [['envol', 1.2, function* (a, { b, s }) {
  suivre(a, b);
  b.want = 60 * a.size + 17;
  yield* suis(a, () => b.R.at(-1), 1.2);
  a.l.face = s > 0 ? 1 : 0;
  b.on = bec1(a);
  yield* act(a, 'tiresurfil');
  b.want = 200;
  let on = true;
  derive(a, () => s * 22 + S.wind * S.gust * 60, () => !on);
  salient(a, 1);
  yield* act(a, 'pendu');
  if (odds(0.5)) yield* act(a, 'pendu2');
  on = false;
  b.on = null;
  b.free = true;
  yield* act(a, 'atterrit');
  yield* suis(a, b, 3);
  yield* act(a, 'joie');
 }], ['pique', 1.1, function* (a, { b }) {
  b.want = 40 * a.size + 26;
  b.dx = 0;
  yield* act(a, 'penche');
  yield* suis(a, b, 1.4);
  yield* pres(a, b.x, 24);
  yield* act(a, 'guette');
  a.sur = {
   pique: () => {
    const [A, B, C] = [['#d5503f', '#ef8574'], ['#4f86c4', '#8fb8e6'], ['#e0a53a', '#f4cd7c'], ['#5fa36a', '#93cb99'], ['#c06a9c', '#e09cc2']][b.teinte];
    F.eclats(b.x, b.y, 16, [A, B], 150);
    b.gone = true;
   }
  };
  let on = true;
  fini(() => {
   const m = bout(a);
   b.x += (m[0] + front(a) * 13 - b.x) * 0.06;
   b.y += (m[1] + 6 - b.y) * 0.06;
  }, () => b.gone || !on);
  yield* act(a, 'fairecrac');
  on = false;
  b.gone = true;
  a.sur = null;
  yield* act(a, 'etourdi');
  yield* act(a, 'sesecoue');
 }], ['volley', 1.2, function* (a, { b, hi }) {
  b.want = 20;
  const n = 4 + (r() * 3 | 0);
  for (let i = 0; i < n; i++) {
   const e = w.t + 5;
   b.want = 30;
   a.hold = null;
   yield* suis(a, b, 4, () => b.y < 58 * a.size + 15);
   if (Math.abs(b.x - a.l.x) > 16) yield* hop(a, free(a, b.x) ?? a.l.x, 5);
   a.sur = {
    tete: () => {
     b.vy = 120;
     b.w = 1;
     b.vx += (b.x - a.l.x) * 1.2 + between(-14, 14);
    }
   };
   yield* act(a, 'coupdetete');
   if (b.gone) break;
  }
  a.sur = null;
  b.free = true;
  yield* act(a, 'fier');
  yield* suis(a, b, 2);
 }], ['laisse', 1, function* (a, { b, s }) {
  b.want = 74;
  yield* suis(a, () => b.R.at(-1), 1);
  b.on = () => [a.l.x, a.l.y + 5];
  b.want = 96;
  for (let i = 0; i < 3; i++) {
   const z = free(a, dans(a.l.x + (i % 2 ? -1 : 1) * s * between(60, 110), 60));
   if (z !== null) yield* Math.abs(z - a.l.x) > 20 ? run(a, z, 62) : hop(a, z);
   yield* suis(a, b, 0.9);
   if (odds(0.5)) yield* act(a, one(['fier', 'danse', 'petitchant']));
  }
  b.on = null;
  b.free = true;
  yield* act(a, 'surprend');
  yield* suis(a, b, 3);
  yield* act(a, 'soupir');
 }], ['fuse', 1.2, function* (a, { b }) {
  b.want = 40 * a.size + 26;
  yield* pres(a, b.x, 24);
  yield* act(a, 'guette');
  yield* act(a, 'toc1');
  b.do = 'fuse';
  b.gaz = 1;
  b.cap = 1;
  b.tour = 6;
  yield* act(a, 'surprend');
  yield* suis(a, b, 4, () => b.do === 'mou');
  yield* suis(a, b, 1.2);
  yield* pres(a, b.x, 23 * a.size, 120);
  yield* cueille(a, b, 'gomme');
  if (a.carry) {
   yield* act(a, 'penche');
   yield* act(a, 'crache1');
   a.carry = '';
  }
  b.descend = 1;
 }]]);
 const a0 = () => w.hero;
 scene('avion', "on", 1200, () => !w.sky.busy ? 0.7 : 0, null, [['relance', 1, function* (a) {
  const b = yield* plane(a);
  if (!b) return;
  yield* pres(a, b.x, 34);
  yield* act(a, 'guette');
  const f = Math.sign(b.x - a.l.x) || 1,
   A = aim(a, b.x - f * 7, 5, a.l.face, a.l.floor);
  a.busy = true;
  yield* cale(a, A.x, 44);
  a.hold = { lean: A.lean, ft: A.ft, fy: A.fy, gy: 1, beak: 0.6 };
  yield 0.28;
  a.hold = { lean: A.lean, ft: A.ft, fy: A.fy, gy: 1, beak: 0.08 };
  yield 0.14;
  b.do = 'porte';
  b.d = f;
  let tient = true;
  fini(() => {
   const m = bout(a);
   b.x = m[0] + f * 7;
   b.y = m[1] - 3;
   b.a = 0.25 + (a.l.p.ft ?? 0) * 0.6 - (a.l.p.lean ?? 0) * 0.8;
  }, () => !tient || b.gone);
  a.hold = { lean: -0.05, ft: 0.12, beak: 0.08 };
  yield 0.6;
  a.hold = { lean: -0.24, ft: 0.3, beak: 0.08, sq: 0.14, tail: -0.25 };
  yield 0.55;
  a.hold = { lean: 0.32, ft: 0.05, beak: 0.7, sq: -0.08, wing: 0.7 };
  yield 0.09;
  tient = false;
  b.do = '';
  b.v = 135;
  b.a = 0.4;
  b.y = Math.max(12, b.y);
  yield 0.35;
  a.hold = null;
  a.busy = false;
  yield* suis(a, b, 5, () => b.do === 'pose');
  yield* act(a, 'joie');
  b.fane = 1;
 }], ['looping', 1.2, function* (a) {
  const s = -cote(a),
   b = F.add('avion', { x: s > 0 ? W + 20 : -20, y: 60, d: -s, a: -0.2, v: 165, port: 1.05 });
  yield* suis(a, b, 8, () => b.do === 'pose' || b.boucle);
  if (!b.gone) {
   yield* suis(a, b, 5, () => b.do === 'pose');
  }
  yield* act(a, 'vrille');
  yield* act(a, 'joie');
 }], ['choc', 1.1, function* (a) {
  const s = cote(a),
   b = F.add('avion', { x: s > 0 ? W + 20 : -20, y: 90, d: -s, a: 0, v: 90 });
  yield* turn(a, a.l.x - s * 40);
  yield* soft(a, 'preenBreast');
  let ok = false;
  const c = crane(a);
  fini(() => {
   const q = c(),
    dx = q[0] - b.x;
   if (Math.abs(dx) < 220) b.y += Math.max(-1, Math.min(1, q[1] - 8 - b.y)) * 0.9;
   if (Math.abs(dx) < 15 && !ok) {
    ok = true;
    b.do = 'chute';
    b.vx = s * 50;
    b.vy = 90;
    b.tour = 8;
   }
  }, () => ok || b.gone || b.do === 'pose');
  const e = w.t + 12;
  yield () => ok || b.gone || b.do === 'pose' || w.t > e;
  if (ok) {
   yield* act(a, 'tonk');
  }
  yield* suis(a, b, 1.4);
  yield* act(a, 'menace');
  if (ok) yield* act(a, 'boude');
 }], ['pilote', 1.3, function* (a) {
  const s = cote(a),
   z = free(a, s > 0 ? LO + 30 : nx - 70),
   b = F.add('avion', { x: s > 0 ? -20 : W + 20, y: 84, d: s, a: 0, v: 76 });
  void z;
  yield* suis(a, b, 9, () => Math.abs(b.x - a.l.x) < 70 && b.y < 110);
  if (b.gone || b.do) return;
  b.do = 'porte';
  const p = { x: b.x, y: b.y + 6, v: 260 };
  let on = true;
  const l = a.l;
  b.v = 60;
  fini(() => {
   b.x += b.d * 1;
   p.x = b.x;
   p.y = b.y + 6;
  }, () => !on);
  side(function* () {
   const e = w.t + 3;
   yield () => l.mode === 'fly' && Math.hypot(l.x - b.x, l.y - b.y) < 26 || w.t > e;
   on = false;
   let vy = 0,
    k = 0;
   const e2 = w.t + 1.5;
   while (l.mode === 'fly' && w.t < e2) {
    k += 1 / 60;
    vy = -30 - 30 * k;
    b.x += b.d * 1.7;
    b.y = Math.max(20, b.y + vy / 60);
    b.a = -0.12 + 0.1 * Math.sin(k * 5);
    l.x = b.x;
    l.y = b.y + 4;
    l.vx = b.d * 100;
    l.vy = vy;
    l.face = b.d > 0 ? 1 : 0;
    l.p.fly = 0;
    l.p.wing = 0.3;
    l.p.lean = 0.1;
    yield 1 / 60;
   }
   b.do = '';
   b.v = 90;
   b.a = -0.4;
  }(), null);
  yield* fly(a, free(a, dans(a.l.x + s * 190, 60)) ?? a.l.x, 0, [p]);
  on = false;
  yield* suis(a, b, 2);
  yield* act(a, 'fier');
 }], ['basculer', 1, function* (a) {
  const b = yield* plane(a);
  if (!b) return;
  yield* pres(a, b.x, 30);
  yield* act(a, 'penche');
  for (let i = 0; i < 2; i++) {
   const f = Math.sign(b.x - a.l.x) || 1;
   side(function* () {
    yield 0.3;
    b.v = 46;
    b.d = f;
   }(), null);
   yield* act(a, 'shoot');
   yield* pres(a, b.x, 30);
  }
  b.bas = 0;
  fini(() => {
   b.bas += 0.35;
  }, () => b.bas > 14 || b.gone);
  yield 0.8;
  yield* act(a, 'bord1');
  b.gone = true;
  yield* act(a, 'hoche');
 }]]);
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
 scene('aigrettes', "on", 700, () => 1.1 * beau(4, 5, 6, 7, 8)(), null, [['souffle', 1.3, function* (a) {
  const b = yield* pousse(a);
  yield* pres(a, b.x, 26 * a.size);
  for (let i = 0; i < 2; i++) {
   yield* act(a, 'inspire');
   const f = Math.sign(b.x - a.l.x) || 1;
   a.sur = {
    souffle: () => {
     b.vb = f * 5;
     side(function* () {
      for (let k = 0; k < (i ? 11 : 5); k++) {
       F.graine(b, undefined, f * between(60, 190), between(10, 70));
       yield 0.05;
      }
     }(), null);
    }
   };
   yield* act(a, 'expire');
  }
  a.sur = null;
  salient(a, 1);
  const g = F.L.filter(q => q.k === 'aigrette');
  yield* suis(a, g[g.length >> 1] ?? b, 4);
  yield* act(a, 'joie');
  fane(b);
 }], ['eternue', 1, function* (a) {
  const b = yield* pousse(a, 26);
  yield* pres(a, b.x, 20 * a.size);
  yield* act(a, 'guette');
  const g = F.graine(b);
  if (g) {
   g.do = 'perche';
   g.sur = bec1(a, 1, 4);
  }
  yield* act(a, 'louche');
  side(function* () {
   yield 1.5;
   const f = front(a);
   if (g) {
    g.do = '';
    g.push = f * 200;
    g.lift = 60;
   }
   b.vb = f * 9;
   for (let k = 0; k < 11; k++) F.graine(b, undefined, f * between(60, 280), between(-20, 110));
  }(), null);
  yield* act(a, 'eternue');
  yield* act(a, 'essuie');
  const q = F.has('aigrette');
  if (q) yield* suis(a, q, 3);
  fane(b);
 }], ['attrape', 1.1, function* (a) {
  const b = yield* pousse(a, 60);
  b.vb = 3;
  for (let i = 0; i < 9; i++) {
   F.graine(b, undefined, between(-60, 60), between(40, 90));
   yield 0.12;
  }
  yield* suis(a, F.has('aigrette') ?? b, 2);
  for (let i = 0; i < 3; i++) {
   const g = F.L.filter(q => q.k === 'aigrette' && !q.do && q.y > 30 && q.y < 120).sort((p, q) => Math.abs(p.x - a.l.x) - Math.abs(q.x - a.l.x))[0];
   if (!g) break;
   if (yield* gobe(a, g, 'aigrette', 0.85)) {
    yield* act(a, 'fier');
    a.sur = {
     poc: () => {
      a.carry = '';
     }
    };
    yield* act(a, 'planteG');
    a.sur = null;
    a.carry = '';
    const p = F.add('pissenlit', {
     x: bout(a)[0],
     h: 0,
     H: 7,
     stade: 0,
     n: 0
    });
    yield* act(a, 'penche');
    yield* suis(a, () => F.fleur(p), 2.4);
    side(function* () {
     yield 16;
     p.do = 'fane';
    }(), null);
    break;
   }
   yield* act(a, 'penche');
  }
  fane(b);
 }], ['chapeau', 1, function* (a) {
  const s = cote(a);
  for (let i = 0; i < 8; i++) {
   F.add('aigrette', {
    x: s > 0 ? W + 10 : -10,
    y: between(60, 150),
    push: -s * between(80, 170),
    lift: 14,
    ph: r() * 6,
    life: 60,
    t: -i * 0.4
   });
  }
  yield 1;
  yield* suis(a, F.L.find(q => q.k === 'aigrette') ?? a.l, 4);
  const c = crane(a),
   g = F.L.filter(q => q.k === 'aigrette' && !q.do && q.t > 0).sort((p, q) => Math.abs(p.x - a.l.x) - Math.abs(q.x - a.l.x))[0];
  if (!g) return;
  let ok = false;
  fini(() => {
   const q = c();
   g.x += (q[0] - g.x) * 0.022;
   g.y += (q[1] + 5 - g.y) * 0.022;
   if (Math.hypot(q[0] - g.x, q[1] + 5 - g.y) < 6) {
    ok = true;
    g.do = 'perche';
    g.sur = () => {
     const q = c();
     return [q[0], q[1] + 4];
    };
   }
  }, () => ok || g.gone);
  yield venir(g, () => ok, 6);
  yield* act(a, 'fier');
  const z = free(a, dans(a.l.x - s * 60));
  if (z !== null) yield* run(a, z, 50);
  yield* act(a, 'leve');
  g.do = '';
  g.lift = 50;
  yield* act(a, 'surprend');
  yield* suis(a, g, 2);
 }]]);
 scene('plume', "on", 800, () => !w.sky.busy ? 0.8 : 0, function* (a) {
  const b = F.add('plume', {
   x: Math.max(40, Math.min(nx - 60, a.l.x + between(-40, 40))),
   y: H + 4,
   d: one([-1, 1])
  });
  return { b };
 }, [['souffle', 1.2, function* (a, { b }) {
  yield* suis(a, b, 9, () => b.y < 66 * a.size);
  const n = 3 + (r() * 2 | 0);
  b.guide = () => a.l.x + front(a) * 9;
  for (let i = 0; i < n; i++) {
   a.sur = {
    souffle: () => {
     b.lift = 88 + i * 9;
     b.vy = Math.max(b.vy, 34);
     b.push = 0;
     b.do = '';
     const m = bout(a);
     for (let k = 0; k < 3; k++) S.P.push({
      k: 'poudre',
      x: m[0],
      y: m[1] + 2,
      vx: between(-12, 12),
      vy: between(46, 80),
      t: 0,
      life: 0.45,
      s: 1
     });
    }
   };
   if (Math.abs(b.x - a.l.x) > 20) yield* hop(a, free(a, b.x) ?? a.l.x, 4);
   yield* act(a, i === n - 1 ? 'souffleenhaut' : [[0.2, { sq: 0.12, puff: 0.14, ft: 0.18, gy: -1 }], [0.1, { ft: 0.46, beak: 0.6, sq: -0.11, puff: -0.02, wing: 0.4, cue: 'souffle' }], [0.3, { beak: 0.35, wing: 0.1 }], [0.16, { beak: 0, sq: 0, puff: 0, wing: 0, ft: 0.32 }]]);
   yield* suis(a, b, 3.2, () => b.y < 58 * a.size && b.vy < 0);
  }
  b.guide = null;
  a.sur = null;
  yield* suis(a, b, 5, () => b.do === 'pose');
  yield* act(a, 'essouffle');
 }], ['equilibre', 1, function* (a, { b }) {
  yield* suis(a, b, 9, () => b.y < 58);
  b.do = 'perche';
  b.pench = 1.35;
  b.sur = bec1(a, 1, 6);
  a.hold = { ft: 0.42, gy: -1, gx: -0.5, rond: 1 };
  for (let i = 0; i < 5; i++) {
   yield between(0.5, 0.9);
   b.pench = 1.35 + (i % 2 ? 0.2 : -0.2);
   a.hold = { ft: 0.42, gy: -1, gx: -0.5, rond: 1, sway: i % 2 ? 0.07 : -0.07, wing: 0.3 };
  }
  a.hold = null;
  b.do = '';
  b.lift = 20;
  yield* act(a, 'joie');
  yield* suis(a, b, 3);
 }], ['parure', 1, function* (a, { b }) {
  yield* suis(a, b, 14, () => b.do === 'pose');
  yield* pres(a, b.x, 23 * a.size);
  yield* cueille(a, b, 'plume');
  if (!a.carry) return;
  yield* act(a, 'fier');
  const z = free(a, dans(a.l.x + cote(a) * 80));
  if (z !== null) yield* run(a, z, 52);
  yield* act(a, 'reverence');
  yield* act(a, 'danse');
  const m = bout(a);
  a.carry = '';
  const c = F.add('plume', {
   x: m[0],
   y: m[1],
   lift: 50,
   push: front(a) * 40,
   d: front(a)
  });
  yield* suis(a, c, 4);
 }]]);
 scene('chenille', "on", 900, () => 0.9 * beau(4, 5, 6, 7, 8, 9)(), function* (a) {
  const s = cote(a),
   b = F.add('chenille', {
    do: 'monte',
    x: dans(a.l.x + s * between(80, 110), 60),
    y: -12,
    d: -s
   });
  b.fin = dans(b.x - s * 260, 40);
  yield* turn(a, b.x);
  yield* suis(a, b, 5);
  return { b, s };
 }, [['cocon', 1.5, function* (a, { b }) {
  b.stop = 1;
  b.leve = 1;
  yield 0.8;
  b.leve = 0;
  b.do = 'cocon';
  yield* suis(a, b, 4);
  yield* act(a, 'penche');
  yield* pres(a, b.x, 32);
  yield* act(a, 'guette');
  b.do = 'fini';
  b.cocon = 1;
  yield* act(a, 'baille');
  yield* act(a, 'piquenez');
  b.bouge = 1;
  yield* turn(a, b.x);
  yield* act(a, 'surprend');
  b.fente = 1;
  yield 0.9;
  b.bouge = 0;
  b.vide = 1;
  const t = add({
   k: 'papillon',
   x: b.x,
   y: 14,
   tx: a.l.x,
   ty: a.l.floor + 60,
   tint: r() * 3 | 0
  });
  yield* suis(a, t, 3);
  t.on = a;
  yield 1;
  yield* act(a, 'louche');
  t.on = null;
  t.tx = a.l.x > W / 2 ? -60 : W + 60;
  t.ty = H * 0.8;
  yield* suis(a, t, 4);
  yield* act(a, 'joie');
  fini(() => {
   b.bas = (b.bas ?? 0) + 0.2;
   if (b.bas > 12) b.gone = true;
  }, () => b.gone);
 }], ['boule', 1, function* (a, { b }) {
  yield* pres(a, b.x, 25 * a.size);
  b.stop = 1;
  a.aim = b;
  a.sur = {
   toc() {
    b.do = 'boule';
    b.until = b.t + 6;
   }
  };
  yield* act(a, 'toc1');
  a.aim = null;
  a.sur = null;
  b.stop = 0;
  if (b.do !== 'boule') {
   b.do = 'boule';
   b.until = b.t + 6;
  }
  yield* act(a, 'surprend');
  yield* act(a, 'penche');
  yield* suis(a, b, 6, () => b.do === 'marche');
  b.vif = 1.6;
  yield* act(a, 'surprend');
  yield* suis(a, b, 4);
 }], ['repas', 1, function* (a, { b }) {
  yield* pres(a, b.x, 23 * a.size);
  b.stop = 1;
  b.leve = 1;
  yield 0.5;
  yield* cueille(a, b, 'chenille');
  if (a.carry) yield* mange(a);
 }], ['imite', 1, function* (a, { b }) {
  yield* turn(a, a.l.x + b.d * 40);
  for (let i = 0; i < 4; i++) {
   if (free(a, a.l.x + b.d * 10) !== null && a.l.x + b.d * 12 > LO && a.l.x + b.d * 12 < HI) {
    yield* act(a, 'arpente');
    yield* hop(a, a.l.x + b.d * 10, 2);
   }
  }
  yield* suis(a, b, 3);
  yield* act(a, 'joie');
 }]]);
 scene('libellule', "on", 700, () => 0.9 * beau(5, 6, 7, 8, 9)() * (w.sky.wet > 0.1 ? 2.5 : 1), function* (a) {
  const s = cote(a),
   b = F.add('libellule', {
    x: s > 0 ? W + 16 : -16,
    y: 90,
    d: -s,
    cx: () => a.l.x
   });
  yield* suis(a, b, 4);
  return { b };
 }, [['bec', 1.2, function* (a, { b }) {
  const m = bec1(a, 1, 2);
  b.do = 'perche';
  b.sur = m;
  b.calme = 1;
  b.d = -front(a);
  a.hold = { rond: 1, gx: -1, gy: -0.4 };
  yield 2.4;
  a.hold = null;
  yield* act(a, 'louche');
  b.do = 'part';
  b.d = one([-1, 1]);
  yield* act(a, 'penche');
  yield* suis(a, b, 1.6);
 }], ['chasse', 1.2, function* (a, { b }) {
  for (let i = 0; i < 3 && !b.gone; i++) {
   yield* gobe(a, b, 'insecte', 0, 1.8);
   b.do = '';
   b.next = 0;
   yield* suis(a, b, 1.2);
  }
  b.do = 'part';
  yield* act(a, 'essouffle');
  yield* act(a, 'boude');
 }], ['tournis', 1, function* (a, { b }) {
  let k = 0,
   on = true;
  b.next = 1e9;
  fini(() => {
   k += 1 / 60;
   b.next = 1e9;
   b.tx = a.l.x + Math.cos(k * 3) * 58;
   b.ty = a.l.floor + 42 + Math.sin(k * 3) * 20;
  }, () => !on || b.gone);
  yield* suis(a, b, 7);
  on = false;
  b.do = 'part';
  yield* act(a, 'etourdi');
  yield* act(a, 'sesecoue');
 }]]);
 scene('champignon', "on", 1000, () => calme() ? (w.sky.wet > 0.1 ? 3 : 0.3) * saison(9, 10, 11, 5) : 0, null, [['dessous', 1.2, function* (a) {
  const f = front(a),
   b = F.add('champignon', { x: a.l.x + f * 32 * a.size, lent: 5 });
  if (b.x < 30 || b.x > nx - 50) b.x = a.l.x - f * 32 * a.size;
  yield* turn(a, b.x);
  yield* suis(a, () => [b.x, 20 * (b.g ?? 0)], 4);
  yield* act(a, 'surprend');
  yield* act(a, 'toc1');
  b.w = 1;
  yield 0.6;
  yield* act(a, 'penche');
  b.do = 'fane';
  yield* act(a, 'reverence');
 }], ['pousse', 1.2, function* (a) {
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
 }], ['rond', 1, function* (a) {
  const B = [];
  for (let i = 0; i < 5; i++) {
   const x = dans(a.l.x + (i - 2) * 46 + between(-6, 6), 40);
   if (Math.abs(x - a.l.x) < 20) continue;
   B.push(F.add('champignon', {
    x,
    lent: between(3, 6),
    t: 0
   }));
   yield 0.5;
  }
  yield* suis(a, () => [B[0].x, 14], 2);
  yield* suis(a, () => [B.at(-1).x, 14], 2);
  yield* act(a, 'danse');
  yield* act(a, 'vrille');
  for (const b of B) {
   b.do = 'fane';
   yield 0.25;
  }
  yield* act(a, 'penche');
 }]]);
 scene('rapace', "on", 1300, () => day() && !w.sky.busy ? 0.6 : 0, function* (a) {
  const s = one([-1, 1]),
   b = F.add('rapace', { x: s > 0 ? -40 : W + 40, y: H - 38, d: s });
  yield 1.2;
  yield* turn(a, b.x);
  return { b };
 }, [['cachette', 1.2, function* (a, { b }) {
  yield* act(a, 'fige');
  a.busy = true;
  a.cacheT = 33 * a.size;
  yield () => Math.abs(b.x - a.l.x) < 40 || b.gone;
  a.cacheT = 24 * a.size;
  yield 1.2;
  a.cacheT = 34 * a.size;
  yield () => b.gone || Math.abs(b.x - a.l.x) > 200;
  a.cacheT = 22 * a.size;
  a.l.face = 1 - a.l.face;
  yield 1.4;
  a.cacheT = 0;
  a.busy = false;
  yield 0.6;
  yield* act(a, 'soupir');
 }], ['statue', 1, function* (a, { b }) {
  a.hold = { sq: -0.12, puff: -0.04, ft: 0.4, lid: 0.55, tail: -0.3 };
  yield () => b.gone || Math.abs(b.x - a.l.x) > 160 && b.t > 9;
  a.hold = null;
  yield* act(a, 'frisson1');
  yield* act(a, 'soupir');
 }], ['brave', 0.9, function* (a, { b }) {
  yield* act(a, 'alarme');
  b.v = 60;
  yield* suis(a, b, 3);
  yield* act(a, 'gonfle');
  yield* act(a, 'face');
  yield* suis(a, b, 5);
  yield* act(a, 'fier');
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
 }], ['constellation', 1.3, function* (a, { B }) {
  const cx = Math.max(90, Math.min(W - 90, a.l.x + cote(a) * 100)),
   M = B.length < 11 ? [[50, 4], [34, 17], [2, 38], [-8, 12], [-48, 20], [-14, -8], [26, -8]] : [[52, 5], [36, 17], [22, 11], [2, 40], [-8, 12], [-50, 22], [-42, 6], [-12, -9], [18, -11], [36, -4], [35, 8]],
   n = Math.min(M.length, 10);
  B.forEach((b, i) => {
   const q = M[i % M.length];
   b.sur = () => [cx + q[0], 98 + q[1]];
   b.colle = 1;
   if (i < n) b.lien = null;
   b.life += 12;
  });
  yield* suis(a, () => [cx, 98], 5);
  for (let i = 0; i < Math.min(B.length, 10); i++) {
   B[i].lien = B[(i + 1) % Math.min(B.length, 10)];
   yield 0.12;
  }
  yield* act(a, 'surprend');
  yield* suis(a, () => [cx, 98], 3);
  yield* act(a, 'reverence');
  for (const b of B) {
   b.colle = 0;
   b.sur = null;
   b.lien = null;
  }
  yield* act(a, 'petitchant');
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
 }], ['tombee', 1.1, function* (a) {
  const s = cote(a),
   b = F.add('astre', { x: a.l.x - s * 60, y: H + 4, vx: s * 95, vy: -20 });
  b.vx = s * between(80, 96);
  yield* suis(a, b, 5, () => b.pose);
  yield* pres(a, b.x, 34);
  yield* act(a, 'guette');
  yield* act(a, 'toc1');
  b.vx = front(a) * 12;
  yield* act(a, 'penche');
  yield* act(a, 'petitchant');
  b.monte = b.t;
  yield* suis(a, b, 4);
  yield* act(a, 'reverence');
 }]]);
 scene('migration', "on", 900, () => day() && calme() ? 1.4 * saison(2, 3, 9, 10, 11) : 0, function* (a) {
  const s = one([-1, 1]),
   b = F.add('migration', { x: s > 0 ? -20 : W + 20, y: H - 46, d: s, n: W < 480 ? 9 : 13 });
  yield 2;
  yield* suis(a, () => [b.x, b.y], 4);
  return { b, s };
 }, [['appel', 1, function* (a, { b }) {
  yield* act(a, 'petitchant');
  yield* suis(a, () => [b.x, b.y], 4);
  yield* act(a, 'bat');
  yield* suis(a, () => [b.x, b.y], 4);
  yield* act(a, 'soupir');
 }], ['traine', 1.2, function* (a, { b, s }) {
  const q = b.B?.reduce((m, q) => q.r > m.r ? q : m);
  if (q) {
   q.tard = 110;
   q.x -= s * 110;
  }
  yield* suis(a, () => q ? [q.x, q.y] : [b.x, b.y], 6);
  yield* act(a, 'bat');
  yield* suis(a, () => q ? [q.x, q.y] : [b.x, b.y], 5);
  yield* act(a, 'joie');
 }], ['partavec', 1.2, function* (a, { b, s }) {
  yield* act(a, 'bat');
  yield* act(a, 'ramasse');
  const p = [0.3, 0.6, 0.75].map((f, i) => ({ x: a.l.x + s * 60 * i, y: H - 70 + i * 8, v: 150, far: f }));
  fini(() => {
   p[1].x = b.x - s * 60;
   p[2].x = b.x - s * 95;
   p[1].y = b.y - 34;
   p[2].y = b.y - 30;
  }, () => here(a) || b.gone || b.t > 40);
  const z = free(a, dans(a.l.x)) ?? a.l.x;
  yield* fly(a, z, 0, p);
  yield* act(a, 'essouffle');
  yield* suis(a, () => [b.x, b.y], 3);
  yield* act(a, 'soupir');
 }], ['plume', 1, function* (a, { b }) {
  const q = b.B?.[2];
  if (!q) return;
  const c = F.add('plume', {
   x: Math.max(30, Math.min(W - 40, q.x)),
   y: q.y,
   d: 1
  });
  yield* suis(a, c, 16, () => c.do === 'pose' || c.y < 50);
  yield* pres(a, c.x, 23 * a.size);
  yield* suis(a, c, 5, () => c.do === 'pose');
  yield* cueille(a, c, 'plume');
  yield* act(a, 'fier');
  a.carry = '';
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
 objets(X, { ...h, w, G, scene, histoire, suis, fini, bec1, cote, front, dans, pres, calme, cale });
 const suite = plus(X, { ...h, w, lines: w.lines, scene, histoire, suis, fini, crane, bec1, cote, front, dans, pres, calme, saison, libre, neige, mange });
 const H1 = { ...h, w, scene, histoire, suis, fini, crane, bec1, cote, front, dans, pres, calme, saison, cale, cueille, gobe, mange, libre, vivant, ...suite },
  outils = inventions(X, H1);
 Object.assign(H1, outils);
 Object.assign(H1, amis(X, H1));
 fete(X, H1);
 corps(X, H1);
 return X;
}
