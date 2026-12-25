// @ts-nocheck: number work on small records, written by a script from the workbench where the bird's life is made.
import { tone } from "./weather";
import { LEAVES, PETALS } from "./weather";
import { G } from "./gestures";
const TAU = Math.PI * 2,
 vers = (v, c, k) => v + (c - v) * Math.min(1, k),
 mele = (p, q, u) => '#' + [1, 3, 5].map(i => Math.round(parseInt(p.slice(i, i + 2), 16) * (1 - u) + parseInt(q.slice(i, i + 2), 16) * u).toString(16).padStart(2, '0')).join('');
const TOUCHES = ['#e2695a', '#e79a4b', '#e6cb58', '#7fbd72', '#58b3a8', '#5f93d0', '#9a7fd0'],
 GAMME = [523.25, 587.33, 659.25, 698.46, 783.99, 880, 987.77];
const FEUX = [['#ffc65c', '#ff8a3d'], ['#ff7d7d', '#ffd0a8'], ['#7fd4ff', '#e6fbff'], ['#b7f27a', '#fff2a0'], ['#e7a2ff', '#ff8fc4'], ['#fff0b4', '#ffb84d']];
Object.assign(G, {
 secouefort: () => [[0.3, { sq: 0.16, puff: 0.2, lid: 1 }], [0.7, { shk: 1.3, sq: 0.05, wing: 0.7 }], [0.2, { shk: 0, wing: 0.2, puff: 0.08 }], [0.3, { lid: 0, wing: 0, sq: 0, puff: 0 }]]
});
export function fete(X, h) {
 const { w, F, S, r, between, odds, one, act, turn, hop, run, fly, to, here, side, note, sat, W, H, LO, HI, nx, night, bout } = h;
 const { scene, histoire, suis, fini, cote, front, dans, pres, calme, pose, attend, mene, bond, descend, son, bouffee, bec1, crane, libre } = h,
  { STEP, DRAW, BACK, DROIT, LIBRE } = F.kit,
  kill = b => {
   b.gone = true;
  };
 const LT = W < 480 ? 27 : 25,
  X1 = (b, i) => b.x + (i - (b.K.length - 1) / 2) * LT,
  HAUT = 9;
 STEP.piano = (b, dt) => {
  const a = b.on;
  b.u = vers(b.u ?? 0, b.do === 'part' ? 0 : 1, dt * (b.do === 'part' ? 4 : 3));
  if (b.do === 'part' && b.u < 0.03) kill(b);
  b.sec = (b.sec ?? 0) * (1 - dt * 6);
  b.K.forEach((k, i) => {
   const x = X1(b, i),
    sur = a && here(a) && b.jeu && a.l.floor < 13 && (a.l.p.lift ?? 0) < 1.2 && Math.abs(a.l.x - x) < LT / 2 || k.main > w.t || b.chat && !b.chat.gone && b.chat.y < 10.5 && b.chat.y > 7 && Math.abs(b.chat.x - x) < LT * 0.9;
   if (sur && !k.sur) b.joue(i);
   k.sur = sur;
   k.d = vers(k.d ?? 0, sur ? 1 : 0, dt * 24);
   k.lu = vers(k.lu ?? 0, sur ? 1 : 0, dt * (sur ? 26 : 2.6));
  });
 };
 DRAW.piano = b => {
  const n = b.K.length,
   L = Math.round(n * LT),
   dy = Math.round((1 - b.u) * 92),
   q = Math.round(Math.sin(b.t * 50) * (b.sec ?? 0) * 2),
   out = [],
   p = (x, y, w1, h1, c) => {
    const y0 = y + dy,
     h2 = Math.min(h1, -y0);
    if (h2 > 0) out.push([Math.round(x + q), y0, Math.round(w1), h2, c]);
   };
  p(-L - 8, -78, 2 * L + 16, 78, '#7d2a2a');
  p(-L - 6, -76, 2 * L + 12, 58, '#a83c36');
  p(-L - 6, -76, 2 * L + 12, 4, '#cf6a58');
  p(-L - 12, -83, 2 * L + 24, 6, '#8f302e');
  p(-L - 12, -83, 2 * L + 24, 2, '#d77a66');
  p(-L + 6, -66, 2 * L - 12, 26, '#8a2f2d');
  p(-L + 6, -66, 2 * L - 12, 2, '#6b2222');
  b.K.forEach((k, i) => {
   const x = Math.round((i - n / 2) * LT * 2),
    c = TOUCHES[i % 7],
    w1 = LT * 2,
    on = k.lu ?? 0,
    m = Math.round(on * 3);
   if (on > 0.05) p(x + w1 / 2 - 7 - m, -60 - m, 14 + 2 * m, 14 + 2 * m, mele('#8a2f2d', c, on * 0.5));
   p(x + w1 / 2 - 5, -58, 10, 10, mele('#c9a45a', c, 0.35 + 0.65 * on));
   p(x + w1 / 2 - 3, -57, 3, 3, mele('#f3dca0', '#ffffff', on));
  });
  p(-L - 8, -36, 2 * L + 16, 4, '#5b1e1f');
  p(-L - 10, -20, 8, 20, '#8f302e');
  p(L + 2, -20, 8, 20, '#8f302e');
  b.K.forEach((k, i) => {
   const x = Math.round((i - n / 2) * LT * 2),
    d = Math.round((k.d ?? 0) * 5),
    on = k.muet ? 0 : k.lu ?? 0,
    c = TOUCHES[i % 7],
    w1 = LT * 2 - 2;
   p(x, -32 + d, w1, 14, k.muet ? '#c9c2b2' : mele('#f3eee0', c, on * 0.75));
   p(x, -18 + d, w1, 13, k.muet ? '#a9a292' : mele('#dcd5c3', c, on));
   p(x, -18 + d, w1, 2, '#fffaf0');
   p(x, -5 + d, w1, 5 - d, '#3b1718');
  });
  b.K.forEach((k, i) => {
   if (i === n - 1 || i % 7 === 2 || i % 7 === 6) return;
   const x = Math.round((i + 1 - n / 2) * LT * 2);
   p(x - 9, -34, 17, 12, '#241d24');
   p(x - 7, -34, 13, 8, '#453a45');
  });
  return out;
 };
 DROIT.add('piano');
 BACK.add('piano');
 STEP.notem = (b, dt) => {
  b.x += (Math.sin(b.t * 3 + b.ph) * 12 + S.wind * S.gust * 80) * dt;
  b.y += b.up * dt;
  b.up *= 1 - dt * 0.35;
  if (b.t > b.life) kill(b);
 };
 DRAW.notem = b => {
  const c = tone(b.c, Math.min(1, b.t * 6, (b.life - b.t) * 1.2)),
   q = Math.round(Math.sin(b.t * 3 + b.ph));
  return b.deux ? [[-8, -4, 6, 4, c], [3, -4, 6, 4, c], [-3, -16, 1, 13, c], [8, -16, 1, 13, c], [-3, -17 + q, 12, 3, c]] : [[-4, -4, 6, 4, c], [1, -16, 1, 13, c], [2, -16, 3, 2, c], [4, -14, 2, 4 + q, c]];
 };
 DROIT.add('notem');
 LIBRE.add('notem');
 function* touche(a, b, i, vif = 1) {
  i = Math.max(0, Math.min(b.K.length - 1, i));
  const x = X1(b, i),
   l = a.l,
   x0 = l.x,
   d = x - x0,
   loin = Math.abs(d) / LT,
   T = (0.2 + 0.05 * loin) / vif,
   h1 = loin < 0.3 ? 8 : 7 + 5 * loin;
  if (Math.abs(d) > 2) l.face = d > 0 ? 1 : 0;
  a.hold = { sq: 0.14, tail: -0.12, lean: loin ? 0.08 : 0 };
  yield 0.06 / vif;
  b.jeu = false;
  let t = 0;
  a.hold = { sq: -0.07, wing: 0.35 + 0.15 * loin, lean: loin ? 0.1 : 0, ft: 0.1 };
  while (t < T && here(a)) {
   t += 1 / 60;
   const u = Math.min(1, t / T);
   l.x = l.home = a.goal = x0 + d * u;
   b.air = h1 * 4 * u * (1 - u);
   yield 1 / 60;
  }
  b.air = 0;
  b.jeu = true;
  l.v.sq = 1.1;
  a.hold = {
   sq: 0.05,
   wing: 0.05,
   ft: 0.05,
   sway: (i % 2 ? 1 : -1) * 0.06,
   lid: vif < 1 ? 0.6 : 0.1
  };
  yield 0.13 / vif;
 }
 function* monte(a, b) {
  b.on = a;
  b.air = 0;
  const i = a.l.x < b.x ? 0 : b.K.length - 1;
  yield* pres(a, X1(b, i), LT + 12);
  yield* act(a, 'guette');
  yield* bond(a, X1(b, i), HAUT, 0.42, 14);
  b.monte = true;
  a.busy = true;
  b.jeu = true;
  fini(() => {
   const j = Math.max(0, Math.min(b.K.length - 1, Math.round((a.l.x - b.x) / LT + (b.K.length - 1) / 2)));
   a.floor = a.l.floor = Math.max(0.01, HAUT - (b.K[j].d ?? 0) * 2.5 + (b.air ?? 0));
  }, () => !b.monte || b.gone || !here(a));
  yield 0.3;
  return i;
 }
 function* quitte(a, b) {
  b.monte = false;
  b.jeu = false;
  a.hold = null;
  a.busy = false;
  yield 0.03;
  const s = a.l.x < b.x ? -1 : 1,
   z = pose(a, b.x + s * (b.K.length / 2 * LT + 26)) ?? a.l.x;
  if (Math.abs(z - a.l.x) < 80) yield* bond(a, z, 0, 0.5, 14);else yield* descend(a, z);
  b.do = 'part';
  w.clics = null;
 }
 const place = (a, b, i) => Math.max(0, Math.min(b.K.length - 1, i));
 scene('piano', "on", 800, () => !w.sky.kind ? 1.5 : 0, function* (a) {
  const n = W < 480 ? 5 : 7,
   D = n * LT / 2 + 8,
   x = Math.max(D + 38, Math.min(Math.min(nx, W) - D - 38, a.l.x + cote(a) * (D + 34))),
   b = F.add('piano', {
    x,
    y: 0,
    gros: 1,
    K: Array.from({ length: n }, () => ({}))
   });
  b.joue = i => {
   const k = b.K[i];
   b.sec = Math.min(1, (b.sec ?? 0) + 0.3);
   if (k.muet) {
    son(110, { faux: 1 });
    F.eclats(X1(b, i), 12, 4, '#8f8d85', 40);
    return;
   }
   son(GAMME[i % 7]);
   F.add('notem', {
    x: X1(b, i) + between(-6, 6),
    y: 42,
    up: between(34, 58),
    ph: r() * 6,
    life: between(1.8, 3),
    c: TOUCHES[i % 7],
    deux: odds(0.35)
   });
  };
  b.toi = [];
  const f = (x1, y) => {
   const i = Math.round((x1 - b.x) / LT + (n - 1) / 2);
   if (y > 46 || i < 0 || i >= n || b.do) return false;
   b.K[i].main = w.t + 0.22;
   b.toi.push(i);
   b.quand = w.t;
  };
  w.clics = f;
  if (Math.abs(a.l.x - x) < D + 18) yield* fly(a, pose(a, x + (a.l.x < x ? -1 : 1) * (D + 26)) ?? a.l.x);
  yield* suis(a, () => [x, 24], 1.4);
  yield* act(a, 'surprend');
  return { b, n };
 }, [['repete', 1.8, function* (a, { b, n }) {
  let i = yield* monte(a, b);
  const M = one([[0, 2, 4], [4, 2, 0], [0, 1, 2]]).map(k => Math.min(n - 1, k));
  for (const k of M) yield* touche(a, b, k, 1.1);
  void i;
  for (let tour = 0; tour < 4 && here(a); tour++) {
   b.toi = [];
   b.quand = w.t;
   a.hold = { ft: 0.1, turn: 0.5, rond: 1, gy: 0 };
   const e = w.t + (tour ? 6 : 8);
   yield () => b.toi.length > 0 || w.t > e;
   if (!b.toi.length) {
    if (tour) break;
    const A = [0, 1, 2, 0, 0, 1, 2, 0, 2, 3, 4, 2, 3, 4].map(k => Math.min(n - 1, k));
    let p = -1;
    for (const k of A) {
     if (!here(a) || b.toi.length > 2) break;
     yield* touche(a, b, k, k === p ? 1.5 : 1.25);
     p = k;
    }
    if (!b.toi.length) break;
    continue;
   }
   side(function* () {
    while (w.t - b.quand < 1.1) {
     const k = b.toi.at(-1);
     if (k !== undefined) a.l.face = X1(b, k) > a.l.x ? 1 : 0;
     yield 0.1;
    }
   }(), null);
   yield () => w.t - b.quand > 1.1 || b.toi.length > 11;
   const L = b.toi.slice(0, 12);
   a.hold = { ft: 0.2, lid: 0.5, sway: 0.06 };
   yield 0.4;
   let p = -1;
   for (const k of L) {
    yield* touche(a, b, k, k === p ? 1.5 : 1.25);
    p = k;
   }
   a.hold = { ft: 0.24, beak: 0.3, joie: 1 };
   yield 0.5;
  }
  a.hold = null;
  yield* act(a, 'reverence');
  yield* quitte(a, b);
  yield* act(a, 'fier');
 }], ['fausse', 1.1, function* (a, { b, n }) {
  const m = n >> 1;
  b.K[m].muet = 1;
  let i = yield* monte(a, b);
  const d = i ? -1 : 1;
  while (i !== m && here(a)) {
   i += d;
   yield* touche(a, b, i);
  }
  a.hold = null;
  yield* act(a, 'surprend');
  for (let k = 0; k < 2; k++) yield* touche(a, b, m, 1.2);
  a.hold = { gy: 1, ft: -0.36, lean: 0.12, lid: 0.4 };
  yield 0.7;
  for (let k = 0; k < 3; k++) {
   a.hold = { lean: 0.44, ft: -0.42, gy: 1 };
   yield 0.12;
   b.sec = 1;
   F.eclats(X1(b, m), 13, 3, ['#c9c2b2', '#a9a292'], 60);
   a.hold = { lean: 0.12, gy: 1 };
   yield 0.2;
  }
  a.hold = { sq: 0.2, lid: 0.5 };
  yield 0.4;
  b.K[m].muet = 0;
  yield* touche(a, b, m, 0.6);
  F.eclats(X1(b, m), 14, 12, [TOUCHES[m], '#fff3c8'], 110);
  for (let k = 0; k < 4 && here(a); k++) yield* touche(a, b, m + (k % 2 ? d : 0), 1.5);
  a.hold = null;
  yield* act(a, 'joie');
  yield* quitte(a, b);
 }]]);
 STEP.fusee = (b, dt) => {
  if (b.do === 'plante') {
   b.y = vers(b.y, 0, dt * 5);
   return;
  }
  b.meche = Math.max(0, (b.meche ?? 0) - dt);
  if (b.meche > 0) {
   b.y = vers(b.y, 0, dt * 7);
   if (odds(dt * 40)) S.P.push({
    k: 'eclat',
    x: b.x - 4,
    y: b.y + 4 + b.meche * 3,
    vx: between(-40, 40),
    vy: between(10, 80),
    t: 0,
    life: 0.3,
    c: one(['#ffe9a0', '#ff9340'])
   });
   return;
  }
  if (!b.parti) {
   b.parti = 1;
   son(420, { siffle: 1 });
   for (let i = 0; i < 5; i++) bouffee(b.x + between(-7, 7), 3, {
    vx: between(-40, 40),
    r0: 2,
    r1: 8,
    a: 0.5,
    life: between(0.7, 1.3),
    c: '#bdb4a6'
   });
  }
  b.vy = Math.min(b.max ?? 360, (b.vy ?? 0) + 560 * dt);
  b.y += b.vy * dt;
  b.x += ((b.vx ?? 0) + Math.sin(b.t * 17) * 16) * dt;
  b.fu = (b.fu ?? 0) - dt;
  if (b.fu < 0) {
   b.fu = 0.03;
   S.P.push({
    k: 'eclat',
    x: b.x,
    y: b.y - 4,
    vx: between(-14, 14),
    vy: between(-60, -10),
    t: 0,
    life: between(0.3, 0.7),
    c: one(['#ffd873', '#ff9340', '#ffe9b8'])
   });
  }
  if (b.y > b.haut) {
   kill(b);
   gerbe(b.x, b.y + 14, b);
  }
 };
 DRAW.fusee = b => {
  const c = FEUX[b.teinte][0],
   f = b.vy > 0 ? 6 + (b.t * 30 | 0) % 6 : 0,
   B1 = mele(c, '#2b2030', 0.25);
  return [[-1, -8, 2, 14, '#8a6a45'], [-5, -28, 10, 20, B1], [-5, -28, 7, 20, c], [-5, -21, 10, 4, '#f7f0e0'], [-4, -31, 8, 3, '#f7f0e0'], [-3, -34, 6, 3, c], [-1, -37, 2, 3, c], ...(f ? [[-4, -8, 8, f * 0.6 | 0, '#ff9340'], [-2, -8, 4, f, '#ffe9a0']] : b.meche > 0 ? [[-10, -11 - Math.round(b.meche * 7), 5, 5, '#ffe9a0'], [-7, -10, 3, 1, '#a08a6a']] : b.do === 'plante' ? [[-9, -13, 4, 1, '#a08a6a'], [-10, -17, 1, 5, '#a08a6a']] : [])];
 };
 const cercle = (n, v, z = 0, c = 0) => Array.from({ length: n }, (_, i) => {
  const k = (i + z) / n * TAU;
  return [Math.cos(k) * v, Math.sin(k) * v, c];
 });
 const rayons = (n, v, court = 0.68, z = 0) => Array.from({ length: n }, (_, i) => {
  const k = (i + z) / n * TAU,
   L = v * (i % 2 ? court : 1),
   F1 = i % 2 ? [[0.45, 2, 3], [0.72, 1, 4], [1, 0, 6]] : [[0.3, 2, 3], [0.48, 2, 4], [0.66, 1, 4], [0.83, 0, 5], [1, 0, 7]];
  return F1.map(([f, c, s]) => [Math.cos(k) * L * f, Math.sin(k) * L * f, c, s]);
 }).flat();
 const contour = (f, n, e, c, s) => {
  const Q = Array.from({ length: 401 }, (_, i) => f(i / 400 * TAU)),
   D = [0];
  for (let i = 1; i < 401; i++) D.push(D[i - 1] + Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1]));
  return Array.from({ length: n }, (_, i) => {
   const q = Q[D.findIndex(d => d >= D[400] * i / n)];
   return [q[0] * e, q[1] * e, c, s];
  });
 };
 const coeur = t => [16 * Math.sin(t) ** 3, 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)],
  COEUR = [...contour(coeur, 34, 1, 0, 8), ...contour(coeur, 18, 0.62, 1, 5), ...contour(coeur, 6, 0.26, 2, 4)];
 const rond = t => [Math.cos(t) * 12, Math.sin(t) * 11.5],
  OISEAU = [...contour(rond, 30, 1, 0, 7), ...[[-14.5, 3.6], [-17.2, 2.2], [-14.5, 0.8], [-3, -13.6], [-3, -15.6], [3, -13.6], [3, -15.6]].map(q => [...q, 3, 7]), ...[[13.8, -5], [16.2, -6.4], [18.6, -7.8], [14, -7.6], [-1.6, 13.8], [-2.8, 16], [1.4, 14], [1.6, 16.6]].map(q => [...q, 0, 6]), [-6, 3.4, 2, 12], [1, -1.5, 1, 5], [3.6, -3.4, 1, 5], [6, -4, 1, 5], [3, 0.6, 1, 5], [6, -1, 1, 5]];
 const SORTES = {
  pivoine: () => rayons(18, 17),
  saule: () => cercle(15, 15),
  palmier: () => cercle(9, 17, 0.25).map(q => [q[0], q[1] + 3, 0]),
  anneau: () => [...contour(t => [Math.cos(t) * 19, Math.sin(t) * 6.5 + Math.cos(t) * 5], 30, 1, 1, 6), ...rayons(12, 10.5, 0.7)],
  crepite: () => [...rayons(8, 8, 0.7), ...cercle(13, 16)],
  double: () => cercle(7, 13, 0.1),
  oiseau: () => OISEAU,
  coeur: () => COEUR
 };
 const VIE = { saule: 3.8, oiseau: 3.6, coeur: 3.2, double: 2.6 };
 const gerbe = (x, y, b = {}) => {
  const f = b.forme ?? one(['pivoine', 'pivoine', 'saule', 'palmier', 'anneau', 'crepite', 'double']),
   dessin = f === 'oiseau' || f === 'coeur',
   t = b.teinte ?? 0;
  son(70, { boum: 1 });
  w.lueur = {
   t: w.t,
   c: FEUX[t][0]
  };
  return F.add('gerbe', {
   x,
   y,
   Q: SORTES[f](),
   f,
   dessin,
   C: f === 'saule' ? FEUX[5] : FEUX[t],
   z: (f === 'oiseau' ? 3.2 : f === 'coeur' ? 2.9 : f === 'saule' ? 3.6 : between(3.4, 4)) * (b.ech ?? 1) * Math.min(1.1, H / 330) * Math.min(1, W / 430),
   life: VIE[f] ?? 2.3,
   gros: 1
  });
 };
 STEP.gerbe = (b, dt) => {
  void dt;
  if (b.f === 'crepite' && !b.cr && b.t > 0.85) {
   b.cr = 1;
   b.S1 = b.Q.map(q => q[3] ? 9 : between(0, 0.5));
   son(900, { faux: 1 });
  }
  if (b.f === 'double' && !b.cr && b.t > 0.75) {
   b.cr = 1;
   w.lueur = {
    t: w.t,
    c: b.C[1]
   };
   son(90, { boum: 1 });
  }
  if (b.t > b.life) kill(b);
 };
 DRAW.gerbe = b => {
  const foule = F.L.filter(q => q.k === 'gerbe').length > 2,
   out = [],
   D = b.dessin,
   S1 = b.f === 'saule',
   PA = b.f === 'palmier',
   G1 = S1 ? 19 : PA ? 17 : 10,
   P = (q, t) => {
    const e = 1 - Math.exp(-t * (D ? 5 : S1 ? 2.6 : 3.6)),
     g = D ? Math.max(0, t - 1.9) ** 2 * 9 : t * t * G1;
    return [Math.round(q[0] * b.z * e * 2), Math.round((-q[1] * b.z * e + g) * 2)];
   },
   reste = b.life - b.t,
   al = Math.min(1, reste * 1.2),
   ch = b.t < 0.16 ? 1 : Math.max(0, 1 - (b.t - 0.16) * 3.4),
   CC = [b.C[0], b.C[1], '#fff3d6', '#ff9c3d'],
   pt = (x, y, s, c) => out.push([Math.round(x) - (s >> 1), Math.round(y) - (s >> 1), s, s, c]),
   scint = i => al < 0.6 && (b.t * 18 + i * 5 | 0) % 3 === 0;
  if (b.f === 'double' && b.cr) {
   const u = b.t - 0.75,
    e = 1 - Math.exp(-u * 4.5),
    R = 9 * b.z * e;
   b.Q.forEach((q, n) => {
    const p = P(q, 0.75),
     A = n % 2 ? b.C[1] : b.C[0];
    for (let i = 0; i < 8; i++) {
     if (scint(i + n)) continue;
     const k = i / 8 * TAU + n,
      x = Math.cos(k),
      y = Math.sin(k),
      g = u * u * 26,
      c = tone(mele(A, '#fff8e6', Math.max(0, 1 - u * 4)), al);
     if (u < 0.8 && !foule) pt(p[0] + x * R * 0.55, p[1] + y * R * 0.55 + g * 0.6, 3, tone(A, al * 0.7));
     pt(p[0] + x * R, p[1] + y * R + g, al < 0.5 ? 3 : 5, c);
    }
   });
   return out;
  }
  b.Q.forEach((q, i) => {
   if (scint(i)) return;
   const c0 = CC[q[2] ?? 0],
    s0 = q[3],
    p = P(q, b.t);
   if (s0) {
    if (!D && s0 < 6 && b.t > 1.1 + s0 * 0.1 || foule && s0 < (b.t > 0.5 ? 6 : 4)) return;
    const s = Math.max(2, Math.round(s0 * (b.t < 0.3 ? 1.15 : al < 0.5 ? 0.5 : D ? 1 : 1 - Math.max(0, b.t - 0.7) * 0.28)));
    pt(p[0], p[1], s, tone(mele(c0, '#fff8e6', ch), al));
    if (s0 > 6 && !D && b.t < 1.2) pt(p[0], p[1], 3, '#fffdf4');
    return;
   }
   if (b.f === 'crepite' && b.cr) {
    const u = b.t - 0.85 - b.S1[i];
    if (u > 0 && u < 0.5) {
     const d = Math.round(4 + u * 26),
      k = tone(b.C[1], 1 - u * 1.7),
      v = Math.round(d * 0.7);
     for (const [x, y] of [[d, 0], [-d, 0], [0, d], [0, -d]]) pt(p[0] + x, p[1] + y, 4, k);
     if (u < 0.2) {
      for (const [x, y] of [[v, v], [-v, v], [v, -v], [-v, -v]]) pt(p[0] + x, p[1] + y, 3, k);
      pt(p[0], p[1], 7, '#fffdf4');
     }
    }
    if (u > 0) return;
   }
   const n = foule ? 2 : S1 ? 6 : PA ? 6 : b.t < 1.3 ? 4 : 1,
    dt = S1 ? 0.11 : PA ? 0.07 : 0.055;
   for (let k = n; k > 0; k--) {
    const o = P(q, Math.max(0, b.t - k * dt));
    if (Math.abs(o[0] - p[0]) + Math.abs(o[1] - p[1]) > 4) pt(o[0], o[1], PA ? Math.max(3, 9 - k) : S1 ? k > 3 ? 3 : 4 : 5 - (k >> 1), tone(PA && k < 3 || S1 && k < 2 ? b.C[1] : c0, al * (1 - k / (n + 2))));
   }
   const s = al < 0.45 ? 3 : PA ? 9 : b.t < 0.35 ? 7 : 6;
   pt(p[0], p[1], s, tone(mele(c0, '#fff8e6', ch), al));
   if (b.t < 1.5 && s > 5) pt(p[0], p[1], 3, '#fffdf4');
  });
  if (b.t < 0.16) {
   const k = Math.round(b.t * 90);
   for (const [x, y, v, h] of [[-17 - k, -5, 34 + 2 * k, 10], [-5, -17 - k, 10, 34 + 2 * k], [-12, -12, 24, 24]]) out.push([x, y, v, h, '#fffaf0']);
  }
  return out;
 };
 for (const k of ['fusee', 'gerbe']) DROIT.add(k);
 LIBRE.add('gerbe');
 LIBRE.add('fusee');
 BACK.add('gerbe');
 const haut1 = () => H * between(0.6, 0.82),
  lance1 = (x, o = {}) => F.add('fusee', {
   x,
   y: -34,
   do: '',
   meche: 0.55,
   teinte: r() * 6 | 0,
   haut: haut1(),
   vx: between(-12, 12),
   ...o
  }),
  loin1 = (a, d = 90) => dans(a.l.x + (odds(0.5) ? 1 : -1) * between(d, d + 90), 50);
 const enclic = () => {
  const f = (x, y) => {
   if (F.L.filter(b => b.k === 'fusee' || b.k === 'gerbe').length > 4) return;
   lance1(dans(x, 16), {
    meche: 0.12,
    haut: Math.max(H * 0.34, Math.min(H * 0.86, y - 14)),
    vx: 0
   });
   f.n = (f.n ?? 0) + 1;
   f.t = w.t;
  };
  w.clics = f;
  return f;
 };
 scene('feu', "on", 1400, () => night() && calme() ? 1.8 : 0, function* () {
  enclic();
  return {};
 }, [['clic', 1.8, function* (a) {
  const f = w.clics ?? enclic();
  const e = w.t + 60;
  let n = 0;
  f.t = w.t;
  while (here(a) && w.t < e && (w.t - f.t < (f.n ? 9 : 5) || n < 4)) {
   let q = F.L.find(b => b.k === 'fusee');
   if (!q && w.t - f.t > 3.4) {
    q = lance1(loin1(a, 50), { forme: n % 4 === 2 ? 'coeur' : undefined });
    n++;
   }
   if (q) {
    yield* suis(a, q, 3);
    a.hold = { ft: 0.42, gy: -1, rond: 1, beak: 0.35 };
    yield 0.5;
    a.hold = null;
    if (odds(0.5)) yield* act(a, one(['joie', 'epoustoufle', 'sursaut', 'claquettes']));
   } else yield* suis(a, () => {
    const g = F.L.find(b => b.k === 'gerbe');
    return g ? [g.x, g.y] : [a.l.x + front(a) * 60, H * 0.6];
   }, 0.6, () => F.L.some(b => b.k === 'fusee'));
  }
  w.clics = null;
  for (let i = 0; i < 4; i++) lance1((x => Math.abs(x - a.l.x) < 40 ? dans(a.l.x + (x < a.l.x ? -44 : 44), 24) : x)(dans(W * (0.16 + 0.22 * i), 24)), { meche: 0.3 + i * 0.35, vx: 0, ech: 0.9 });
  a.hold = { ft: 0.42, gy: -1, rond: 1, beak: 0.3 };
  yield 3.4;
  a.hold = null;
  yield* act(a, 'claquettes');
 }], ['allume', 1.4, function* (a) {
  const s = cote(a),
   b = F.add('fusee', {
    x: dans(a.l.x + s * 60, 50),
    y: -34,
    do: 'plante',
    teinte: 1,
    haut: H * 0.62,
    vx: 0,
    forme: 'coeur'
   });
  yield 0.6;
  yield* pres(a, b.x, 30);
  yield* act(a, 'penche');
  yield* act(a, 'toc1');
  yield 0.5;
  yield* pres(a, b.x, 24);
  a.hold = { lean: 0.36, ft: -0.24, gy: 1, rond: 1 };
  yield 0.7;
  b.do = '';
  b.meche = 1.2;
  yield 0.55;
  a.hold = { lean: 0.1, rond: 1, trem: 0.7, wing: 0.3 };
  yield 0.4;
  a.hold = null;
  yield* act(a, 'recule' + (a.l.face ? 'G' : 'D'));
  a.l.v.sq = 1.3;
  yield* suis(a, b, 3);
  a.hold = { ft: 0.42, gy: -1, rond: 1 };
  yield 1.2;
  a.hold = null;
  yield* act(a, 'epoustoufle');
  yield* act(a, 'sesecoue');
  yield* act(a, 'joie');
 }], ['portrait', 1.2, function* (a) {
  const q = lance1(loin1(a, 70));
  yield* suis(a, q, 4);
  yield* act(a, 'epoustoufle');
  const x = dans(W / 2, 90),
   b = lance1(x, { forme: 'oiseau', teinte: 4, haut: H * 0.58, vx: 0 });
  yield* suis(a, b, 4);
  a.hold = { ft: 0.42, gy: -1, rond: 1 };
  yield 1;
  a.hold = { ft: 0.42, gy: -1, turn: 0.4 };
  yield 0.9;
  a.hold = null;
  yield* act(a, 'fier');
  yield* act(a, 'reverence');
 }], ['decolle', 1.5, function* (a) {
  const s = cote(a),
   b = F.add('fusee', {
    x: dans(a.l.x + s * 60, 60),
    y: -34,
    do: 'plante',
    teinte: 2,
    haut: H + 999,
    vx: 0
   });
  yield 0.6;
  yield* pres(a, b.x, 30);
  yield* act(a, 'guette');
  yield* bond(a, b.x, 19, 0.45, 12);
  const ex = b.x;
  let on = true;
  mene(a, () => [b.x, 18 + b.y], () => !on);
  yield* act(a, 'fier');
  b.do = '';
  b.meche = 1;
  a.hold = { gy: 1, ft: -0.34, rond: 1 };
  yield 0.9;
  b.max = 210;
  b.haut = H * 0.66;
  a.hold = { rond: 1, wing: 0.5, sq: 0.16, lean: 0, beak: 0.5 };
  yield attend(() => b.y > H * 0.44 || b.gone, 4);
  on = false;
  a.hold = null;
  yield 0.02;
  const g = pose(a, ex - s * 90) ?? a.l.x;
  yield* fly(a, g, 0, [{ x: a.l.x - s * 40, y: H * 0.5, v: 120, trick: 'glide' }]);
  yield* turn(a, ex);
  a.hold = { puff: 0.3, crest: 1, rond: 1 };
  for (let i = 0; i < 4; i++) bouffee(a.l.x + between(-8, 8), a.l.floor + between(14, 34), { r0: 2, r1: 7, a: 0.5, c: '#8d877c' });
  yield 1.1;
  a.hold = null;
  yield* act(a, 'sesecoue');
  yield* act(a, 'joie');
 }]]);
 const DFE = (F1, [A, B, C], p) => p ? [F1 % 2 ? [0, -5, 4, 5, A] : [0, -4, 7, 3, A]] : F1 === 0 ? [[-8, -6, 16, 4, A], [-4, -8, 10, 3, B]] : F1 === 1 ? [[-3, -12, 6, 12, A], [0, -10, 3, 8, B]] : F1 === 2 ? [[-8, -4, 16, 3, C], [-4, -5, 8, 2, A]] : [[-6, -8, 8, 5, B], [0, -4, 8, 4, A]],
  TAS = () => S.petal ? PETALS : LEAVES;
 STEP.colle = (b, dt) => {
  b.a = (b.a ?? 0) + dt;
  if (b.do === 'vient') {
   b.u = Math.min(1, b.u + dt / b.T);
   const q = b.sur();
   b.x = b.x0 + (q[0] - b.x0) * b.u;
   b.y = b.y0 + (q[1] - b.y0) * b.u + Math.sin(b.u * 8 + b.ph) * 15 * (1 - b.u);
   if (b.u >= 1) {
    b.do = 'la';
    b.w = 1;
    b.touche?.();
   }
   return;
  }
  const q = b.sur();
  b.w = (b.w ?? 0) * (1 - dt * 5);
  b.x = q[0];
  b.y = q[1] - (b.gl ?? 0) + (b.w > 0.1 || S.gust > 0.35 ? Math.round(Math.sin(b.t * 23 + b.ph)) * 0.5 : 0);
  if (b.do === 'part') {
   kill(b);
   S.P.push({
    k: 'feuille',
    x: b.x,
    y: b.y,
    vx: b.px ?? (S.wind || 1) * between(60, 140),
    vy: b.py ?? between(30, 90),
    t: 0,
    z: 0.85,
    ph: b.ph,
    c: b.c,
    petal: b.petal,
    sp: between(0.8, 1.2),
    life: 400,
    hold: between(0.2, 0.5),
    w0: between(0.6, 1.4)
   });
  }
 };
 DRAW.colle = b => DFE(b.do === 'vient' ? (b.t * 7 + b.ph | 0) % 4 : b.f, (b.petal ? PETALS : LEAVES)[b.c], b.petal);
 DROIT.add('colle');
 LIBRE.add('colle');
 const surlui = (a, dx, dy) => () => {
  const m = bout(a),
   f = a.l.face ? 1 : -1;
  return [m[0] + dx * f * a.size, m[1] + dy * a.size];
 };
 const corps = (a, dx, dy) => () => [a.l.x + dx * (a.l.face ? 1 : -1) * a.size + (a.l.p.lean ?? 0) * dy * (a.l.face ? 1 : -1) * 0.6, a.l.floor + (a.l.p.lift ?? 0) + dy * a.size * (1 - (a.l.p.sq ?? 0) * 0.8)];
 const jette = (a, sur, f, o = {}) => {
  const v = Math.sign(S.wind) || 1,
   x0 = v > 0 ? Math.max(-10, a.l.x - 190) : Math.min(W + 10, a.l.x + 190);
  return F.add('colle', {
   do: 'vient',
   u: 0,
   T: between(0.8, 1.2),
   x: x0,
   y: 60,
   x0,
   y0: a.l.floor + between(30, 90),
   sur,
   f,
   petal: S.petal,
   c: r() * TAS().length | 0,
   ph: r() * 6,
   ...o
  });
 };
 const lache = (b, px, py) => {
   b.do = 'part';
   b.px = px;
   b.py = py;
  },
  dos = a => {
   a.l.face = (Math.sign(S.wind) || 1) > 0 ? 0 : 1;
  };
 X.masque = {
  dit: "on",
  cool: 90,
  w: () => S.kind === 'vent' && S.gust > 0.3 ? 0.9 : 0,
  *go(a) {
   yield* histoire('masque', FEU.map(([n, p, f]) => [n, p, () => f(a)]));
   a.hold = null;
   a.busy = false;
   a.aim = null;
   sat(a, 'ennui');
  }
 };
 const FEU = [['bec', 1.4, function* (a) {
  dos(a);
  const b = jette(a, surlui(a, -4, 1.5), 0);
  yield* suis(a, b, 3, () => b.u > 0.75);
  a.busy = true;
  a.hold = { rond: 1, sq: 0.1 };
  yield () => b.do === 'la';
  a.hold = { lean: -0.12, rond: 1 };
  yield 0.4;
  a.hold = { gx: 1, gy: 0.7, rond: 1 };
  yield 1;
  for (let i = 0; i < 3; i++) {
   a.hold = { gx: 1, puff: 0.12, sq: 0.08, ft: -0.04 };
   yield 0.45;
   a.hold = { gx: 1, gy: -1, beak: 0.5, ft: 0.26 + i * 0.05, sq: -0.07 };
   let v = 70 + i * 34,
    y = 0;
   while (y > 0 || v > 0) {
    v -= 330 / 60;
    y = Math.max(0, y + v / 60);
    b.gl = -y;
    b.f = y > 4 ? (w.t * 8 | 0) % 4 : 0;
    yield 1 / 60;
    if (i === 2 && v < 10) break;
   }
   if (i < 2) {
    b.gl = 0;
    b.f = 0;
    b.w = 1;
    a.l.v.sq = 0.7;
    a.hold = { gx: 1, lid: 0.5 };
    yield 0.35;
   }
  }
  lache(b);
  yield 0.2;
  a.hold = null;
  a.busy = false;
  yield* act(a, 'joie');
 }], ['buisson', 1.9, function* (a) {
  dos(a);
  a.busy = true;
  const L = [],
   P = [[surlui(a, -7, 3), 0], [corps(a, 4, 14), 0], [corps(a, -6, 20), 3], [corps(a, 8, 22), 1], [corps(a, -2, 9), 3], [corps(a, 0, 28), 0], [corps(a, -9, 13), 1], [corps(a, 6, 32), 3], [corps(a, -5, 33), 0], [corps(a, 10, 12), 1], [corps(a, 1, 19), 0], [corps(a, 2, 37), 0], [corps(a, -11, 24), 0], [corps(a, 11, 28), 0]];
  if (S.petal) for (let i = 0; i < 16; i++) {
   const k = i * 2.4,
    q = Math.sqrt((i + 0.5) / 16);
   P.push([corps(a, Math.cos(k) * q * 16 - 1, 20 + Math.sin(k) * q * 16), i % 4]);
  }
  a.hold = { lean: 0.1, lid: 0.3 };
  for (let i = 0; i < P.length; i++) {
   L.push(jette(a, P[i][0], P[i][1], {
    touche: () => {
     a.l.v.sq = 0.6;
    }
   }));
   yield i < 2 ? 0.55 : 0.17;
   if (i === 0) a.hold = { rond: 1, turn: 0.3 };
   if (i === 4) a.hold = { lid: 1, sq: 0.08 };
  }
  yield 1.2;
  a.hold = { rond: 1 };
  yield 0.7;
  a.hold = { gx: 1, rond: 1 };
  yield 0.5;
  a.hold = { gx: -1, rond: 1 };
  yield 0.5;
  const s = front(a);
  for (let k = 0; k < 40; k++) {
   if (libre(a, s * 0.5)) a.l.x = a.l.home = a.goal = a.l.x + s * 0.5;
   a.hold = {
    marche: 0.7,
    sway: Math.sin(k / 3) * 0.05
   };
   yield 1 / 30;
  }
  a.hold = { rond: 1 };
  yield 0.6;
  a.hold = null;
  a.busy = false;
  side(function* () {
   yield 0.42;
   for (const b of L) {
    const d = b.x - a.l.x;
    lache(b, d * 9 + between(-60, 60), between(70, 190));
   }
  }(), null);
  yield* act(a, 'secouefort');
  yield* act(a, 'fier');
 }], ['chapeau', 1.6, function* (a) {
  dos(a);
  a.busy = true;
  const q = crane(a, 1),
   L = [],
   n = S.petal ? 7 : 5;
  let pen = 0;
  const sur = i => S.petal ? () => {
   const m = q();
   return [m[0] - 9 + i * 3 + pen * 2, m[1] - 1 - Math.abs(i - 3) * 0.7];
  } : () => {
   const m = q();
   return [m[0] + (i % 2 ? 1 : -1) + pen * i * i * 0.5, m[1] - 1.5 + i * 3.4 - Math.abs(pen) * i * 0.3];
  };
  a.hold = { sq: 0.04 };
  for (let i = 0; i < n; i++) {
   L.push(jette(a, sur(i), S.petal ? i % 2 : 0, {
    touche: () => {
     a.l.v.sq = 0.7;
    }
   }));
   yield i ? 0.45 : 1.1;
   if (!i) a.hold = { gy: -1, ft: 0.08, rond: 1 };
  }
  yield 0.9;
  a.hold = { ft: 0.12, lid: 0.45, puff: 0.12, sq: -0.05 };
  yield 0.9;
  const s = front(a),
   z = Math.min(70, W * 0.16);
  for (let k = 0; k < z / 0.7; k++) {
   if (libre(a, s * 0.7)) a.l.x = a.l.home = a.goal = a.l.x + s * 0.7;
   pen = Math.sin(k / 9) * (0.4 + k / 60);
   a.hold = { marche: 0.8, ft: 0.12, lid: 0.45, puff: 0.12, tail: -0.1, sway: -pen * 0.03 };
   yield 1 / 40;
  }
  a.hold = { rond: 1, gy: -1, wing: 0.4 };
  for (let k = 0; k < 40; k++) {
   pen = Math.sin(k / 3.2) * 1.6 * (1 + k / 50);
   a.hold = { rond: 1, gy: -1, wing: 0.5, sway: -pen * 0.045 };
   yield 1 / 40;
  }
  const d = Math.sign(pen) || 1;
  for (const [i, b] of L.entries()) lache(b, d * (30 + i * 14), 20 + i * 8);
  a.hold = { rond: 1, ft: 0.1 };
  yield 0.7;
  a.hold = null;
  a.busy = false;
  yield* act(a, S.petal ? 'reverence' : 'hoche');
 }], ['oeil', 1.2, function* (a) {
  dos(a);
  const b = jette(a, surlui(a, -10, 4.2), 0),
   c = jette(a, surlui(a, -10, 1.2), 0, { T: 1.5 });
  c.c = b.c;
  yield* suis(a, b, 2, () => b.u > 0.8);
  a.busy = true;
  yield () => c.do === 'la';
  a.hold = { lean: -0.16, wing: 0.8, beak: 0.4 };
  yield 0.5;
  a.hold = { wing: 0.4, sway: 0.08, une: 1 };
  yield 0.5;
  a.hold = { sway: -0.08, une: 1, wing: 0.4 };
  yield 0.5;
  a.hold = { turn: 0.8 };
  yield 0.7;
  a.hold = { turn: 0, lean: 0.1, puff: 0.1, ft: 0.1 };
  yield 0.4;
  a.hold = { lean: 0.2, beak: 0.6, wing: 0.7 };
  yield 0.9;
  a.hold = { une: 1, ft: -0.16, sway: 0.08, scr: 1 };
  yield 1;
  lache(b, front(a) * -60, 60);
  lache(c, front(a) * -90, 40);
  a.hold = null;
  a.busy = false;
  yield* act(a, 'sesecoue');
 }]];
 w.histoires.masque = FEU.map(q => q[0]);
 void hop;
 void run;
 void to;
 void LO;
 void HI;
 void bec1;
}
