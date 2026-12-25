// @ts-nocheck: number work on small records, written by a script from the workbench where the bird's life is made.
const tone = (c, k) => '#' + [1, 3, 5].map(i => Math.min(255, Math.round(parseInt(c.slice(i, i + 2), 16) * k)).toString(16).padStart(2, '0')).join('');
const GALETS = [[13, 5, '#87847d', 0], [11.5, 5, '#ab977c', 1], [10, 4.5, '#626a75', 2], [8.5, 4, '#bdb5a6', 0], [6.5, 4, '#97705a', 0]],
 VU = new Map();
function galet(k, a) {
 const q = (Math.round(a / (Math.PI / 12)) % 12 + 12) % 12,
  id = k * 100 + q;
 let v = VU.get(id);
 if (v) return v;
 const [w, h, c, veine] = GALETS[k],
  A = q * Math.PI / 12,
  C = Math.cos(A),
  S = Math.sin(A),
  L = [],
  R = Math.ceil(w) + 1;
 for (let y = -R; y < R; y++) {
  let x0 = null,
   x1 = null;
  for (let x = -R; x < R; x++) {
   const X = x + .5,
    Y = y + .5,
    u = X * C + Y * S,
    z = -X * S + Y * C;
   if (Math.abs(u / w) ** 2.4 + Math.abs(z / h) ** 2.4 <= 1) {
    x0 ??= x;
    x1 = x;
   }
  }
  if (x0 !== null) L.push([x0, y, x1 - x0 + 1, 1]);
 }
 for (let i = 1; i < L.length; i++) {
  const p = L[i - 1],
   n = L[i];
  if (Math.abs(n[0] - p[0]) < 2 && Math.abs(n[0] + n[2] - p[0] - p[2]) < 2 && i > 1 && i < L.length - 1) {
   n[0] = p[0];
   n[2] = p[2];
  }
 }
 const n = L.length,
  out = [],
  pal = i => i < 1 ? tone(c, 1.28) : i < Math.max(2, n * .4) ? tone(c, 1.12) : i >= n - 2 ? tone(c, .74) : c;
 L.forEach((l, i) => {
  const p = out.at(-1),
   t = pal(i);
  if (p && p[4] === t && p[0] === l[0] && p[2] === l[2]) p[3]++;else out.push([...l, t]);
 });
 if (veine === 1) out.push([Math.round(-w * .3 * C) - 1, Math.round(-w * .3 * S), 5, 1, '#d8c6a8']);
 if (veine === 2) out.push([Math.round(w * .25 * C) - 1, Math.round(w * .25 * S) - 2, 2, 4, '#aeb6bf']);
 v = {
  D: out,
  haut: -L[0][1] / 2,
  bas: (L.at(-1)[1] + 1) / 2
 };
 VU.set(id, v);
 return v;
}
export function objets(X, h) {
 const { w, F, S, r, between, odds, one, act, turn, to, hop, fly, free, taken, here, side, note, sat, salient, W, H, LO, HI, nx, bout, reach, aim, cale } = h;
 const { scene, histoire, suis, fini, bec1, cote, front, dans, calme } = h,
  { STEP, DRAW, BACK, DROIT, trait } = F.kit,
  kill = b => {
   b.gone = true;
  },
  TAU = Math.PI * 2;
 const sens = a => a.l.face ? 1 : -1,
  attend = (ok, s = 4) => {
   const e = w.t + s;
   return () => ok() || w.t > e;
  };
 const tient = (a, p) => {
   a.hold = p;
  },
  repos = a => {
   const p = a.hold;
   a.hold = null;
   if (p) for (const k in p) a.l.to[k] = 0;
  };
 const demi = (q, s = 1) => {
   const g = galet(q.k, q.a);
   return s > 0 ? g.bas : g.haut;
  },
  haute = k => GALETS[k][1],
  large = k => GALETS[k][0] / 2;
 STEP.galets = (b, dt) => {
  b.thv = ((b.thv ?? 0) - (b.th ?? 0) * 38 * dt) * (1 - dt * 1.5);
  b.th = (b.th ?? 0) + b.thv * dt;
  let y = 0;
  b.P.forEach((q, i) => {
   const T = GALETS[q.k],
    cy = y + T[1] / 2;
   y += T[1];
   q.tx = b.px + (q.dx ?? 0) + b.th * cy * (i ? 1 : 0);
   q.ty = cy;
   const k = Math.min(1, dt * 16);
   q.x += (q.tx - q.x) * k;
   q.vy = Math.max(-220, (q.vy ?? 0) - 700 * dt);
   q.y = Math.max(q.ty, q.y + q.vy * dt);
   if (q.y === q.ty) q.vy = 0;
   const plat = Math.round(q.a / Math.PI) * Math.PI;
   q.a += (plat + (i ? b.th * 1.6 : 0) - q.a) * k;
  });
  b.top = y;
  for (const q of b.Q) {
   if (q.t0 > 0) {
    q.t0 -= dt;
    continue;
   }
   if (q.e === 'bec') {
    const m = b.bec(),
     f = b.qui.l.face ? 1 : -1,
     k = Math.min(1, dt * 9);
    q.ox += (f * (large(q.k) - 1.5) - q.ox) * k;
    q.oy += (-1 - q.oy) * k;
    const x = m[0] + q.ox,
     vx = (x - q.x) / dt;
    q.x = x;
    q.y = m[1] + q.oy;
    q.w = (q.w ?? 0) + ((f * .22 - q.a0) * 60 - (q.w ?? 0) * 7 - vx * .05) * dt;
    q.a0 += q.w * dt;
    q.a = q.a0;
   } else if (q.e === 'libre') {
    q.vy -= 620 * dt;
    q.x += q.vx * dt;
    q.y += q.vy * dt;
    q.a += q.va * dt;
    const g = demi(q);
    if (q.y <= g) {
     q.y = g;
     if (q.vy < -70) {
      q.vy *= -.4;
      q.vx *= .86;
     } else q.vy = 0;
     if (q.but !== undefined) {
      const r = q.but - q.x;
      q.vx += (Math.sign(r) * Math.max(25, Math.min(150, Math.abs(r) * 1.7)) - q.vx) * Math.min(1, dt * 5);
      if (Math.abs(r) < 2.5) {
       q.vx = 0;
       q.but = undefined;
      }
     } else q.vx *= 1 - (q.f ?? .9) * dt;
     q.va = Math.max(-13, Math.min(13, q.vx / 5));
     if (Math.abs(q.vx) < 24) {
      q.e = 'cale';
      q.fin = Math.round((q.a + Math.sign(q.vx) * .5) / Math.PI) * Math.PI;
     }
    }
    if (q.x < -30 && q.vx < 0) q.e = 'loin';
   } else if (q.e === 'cale') {
    const d = q.fin - q.a;
    q.w = (q.w ?? q.va) + (d * 70 - (q.w ?? q.va) * 9) * dt;
    q.a += q.w * dt;
    q.vx *= 1 - 6 * dt;
    q.x += q.vx * dt;
    q.y = demi(q);
    if (Math.abs(d) < .03 && Math.abs(q.w) < .3) {
     q.a = 0;
     q.e = 'sol';
     q.w = 0;
     q.y = haute(q.k) / 2;
    }
   }
  }
  const G = b.Q.filter(q => q.e === 'sol' || q.e === 'cale'),
   socle = b.P[0];
  for (const p of G) {
   for (const q of G) if (p !== q) {
    const m = large(p.k) + large(q.k) + 1,
     d = p.x - q.x;
    if (Math.abs(d) < m) p.x += (d >= 0 ? 1 : -1) * 14 * dt;
   }
   if (socle) {
    const d = p.x - socle.x;
    if (Math.abs(d) < large(p.k) + large(socle.k) + 1) p.x += (d >= 0 ? 1 : -1) * 28 * dt;
   }
  }
  if (b.fane) {
   b.bas = (b.bas ?? 0) + dt * 5;
   if (b.bas > 26) kill(b);
  }
 };
 DRAW.galets = b => {
  const out = [];
  for (const q of [...b.Q, ...b.P]) {
   if (q.t0 > 0 || q.e === 'loin') continue;
   const x = Math.round((q.x - b.x) * 2),
    y = Math.round(-q.y * 2);
   for (const d of galet(q.k, q.a).D) out.push([x + d[0], y + d[1], d[2], d[3], d[4]]);
  }
  return out;
 };
 DROIT.add('galets');
 function* arrivent(a, K) {
  const n = K.length,
   P = Math.max(LO + 14, Math.min(nx - 78 - 25 * n, a.l.x - 62 - 25 * n)),
   z = free(a, dans(P + 62 + 25 * n, 24));
  if (z !== null && Math.abs(z - a.l.x) > 12) yield* to(a, z);
  const b = F.add('galets', {
   x: P,
   y: 0,
   px: P,
   Q: [],
   P: [],
   bec: () => bout(a),
   qui: a
  });
  K.forEach((k, i) => {
   b.Q.push({
    k,
    e: 'libre',
    but: P + 42 + 25 * i,
    x: -14,
    y: between(16, 30),
    vx: between(150, 200),
    vy: between(40, 110),
    a: r() * 6,
    va: 9,
    t0: (n - 1 - i) * .4
   });
  });
  yield* turn(a, P);
  const loin = b.Q.at(-1);
  yield* suis(a, loin, 6, () => loin.e === 'sol' || loin.e === 'cale');
  yield* suis(a, b.Q[0], 5, () => b.Q.every(q => q.e === 'sol'));
  yield* act(a, 'penche');
  return b;
 }
 const surlui = (a, x) => free(a, Math.max(LO, Math.min(HI, x))) ?? a.l.x;
 function* prend(a, b, q, f = q.x > a.l.x ? 1 : -1) {
  const gx = q.x - f * (large(q.k) - 1.5),
   gy = q.y + .5,
   A = aim(a, gx, gy, f > 0 ? 1 : 0);
  if (Math.abs(A.x - a.l.x) > 26) yield* to(a, surlui(a, A.x));
  yield* turn(a, q.x);
  yield* cale(a, A.x);
  if (!here(a)) return false;
  a.busy = true;
  const bas = { lean: A.lean, ft: A.ft, fy: A.fy, gy: 1 };
  tient(a, { ...bas, beak: .6 });
  yield .34;
  tient(a, { ...bas, beak: .14, sq: .05 });
  yield .14;
  const m = bout(a),
   i = b.P.indexOf(q);
  if (i >= 0) {
   b.P.splice(i, 1);
   b.Q.push(q);
  }
  q.ox = q.x - m[0];
  q.oy = q.y - m[1];
  q.a0 = q.a % Math.PI;
  q.w = 0;
  q.e = 'bec';
  const lourd = GALETS[q.k][0] / 13;
  tient(a, { lean: .2, sq: .1 * lourd, beak: .14, wing: .3 * lourd, gy: .6, trem: lourd > .8 ? .4 : 0 });
  yield .22 + .3 * lourd;
  tient(a, { lean: .02, ft: .14, beak: .14, sq: .03, wing: .08, gy: .3 });
  yield .25;
  a.busy = false;
  return true;
 }
 function* pose(a, b, q, dx = 0) {
  const i = b.P.length,
   cx = b.px + dx,
   cy = b.top + haute(q.k) / 2,
   f = -1,
   A = aim(a, cx - f * (large(q.k) - 1.5), cy + 2, 0),
   x = Math.max(A.x, b.px + 17 * a.size);
  if (Math.abs(x + 12 - a.l.x) > 14) yield* to(a, surlui(a, x + 12), { v: 40 });
  yield* turn(a, b.px);
  if (!here(a)) return false;
  a.busy = true;
  const P = { lean: A.lean, ft: A.ft, fy: A.fy, beak: .14, gy: .8, lid: .25 };
  tient(a, { ...P, ft: A.ft + .14 });
  yield* cale(a, x, 32);
  tient(a, P);
  yield .22;
  if (i > 1) for (const d of [1.6, -1.2]) {
   yield* cale(a, x + d, 9);
   yield .1;
  }
  b.Q.splice(b.Q.indexOf(q), 1);
  q.dx = dx;
  q.vy = 0;
  q.a = q.a0;
  b.P.push(q);
  q.e = 'pile';
  tient(a, { ...P, beak: .5, lid: 0 });
  if (i) b.thv += (odds(.5) ? 1 : -1) * (.12 + .1 * i);
  yield .2;
  tient(a, { beak: 0, ft: .04, gy: .2, sq: .02 });
  yield* cale(a, x + 12, 30);
  repos(a);
  a.busy = false;
  return true;
 }
 function* tour(a, b, fin = 9) {
  let i = 0;
  while (b.Q.length && i < fin) {
   const q = b.Q.filter(q => q.e === 'sol').sort((p, q) => p.x - q.x)[0];
   if (!q || !(yield* prend(a, b, q)) || !(yield* pose(a, b, q, i ? between(-1.4, 1.4) : 0))) return false;
   if (++i > 1) yield* veille(a, b, i < 3 ? .5 : 1);
  }
  return here(a);
 }
 function* veille(a, b, s, serre = 1) {
  const e = w.t + s;
  a.busy = true;
  while (here(a) && w.t < e) {
   a.hold = {
    ft: .1 + b.th * 1.4,
    sway: b.th * -.9,
    rond: Math.abs(b.th) > .05 ? 1 : 0,
    gy: -.2,
    sq: -.03 * serre,
    wing: Math.min(.5, Math.abs(b.th) * 4)
   };
   yield .05;
  }
  repos(a);
  a.busy = false;
 }
 const ecroule = (b, d = -1) => {
  const L = b.P.splice(1);
  L.forEach((q, i) => {
   const s = i === L.length - 1 ? -d : d;
   q.e = 'libre';
   q.f = 2.2;
   q.vx = s * (26 + 22 * i + between(0, 18));
   q.vy = 14 * i;
   q.va = s * (2 + i * 1.5);
   b.Q.push(q);
  });
  b.thv = 0;
  b.th = 0;
 };
 const GAL = [['tombe', 1.2, [1, 3, 4, 0], function* (a, b) {
  if (!(yield* tour(a, b, 3))) return;
  const g = b.Q[0];
  if (!g || !(yield* prend(a, b, g))) return;
  if (!(yield* pose(a, b, g, 1.2))) return;
  b.thv = .55;
  yield* veille(a, b, .8);
  b.thv += Math.sign(b.thv || 1) * .7;
  yield* veille(a, b, .7);
  ecroule(b);
  yield* act(a, 'surprend');
  const q = b.Q.at(-1);
  yield* suis(a, q, 3, () => q.e === 'sol');
  yield* act(a, 'snobe');
  const p = b.Q.filter(q => q.e === 'sol').sort((p, q) => q.k - p.k)[0];
  if (p && (yield* prend(a, b, p)) && (yield* pose(a, b, p))) {
   yield* act(a, 'fier');
  }
 }], ['tient', 1, [0, 1, 2, 3, 4], function* (a, b) {
  if (!(yield* tour(a, b))) return;
  b.thv += .5;
  yield* veille(a, b, 2.2);
  yield* act(a, 'fier');
  side(function* () {
   yield .7;
   b.thv += .75;
  }(), null);
  yield* act(a, 'claquettes');
  yield* act(a, 'fige');
  yield* veille(a, b, 2);
  yield* act(a, 'soupir');
 }], ['pousse', 1, [0, 2, 3], function* (a, b) {
  if (!(yield* tour(a, b))) return;
  yield* act(a, 'snobe');
  yield* turn(a, a.l.x + 40);
  yield .5;
  yield* turn(a, b.px);
  const q = b.P.at(-1),
   A = aim(a, q.x + large(q.k), q.y, 0),
   P = { lean: A.lean, ft: A.ft, fy: A.fy, beak: 0, gy: .5 };
  a.busy = true;
  tient(a, { ...P, lean: A.lean - .08 });
  yield* cale(a, Math.max(A.x, b.px + 16) + 5, 20);
  yield .5;
  tient(a, P);
  yield* cale(a, a.l.x - 6, 70);
  const L = b.P.at(-1);
  b.P.pop();
  Object.assign(L, { e: 'libre', f: 2.2, vx: -70, vy: 20, va: -4 });
  b.Q.push(L);
  b.thv = -.5;
  yield .35;
  repos(a);
  ecroule(b);
  a.busy = false;
  yield* suis(a, L, 1.6, () => L.e === 'sol');
  yield* act(a, 'joie');
 }], ['nappe', 1.2, [0, 1, 3, 4], function* (a, b) {
  if (!(yield* tour(a, b))) return;
  const q = b.P[0],
   A = aim(a, q.x + large(q.k) - 1.5, q.y + .5, 0);
  yield* act(a, 'penche');
  a.busy = true;
  yield* cale(a, A.x);
  const P = { lean: A.lean, ft: A.ft, fy: A.fy, gy: 1 };
  tient(a, { ...P, beak: .6 });
  yield .4;
  tient(a, { ...P, beak: .14, trem: .5 });
  yield .8;
  const m = bout(a);
  b.P.shift();
  b.Q.push(q);
  q.ox = q.x - m[0];
  q.oy = q.y - m[1];
  q.a0 = q.a % Math.PI;
  q.w = 0;
  q.e = 'bec';
  tient(a, { lean: -.08, ft: .1, beak: .14, wing: .8, sq: .06, rond: 1 });
  yield* cale(a, a.l.x + 20, 150);
  b.thv += .45;
  yield* veille2(a, b, 1.8);
  if (yield* pose(a, b, q)) yield* act(a, 'fier');
 }]];
 function* veille2(a, b, s) {
  const e = w.t + s;
  while (here(a) && w.t < e) {
   a.hold = { beak: .14, rond: 1, sway: b.th * -.9, ft: .08, wing: .2 };
   yield .05;
  }
 }
 X.pile = {
  dit: "on",
  cool: 420,
  w: a => S.busy || w.actors.length > 1 ? 0 : .12 + .6 * a.soul.adroit * a.need.ennui,
  *go(a) {
   let b;
   yield* histoire('pile', GAL.map(([n, p, K, f]) => [n, p, function* () {
    b = yield* arrivent(a, K);
    yield* f(a, b);
   }]));
   repos(a);
   a.busy = false;
   if (b) {
    for (const q of b.Q) if (q.e === 'bec') Object.assign(q, { e: 'libre', vx: 0, vy: 0, va: 0, f: 3 });
    b.fane = 1;
   }
   sat(a, 'ennui');
  }
 };
 w.histoires.pile = GAL.map(q => q[0]);
 const N = 16,
  TOIT = H + 5;
 STEP.corde = (b, dt) => {
  const but = b.do === 'remonte' ? 1 : b.LL;
  b.vl = (b.vl ?? 0) + ((but - b.L) * (b.do === 'remonte' ? 5 : 9) - (b.vl ?? 0) * 5) * dt;
  b.L = Math.max(1, b.L + b.vl * dt);
  b.R ??= F.corde(b.x, TOIT, N, .5);
  const R = b.R,
   end = b.on?.(),
   long = end ? Math.hypot(end[0] - b.x, end[1] - TOIT) : 0,
   vise = end ? Math.max(0, long - b.L) : 0;
  b.ty = b.ty ?? 0;
  b.tv = ((b.tv ?? 0) + (vise - b.ty) * 420 * dt) * (1 - 9 * dt);
  b.ty += b.tv * dt;
  const libre = b.do === 'tombe',
   len = b.L / (N - 1),
   vent = S.wind * S.gust * 600 * dt * dt;
  for (let i = libre ? 0 : 1; i < N; i++) {
   const q = R[i],
    k = q[1] < 1.2 ? .8 : .99,
    vx = (q[0] - q[2]) * k,
    vy = (q[1] - q[3]) * k;
   q[2] = q[0];
   q[3] = q[1];
   q[0] += vx + vent;
   q[1] += vy - 520 * dt * dt;
  }
  const A = libre && b.sur ? b.sur.l : null;
  if (A) for (const [i, q] of R.entries()) if (q[1] > 34) {
   const d = (A.x + (i / (N - 1) - .5) * 40 * (b.cote ?? 1) - q[0]) * dt * 7;
   q[0] += d;
   q[2] += d;
  }
  for (let k = 0; k < 14; k++) {
   if (!libre) {
    R[0][0] = b.x;
    R[0][1] = TOIT - b.ty;
   }
   if (end) {
    R[N - 1][0] = end[0];
    R[N - 1][1] = end[1];
   }
   for (let i = 1; i < N; i++) {
    const p = R[i - 1],
     c = R[i],
     dx = c[0] - p[0],
     dy = c[1] - p[1],
     d = Math.hypot(dx, dy) || 1,
     e = (d - len) / d / 2;
    if (d < len && !end) continue;
    p[0] += dx * e;
    p[1] += dy * e;
    c[0] -= dx * e;
    c[1] -= dy * e;
   }
   if (libre) for (const q of R) {
    if (q[1] < 1) q[1] = 1;
    if (A && A.mode === 'perch') {
     const dx = q[0] - A.x,
      dy = q[1] - A.y - 19,
      d = Math.hypot(dx, dy) || 1;
     if (d < 17.5) {
      q[0] = A.x + dx / d * 17.5;
      q[1] = A.y + 19 + dy / d * 17.5;
      q[2] += (q[0] - q[2]) * .5;
      q[3] += (q[1] - q[3]) * .5;
     }
    }
   }
  }
  if (end && !libre && long > b.L - 2) for (let i = 1; i < N - 1; i++) {
   const u = i / (N - 1),
    k = Math.min(1, dt * 14);
   R[i][0] += (R[0][0] + (end[0] - R[0][0]) * u - R[i][0]) * k;
   R[i][1] += (R[0][1] + (end[1] - R[0][1]) * u - R[i][1]) * k;
  }
  if (S.hand && w.t - S.hand.t < .15) for (const q of R) if (Math.hypot(q[0] - S.hand.x, q[1] - S.hand.y) < 9) q[0] += Math.sign(q[0] - S.hand.x) * 40 * dt;
  b.y = R[N - 1][1];
  b.px = b.px ?? R[N - 1][0];
  const v = (R[N - 1][0] - b.px) / dt;
  b.px = R[N - 1][0];
  b.fr = (b.fr ?? 0) + (Math.max(-1, Math.min(1, v / 60)) - (b.fr ?? 0)) * Math.min(1, dt * 8);
  if (b.do === 'remonte' && b.L < 5) kill(b);
  if (b.fane) {
   b.bas = (b.bas ?? 0) + dt * 5;
   if (b.bas > 24) kill(b);
  }
 };
 DRAW.corde = b => {
  const R = b.R,
   bas = b.bas ?? 0,
   out = [],
   P = R.map((q, i) => {
    const p = R[i - 1] ?? q,
     n = R[i + 1] ?? q;
    return [Math.round((q[0] * .5 + (p[0] + n[0]) * .25 - b.x) * 2), Math.round((H - (q[1] * .5 + (p[1] + n[1]) * .25) + bas) * 2)];
   });
  P[N - 1] = [Math.round((R[N - 1][0] - b.x) * 2), Math.round((H - R[N - 1][1] + bas) * 2)];
  let j = 0,
   biais = 0;
  for (let i = 1; i < N; i++) biais += Math.min(Math.abs(P[i][0] - P[i - 1][0]), Math.abs(P[i][1] - P[i - 1][1]));
  const k = biais > 260 ? 3 : biais > 130 ? 2 : 1;
  for (let i = 1; i < N; i++) {
   const p = P[j],
    c = P[i];
   if (i < N - 1 && Math.abs((c[0] - p[0]) * (P[i + 1][1] - p[1]) - (c[1] - p[1]) * (P[i + 1][0] - p[0])) < 1.2 * Math.hypot(P[i + 1][0] - p[0], P[i + 1][1] - p[1])) continue;
   trait(p[0], p[1], c[0], c[1], k + 1, '#b79c76', out, k);
   j = i;
  }
  const [x, y] = P[N - 1],
   sol = Math.round((H - b.y + bas) * 2),
   couche = b.do === 'tombe' && b.y < 3,
   f = Math.round((b.fr ?? 0) * -3);
  const T = couche ? [[x - 2, y - 3, 5, 4, '#e0a53a'], [x + 3, y - 3, 7, 4, '#cf4f41'], [x + 9, y - 2, 3, 3, '#e58070']] : [[x - 2, y - 2, 5, 4, '#e0a53a'], [x - 1, y - 2, 2, 1, '#f6d68c'], [x - 2, y + 2, 5, 2, '#a83c31'], [x - 3 + f, y + 4, 7, 6, '#cf4f41'], [x - 1 + f, y + 4, 2, 6, '#e58070'], [x - 3 + f * 2, y + 10, 2, 2, '#cf4f41'], [x + 1 + f * 2, y + 10, 2, 3, '#cf4f41']];
  void sol;
  const lim = Math.round(H * 2),
   C = L => L.flatMap(q => q[1] >= lim ? [] : [[q[0], q[1], q[2], Math.min(q[3], lim - q[1]), q[4]]]);
  return [C(out), b.nu ? [] : C(T)];
 };
 const casse = (b, n) => {
  const R = b.R,
   u = Math.max(0, 1 - n / b.L),
   P = t => {
    const k = Math.min(N - 1.001, t * (N - 1)),
     i = k | 0,
     f = k - i;
    return [R[i][0] + (R[i + 1][0] - R[i][0]) * f, R[i][1] + (R[i + 1][1] - R[i][1]) * f];
   };
  const mk = (a, c, vy) => Array.from({ length: N }, (_, i) => {
   const p = P(a + (c - a) * i / (N - 1));
   return [p[0], p[1], p[0], p[1] - vy * i / N];
  });
  if (u > .05) F.add('corde', {
   x: b.x,
   L: b.L * u,
   LL: 1,
   nu: 1,
   do: 'remonte',
   R: mk(0, u, 3)
  });
  b.R = mk(u, 1, 0);
  b.do = 'tombe';
  b.L = b.LL = Math.min(n, b.L);
  b.cote = w.hero.l.face ? 1 : -1;
 };
 const HAUT = { ft: .42, sq: -.06, gy: -1 };
 const place = (a, b, f) => b.x - reach(a, { ft: .42, sq: -.06, beak: .6 }, f > 0 ? 1 : 0)[0];
 function* saisit(a, b) {
  const f = sens(a);
  a.busy = true;
  tient(a, { ...HAUT, beak: .3 });
  yield* cale(a, place(a, b, f));
  tient(a, { ...HAUT, beak: .62 });
  yield attend(() => {
   const m = bout(a),
    q = b.R[N - 1];
   return Math.hypot(m[0] - q[0], m[1] - q[1]) < 4;
  }, .9);
  let u = 0;
  const q0 = [...b.R[N - 1]];
  b.on = () => {
   u = Math.min(1, u + .12);
   const m = bout(a);
   return [q0[0] + (m[0] - q0[0]) * u, q0[1] + (m[1] - q0[1]) * u];
  };
  tient(a, { ...HAUT, beak: .12 });
  yield .26;
 }
 const lacher = (a, b) => {
  b.on = null;
  a.busy = false;
  repos(a);
 };
 function* tire(a, b, fort = 1) {
  const f = sens(a),
   x = a.l.x;
  tient(a, { ft: .2, sq: .1 * fort, lean: -.08, beak: .12, wing: .2, gy: -.6, tail: -.15 });
  yield .3;
  tient(a, { ft: .3, sq: .16 * fort, lean: -.26 * fort, beak: .12, wing: .5 * fort, gy: -.8, tail: -.3, trem: .5 * fort, lid: .35 });
  yield* cale(a, x - f * 7 * fort, 24);
  yield .45 * fort;
 }
 function* essaie(a, b) {
  yield* saisit(a, b);
  yield* tire(a, b, .55);
  lacher(a, b);
  yield* suis(a, () => [b.x, H], .9);
  yield* act(a, 'penche');
 }
 function* tirer(a, b, f) {
  if (odds(.6)) yield* essaie(a, b);
  yield* saisit(a, b);
  yield* tire(a, b, 1);
  f();
  b.on = null;
  const s = sens(a);
  a.busy = false;
  repos(a);
  side(function* () {
   yield .5;
   if (b.do !== 'tombe') b.do = 'remonte';
  }(), null);
  a.l.vx = 0;
  void s;
  yield* act(a, 'bascule');
 }
 h.G.bascule = () => [[.12, { lean: -.34, wing: .9, beak: .5, rond: 1, sq: .04, trem: 0, lid: 0 }], [.22, { hop: 5, lean: -.4, wing: 1, tail: -.3 }], [.16, { sq: .22, lean: -.2, wing: .5 }], [.3, { sq: 0, lean: .06, wing: .1, beak: 0, tail: 0 }], [.3, { lean: 0, wing: 0, rond: 0, gy: 0, ft: 0 }]];
 function pendule(a, b, v) {
  const f = sens(a),
   pose = () => ({
    ft: .44,
    beak: .12,
    pend: 1,
    wing: v.aile ?? .12,
    sway: Math.max(-.3, Math.min(.3, -v.p * f * 1.1)),
    rond: v.rond ?? 1,
    gy: v.oeil ?? .6,
    sq: -.05
   }),
   m0 = bout(a);
  v.p = Math.atan2(m0[0] - b.x, TOIT - m0[1]);
  v.w ??= 0;
  v.L = Math.hypot(m0[0] - b.x, TOIT - m0[1]);
  a.busy = true;
  a.floor = a.l.floor;
  b.on = bec1(a);
  let mx = null;
  fini(() => {
   v.w += (-900 / Math.max(60, v.L) * Math.sin(v.p) - v.w * (v.frein ?? .25)) / 60;
   v.p += v.w / 60;
   v.L += ((v.but ?? v.L) - v.L) * Math.min(1, (v.vite ?? .8) / 60);
   b.LL = b.L = v.L;
   b.vl = 0;
   a.hold = pose();
   const m = bout(a),
    o = [m[0] - a.l.x, m[1] - a.l.floor];
   mx ??= o;
   mx = [mx[0] + (o[0] - mx[0]) * .3, mx[1] + (o[1] - mx[1]) * .3];
   const x = b.x + Math.sin(v.p) * v.L - mx[0],
    y = TOIT - Math.cos(v.p) * v.L - mx[1];
   a.l.x = a.l.home = a.goal = Math.max(6, Math.min(W - 6, x));
   a.floor = a.l.floor = Math.max(0, y);
  }, () => v.fin || !here(a));
 }
 function* saute(a, b, v, x) {
  v.fin = 1;
  b.on = null;
  yield 1 / 30;
  repos(a);
  a.l.to.pend = 0;
  b.do = 'remonte';
  yield* fly(a, free(a, dans(x)) ?? LO, 0);
 }
 scene('ficelle', "on", 1600, () => calme() ? .7 : 0, function* (a) {
  const f = sens(a),
   R = reach(a, { ft: .42, sq: -.06, beak: .6 }, f > 0 ? 1 : 0),
   x = Math.max(24, Math.min(W - 24, a.l.x + R[0] + f * 5)),
   b = F.add('corde', {
    x,
    L: 6,
    LL: TOIT - R[1]
   });
  yield* suis(a, () => b.R?.at(-1) ?? [x, H], 5, () => Math.abs(b.L - b.LL) < 2);
  yield* act(a, 'penche');
  return b;
 }, [['confettis', 1.3, function* (a, b) {
  yield* tirer(a, b, () => {
   for (let i = 0; i < 44; i++) F.add('papier', {
    x: Math.max(6, Math.min(W - 6, a.l.x + between(-150, 150))),
    y: H + between(0, 30),
    ph: r() * 6,
    c: r() * 6 | 0,
    reste: between(3, 7),
    t: -r() * 1.2
   });
  });
  yield* act(a, 'surprend');
  yield* act(a, 'danse');
  yield* act(a, 'vrille');
  yield* act(a, 'joie');
 }], ['casse', 1.2, function* (a, b) {
  yield* tirer(a, b, () => {
   casse(b, 116);
   b.sur = a;
  });
  yield attend(() => b.R[0][1] < 60, 2.4);
  yield* act(a, 'chatouille');
  yield* act(a, 'sesecoue');
  b.sur = null;
  yield .5;
  yield* act(a, 'soupir');
  const s = b.R[N - 1][0] > a.l.x ? 1 : -1,
   q = b.R[N - 1],
   A = aim(a, q[0], 2, s > 0 ? 1 : 0);
  yield* to(a, free(a, dans(A.x)) ?? a.l.x);
  yield* turn(a, q[0]);
  a.busy = true;
  const P = { lean: A.lean, ft: A.ft, fy: A.fy, gy: 1 };
  tient(a, { ...P, beak: .6 });
  yield .4;
  b.on = bec1(a);
  tient(a, { lean: .1, ft: .1, beak: .12 });
  yield .4;
  a.busy = false;
  const z = free(a, dans(a.l.x + (a.l.x > W / 2 ? -1 : 1) * 90));
  if (z !== null) yield* to(a, z, { v: 38 });
  b.on = null;
  repos(a);
  yield* act(a, 'fier');
  b.fane = 1;
 }], ['glands', 1, function* (a, b) {
  yield* tirer(a, b, () => {
   for (let i = 0; i < 3; i++) F.add('gland', {
    x: a.l.x + (i - 1) * 26,
    y: H + i * 30,
    vy: -40,
    sage: i !== 1
   });
  });
  yield .5;
  yield* act(a, 'tonk');
  yield* act(a, 'boude');
  for (const b of F.L) if (b.k === 'gland') b.do = 'descend';
 }], ['nuit', 1, function* (a, b) {
  yield* tirer(a, b, () => {
   for (let i = 0; i < (W < 480 ? 7 : 11); i++) F.add('luciole', {
    x: between(20, W - 20),
    y: between(20, 150),
    ph: 1 + r(),
    life: 14
   });
  });
  yield* act(a, 'surprend');
  const q = F.has('luciole');
  if (q) yield* suis(a, q, 4);
  yield* act(a, 'petitchant');
 }], ['monte', 1.2, function* (a, b) {
  yield* saisit(a, b);
  yield* tire(a, b, .8);
  const v = { aile: .5, vite: .5 };
  pendule(a, b, v);
  v.but = Math.max(70, TOIT - Math.min(H - 60, 170));
  yield 1.6;
  v.aile = .15;
  yield 2.6;
  v.oeil = 1;
  yield 1.4;
  v.rond = 0;
  v.w += .5;
  yield 2;
  yield* saute(a, b, v, a.l.x + sens(a) * -60);
  yield* act(a, 'sesecoue');
 }], ['balance', 1.3, function* (a, b) {
  yield* saisit(a, b);
  const f = sens(a);
  tient(a, { ft: .4, beak: .12, lean: -.14, wing: .3 });
  yield* cale(a, a.l.x - f * 26, 40);
  yield .3;
  const v = { rond: 0, aile: .3, frein: .02 };
  pendule(a, b, v);
  v.but = v.L - 14;
  v.vite = 2.4;
  v.w += f * .5;
  for (let i = 0; i < 6; i++) {
   const s = Math.sign(v.w) || 1;
   v.w += s * .16;
   v.aile = i & 1 ? .6 : .2;
   yield attend(() => Math.sign(v.w) === -s, 4);
  }
  yield attend(() => Math.sign(v.w) === f && Math.abs(v.p) < .08, 5);
  yield* saute(a, b, v, a.l.x + f * 110);
  yield* act(a, 'joie');
 }]]);
}
