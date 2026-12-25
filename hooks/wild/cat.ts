// @ts-nocheck: number work on small records, written by a script from the workbench where the bird's life is made.
const TAU = Math.PI * 2,
 PAS = 2;
export const pile = () => {
 const out = [],
  P = { lean: 0, sx: 1, sy: 1, dx: 0, dy: 0, pas: PAS };
 const bandes = (y0, y1, f, c, clip, PAS = P.pas) => {
  let p = null;
  const a = Math.floor(y0 / PAS) * PAS;
  for (let y = a; y < y1; y += PAS) {
   let q = f(y + PAS / 2);
   if (q && clip) {
    const k = clip(y + PAS / 2);
    q = k && [Math.max(q[0], k[0]), Math.min(q[1], k[1])];
   }
   if (!q) {
    p = null;
    continue;
   }
   const X0 = Math.round(q[0]),
    n = Math.round(q[1]) - X0;
   if (n < 1) {
    p = null;
    continue;
   }
   if (p && p[0] === X0 && p[2] === n) p[3] += PAS;else out.push(p = [X0, y, n, PAS, c]);
  }
 };
 const tx = (x, y) => x * P.sx + P.dx - y * P.sy * P.lean;
 const ell = (cx, cy, rx, ry, rot = 0) => {
  cx = tx(cx, cy);
  cy = cy * P.sy + P.dy;
  rx *= P.sx;
  ry *= P.sy;
  const c = Math.cos(rot),
   s = Math.sin(rot),
   A = (c / rx) ** 2 + (s / ry) ** 2,
   h = 1 / Math.sqrt((s / rx) ** 2 + (c / ry) ** 2 - (c * s * (1 / rx ** 2 - 1 / ry ** 2)) ** 2 / A);
  const f = y => {
   const v = y - cy,
    B = 2 * v * c * s * (1 / rx ** 2 - 1 / ry ** 2),
    C = v * v * ((s / rx) ** 2 + (c / ry) ** 2) - 1,
    D = B * B - 4 * A * C;
   if (D <= 0) return null;
   const q = Math.sqrt(D);
   return [cx + (-B - q) / 2 / A, cx + (-B + q) / 2 / A];
  };
  f.y0 = cy - h;
  f.y1 = cy + h;
  return f;
 };
 const poly = Q => {
  Q = Q.map(([x, y]) => [tx(x, y), y * P.sy + P.dy]);
  const f = y => {
   let a = 1e9,
    b = -1e9;
   for (let i = 0; i < Q.length; i++) {
    const p = Q[i],
     q = Q[(i + 1) % Q.length];
    if (p[1] <= y === q[1] <= y) continue;
    const x = p[0] + (y - p[1]) / (q[1] - p[1]) * (q[0] - p[0]);
    a = Math.min(a, x);
    b = Math.max(b, x);
   }
   return b > a ? [a, b] : null;
  };
  f.y0 = Math.min(...Q.map(q => q[1]));
  f.y1 = Math.max(...Q.map(q => q[1]));
  return f;
 };
 const met = (f, c, clip) => bandes(Math.max(f.y0, -400), f.y1, f, c, clip);
 const pt = (x, y, w, h, c) => {
  const X = Math.round(tx(x, y)),
   Y = Math.round(y * P.sy + P.dy);
  out.push([X, Y, w, h, c]);
 };
 const arc = (Q, n, c) => {
  for (let i = 1; i < Q.length; i++) {
   const [x0, y0] = Q[i - 1],
    [x1, y1] = Q[i],
    k = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) / n / 1.05));
   for (let j = 0; j < k; j++) pt(x0 + (x1 - x0) * j / k - n / 2, y0 + (y1 - y0) * j / k - n / 2, n, n, c);
  }
 };
 const oeil = (x, y, R, { o = 1, pu = 0.6, gx = 0, gy = 0, ris = 0, iris = '#f2b93b', noir = '#17131a', bord = '#2c1d18', paup, clip } = {}) => {
  if (ris) return arc([[x - R * 0.8, y + R * 0.3], [x - R * 0.4, y - R * 0.3], [x, y - R * 0.5], [x + R * 0.4, y - R * 0.3], [x + R * 0.8, y + R * 0.3], [x + R * 0.82, y + R * 0.32]], 2, bord);
  if (o < 0.16) return arc([[x - R * 0.85, y], [x - R * 0.4, y + R * 0.35], [x + R * 0.4, y + R * 0.35], [x + R * 0.85, y], [x + R * 0.86, y]], 2, bord);
  const fente = ell(x, y + R * (1 - o) * 0.35, R + 2, (R + 2) * o),
   z = ell(x, y, R + 2, R + 2);
  if (paup) met(z, paup);
  met(z, bord, clip ? y => {
   const a = fente(y),
    k = clip(y);
   return a && k ? [Math.max(a[0], k[0]), Math.min(a[1], k[1])] : null;
  } : fente);
  met(ell(x, y, R, R), iris, ell(x, y + R * (1 - o) * 0.35, R, R * o));
  const q = R * (0.28 + 0.56 * pu),
   w = pu < 0.35 ? q * 0.7 : q,
   h = Math.max(q, R * 0.62),
   X = x + gx * (R - w) * 0.8,
   Y = y + gy * (R - h) * 0.7;
  met(ell(X, Y, w, h), noir, ell(x, y + R * (1 - o) * 0.35, R, R * o));
  if (o > 0.55) {
   const e = R > 8 ? 4 : 3;
   pt(X - w * 0.62, Y - h * 0.66, w < 4 ? 2 : e, w < 4 ? 2 : e, '#ffffff');
   if (R > 6 && w > 4) pt(X + w * 0.15, Y + h * 0.25, 2, 2, '#ffffff');
  }
 };
 return { out, P, ell, poly, met, pt, arc, oeil };
};
const GW = 330,
 GH = 300,
 QUI = new Int16Array(GW * GH);
