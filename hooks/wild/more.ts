// @ts-nocheck: number work on small records, written by a script from the workbench where the bird's life is made.
import { passants } from "./passers";
import { G } from "./gestures";
const rep = (n, ...a) => Array.from({ length: n }, () => a).flat();
Object.assign(G, {
 aile: r => [[0.4, { turn: 0.7, etend: 0.9, sq: 0.03 }], [0.3, { lean: 0.12, ft: -0.3, gy: 1 }], ...rep(4 + (r() * 3 | 0), [0.16, { ft: -0.36, beak: 0.3 }], [0.14, { ft: -0.26, beak: 0.05 }]), [0.5, { ft: 0, lean: 0, etend: 1, beak: 0 }], [0.5, { shk: 0.6, etend: 0.4 }], [0.35, { shk: 0, etend: 0, turn: 0, gy: 0, sq: 0 }]],
 gratte: r => [[0.35, { une: 1, sway: 0.08, ft: -0.16, lid: 0.5 }], [1 + r() * 0.8, { scr: 1, lid: 0.8 }], [0.3, { scr: 0, lid: 0.3 }], [0.8 + r() * 0.5, { scr: 1, lid: 1, ft: -0.24 }], [0.4, { scr: 0, une: 0, sway: 0, ft: 0.1, lid: 0 }], [0.5, { shk: 0.8 }], [0.3, { shk: 0, ft: 0 }]],
 etire: () => [[0.5, { sq: 0.12, lid: 0.6 }], [0.8, { sq: -0.13, wing: 1, ft: 0.4, lid: 1, tail: -0.2 }], [0.7, { wing: 1.1, ft: 0.44 }], [0.3, { beak: 0.7 }], [0.5, { beak: 0, wing: 0.3, sq: 0.06, ft: 0 }], [0.5, { shk: 0.5, wing: 0, lid: 0.2 }], [0.3, { shk: 0, sq: 0, tail: 0, lid: 0 }]],
 etale: r => [[0.6, { drape: 0.8, sq: 0.14, fan: 1, lean: 0.08 }], [0.6, { ft: 0.16, beak: 0.3, lid: 0.6, puff: 0.06 }], [2.4 + r() * 2.5, { lid: 1, ft: 0.2 }], [0.5, { lid: 0.3, sway: 0.05 }], [2 + r() * 2, { lid: 1, sway: -0.03 }], [0.4, { beak: 0, drape: 0, sq: 0, lid: 0, puff: 0, sway: 0, lean: 0, ft: 0 }], [0.5, { shk: 0.9, fan: 0 }], [0.3, { shk: 0 }]],
 glisse1: r => [[0.8, { lid: 0.8, puff: 0.1, sway: 0.04 }], [1.6, { lid: 1, sway: 0.18, ft: -0.2 }], [0.14, { sway: -0.06, rond: 1, lid: 0, wing: 0.4, ft: 0.1 }], [0.7, { wing: 0, sway: 0 }], [1, { rond: 0, lid: 0.7 }], [1.6, { lid: 1, sway: -0.2, ft: -0.24 }], [0.14, { sway: 0.08, rond: 1, lid: 0, wing: 0.6 }], [0.6, { wing: 0, sway: 0, ft: 0.1 }], [0.3, { rond: 0, ft: 0, puff: 0 }]],
 reve: r => [[0.8, { lid: 1, puff: 0.13, fy: 3, ft: -0.12 }], [1.8, {}], ...rep(3, [0.12, { beak: 0.25 }], [0.3, { beak: 0 }]), [0.7, { trem: 0.6, wing: 0.2 }], [0.9, { trem: 0, wing: 0 }], [0.6, { sway: 0.08, beak: 0.2 }], [0.5, { sway: -0.06, beak: 0 }], [0.6, { trem: 0.9, wing: 0.45, ft: 0.06 }], [0.12, { rond: 1, lid: 0, trem: 0, wing: 0.9, hop: 7 }], [0.9, { wing: 0, turn: 0.7 }], [0.6, { turn: -0.3 }], [0.4, { rond: 0, puff: 0, fy: 0, ft: 0, turn: 0 }]],
 toupiepatte: () => [[0.3, { une: 1, wing: 0.7, sq: -0.05 }], [0.3, { flip: 0 }], [0.26, { flip: 1 }], [0.24, { flip: 0 }], [0.22, { flip: 1 }], [0.5, { sway: 0.14, wing: 1 }], [0.4, { une: 0, sway: 0, wing: 0, sq: 0.1 }], [0.3, { sq: 0 }]],
 balance: r => [...rep(3 + (r() * 2 | 0), [0.62, { sway: 0.17, ft: -0.18, lid: 0.7, wing: 0.25 }], [0.62, { sway: -0.17, ft: 0.18, lid: 0.7, wing: 0.05 }]), [0.5, { sway: 0, ft: 0, lid: 0, wing: 0 }]],
 claquettes: r => [[0.2, { lean: 0.1, wing: 0.25 }], ...rep(6 + (r() * 4 | 0), [0.13, { patte: 0.9, sq: 0.04 }], [0.11, { patte: 0, sq: 0 }]), [0.3, { hop: 9, wing: 0.9 }], [0.5, { wing: 0.6, ft: 0.3, joie: 1, beak: 0.6 }], [0.4, { wing: 0, ft: 0, joie: 0, beak: 0, lean: 0 }]],
 surplace: r => [[0.2, { lean: 0.24, wing: 0.15 }], [1.4 + r(), { marche: 1 }], [0.3, { marche: 0, lean: 0.05 }], [0.3, { sq: 0.18, wing: 0.4 }], [0.3, { hop: 10, wing: 0.9 }], [0.4, { wing: 0, sq: 0, lean: 0 }]],
 abandon: () => [[0.4, { lean: 0.5, wing: 0.3 }], [0.5, { sq: 0.2, lean: 0.56, trem: 0.6 }], [0.7, { sq: 0.08, trem: 1 }], [0.12, { sq: 0.24, lean: 0.62, trem: 0, wing: 0.9, lid: 1 }], [1.6, { wing: 0.7 }], [0.3, { lid: 0.3, gy: -1 }], [0.6, { lid: 1, gy: 0 }], [0.6, { lean: 0, sq: 0, wing: 0, lid: 0 }]],
 racle: () => [[0.3, { ft: 0.2, sq: -0.04 }], [0.1, { beak: 0.4, sq: 0.05, ft: 0.08 }], [0.2, { beak: 0 }], [0.1, { beak: 0.5, sq: 0.06, ft: 0.06 }], [0.4, { beak: 0, sq: 0 }], [0.5, { puff: 0.12, sq: -0.08, ft: 0.24, lid: 0.5 }], [0.2, { puff: 0.04, lid: 0 }]],
 aphone: () => [[0.5, { puff: 0.12, sq: -0.08, ft: 0.3 }], [0.9, { beak: 0.9 }], [0.4, { beak: 0.9, rond: 1, gy: 1 }], [0.7, { beak: 0, ft: 0, puff: 0, sq: 0.05 }], [0.5, { turn: 0.8 }], [0.5, { turn: -0.2, gx: -1 }], [0.3, { turn: 0, rond: 0, gx: 0, gy: 0, sq: 0 }]],
 retient: () => [[0.5, { puff: 0.1, sq: -0.05, lid: 0.4 }], [1, { puff: 0.24, sq: 0.02, rond: 1, lid: 0 }], [0.9, { puff: 0.3, trem: 0.7 }], [0.09, { hop: 14, beak: 1, wing: 1, trem: 0, puff: 0.02, ft: 0.3 }], [0.6, { beak: 0, wing: 0, ft: 0 }], [0.6, { turn: 0.9 }], [0.4, { turn: 0, rond: 0, puff: 0, sq: 0 }]],
 tient: r => [[0.3, { wing: 0.4, sq: 0.03, turn: 0.3 }], [1.3 + r(), { gy: -1, ft: 0.1 }], [0.6, { gy: 0, ft: 0, turn: 0.9 }], [1 + r(), { lid: 0.4 }], [0.3, { lid: 0 }]],
 faittourner: () => [[0.3, { wing: 0.5, sq: 0.08 }], [0.2, { wing: 0.8, sq: -0.05, joie: 1 }], [1.6, { sway: 0.08 }], [0.6, { sway: -0.08 }], [0.4, { sway: 0, wing: 0.4, joie: 0, sq: 0 }]],
 accroche: r => [[0.16, { sq: 0.2, wing: 0.6 }], [0.5, { sq: -0.1, wing: 0.9, pend: 1, rond: 1, ft: 0.3 }], [1.2, { sway: 0.14, wing: 0.4 }], [1.2, { sway: -0.12, wing: 0.5 }], [1.1, { sway: 0.1, gy: 1, ft: -0.1 }]],
 langue: r => [[0.4, { ft: 0.44, gy: -1, sq: -0.05 }], [1 + r(), { beak: 0.85, lid: 0.5 }], [0.4, { sway: 0.07 }], [0.5, { sway: -0.07 }], [0.12, { beak: 0, sway: 0, sq: 0.05 }], [0.35, { ft: 0.05, lid: 1, sq: 0 }], [0.3, { shk: 0.5, lid: 0 }], [0.3, { shk: 0, ft: 0, gy: 0 }]],
 aveugle: r => [[0.12, { rond: 1, wing: 0.9, sq: -0.05 }], [0.5, { shk: 0.8, wing: 0.5 }], [0.3, { shk: 0, turn: 0.8, dx: 4 }], [0.35, { turn: -0.4, dx: -4, wing: 0.8 }], [0.5, { shk: 1, lean: 0.2 }], [0.3, { shk: 0, lean: -0.05, dx: 0, turn: 0 }]],
 pietine: r => [...rep(5 + (r() * 3 | 0), [0.14, { patte: 0.9, sway: 0.05 }], [0.12, { patte: 0, sway: -0.05, sq: 0.05 }]), [0.2, { sway: 0, sq: 0 }]],
 miroir: r => [[0.4, { lean: 0.4, ft: -0.26, gy: 1 }], [0.8, { turn: 0.3 }], [0.5, { ft: -0.1, turn: -0.2 }], [0.6, { ft: -0.3, turn: 0.4, crest: 1 }], [0.8 + r(), { rond: 1 }], [0.3, { rond: 0, lean: 0.55 }]],
 assis: r => [[0.4, { sq: 0.14, fy: 3, puff: 0.07 }], [1.5 + r() * 1.5, { turn: 0.6 }], [0.8, { turn: -0.2, lid: 0.4 }], [1.4 + r(), { lid: 0.1, gy: -0.5 }], [0.4, { sq: 0, fy: 0, puff: 0, lid: 0, gy: 0, turn: 0 }]],
 serre: () => [[0.4, { lean: 0.22, wing: 0.7, lid: 0.5 }], [1.6, { lid: 1, ft: 0.06 }], [0.3, { lid: 0.2 }], [0.4, { lean: 0, wing: 0, ft: 0, lid: 0 }]],
 clin: () => [[0.5, { lid: 1, ft: 0.04 }], [0.9, {}], [0.5, { lid: 0 }], [0.5, { ft: 0 }]]
});
export function plus(X, h) {
 const { w, F, S, r, between, odds, one, act, soft, turn, hop, run, fly, to, off, back, free, taken, here, side, note, sat, salient, sing, W, H, LO, HI, nx, lines, ACTS, play } = h;
 const { scene, histoire, suis, fini, crane, bec1, cote, front, dans, pres, calme, saison, day, night, libre, neige, mange } = h,
  vers = a => a.l.face ? 1 : -1;
 const { bouffee } = passants(w, F.kit);
 const pose = (a, x) => free(a, dans(x));
 const porte = (a, P, ok) => {
  a.floor = P()[1];
  fini(() => {
   const [x, y] = P();
   a.l.x = a.l.home = a.goal = Math.max(LO - 8, Math.min(HI + 8, x));
   a.floor = a.l.floor = Math.max(0, y);
  }, () => ok() || !here(a));
 };
 function* descend(a, x, chemin) {
  a.hold = null;
  yield* fly(a, pose(a, x ?? a.l.x) ?? LO, 0, chemin);
 }
 const rebord = (x, y, n) => {
  const q = { x0: x - n, x1: x + n, y, tmp: 1 };
  lines.push(q);
  return () => {
   const i = lines.indexOf(q);
   if (i >= 0) lines.splice(i, 1);
  };
 };
 const attend = (ok, s = 12) => {
  const e = w.t + s;
  return () => ok() || w.t > e;
 };
 G.coiffe ??= () => [[0.3, { lean: 0.5, ft: -0.3 }], [0.3, { lean: 0.6 }], [0.3, { lean: 0, ft: 0.1, sq: 0.08 }], [0.25, { sq: 0 }]];
 const neigeux = () => S.kind === 'neige' || S.deep > 2;
 function coiffe(a, teinte, life = between(60, 110)) {
  for (const q of F.L) if (q.k === 'bonnet' && !q.do) q.do = 'tombe';
  const c = crane(a, 1);
  return F.add('bonnet', {
   x: a.l.x,
   y: 40,
   teinte,
   life,
   on: a,
   sur: () => {
    const q = c();
    return [q[0], q[1] - 2];
   }
  });
 }
 const vente = () => S.kind === 'vent';
 scene('cerfvolant', "on", 500, () => vente() ? 3 : 0, function* (a) {
  const s = cote(a),
   b = F.add('cerf', {
    x: dans(a.l.x + s * 80),
    y: -20,
    cx: dans(a.l.x + s * 70),
    haut: Math.min(H - 70, H * 0.68),
    teinte: r() * 4 | 0
   });
  yield* turn(a, b.x);
  yield* suis(a, b, 4, () => b.y > H * 0.45);
  return { b, s };
 }, [['tient', 1.5, function* (a, { b }) {
  yield* pres(a, b.cx, 14);
  yield* act(a, 'ramasse');
  b.main = bec1(a);
  a.hold = { lean: -0.12, ft: 0.24, beak: 0.12, wing: 0.25, tail: -0.2 };
  const e = w.t + between(7, 11);
  while (w.t < e) {
   const f = S.gust;
   if (f > 0.35 && odds(0.6)) {
    b.tire = 1;
    yield* act(a, 'souleve', S.wind > 0 ? 0 : 1);
    a.hold = { lean: -0.16, ft: 0.28, beak: 0.12, wing: 0.4, tail: -0.25, sq: 0.08 };
   }
   yield between(0.7, 1.6);
  }
  a.hold = null;
  b.main = null;
  b.do = 'part';
  b.cx = a.l.x;
  yield* suis(a, b, 4);
  yield* act(a, 'hoche');
 }], ['autour', 1.2, function* (a, { b }) {
  const x = b.x,
   y = Math.min(H - 70, b.y),
   R = Math.min(90, W * 0.16);
  yield* fly(a, pose(a, a.l.x) ?? a.l.x, 0, [{ x: x - R, y: y - 20, v: 260 }, { x, y: y + 34, v: 230 }, { x: x + R, y: y - 10, v: 230 }, { x, y: y - 66, v: 210 }, { x: x - R, y: y - 30, v: 220 }, { x: x - R * 0.4, y: H * 0.4, v: 190, trick: 'glide' }]);
  yield* act(a, 'fier');
  b.do = 'part';
  yield* suis(a, b, 3);
 }], ['casse', 1.1, function* (a, { b }) {
  yield* pres(a, b.cx, 14);
  yield* act(a, 'penche');
  b.main = bec1(a);
  yield* act(a, 'tiresurfil');
  b.main = null;
  b.do = 'casse';
  yield* act(a, 'culbute');
  yield* suis(a, b, 4);
  yield* act(a, 'boude');
 }], ['emporte', 1.2, function* (a, { b }) {
  yield* pres(a, b.cx, 12);
  yield* act(a, 'ramasse');
  let on = true,
   u = 0,
   h0 = 0;
  const x0 = a.l.x;
  fini(() => {
   u += 1 / 60;
   h0 = Math.min(H * 0.42, h0 + 0.8);
  }, () => !on);
  porte(a, () => [x0 + (b.x - x0) * Math.min(0.7, u * 0.12) + Math.sin(u * 1.8) * 9, h0 * Math.min(1, u) + Math.sin(u * 2.3) * 5], () => !on);
  b.main = bec1(a);
  b.haut = H - 62;
  yield* act(a, 'accroche');
  a.hold = { pend: 1, wing: 0.5, ft: 0.4, beak: 0.12, rond: 1 };
  yield between(2.5, 4);
  on = false;
  a.hold = null;
  b.main = null;
  b.do = 'part';
  b.cx = a.l.x;
  yield 0;
  yield* descend(a, a.l.x + cote(a) * 50, [{
   x: a.l.x + cote(a) * 30,
   y: H * 0.26,
   v: 120,
   trick: 'glide'
  }]);
  yield* act(a, 'essouffle');
  yield* act(a, 'joie');
 }]]);
 X.cerfvolant.w = () => vente() ? 0.8 : 0;
 const pluvieux = () => S.kind === 'pluie' && S.force > 0.2;
 const flaque = () => w.things.find(t => t.k === 'flaque' && t.size > 0.45 && !t.by && t.x > LO + 10 && t.x < nx - 40);
 scene('parapluie', "on", 160, () => pluvieux() ? 2 : 0, function* (a) {
  const f = front(a),
   z = a.l.x + f * 10;
  void z;
  const b = F.add('parapluie', {
   x: a.l.x + f * 9,
   y: -60,
   teinte: r() * 4 | 0
  });
  let u = 0;
  const m = () => [a.l.x + (a.l.p.flip > 0.5 ? 1 : -1) * 10 * a.size, a.l.floor + (a.l.p.lift ?? 0) * a.l.k + (8 + 3 * Math.sin(a.l.p.wing)) * a.size];
  b.LIB = 1;
  yield* act(a, 'leve');
  yield* act(a, 'coiffe');
  fini(() => {
   u = Math.min(1, u + 1 / 34);
  }, () => u >= 1);
  b.main = () => {
   const q = m();
   return [q[0], q[1] - 62 * (1 - u) ** 2];
  };
  yield 0.7;
  b.ouvre = 1;
  F.eclats(b.x, 40, 7, ['#b7d3e2', '#9fc3d6'], 90);
  a.hold = { wing: 0.42, sq: 0.03 };
  yield 0.35;
  return { b, m };
 }, [['abri', 1, function* (a, { b }) {
  yield* act(a, 'tient');
  yield* act(a, 'secoue1');
  a.hold = { wing: 0.42 };
  yield* marche(a, 2);
  yield* act(a, 'tient');
  if (odds(0.5)) yield* act(a, 'petitchant');
  b.do = 'range';
  yield* act(a, 'sesecoue');
 }], ['tourne', 1.3, function* (a, { b }) {
  b.vr = 3;
  yield* act(a, 'faittourner');
  b.vr = 11;
  yield* act(a, 'faittourner');
  a.hold = { wing: 0.5 };
  yield* marche(a, 2);
  b.vr = 15;
  yield* act(a, 'vrille');
  yield* act(a, 'joie');
  b.do = 'range';
  yield 0.5;
 }], ['retourne', 1.3, function* (a, { b }) {
  yield* act(a, 'tient');
  S.wind = one([-1, 1]);
  S.aim = 0.75;
  yield 0.8;
  b.penche = S.wind * 0.35;
  yield* act(a, 'tientbon', S.wind > 0 ? 0 : 1);
  b.envers = 1;
  F.eclats(b.x, 52, 9, ['#b7d3e2', '#9fc3d6'], 110);
  yield* act(a, 'surprend');
  S.aim = null;
  S.gust *= 0.4;
  yield* act(a, 'leve');
  b.penche = 0;
  yield* act(a, 'soupir');
  yield* act(a, 'croc');
  b.envers = 0;
  yield 0.3;
  yield* act(a, 'hoche');
  S.gust = 0;
  b.do = 'range';
  yield* act(a, 'dosrond');
 }], ['envole', 1.3, function* (a, { b, m }) {
  yield* act(a, 'tient');
  const s = cote(a);
  S.wind = s;
  S.aim = 0.5;
  yield 0.7;
  b.penche = -s * 0.2;
  yield* act(a, 'surprend');
  let on = true,
   u = 0,
   x = a.l.x;
  const x1 = pose(a, W / 2 + s * W * 0.3) ?? a.l.x,
   x0 = x,
   T = 6.5;
  fini(() => {
   u = Math.min(1, u + 1 / 60 / T);
  }, () => !on);
  const top = Math.min(H * 0.5, H - 130);
  porte(a, () => [x0 + (x1 - x0) * u * u * (3 - 2 * u), Math.sin(Math.PI * u) ** 0.8 * top + Math.sin(u * 22) * 4 * Math.sin(Math.PI * u)], () => !on);
  void m;
  void x;
  yield* act(a, 'accroche');
  a.hold = { pend: 1, wing: 0.5, ft: -0.12, gy: 1, sway: 0.05 };
  yield attend(() => u >= 1, 9);
  on = false;
  a.floor = null;
  a.hold = null;
  S.aim = null;
  S.gust = 0;
  S.wind = 0;
  yield 0.2;
  yield* act(a, 'atterrit');
  yield* act(a, 'fier');
  b.do = 'range';
 }]]);
 X.parapluie.w = a => pluvieux() ? 1.1 : 0;
 G.secoue1 ??= () => [[0.4, { ft: 0.3, gy: -1 }], [0.6, { turn: 0.7 }], [0.3, { ft: 0, gy: 0, turn: 0 }]];
 function* marche(a, n) {
  const s = cote(a);
  for (let i = 0; i < n; i++) {
   if (!libre(a, s * 34)) return;
   const g = a.hold;
   yield* hop(a, a.l.x + s * 32, 3);
   a.hold = g;
  }
 }
 X.flaques = {
  dit: "on",
  cool: 60,
  w: a => flaque() ? 1.2 + 2 * a.soul.joueur : 0,
  *go(a) {
   yield* histoire('flaques', FLAQUES.map(([n, p, f]) => [n, p, () => f(a)]));
   sat(a, 'ennui');
  }
 };
 const eclabousse = (x, n = 14, v = 85) => F.eclats(x, 1, n, ['#9fc3d6', '#86a9bd', '#b7d3e2'], v);
 const FLAQUES = [['joints', 1.3, function* (a) {
  for (let i = 0; i < 3; i++) {
   const t = flaque();
   if (!t) return;
   t.by = a;
   yield* pres(a, t.x, 42);
   yield* act(a, 'ramasse');
   yield* fly(a, free(a, t.x) ?? a.l.x, 0, [{
    x: (a.l.x + t.x) / 2,
    y: 54,
    v: 180
   }]);
   eclabousse(a.l.x, 20, 120);
   t.ring = 0.5;
   t.rx = a.l.x;
   salient(a, 1);
   yield* act(a, i ? 'joie' : 'surprend');
   t.by = null;
   if (odds(0.4)) return;
  }
 }], ['pietine', 1, function* (a) {
  const t = flaque();
  if (!t) return;
  t.by = a;
  yield* to(a, t.x);
  const e = { on: true };
  side(function* () {
   while (e.on) {
    eclabousse(a.l.x + between(-6, 6), 3, 60);
    t.ring = 0.5;
    t.rx = a.l.x;
    yield 0.22;
   }
  }(), null);
  yield* act(a, 'pietine');
  yield* act(a, 'claquettes');
  e.on = false;
  t.by = null;
  yield* act(a, 'sesecoue');
 }], ['miroir', 1.1, function* (a) {
  const t = flaque();
  if (!t) return;
  t.by = a;
  yield* pres(a, t.x, 20 + 8 * t.wide * t.size);
  yield* act(a, 'miroir');
  yield* act(a, 'reverence');
  yield* act(a, 'miroir');
  eclabousse(t.x, 6, 60);
  t.ring = 0.5;
  t.rx = t.x;
  yield* act(a, 'surprend');
  yield* act(a, 'penche');
  t.by = null;
 }], ['course', 0.9, function* (a) {
  const s = cote(a),
   z = free(a, dans(a.l.x + s * W * 0.34));
  if (z === null) return;
  const e = { on: true };
  side(function* () {
   while (e.on) {
    if (S.wet > 0.1) eclabousse(a.l.x - s * 8, 2, 50);
    yield 0.12;
   }
  }(), null);
  yield* run(a, z, 120, true);
  e.on = false;
  yield* act(a, 'derape' + (s > 0 ? 'D' : 'G'));
  yield* act(a, 'fier');
 }]];
 w.histoires.flaques = FLAQUES.map(q => q[0]);
 X.surf = {
  dit: "on",
  cool: 70,
  w: a => vente() && S.gust > 0.2 ? 1 + 1.6 * a.soul.hardi : 0,
  *go(a) {
   yield* histoire('surf', SURF.map(([n, p, f]) => [n, p, () => f(a)]));
   sat(a, 'ennui');
  }
 };
 const SURF = [['surplace', 1.2, function* (a) {
  const s = -S.wind || 1,
   x0 = a.l.x,
   y = Math.min(H - 80, H * between(0.42, 0.6));
  yield* turn(a, x0 + s * 50);
  yield* act(a, 'ramasse');
  let on = true,
   t = 0;
  const e = between(7, 10);
  fini(() => {
   t += 1 / 60;
  }, () => !on);
  porte(a, () => {
   const k = Math.min(1, t / 2.4),
    q = k * k * (3 - 2 * k);
   return [x0 + q * (Math.sin(t * 0.8) * 16 - s * S.gust * 26), q * (y + Math.sin(t * 1.5) * 9 + S.gust * 20)];
  }, () => !on);
  side(function* () {
   while (t < 1.8) yield* act(a, 'bat');
  }(), null);
  a.busy = true;
  yield attend(() => t > 2, 4);
  a.hold = { wing: 1, lean: 0.34, ft: 0.24, fan: 1, pend: 1 };
  while (t < e) {
   yield between(0.6, 1.3);
   a.hold = {
    ...a.hold,
    sway: between(-0.13, 0.13),
    wing: between(0.8, 1.15),
    lid: odds(0.4) ? 0.6 : 0
   };
  }
  on = false;
  a.hold = null;
  yield 0;
  yield* descend(a, x0 - s * 40, [{ x: x0 - s * 30, y: H * 0.26, v: 130, trick: 'glide' }]);
  yield* act(a, 'fier');
 }], ['montagnes', 1, function* (a) {
  const s = S.wind || 1,
   L = [];
  for (let i = 0; i < 5; i++) L.push({
   x: Math.max(40, Math.min(W - 40, a.l.x + s * (i + 1) * W * 0.12)),
   y: H * (i % 2 ? 0.3 : 0.76),
   v: i % 2 ? 330 : 190,
   trick: i % 2 ? undefined : 'glide'
  });
  yield* fly(a, pose(a, L.at(-1).x) ?? a.l.x, 0, L);
  yield* act(a, 'essouffle');
 }], ['reculons', 0.9, function* (a) {
  yield* turn(a, a.l.x - S.wind * 50);
  yield* act(a, 'tientbon', S.wind > 0 ? 0 : 1);
  yield* act(a, 'souleve', S.wind > 0 ? 0 : 1);
  yield* act(a, 'culbute');
  yield* act(a, 'boude');
 }]];
 w.histoires.surf = SURF.map(q => q[0]);
 X.langue = {
  dit: "on",
  cool: 60,
  w: () => S.kind === 'neige' ? 1.1 : 0,
  *go(a) {
   yield* act(a, 'langue');
   yield* act(a, 'frisson1');
   if (odds(0.6)) yield* act(a, 'langue');
   yield* act(a, 'joie');
  }
 };
 X.terrier = {
  dit: "on",
  cool: 240,
  w: a => neige(a) && S.deep > 5 ? 0.9 : 0,
  *go(a) {
   yield* act(a, 'tetedansneige');
   const x = a.l.x;
   for (let i = 0; i < 3; i++) {
    yield* act(a, 'pietine');
    S.powder(x - 12, 6, 4, -40, 60);
    S.powder(x + 12, 6, 4, 40, 60);
    a.cacheT = (8 + i * 9) * a.size;
   }
   a.busy = true;
   a.hold = { puff: 0.1, turn: 0.5 };
   yield between(2, 3.5);
   a.l.face = 1 - a.l.face;
   yield between(1.5, 3);
   a.cacheT = 34 * a.size;
   yield 1.3;
   a.cacheT = 0;
   a.hold = null;
   a.busy = false;
   for (let i = 0; i < 12; i++) S.powder(a.l.x + between(-16, 16), 8, 1, between(-60, 60), 110);
   yield* act(a, 'bat');
   a.snow = 0.8;
   yield* act(a, 'sesecoue');
   a.snow = 0;
  }
 };
 const decore = (n, o) => {
  const b = S.balls.find(b => b.face && !b.deco);
  if (b) {
   b.deco = n;
   Object.assign(b, o);
  }
  return b;
 };
 const base = X.bonhomme.go;
 function* bati(a) {
  const n0 = S.balls.filter(b => b.face).length;
  yield* base.call(X.bonhomme, a);
  yield attend(() => S.balls.filter(b => b.face).length > n0, 2);
  return S.balls.find(b => b.face && !b.deco);
 }
 X.bonhomme.go = function* (a) {
  yield* histoire('bonhomme', BON.map(([n, p, f]) => [n, p, () => f(a)]));
 };
 const BON = [['simple', 1, function* (a) {
  yield* bati(a);
 }], ['bonnet', 1.4, function* (a) {
  const b = yield* bati(a);
  if (!b) return;
  yield* act(a, 'penche');
  yield* off(a, 2.4, cote(a));
  yield* back(a, dansn(a, b.x - 50));
  yield* pres(a, b.x, 40);
  const T = 0.7,
   m = F.add('bonnet', {
    x: a.l.x,
    y: 40,
    teinte: r() * 4 | 0,
    life: 400,
    sur: () => [b.x, b.y + b.r - 1]
   }),
   u = { v: 0 },
   x0 = a.l.x,
   sur = m.sur;
  m.sur = () => {
   const q = sur(),
    k = Math.min(1, u.v);
   return [x0 + (q[0] - x0) * k, 44 + (q[1] - 44) * k + Math.sin(Math.PI * k) * 22];
  };
  fini(() => {
   u.v += 1 / 60 / T;
   if (b.gone && !m.do) {
    m.do = 'tombe';
    m.vx = 10;
    m.vy = 0;
   }
  }, () => m.gone);
  yield* act(a, 'shoot');
  b.deco = 'bonnet';
  yield* act(a, 'fier');
  yield* act(a, 'penche');
 }], ['calin', 1.2, function* (a) {
  const b = yield* bati(a);
  if (!b) return;
  b.deco = 'calin';
  yield* pres(a, b.x, 21);
  yield* act(a, 'serre');
  yield* act(a, 'frisson1');
  yield* act(a, 'joie');
 }], ['danse', 1.1, function* (a) {
  const b = yield* bati(a);
  if (!b) return;
  b.deco = 'danse';
  yield* pres(a, b.x, 44);
  yield* act(a, 'reverence');
  yield 0.6;
  yield* act(a, 'balance');
  yield* act(a, 'claquettes');
  const s = Math.sign(b.x - a.l.x) || 1,
   z = free(a, b.x + s * 46);
  if (z !== null && clearSnow(z)) {
   yield* fly(a, z, 0, [{ x: b.x, y: 78, v: 170 }]);
   yield* turn(a, b.x);
  }
  yield* act(a, 'balance');
 }]];
 w.histoires.bonhomme = BON.map(q => q[0]);
 const dansn = (a, x) => free(a, dans(x)) ?? LO,
  clearSnow = x => x > LO && x < nx - 50;
 side(function* () {
  for (;;) {
   yield between(2.2, 3.4);
   const a = w.hero;
   if (a && here(a) && a.level !== 'nid' && (S.deep > 1.5 || S.kind === 'neige' && S.force > 0.5) && !a.cache && a.l.p.lean < 0.4) {
    const [x, y] = bec1(a, 3, 1)();
    for (let i = 0; i < 2; i++) bouffee(x + vers(a) * i * 2, y, {
     vx: vers(a) * between(14, 24),
     vy: 5,
     up: 9,
     r0: 1,
     r1: 4 + i,
     a: 0.5,
     life: 1.1,
     c: '#d5dde4'
    });
   }
  }
 }(), null);
 const V = [['looping', 1.2, function* (a) {
  const s = cote(a),
   R = Math.min(H * 0.2, 80),
   cx = Math.max(R + 40, Math.min(W - R - 40, a.l.x + s * (R + 50))),
   cy = H * 0.5,
   L = [{ x: cx - s * R * 1.3, y: cy - R, v: 260 }];
  for (let k = 0; k < 2; k++) for (let i = 0; i < 6; i++) {
   const u = -Math.PI / 2 + s * (i + 1) * Math.PI / 3;
   L.push({
    x: cx + Math.cos(u) * R,
    y: cy + Math.sin(u) * R,
    v: 270
   });
  }
  yield* fly(a, pose(a, cx + s * 40) ?? a.l.x, 0, L);
  yield* act(a, 'etourdi');
  yield* act(a, 'fier');
 }], ['pique', 1.2, function* (a) {
  const s = cote(a),
   x = Math.max(60, Math.min(W - 60, a.l.x + s * W * 0.2));
  yield* fly(a, pose(a, x + s * 50) ?? a.l.x, 0, [{ x: a.l.x + s * 20, y: H * 0.4, v: 210 }, { x: x - s * 20, y: H * 0.72, v: 170 }, { x, y: H - 58, v: 90 }, { x: x + s * 14, y: H * 0.4, v: 520 }, { x: x + s * 26, y: 34, v: 520 }, { x: x + s * 70, y: 60, v: 190, trick: 'glide' }]);
  yield* act(a, 'surprend');
  yield* act(a, 'essouffle');
 }], ['feuillemorte', 1, function* (a) {
  const x = Math.max(80, Math.min(W - 80, a.l.x)),
   L = [{ x: x + 30, y: H * 0.5, v: 230 }, { x, y: H - 60, v: 180 }];
  for (let i = 1; i < 6; i++) L.push({
   x: x + (i % 2 ? 44 : -44),
   y: (H - 60) * (1 - i / 6.4),
   v: 96,
   trick: 'glide'
  });
  yield* fly(a, pose(a, x) ?? a.l.x, 0, L);
  yield* act(a, 'hoche');
 }], ['chandelle', 0.9, function* (a) {
  const x = a.l.x;
  yield* fly(a, pose(a, x) ?? x, 0, [{ x: x + 24, y: H * 0.4, v: 120, trick: 'sing' }, { x: x - 18, y: H * 0.7, v: 100, trick: 'sing' }, { x: x + 20, y: H - 62, v: 80, trick: 'sing' }, { x, y: H * 0.34, v: 140, trick: 'glide' }]);
  yield* act(a, 'petitchant');
 }]];
 X.voltige = {
  dit: "on",
  cool: 150,
  w: a => S.kind || a.grown < 1 ? 0 : 0.35 + 1.3 * a.soul.joueur * a.need.ennui,
  *go(a) {
   yield* histoire('voltige', V.map(([n, p, f]) => [n, p, () => f(a)]));
   sat(a, 'ennui');
  }
 };
 w.histoires.voltige = V.map(q => q[0]);
 const varie = (n, L, p = 1) => {
  const A = X[n] ?? ACTS[n],
   go = A.go,
   T = [['simple', p, null], ...L];
  w.histoires[n] = T.map(q => q[0]);
  X[n] = {
   ...A,
   *go(a, b) {
    yield* histoire(n, T.map(([k, q, f]) => [k, q, f ? () => f(a, b) : () => go.call(A, a, b)]));
   }
  };
 };
 varie('toilette', [['aile', 1.2, function* (a) {
  yield* act(a, 'aile');
  if (odds(0.6)) {
   a.l.face = 1 - a.l.face;
   yield 0.25;
   yield* act(a, 'aile');
  }
  sat(a, 'sale', 0.7);
 }], ['gratte', 1, function* (a) {
  yield* act(a, 'gratte');
  if (odds(0.5)) yield* act(a, 'penche');
  sat(a, 'sale', 0.4);
 }], ['duvet', 1, function* (a) {
  yield* act(a, 'aile');
  const [x, y] = bec1(a)(),
   b = F.add('plume', {
    x,
    y,
    ph: r() * 6,
    life: 14,
    vy: 30
   });
  yield* suis(a, b, 3.5);
  yield* act(a, 'souffleenhaut');
  yield* suis(a, b, 2);
  sat(a, 'sale', 0.7);
 }], ['grande', 0.9, function* (a) {
  yield* act(a, 'queue');
  yield* act(a, 'aile');
  yield* act(a, 'gratte');
  yield* act(a, 'sesecoue');
  yield* act(a, 'fier');
  sat(a, 'sale');
 }]]);
 varie('soleil', [['etale', 1.4, function* (a) {
  yield* act(a, 'etale');
  if (odds(0.5)) yield* act(a, 'etire');
 }], ['retourne', 1, function* (a) {
  yield* act(a, 'etale');
  a.l.face = 1 - a.l.face;
  yield 0.3;
  yield* act(a, 'etale');
  yield* act(a, 'baille');
 }], ['tropchaud', 0.8, function* (a) {
  yield* act(a, 'etale');
  a.hold = { beak: 0.45, wing: 0.3, lid: 0.3 };
  yield 2;
  a.hold = null;
  yield* act(a, 'bat');
  yield* act(a, 'soupir');
 }]]);
 varie('dort', [['bascule', 1, function* (a) {
  yield* act(a, 'baille');
  yield* act(a, 'glisse1');
  yield* act(a, 'glisse1');
  yield* act(a, 'sursaut');
  sat(a, 'fatigue', 0.4);
 }], ['reve', 1.1, function* (a) {
  yield* act(a, 'baille');
  yield* act(a, 'reve');
  yield* act(a, 'penche');
  sat(a, 'fatigue', 0.5);
 }], ['bulle', 1.3, function* (a) {
  yield* act(a, 'baille');
  a.hold = { lid: 1, puff: 0.13, fy: 3, ft: -0.08 };
  yield 1.5;
  const n = 2 + (r() * 2 | 0);
  for (let i = 0; i < n; i++) {
   const b = F.add('bulle', {
    do: 'gonfle',
    x: a.l.x,
    y0: 30,
    y: 30,
    r: 1,
    R: between(5, 8),
    lent: 0.7,
    tenue: 1,
    up: 0,
    ph: r() * 6,
    life: 30,
    src: () => {
     const q = bec1(a, 1, -b.r * 1)();
     return [q[0] + vers(a) * b.r, q[1]];
    }
   });
   yield between(2, 3.2);
   if (i === n - 1) {
    b.pop = true;
    b.do = '';
    a.hold = null;
    yield* act(a, 'sursaut');
    yield* act(a, 'penche');
   } else {
    b.do = '';
    b.src = null;
    b.vy = 14;
    b.up = 12;
    b.tenue = 0;
    b.life = b.t + between(3, 5);
    yield 1;
   }
  }
  a.hold = null;
  sat(a, 'fatigue', 0.6);
 }]], 1.2);
 varie('chante', [['gorge', 1, function* (a) {
  yield* act(a, 'racle');
  yield* sing(a, 5);
  yield* act(a, 'reverence');
  sat(a, 'ennui', 0.4);
 }], ['aphone', 0.7, function* (a) {
  yield* act(a, 'racle');
  yield* act(a, 'aphone');
  yield* act(a, 'hic');
  yield* act(a, 'racle');
  yield* sing(a);
  yield* act(a, 'fier');
 }], ['haut', 0.9, function* (a) {
  yield* act(a, 'surlapointe');
  yield* sing(a, 5.5);
  yield* act(a, 'balance');
  if (odds(0.5)) yield* sing(a, 3);
 }]], 1.5);
 varie('danse', [['lente', 1, function* (a) {
  yield* act(a, 'balance');
  yield* act(a, 'balance');
  yield* act(a, 'reverence');
 }], ['claquettes', 1.2, function* (a) {
  yield* act(a, 'claquettes');
  a.l.face = 1 - a.l.face;
  yield 0.2;
  yield* act(a, 'claquettes');
 }], ['toupie', 1, function* (a) {
  yield* act(a, 'balance');
  yield* act(a, 'toupiepatte');
  yield* act(a, 'etourdi');
 }]]);
 varie('hoquet', [['souffle', 1.3, function* (a) {
  yield* act(a, 'hic');
  yield 0.8;
  yield* act(a, 'hic');
  yield* act(a, 'retient');
  yield* act(a, 'penche');
  if (odds(0.5)) {
   yield 0.6;
   yield* act(a, 'hic');
   yield* act(a, 'boude');
  }
 }], ['bulles', 1, function* (a) {
  for (let i = 0; i < 4; i++) {
   yield* act(a, 'hic');
   const [x, y] = bec1(a)();
   F.add('bulle', {
    do: '',
    x,
    y,
    r: 0.5 + between(2, 5),
    R: 5,
    up: between(10, 18),
    vy: 24,
    ph: r() * 6,
    life: between(4, 7)
   });
   yield between(0.4, 1);
  }
  yield* act(a, 'leve');
 }]]);
 varie('equilibre', [['endormi', 1, function* (a) {
  yield* act(a, 'equilibre');
  a.hold = { une: 1, lid: 1, puff: 0.1 };
  yield 3;
  a.hold = null;
  yield* act(a, 'glisse1');
 }], ['tour', 1, function* (a) {
  yield* act(a, 'equilibre');
  yield* act(a, 'toupiepatte');
  yield* act(a, 'fier');
 }]]);
 varie('pompes', [['surplace', 1, function* (a) {
  yield* act(a, 'etire');
  yield* act(a, 'surplace');
  yield* act(a, 'surplace');
  yield* act(a, 'essouffle');
 }], ['abandon', 1.1, function* (a) {
  yield* act(a, 'gonfle');
  yield* act(a, 'abandon');
  yield* act(a, 'penche');
 }]]);
 varie('toctoc', [['reponse', 1.3, function* (a) {
  const n = 2 + (r() * 2 | 0);
  for (let i = 0; i < n; i++) yield* act(a, 'toc1');
  yield* act(a, 'ecoute');
  for (let i = 0; i < n; i++) {
   F.eclats(a.l.x + front(a) * 16, 1, 3, '#8f8d85', 40);
   a.l.v.lift = 0;
   a.l.v.sq = -0.8;
   yield 0.3;
  }
  yield* act(a, 'surprend');
  yield* act(a, 'guette');
  yield* act(a, 'toc1');
  yield* act(a, 'ecoute');
  yield* act(a, 'hoche');
 }], ['rythme', 1, function* (a) {
  for (let i = 0; i < 2; i++) {
   yield* act(a, 'toc1');
   yield* act(a, 'toc1');
   yield 0.3;
   yield* act(a, 'toc1');
  }
  yield* act(a, 'claquettes');
 }]]);
 varie('cache', [['ailleurs', 1.4, function* (a) {
  yield* act(a, 'guette');
  a.busy = true;
  a.cacheT = 42 * a.size;
  yield 1.3;
  const z = free(a, dans(a.l.x + cote(a) * between(90, 170))) ?? a.l.x;
  a.l.x = a.l.home = a.goal = z;
  if (a.sp) a.sp.x = z;
  yield 0.7;
  a.cacheT = 25 * a.size;
  yield 1;
  a.l.face = 1 - a.l.face;
  yield 1;
  a.cacheT = 0;
  yield 0.5;
  a.busy = false;
  yield* act(a, 'joie');
 }], ['pasavant', 1, function* (a) {
  a.busy = true;
  a.cacheT = 42 * a.size;
  yield 2;
  for (let i = 0; i < 3; i++) {
   a.cacheT = 26 * a.size;
   yield 0.35;
   a.cacheT = 42 * a.size;
   yield between(0.5, 1.2);
  }
  a.cacheT = 0;
  a.busy = false;
  yield 0.4;
  yield* act(a, 'bat');
  yield* act(a, 'fier');
 }]]);
 varie('bord', [['caillou', 1.1, function* (a) {
  const right = !w.nest && odds(0.5),
   x = free(a, right ? HI + 4 : LO - 6, 0, LO - 8, HI + 6);
  if (x === null) return;
  yield* act(a, 'picore');
  a.carry = 'caillou';
  yield* to(a, x);
  yield* fly(a, x);
  a.l.face = right ? 1 : 0;
  yield 0.2;
  a.carry = '';
  const [q, y] = bec1(a, 6)();
  F.add('gland', { x: q, y, vx: right ? 20 : -20, vy: 0, sage: 1, caillou: 1 }).do = 'descend';
  yield* act(a, 'bord', right ? 1 : 0);
  yield 0.7;
  yield* act(a, 'ecoute');
  yield* act(a, 'hoche');
  yield* hop(a, free(a, a.l.x + (right ? -1 : 1) * 22) ?? a.l.x);
 }]]);
 varie('vrille', [['patte', 1, function* (a) {
  yield* act(a, 'toupiepatte');
  yield* act(a, 'etourdi');
  yield* act(a, 'tonk');
 }]]);
 varie('piquenez', [['glisse', 1.2, function* (a) {
  yield* act(a, 'glisse1');
  yield* act(a, 'etire');
  sat(a, 'fatigue', 0.2);
 }]]);
 varie('part', [['haut', 1.1, V[1][2]], ['tour', 1, V[0][2]]]);
 varie('douche', [['rideau', 1, function* (a) {
  a.hold = { wing: 1, ft: 0.42, lid: 1, sq: -0.05, fan: 1 };
  yield 2.2;
  a.hold = null;
  yield* act(a, 'vrille');
  yield* act(a, 'sesecoue');
  F.eclats(a.l.x, 22, 14, ['#9fc3d6', '#b7d3e2'], 90);
 }], ['chante', 1, function* (a) {
  yield* act(a, 'claquettes');
  yield* act(a, 'balance');
  yield* act(a, 'petitchant');
  yield* act(a, 'claquettes');
 }]]);
 varie('tas', [['roule', 1, function* (a) {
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
  yield* to(a, x);
  a.busy = true;
  a.cacheT = 16 * a.size;
  yield* act(a, 'pietine');
  a.cacheT = 27 * a.size;
  yield 1.8;
  a.l.face = 1 - a.l.face;
  yield 1;
  a.cacheT = 0;
  let n = 0;
  for (const p of S.P) if (p.sol && Math.abs(p.x - a.l.x) < 40) {
   p.sol = false;
   p.vy = between(110, 220);
   p.vx = (p.x - a.l.x) * 3;
   if (++n > 14) break;
  }
  a.busy = false;
  yield* act(a, 'bat');
  yield* act(a, 'joie');
 }]]);
 delete X.herisson;
 delete w.histoires.herisson;
 return { varie, bouffee };
}
