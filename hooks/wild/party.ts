// @ts-nocheck: number work on small records, written by a script from the workbench where the bird's life is made.
import { LEAVES, PETALS } from "./weather";
import { G } from "./gestures";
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
  cool: 240,
  w: () => S.kind === 'vent' && S.gust > 0.3 ? 0.9 : 0,
  *go(a) {
   yield* histoire('masque', FEU.map(([n, p, f]) => [n, p, () => f(a)]));
   a.hold = null;
   a.busy = false;
   a.aim = null;
   sat(a, 'ennui');
  }
 };
 const FEU = [['buisson', 1.9, function* (a) {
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
 }]];
 w.histoires.masque = FEU.map(q => q[0]);
 void hop;
 void run;
 void to;
 void LO;
 void HI;
 void bec1;
}