export function serre(L) {
 QUI.fill(-1);
 const X = 165,
  Y = 290,
  B = [];
 L.forEach(q => {
  const x0 = Math.max(0, q[0] + X),
   x1 = Math.min(GW, q[0] + q[2] + X),
   y0 = Math.max(0, q[1] + Y),
   y1 = Math.min(GH, q[1] + q[3] + Y);
  if (x1 <= x0 || y1 <= y0) return;
  const i = B.length;
  B.push([x0, y0, x1, y1, q[4]]);
  for (let y = y0; y < y1; y++) QUI.fill(i, y * GW + x0, y * GW + x1);
 });
 const O = [];
 B.forEach((b, i) => {
  let a = 1e9,
   c = -1,
   d = 1e9,
   e = -1;
  for (let y = b[1]; y < b[3]; y++) for (let x = b[0]; x < b[2]; x++) if (QUI[y * GW + x] === i) {
   if (x < a) a = x;
   if (x > c) c = x;
   if (y < d) d = y;
   if (y > e) e = y;
  }
  if (c >= 0) O.push([a, d, c + 1, e + 1, b[4], i, i]);
 });
 const libre = (x0, y0, x1, y1, n, col) => {
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
   const k = QUI[y * GW + x];
   if (k < 0 || k <= n && B[k][4] !== col) return false;
  }
  return true;
 };
 for (let i = 0; i < O.length; i++) {
  const p = O[i];
  if (!p) continue;
  for (let j = i + 1; j < O.length; j++) {
   const q = O[j];
   if (!q || q[4] !== p[4]) continue;
   if (q[1] > p[3] + 8 && q[5] - p[6] > 40) break;
   const x0 = Math.min(p[0], q[0]),
    x1 = Math.max(p[2], q[2]),
    y0 = Math.min(p[1], q[1]),
    y1 = Math.max(p[3], q[3]);
   if ((x1 - x0) * (y1 - y0) > 9000) continue;
   if (libre(x0, y0, x1, y1, Math.max(p[6], q[6]), p[4])) {
    p[0] = x0;
    p[1] = y0;
    p[2] = x1;
    p[3] = y1;
    p[6] = Math.max(p[6], q[6]);
    O[j] = null;
   }
  }
 }
 return O.filter(Boolean).sort((a, b) => a[6] - b[6]).map(q => [q[0] - X, q[1] - Y, q[2] - q[0], q[3] - q[1], q[4]]);
}
const F0 = '#3d3743',
 F1 = '#2d2833',
 F2 = '#554c5e',
 RAY = '#27222c',
 IRIS = '#d3d83c',
 IRIS2 = '#f1f08c',
 NOIR = '#0f0c12';
