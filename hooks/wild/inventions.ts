// @ts-nocheck: number work on small records, written by a script from the workbench where the bird's life is made.
import { G } from "./gestures";
import { bandes } from "./beasts";
const TAU = Math.PI * 2,
 vers = (v, c, k) => v + (c - v) * Math.min(1, k);
Object.assign(G, {
 tremblote: () => [[0.1, { rond: 1, trem: 1, sq: -0.06, wing: 0.3 }], [0.5, { ft: 0.2 }], [0.14, { turn: 0.9 }], [0.12, { turn: -0.6 }], [0.12, { turn: 0.9 }], [0.12, { turn: -0.6 }], [0.3, { turn: 0, crest: 1 }], [0.2, { trem: 0.4, wing: 0 }]],
 repu: () => [[0.5, { puff: 0.2, sq: 0.1, lid: 0.6 }], [1.2, { ft: 0.2, sway: 0.05 }], [0.2, { beak: 0.5, ft: 0.26 }], [0.2, { beak: 0, rond: 1, lid: 0 }], [0.6, { turn: 0.8 }], [0.8, { lid: 0.7, turn: 0, rond: 0, ft: 0 }], [0.4, { puff: 0.06, sq: 0, lid: 0, sway: 0 }]],
 epoustoufle: () => [[0.2, { rond: 1, ft: 0.42, gy: -1, sq: -0.06 }], [0.9, { beak: 0.45 }], [0.4, { wing: 0.5 }], [0.9, { wing: 0, crest: 1 }], [0.4, { beak: 0, ft: 0.1, gy: 0, rond: 0 }]]
});
const POMMES = new Map();
function pomme(g, d) {
 const id = g * 4 + d;
 let v = POMMES.get(id);
 if (v) return v;
 const C = [],
  P = [99, 9, 13, 16.5],
  mord = (k, y) => k ? 20.5 - P[k] * (1 - ((y + 19) / 18) ** 2 * 0.62) + 1.7 * Math.sin(y * 1.05 + k) : 99;
 for (let y = -38; y < 0; y++) for (let x = -20; x < 20; x++) {
  const u = x + 0.5,
   z = y + 0.5;
  if ((u / 19.5) ** 2 + ((z + 18.5) / 18.5) ** 2 > 1 || Math.abs(u) < 5 && y < -35 || Math.abs(u) < 3 && y > -2) continue;
  const R = mord(d, z),
   L = mord(g, z);
  if (u > R || -u > L) continue;
  const chair = d && u > R - 6 || g && -u > L - 6,
   pep = g > 1 && d > 1 && Math.abs(z + 19) < 2.6 && Math.abs(Math.abs(u) - 1.5) < 1;
  C.push([x, y, pep ? '#5b3a22' : chair ? d && u > R - 1.4 || g && -u > L - 1.4 ? '#fbf3d6' : '#efe0b2' : (u + 8) ** 2 + (z + 26) ** 2 < 16 ? '#f08c78' : z > -8 || u > 13 ? '#a8322f' : '#cf4a3d']);
 }
 v = bandes(C);
 POMMES.set(id, v);
 return v;
}
export function inventions(X, h) {
 const { w, F, S, r, between, odds, one, act, turn, hop, run, fly, to, free, taken, here, side, note, sat, W, H, LO, HI, nx, bout, reach, aim, cale, cueille, play, night, day } = h;
 const { scene, varie, suis, fini, crane, bec1, cote, front, dans, pres, calme, saison, bouffee } = h,
  { STEP, DRAW, BACK, DROIT, LIBRE, trait } = F.kit,
  kill = b => {
   b.gone = true;
  };
 const pose = (a, x) => free(a, dans(x)),
  attend = (ok, s = 8) => {
   const e = w.t + s;
   return () => ok() || w.t > e;
  };
 w.sons = [];
 const son = (f, o = {}) => {
  if (w.sons.length < 12) w.sons.push({ f, ...o });
 };
 const mene = (a, P, ok) => {
  a.floor = Math.max(0.01, P()[1]);
  fini(() => {
   const [x, y] = P();
   a.l.x = a.l.home = a.goal = Math.max(LO - 8, Math.min(HI + 8, x));
   a.floor = a.l.floor = Math.max(0.01, y);
  }, () => ok() || !here(a));
 };
 function* tombe(a, vx = 0) {
  let y = a.l.floor,
   v = 0;
  const e = w.t + 2;
  while (here(a) && y > 0 && w.t < e) {
   v += 620 / 60;
   y = Math.max(0, y - v / 60);
   const x = a.l.x + vx / 60;
   if (x > LO && x < HI) a.l.x = a.l.home = a.goal = x;
   a.floor = a.l.floor = y;
   yield 1 / 60;
  }
  a.floor = null;
  a.l.floor = 0;
  a.l.v.sq = 1.1;
  F.eclats(a.l.x, 1, 4, '#8f8d85', 40);
 }
 function* bond(a, x, y, T = 0.42, haut = 12) {
  const x0 = a.l.x,
   y0 = a.l.floor,
   f = x === x0 ? a.l.face : x > x0 ? 1 : 0;
  a.l.face = f;
  a.busy = true;
  a.hold = { sq: 0.18, lean: 0.12, tail: -0.2 };
  yield 0.12;
  a.hold = { sq: -0.07, wing: 0.75, lean: 0.12 };
  let t = 0;
  while (t < T && here(a)) {
   t += 1 / 60;
   const u = Math.min(1, t / T);
   a.l.x = a.l.home = a.goal = x0 + (x - x0) * u;
   a.floor = a.l.floor = Math.max(0.01, y0 + (y - y0) * u + haut * 4 * u * (1 - u));
   yield 1 / 60;
  }
  a.hold = null;
  a.busy = false;
  a.l.to.wing = a.l.to.sq = a.l.to.lean = a.l.to.tail = 0;
  a.l.v.sq = 0.9;
  if (y <= 0.01) {
   a.floor = null;
   a.l.floor = 0;
  }
 }
 function* descend(a, x) {
  a.hold = null;
  yield* fly(a, pose(a, x) ?? a.l.x);
 }
 STEP.verlong = () => {};
 DRAW.verlong = b => {
  const p = b.p(),
   q = b.q(),
   out = [],
   n = 4,
   m = Math.max(0, 6 - Math.hypot(q[0] - p[0], q[1] - p[1]) * 0.2);
  let u0 = [0, 0];
  b.x = p[0];
  b.y = p[1];
  for (let i = 1; i <= n; i++) {
   const u = i / n,
    z = [Math.round((q[0] - p[0]) * u * 2), Math.round((p[1] - q[1]) * u * 2 + Math.sin(u * Math.PI) * m * 2)];
   trait(u0[0], u0[1], z[0], z[1], 3, i % 2 ? '#d08a7a' : '#e09a8a', out);
   u0 = z;
  }
  return out;
 };
 DROIT.add('verlong');
 LIBRE.add('verlong');
 STEP.pomme = (b, dt) => {
  if (b.do === 'fane') {
   b.bas = (b.bas ?? 0) + dt * 13;
   if (b.bas > 24) kill(b);
   return;
  }
  if (!b.tenue) {
   b.vy -= 640 * dt;
   b.y += b.vy * dt;
   b.x += b.vx * dt;
   if (b.y <= 0) {
    b.y = 0;
    if (b.vy < -60) {
     b.vy *= -0.36;
     b.sq = 0.8;
    } else b.vy = 0;
    b.vx *= 1 - dt * 1.3;
   }
   const q = b.on1;
   if (q && !b.hit && here(q) && Math.abs(q.l.x - b.x) < 14 && b.vy < 0 && b.y < 45 * q.size) {
    b.hit = 1;
    b.vy = 150;
    b.vx = b.cote1 * 62;
    b.touche?.();
   }
   if (Math.abs(b.vx) < 4) b.vx = 0;
  }
  b.a = b.vx || b.tenue ? (b.a ?? 0) + b.vx * dt / 9.5 : vers(b.a ?? 0, Math.round((b.a ?? 0) / TAU) * TAU, dt * 4);
  if (b.x < 14 && b.vx < 0 || b.x > W - 14 && b.vx > 0) b.vx *= -0.5;
  b.sq = (b.sq ?? 0) * (1 - dt * 6);
  b.trem = (b.trem ?? 0) * (1 - dt * 7);
  b.v1 = vers(b.v1 ?? 0, b.ver ?? 0, dt * 5);
 };
 DRAW.pomme = b => {
  const q = Math.round(Math.sin(b.t * 50) * 2 * (b.trem ?? 0)),
   a = b.a ?? 0,
   out = pomme(b.g ?? 0, b.dr ?? 0).map(p => [p[0] + q, ...p.slice(1)]),
   P = (R, k) => [Math.round(Math.sin(a + k) * R) + q, Math.round(-19 - Math.cos(a + k) * R)],
   p = P(16, 0),
   t = P(24, 0.08),
   l = P(23, 0.4);
  trait(p[0], p[1], t[0], t[1], 2, '#6b4a2e', out);
  out.push([l[0] - 3, l[1] - 2, 7, 3, '#7fa653'], [l[0] - 1, l[1] - 3, 5, 1, '#a0c472']);
  if (b.v1 > 0.05) {
   const s = b.cv,
    n = b.v1,
    x0 = s * 5,
    bx = Math.round(s * (5 + 12 * n)) + q,
    y = Math.round(-20 - 8 * n + Math.sin(b.t * 3) * 1.5);
   out.push([Math.min(x0, bx), -20, Math.abs(bx - x0) + 2, 4, '#b9cf6a']);
   trait(bx, -18, bx + Math.round(Math.sin(b.t * 2.2) * 2), y, 4, '#cfe084', out);
   const hx = bx + Math.round(Math.sin(b.t * 2.2) * 2);
   out.push([hx - 1, y - 4, 6, 6, '#d9e893'], [hx + (s > 0 ? 3 : 0), y - 2, 1, 2, '#2b211c'], [hx + (s > 0 ? 1 : 2), y - 2, 1, 2, '#2b211c']);
  }
  return out;
 };
 DROIT.add('pomme');
 function* mord(a, b, k) {
  const f = a.l.face,
   s = f ? 1 : -1,
   A = aim(a, b.x - s * Math.max(2, 9 - k * 3), 10, f, 0);
  a.busy = true;
  a.hold = { lean: A.lean - 0.22, ft: A.ft + 0.14, sq: 0.07, gy: 1, beak: 0.3, tail: -0.15 };
  yield* cale(a, A.x, 46);
  yield 0.14;
  a.hold = { lean: A.lean, ft: A.ft, fy: A.fy, gy: 1, beak: 0.7 };
  yield 0.11;
  a.hold = { lean: A.lean + 0.03, ft: A.ft, fy: A.fy, gy: 1, beak: 0 };
  b.trem = 1;
  if (s > 0) b.g = k;else b.dr = k;
  F.eclats(b.x - s * 10, 10, 6, ['#efe0b2', '#fbf3d6', '#cf4a3d'], 60);
  yield 0.12;
  a.hold = null;
  a.busy = false;
  yield* act(a, [[0.18, { ft: 0.2, lean: 0 }], ...Array.from({ length: 3 }, () => [[0.12, { beak: 0.28, sq: 0.02 }], [0.12, { beak: 0, sq: 0 }]]).flat(), [0.12, { ft: 0 }]]);
 }
 scene('pomme', "on", 800, () => calme() ? saison(8, 9, 10, 11) : 0, function* (a) {
  const s = cote(a);
  return {
   s,
   b: F.add('pomme', {
    x: a.l.x + s * between(48, 60),
    y: H + 10,
    vx: 0,
    vy: -60
   })
  };
 }, [['croque', 1.4, function* (a, { b }) {
  yield* suis(a, b, 3, () => b.y === 0 && b.vy === 0);
  yield* act(a, 'surprend');
  yield* pres(a, b.x, 33);
  for (let k = 1; k < 4; k++) yield* mord(a, b, k);
  const s = Math.sign(b.x - a.l.x),
   z = pose(a, b.x + s * 34);
  if (z !== null) {
   yield* fly(a, z, 0, [{ x: b.x, y: 50, v: 150 }]);
   yield* turn(a, b.x);
  }
  for (let k = 1; k < 4; k++) yield* mord(a, b, k);
  sat(a, 'faim', 1);
  yield* act(a, 'repu');
  b.do = 'fane';
  yield* act(a, 'piquenez');
 }], ['habitant', 1.4, function* (a, { b }) {
  yield* suis(a, b, 3, () => b.y === 0 && b.vy === 0);
  yield* pres(a, b.x, 33);
  yield* mord(a, b, 1);
  yield* mord(a, b, 2);
  b.cv = a.l.x > b.x ? 1 : -1;
  a.hold = { lean: 0.2, gy: 1, ft: -0.15 };
  yield 0.4;
  b.ver = 1;
  b.trem = 0.4;
  yield 0.35;
  a.hold = null;
  yield* act(a, 'sursaut');
  yield* act(a, 'penche');
  b.ver = 0.55;
  yield 0.5;
  b.ver = 1;
  yield* act(a, 'louche');
  if (odds(0.5)) {
   yield* pres(a, b.x, 36);
   a.hold = { sq: 0.12, lean: 0.14, rond: 1 };
   yield 0.7;
   b.ver = 0;
   a.hold = null;
   yield* act(a, 'toc1');
   yield 0.7;
   b.cv = -b.cv;
   b.ver = 1;
   yield 0.4;
   yield* act(a, 'surprend');
   yield* act(a, 'boude');
  } else {
   yield* act(a, 'reverence');
   b.ver = 0.5;
   yield 0.4;
   b.ver = 1;
   yield* act(a, 'recule' + (a.l.face ? 'G' : 'D'));
   yield* act(a, 'soupir');
  }
  b.ver = 0;
  yield 0.6;
  b.do = 'fane';
 }], ['newton', 1.3, function* (a, { b, s }) {
  b.x = a.l.x + s * 2;
  b.y = H + 30;
  b.on1 = a;
  b.cote1 = s;
  yield* act(a, 'toilette');
  yield attend(() => b.hit || b.y === 0, 4);
  if (b.hit) {
   a.l.v.sq = 1.6;
   yield* act(a, 'tonk');
  }
  yield* turn(a, b.x);
  yield* act(a, 'surprend');
  a.hold = { ft: 0.42, gy: -1, rond: 1 };
  yield 0.9;
  a.hold = { ft: -0.2, gy: 1 };
  yield 0.6;
  a.hold = { ft: 0.42, gy: -1, turn: 0.4 };
  yield 0.8;
  a.hold = null;
  yield* act(a, 'epoustoufle');
  yield* pres(a, b.x, 33);
  b.tenue = 1;
  yield* bond(a, b.x, 18, 0.45, 12);
  let on = true;
  mene(a, () => [b.x, 18], () => !on);
  yield* act(a, 'fier');
  a.hold = { marche: 1, wing: 0.5, sway: 0.05 };
  for (let k = 0; k < 40; k++) {
   const v = Math.sin(k / 5) * 34;
   b.vx = v;
   b.x = dans(b.x + v * 0.05, 30);
   yield 0.05;
  }
  b.vx = 0;
  on = false;
  a.hold = null;
  yield* tombe(a, -s * 20);
  yield* act(a, 'culbute');
  b.tenue = 0;
  b.do = 'fane';
  yield* act(a, 'hoche');
 }]]);
 const DORT = { lid: 1, puff: 0.14, fy: 3, ft: -0.08 };
 const seul = a => w.actors.length < 2 && a.floor === null;
 function* surplace(a) {
  yield* act(a, 'baille');
  a.busy = true;
  a.hold = DORT;
  yield between(4, 7);
  a.hold = null;
  a.busy = false;
  sat(a, 'fatigue', 0.6);
 }
 varie('dort', [['emporte', 1.6, function* (a) {
  if (!seul(a)) return yield* surplace(a);
  yield* act(a, 'baille');
  a.busy = true;
  a.hold = DORT;
  yield 1.4;
  let b;
  b = F.add('bulle', {
   do: 'gonfle',
   x: a.l.x,
   y0: 30,
   y: 30,
   r: 1,
   R: 15,
   lent: 0.55,
   tenue: 1,
   up: 0,
   ph: 0,
   life: 90,
   src: () => {
    const q = bec1(a, 1, 0)();
    return [q[0] + front(a) * (b?.r ?? 1) * 0.56, q[1] + (b?.r ?? 1) * 0.74];
   }
  });
  yield 3.6;
  let y = 0.01,
   v = 0,
   t = 0,
   on = true;
  const x0 = a.l.x,
   s = cote(a),
   haut = Math.min(H - 100, H * 0.42);
  mene(a, () => {
   t += 1 / 60;
   v = vers(v, y < haut ? 20 : 0, 0.02);
   y += v / 60;
   return [Math.max(LO, Math.min(HI, x0 + s * Math.min(70, t * 9) + Math.sin(t * 1.1) * 5)), y + Math.sin(t * 1.7) * 2];
  }, () => !on);
  const e = w.t + 11;
  while (w.t < e && here(a)) {
   a.hold = {
    ...DORT,
    sway: Math.sin(t * 1.3) * 0.12,
    ft: 0.12,
    pend: 1
   };
   yield 0.05;
  }
  b.do = '';
  b.pop = true;
  on = false;
  a.hold = { rond: 1, wing: 0, lid: 0, ft: 0 };
  yield 0.32;
  a.hold = { rond: 1, wing: 1, beak: 0.6 };
  yield* tombe(a);
  a.hold = null;
  a.busy = false;
  yield* act(a, 'tonk');
  yield* act(a, 'penche');
  yield* act(a, 'baille');
  sat(a, 'fatigue', 0.6);
 }], ['somnambule', 1.4, function* (a) {
  if (!seul(a)) return yield* surplace(a);
  yield* act(a, 'baille');
  a.busy = true;
  a.hold = DORT;
  yield 1.8;
  const s = cote(a),
   l = a.l,
   bute = s > 0 ? HI - 2 : LO + 2;
  l.face = s > 0 ? 1 : 0;
  let k = 0;
  const va = function* (x, v) {
   while (here(a) && Math.abs(x - l.x) > 1) {
    const q = l.x + Math.sign(x - l.x) * v / 60;
    if (taken(a, q, 0)) break;
    l.x = l.home = a.goal = q;
    k++;
    a.hold = {
     lid: 1,
     marche: 0.8,
     puff: 0.08,
     sway: Math.sin(k / 26) * 0.09,
     ft: 0.1,
     wing: 0.12,
     lean: 0.04
    };
    yield 1 / 60;
   }
  };
  const x1 = Math.abs(bute - l.x) > 200 ? l.x + s * 200 : bute;
  yield* va(x1, 30);
  a.hold = { lid: 1, ft: -0.1, sway: 0.14 * s, puff: 0.08 };
  yield 0.7;
  a.hold = { lid: 1, sway: -0.1 * s, puff: 0.08 };
  yield 0.7;
  l.face = 1 - l.face;
  yield* va(l.x - s * 90, 30);
  a.hold = { ...DORT, sq: 0.06 };
  yield 1.6;
  a.hold = null;
  a.busy = false;
  yield* act(a, 'sursaut');
  yield* act(a, 'guette');
  yield* act(a, 'penche');
  sat(a, 'fatigue', 0.5);
 }], ['ronfle', 1.5, function* (a) {
  yield* act(a, 'baille');
  a.busy = true;
  a.hold = DORT;
  const f = front(a),
   b = F.add('plume', {
    x: a.l.x + f * 18,
    y: Math.min(H, 150),
    d: f,
    a: 0
   });
  let u = 0,
   on = true;
  b.do = 'perche';
  let y = b.y;
  const B = bec1(a, 0, 0);
  b.pench = 0;
  b.sur = () => {
   const m = B();
   y += (m[1] + 7 + 20 * u - y) * 0.045;
   b.pench = Math.sin(w.t * 2.4) * 0.35;
   return [m[0] + f * (7 + Math.sin(w.t * 1.6) * 3), y];
  };
  yield 2;
  for (let i = 0; i < 6 && here(a); i++) {
   u = 0;
   a.hold = { ...DORT, puff: 0.24, sq: -0.05, ft: 0.02, beak: 0.12 };
   yield 1.05;
   u = 1;
   a.hold = { ...DORT, puff: 0.08, sq: 0.05, ft: -0.06, beak: 0.4 + i * 0.05 };
   for (let k = 0; k < 3; k++) {
    const m = bout(a);
    S.P.push({
     k: 'poudre',
     x: m[0],
     y: m[1] + 1,
     vx: f * between(10, 26),
     vy: between(20, 44),
     t: 0,
     life: 0.4,
     s: 1
    });
   }
   yield 1;
  }
  on = false;
  void on;
  u = -0.35;
  a.hold = { ...DORT, puff: 0.26, sq: -0.07, beak: 0.5 };
  yield 1;
  b.do = '';
  b.lift = 95;
  b.push = f * 60;
  a.hold = null;
  a.busy = false;
  yield* act(a, 'eternue');
  yield* act(a, 'surprend');
  yield* suis(a, b, 3);
  sat(a, 'fatigue', 0.6);
 }]], 1);
 return { pose, attend, mene, tombe, bond, descend, son };
}
