// @ts-nocheck: number work on small records, written by a script from the workbench where the bird's life is made.
import { tone, disc } from "./weather";
const ROUGE = ['#d5503f', '#f0e4cc', '#b93f31'],
 TOILES = [ROUGE, ['#4f86c4', '#e9edf0', '#3a68a0'], ['#e0a53a', '#f7e6b8', '#b9822a'], ['#5fa36a', '#eaf0d8', '#47804f']];
export function passants(w, kit) {
 const { STEP, DRAW, BACK, DROIT, LIBRE, trait, f, S, r, between, odds, one, W, H } = kit,
  kill = b => {
   b.gone = true;
  },
  TAU = Math.PI * 2,
  vers = (v, c, k) => v + (c - v) * Math.min(1, k);
 const D0 = (x, y, R, c) => disc(x, y, R, c).map(q => [q[0], -q[1], q[2], q[3], q[4]]);
 STEP.bouffee = (b, dt) => {
  b.vx = vers(b.vx, (b.dx ?? 0) + S.wind * S.gust * 160, dt * 1.4);
  b.vy = vers(b.vy, b.up ?? 16, dt * 1.6);
  b.x += b.vx * dt;
  b.y += b.vy * dt;
  if (b.t > b.life) kill(b);
 };
 DRAW.bouffee = b => {
  const u = b.t / b.life,
   R = Math.max(1, Math.round((b.r0 ?? 2) + ((b.r1 ?? 6) - (b.r0 ?? 2)) * Math.sqrt(u))),
   a = (b.a ?? 0.7) * (1 - u) ** 0.8;
  return a < 0.12 ? [] : R < 3 ? [[-R, -R, R * 2, R * 2, tone(b.c ?? '#c9ced2', a)]] : D0(0, 0, R, tone(b.c ?? '#c9ced2', a));
 };
 const bouffee = (x, y, o = {}) => f.add('bouffee', {
  x,
  y,
  vx: between(-6, 6),
  vy: 20,
  life: between(1.1, 1.9),
  ...o
 });
 STEP.bonnet = (b, dt) => {
  if (b.do === 'tombe') {
   b.vy -= 320 * dt;
   b.x += b.vx * dt;
   b.y += b.vy * dt;
   if (b.y < 0) {
    b.y = 0;
    b.vx = b.vy = 0;
    b.t2 = (b.t2 ?? 0) + dt;
    if (b.t2 > 4) {
     b.bas = (b.bas ?? 0) + dt * 9;
     if (b.bas > 13) kill(b);
    }
   }
   return;
  }
  const q = b.sur(),
   vx = (q[0] - b.x) / dt;
  b.x = q[0];
  b.y = q[1];
  b.px = vers(b.px ?? 0, Math.max(-6, Math.min(6, -vx * 0.05)), dt * 9);
  if (b.on && b.on.l.mode === 'away') kill(b);
  if (b.t > b.life) {
   b.do = 'tombe';
   b.vx = one([-1, 1]) * 26;
   b.vy = 40;
  }
 };
 DRAW.bonnet = b => {
  const [A, C, B] = TOILES[b.teinte ?? 0],
   p = Math.round(b.px ?? 0);
  return [[-13, -4, 26, 6, C], [-13, 0, 26, 2, '#cbbd9e'], [-12, -11, 24, 7, A], [-10, -15, 20, 4, A], [-6, -18, 13, 3, A], [-12, -7, 24, 2, B], [-4 + p, -25, 9, 8, C], [-3 + p, -26, 7, 10, C]];
 };
 STEP.cerf = (b, dt) => {
  const haut = b.do === 'part' ? H + 60 : b.do === 'casse' ? H + 80 : Math.min(H - 60, b.haut ?? H * 0.62),
   tx = b.do === 'casse' ? b.x + S.wind * 200 : (b.cx ?? W / 2) + Math.sin(b.t * 0.55) * 46 + Math.sin(b.t * 1.3) * 18,
   ty = haut + Math.sin(b.t * 0.9) * 26 + (b.tire ?? 0) * -18;
  b.vx = vers(b.vx, Math.max(-110, Math.min(110, (tx - b.x) * 1.1)), dt * 2);
  b.vy = vers(b.vy, Math.max(-80, Math.min(80, (ty - b.y) * 1.1)), dt * 2);
  b.x += b.vx * dt;
  b.y += b.vy * dt;
  b.a = vers(b.a ?? 0, b.vx / 130, dt * 4);
  b.tire = (b.tire ?? 0) * (1 - dt * 2);
  b.Q ??= Array.from({ length: 7 }, () => [b.x, b.y]);
  let p = [b.x - b.a * 10, b.y - 15];
  for (const q of b.Q) {
   q[0] += S.wind * 26 * dt;
   q[1] -= 30 * dt;
   const dx = q[0] - p[0],
    dy = q[1] - p[1],
    d = Math.hypot(dx, dy) || 1;
   if (d > 7) {
    q[0] = p[0] + dx / d * 7;
    q[1] = p[1] + dy / d * 7;
   }
   p = q;
  }
  if (b.y > H + 40 || b.x < -60 || b.x > W + 60) kill(b);
 };
 DRAW.cerf = b => {
  const out = [],
   [A, C, B] = TOILES[b.teinte ?? 0],
   a = Math.max(-0.5, Math.min(0.5, b.a ?? 0));
  for (let y = -24; y < 30; y += 4) {
   const n = y < -6 ? (y + 28) * 0.95 : (30 - y) * 0.52,
    x = Math.round(-a * y);
   if (n < 1) continue;
   out.push([Math.round(x - n), y, Math.round(n), 4, y < -6 ? A : C], [x, y, Math.round(n), 4, y < -6 ? C : B]);
  }
  b.Q?.forEach((q, i) => {
   const x = Math.round((q[0] - b.x) * 2),
    y = Math.round((b.y - q[1]) * 2);
   out.push(i % 2 ? [x - 4, y - 2, 8, 4, i % 4 === 1 ? A : C] : [x, y - 1, 1, 3, '#a7a59c']);
  });
  if (b.do !== 'casse') {
   const [hx, hy] = b.main?.() ?? (b.do === 'part' ? [b.x - b.vx * 0.5, b.y - 74] : [b.cx, 0]),
    n = 7,
    mou = (b.main ? 7 : 16) * (1 - 0.6 * Math.min(1, b.tire ?? 0)),
    F = u => [Math.round((hx - b.x) * u * 2), Math.round((b.y - hy) * u * 2 + Math.sin(u * Math.PI) * mou * 2)];
   let p = F(0.02);
   for (let i = 1; i <= n; i++) {
    const q = F(i / n);
    trait(p[0], p[1], q[0], q[1], 1, '#77756e', out);
    p = q;
   }
  }
  return out;
 };
 STEP.parapluie = (b, dt) => {
  const q = b.main?.();
  if (q) {
   b.x = q[0];
   b.y = q[1];
  }
  b.ov = (b.ov ?? 0) + ((b.ouvre ? 1 : 0) - (b.o ?? 0)) * 130 * dt - (b.ov ?? 0) * 11 * dt;
  b.o = Math.max(0, Math.min(1.12, (b.o ?? 0) + b.ov * dt));
  b.ret = vers(b.ret ?? 0, b.envers ? 1 : 0, dt * 12);
  b.rot = (b.rot ?? 0) + (b.vr ?? 0) * dt;
  b.vr = (b.vr ?? 0) * (1 - dt * (b.moteur ? 0 : 1.1));
  b.p = vers(b.p ?? 0, b.penche ?? 0, dt * 6);
  if (S.kind === 'pluie' && b.o > 0.7 && odds(dt * (3 + S.force * 6 + Math.abs(b.vr) * 3))) {
   const s = one([-1, 1]);
   S.P.push({
    k: 'eclat',
    x: b.x + s * 29 + (b.p ?? 0) * 40,
    y: b.y + 38,
    vx: s * Math.abs(b.vr ?? 0) * 13,
    vy: 6 + Math.abs(b.vr ?? 0) * 5,
    t: 0,
    life: 0.6,
    c: '#9fc3d6'
   });
  }
  if (b.do === 'range') {
   b.ouvre = 0;
   b.t3 = (b.t3 ?? 0) + dt;
   if (b.t3 > 0.5) {
    b.bas = (b.bas ?? 0) + dt * 70;
    if (b.bas > 72) kill(b);
   }
  }
  if (b.do === 'vole') {
   b.main = null;
   b.vx = vers(b.vx, S.wind * 150, dt);
   b.vy = vers(b.vy, 60, dt);
   b.x += b.vx * dt;
   b.y += b.vy * dt;
   if (b.x < -50 || b.x > W + 50 || b.y > H + 20) kill(b);
  }
 };
 DRAW.parapluie = b => {
  const o = b.o ?? 0,
   [A, C, B] = TOILES[b.teinte ?? 0],
   R = 6 + 54 * o,
   y0 = -76 + Math.round(30 * (1 - o)),
   h = 34 + 16 * (1 - o),
   px = y => Math.round(-(b.p ?? 0) * y * 0.8),
   out = [];
  const L = -y0 + (o > 0.5 ? 6 : 0);
  {
   const X = px(-L),
    n = Math.max(1, Math.abs(X));
   for (let i = 0; i < n; i++) {
    const y0 = Math.round(L * i / n),
     y1 = Math.round(L * (i + 1) / n);
    out.push([Math.sign(X) * i - 1, -y1, 3, y1 - y0, '#c3cbd0']);
   }
  }
  out.push([-2, -6, 5, 11, '#a86c3c'], [-9, 5, 11, 4, '#a86c3c'], [-10, 1, 4, 5, '#a86c3c']);
  const n = 7;
  for (let j = 0; j < n; j++) {
   const dome = Math.sqrt(1 - (j / n) ** 2),
    env = 0.2 + 0.8 * j / n,
    k = R * (dome + (env - dome) * (b.ret ?? 0)),
    y = Math.round(y0 - (j + 1) * h / n),
    hh = Math.ceil(h / n),
    X = px(y),
    E = [[-1, -9]];
   for (let i = 0; i < 8; i++) {
    const th = (b.rot ?? 0) + i * Math.PI / 4,
     m = (th % TAU + TAU) % TAU;
    if (Math.cos(m) > 0) E.push([Math.sin(m), i]);
   }
   E.sort((p, q) => p[0] - q[0]);
   if (E.length > 1) E[0][1] = E[1][1] + 7;
   for (let i = 0; i < E.length; i++) {
    const a = Math.round(k * E[i][0]),
     z = Math.round(k * (E[i + 1]?.[0] ?? 1));
    if (z > a) {
     out.push([X + a, y, z - a, hh, E[i][1] % 2 ? C : j < 1 && !b.ret ? B : A]);
     if (!j && o > 0.7 && !b.envers && z - a > 5) out.push([X + a + 2, y + hh, z - a - 4, 3, E[i][1] % 2 ? '#cfc4ab' : B]);
    }
   }
  }
  out.push([px(y0 - h) - 1, Math.round(y0 - h - 7), 3, 8, '#a86c3c']);
  return out;
 };
 S.toit = (x, y) => {
  for (const b of f.L) if (b.k === 'parapluie' && b.o > 0.7 && !b.envers) {
   const X = b.x + (b.p ?? 0) * 40,
    dx = Math.abs(x - X);
   if (dx < 29 && y < b.y + 39 + 17 * Math.sqrt(1 - (dx / 30) ** 2)) return true;
  }
  return false;
 };
 for (const k of ['bonnet', 'bouffee', 'cerf', 'parapluie']) DROIT.add(k);
 BACK.add('cerf');
 for (const k of ['bouffee', 'bonnet', 'cerf', 'parapluie']) LIBRE.add(k);
 return { bouffee };
}