export const HAUT = 118;
export function chat(b) {
 const g = pile(),
  { P, ell, poly, met, pt, arc } = g,
  sq = b.sq ?? 0,
  gx = (b.gx ?? 0) * 7,
  gy = (b.gy ?? 0) * 3,
  G = Math.max(0, b.gueule ?? 0),
  or = b.or ?? 0,
  tr = b.trem ? Math.round(Math.sin(b.t * 70) * b.trem * 2) : 0;
 P.sx = 1 + sq * 0.4;
 P.sy = 1 - sq * 0.6;
 P.lean = b.lean ?? 0;
 P.dy = Math.round((1 - (b.o1 ?? 1)) * HAUT);
 P.dx = tr;
 P.pas = 2;
 const leve = G * 8;
 for (const s of [-1, 1]) {
  const o = or + (s < 0 ? b.og ?? 0 : b.od ?? 0),
   px = s * (45 + o * 30) + gx * 0.3,
   py = -117 + o * 40 - leve;
  met(poly([[s * 13, -72 - leve], [s * 55, -58 - leve], [px + s * 3, py + 3], [px - s * 3, py]]), F1);
  met(poly([[s * 17, -73 - leve], [s * 40, -66 - leve], [px - s * 1, py + 4]]), F0);
  if (o < 0.8) met(poly([[s * 27, -72 - leve], [s * 47, -62 - leve], [px, py + 15]]), '#6a4350');
 }
 const tete = poly([[-20, -78 - leve], [20, -78 - leve], [46, -68 - leve], [57, -48], [66, -33], [57, -31], [62, -19], [50, -20], [36, -8], [14, -1], [-14, -1], [-36, -8], [-50, -20], [-62, -19], [-57, -31], [-66, -33], [-57, -48], [-46, -68 - leve]]);
 met(tete, F1);
 met(poly([[-19, -78 - leve], [19, -78 - leve], [42, -68 - leve], [48, -50], [38, -36], [0, -30], [-38, -36], [-48, -50], [-42, -68 - leve]]), F0);
 met(poly([[-3, -78 - leve], [3, -78 - leve], [1, -56], [-1, -56]]), RAY);
 for (const s of [-1, 1]) {
  met(poly([[s * 11, -77 - leve], [s * 17, -76 - leve], [s * 7, -58]]), RAY);
  met(poly([[s * 64, -33], [s * 46, -38], [s * 62, -29]]), RAY);
  met(poly([[s * 58, -47], [s * 47, -48], [s * 57, -43]]), RAY);
 }
 met(poly([[-17, -78 - leve], [17, -78 - leve], [16, -76 - leve], [-16, -76 - leve]]), F2);
 const oo = b.o ?? 1,
  pu = clamp01(b.pu ?? 0.1),
  fache = 0.32 + (b.fache ?? 0) * 0.25;
 for (const s of [-1, 1]) {
  const x = s * 25 + gx * 0.5,
   y = -46 + gy * 0.4 - leve * 0.6;
  if (oo < 0.14) {
   arc([[x - s * 13, y + 5], [x, y + 4], [x + s * 13, y - 3]], 2, NOIR);
   continue;
  }
  const cil = poly([[x - s * 22, y + 3 + (1 - oo) * 9 - 2 * fache], [x + s * 22, y - 13 + (1 - oo) * 14 + 3 * fache], [x + s * 22, y + 30], [x - s * 22, y + 30]]),
   bord = ell(x, y, 18, 12.5, -s * 0.34),
   z = ell(x, y, 15.5, 10, -s * 0.34);
  met(bord, NOIR, y1 => {
   const k = cil(y1 + 3);
   return k;
  });
  const vu = y1 => {
   const a = z(y1),
    k = cil(y1);
   return a && k ? [Math.max(a[0], k[0]), Math.min(a[1], k[1])] : null;
  };
  vu.y0 = z.y0;
  vu.y1 = z.y1;
  met(vu, IRIS);
  met(ell(x + s * 1, y + 6, 11, 4, -s * 0.34), IRIS2, vu);
  met(ell(x + gx * 0.75, y + gy * 0.8, 2.2 + 8 * pu, 9.5), NOIR, vu);
  if (oo > 0.5) pt(x + gx * 0.75 + (pu > 0.4 ? -5 : 3), y - 4 + gy * 0.5, 3, 3, '#fffbe2');
 }
 const m = -24 + gy;
 if (G > 0.08) {
  const h = 5 + G * 24,
   l = 13 + G * 7,
   y0 = m + 4;
  const B = poly([[-l, y0 + 1], [-7, y0 - 3], [7, y0 - 3], [l, y0 + 1], [l * 0.8, y0 + h * 0.75], [l * 0.35, y0 + h], [-l * 0.35, y0 + h], [-l * 0.8, y0 + h * 0.75]]);
  met(poly([[-l - 5, y0 - 1], [l + 5, y0 - 1], [l * 0.95, y0 + h], [l * 0.4, y0 + h + 5], [-l * 0.4, y0 + h + 5], [-l * 0.95, y0 + h]]), F1);
  met(B, '#4a121c');
  met(ell(0, y0 + h * 0.86, l * 0.5, h * 0.3), '#b34d58', B);
  for (const s of [-1, 1]) {
   met(poly([[s * (l - 6), y0 - 1], [s * (l - 1), y0], [s * (l - 4), y0 + 3 + G * 11]]), '#f5ecd9');
   if (G > 0.4) met(poly([[s * l * 0.62, y0 + h * 0.86], [s * l * 0.36, y0 + h * 0.98], [s * l * 0.52, y0 + h * 0.98 - G * 8]]), '#f5ecd9');
  }
 } else arc([[-12, m + 9], [-6, m + 11], [0, m + 6], [6, m + 11], [12, m + 9], [12.5, m + 8]], 2, NOIR);
 met(poly([[-5, m - 2], [5, m - 2], [1, m + 4], [-1, m + 4]]), '#9c6472');
 for (const s of [-1, 1]) for (const [a, c] of [[-3, -7], [2, 1], [7, 9]]) arc([[s * 24, m + a], [s * 58, m + a + c * 0.6], [s * 76, m + c + a]], 1, '#837b8d');
 return serre(g.out.map(q => {
  const n = Math.min(q[3], -q[1]);
  return n > 0 ? [q[0], q[1], q[2], n, q[4]] : null;
 }).filter(Boolean));
}
const clamp01 = v => Math.max(0, Math.min(1, v));
export function patte(b) {
 const g = pile(),
  { P, ell, poly, met } = g,
  X = b.hx ?? 0,
  Y = b.hy ?? -8,
  gr = b.gr ?? 0,
  d = b.d ?? -1,
  bas = Y > -16,
  bx = b.bx ?? 0;
 P.pas = 2;
 if (!bas) {
  const n = Math.hypot(X - bx, Y) || 1,
   ux = -Y / n * -1,
   uy = (X - bx) / n;
  void ux;
  met(poly([[bx - 13, 4], [bx + 13, 4], [X + 9, Y + 6], [X - 9, Y + 6]]), F1);
  met(poly([[bx - 8, 4], [bx + 9, 4], [X + 6, Y + 6], [X - 5, Y + 6]]), F0);
  void uy;
 }
 if (bas) {
  met(ell(X, Y + 2, 17, 10), F1);
  met(ell(X, Y, 16, 8), F0);
  for (let i = 0; i < 4; i++) {
   const x = X - 11 + i * 7.4,
    n = i < (b.doigts ?? 4) ? gr : 0;
   met(ell(x, Y + 3, 3.6, 5), i % 2 ? F0 : F2);
   if (n > 0.1) met(poly([[x - 2, Y + 5], [x + 2, Y + 5], [x + d * 1.5, Y + 5 + 7 * n]]), '#f5ecd9');
  }
 } else {
  met(ell(X, Y, 14, 13), F1);
  met(ell(X - d, Y - 1, 12, 11), F0);
  for (let i = 0; i < 4; i++) {
   const a = -0.9 + i * 0.6,
    x = X + d * Math.cos(a) * 12,
    y = Y + Math.sin(a) * 12;
   met(ell(x, y, 4, 4), F2);
   if (gr > 0.1) met(poly([[x, y - 2.4], [x, y + 2.4], [x + d * Math.cos(a) * 11 * gr, y + Math.sin(a) * 8 * gr + 3]]), '#f5ecd9');
  }
 }
 return serre(g.out.map(q => {
  const n = Math.min(q[3], -q[1]);
  return n > 0 ? [q[0], q[1], q[2], n, q[4]] : null;
 }).filter(Boolean));
}
export function queue(b) {
 const g = pile(),
  { ell, met } = g,
  h = (b.h ?? 1) * 62,
  n = 9;
 g.P.pas = 2;
 for (let i = 0; i <= n; i++) {
  const u = i / n,
   y = 6 - u * (h + 6),
   x = Math.sin(b.t * (b.vif ?? 2.2) - u * 2.6) * (4 + 11 * u) - (b.v ?? 0) * 0.16 * u * u,
   R = 8.4 - u * 2.4;
  met(ell(x, y, R, R + 2), i > n - 2 ? RAY : i % 3 === 2 ? F1 : F2);
  if (i === n) b.bout = [x / 2, -y / 2];
 }
 return serre(g.out.map(q => {
  const n = Math.min(q[3], -q[1]);
  return n > 0 ? [q[0], q[1], q[2], n, q[4]] : null;
 }).filter(Boolean));
}
