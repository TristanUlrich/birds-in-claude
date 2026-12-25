// @ts-nocheck: number work on small records, written by a script from the workbench where the bird's life is made.
import { tone, disc } from "./weather";
function art(ox, pal, rows) {
 const G = rows.map(r => [...r]),
  out = [],
  n = G.length;
 for (let y = 0; y < n; y++) for (let x = 0; x < G[y].length; x++) {
  const c = G[y][x];
  if (c === '.' || c === ' ') continue;
  let w = 1;
  while (G[y][x + w] === c) w++;
  let h = 1;
  while (y + h < n && Array.from({ length: w }, (_, i) => G[y + h][x + i]).every(q => q === c)) h++;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) G[y + j][x + i] = '.';
  out.push([x - ox, y - n, w, h, pal[c]]);
 }
 return out;
}
const SC = { a: '#3f659c', b: '#5c8ac4', c: '#a9ccee', d: '#2a4066', e: '#6b7fa3', f: '#8f7a5e', g: '#b9a07c' },
 GR = { a: '#6d9a4e', b: '#93c26a', c: '#527a3b', d: '#dfe5b6', e: '#1b1f16', f: '#f1c75b' },
 CO = { a: '#d8432f', b: '#f07a5e', c: '#2b2223', d: '#5e4b4a', e: '#f3efe8' },
 AV = { a: '#ffffff', b: '#d9d7cf', c: '#aaa89f' },
 ES = { b: '#c4ad8a', c: '#a08a69', e: '#2b2623' };
const LEG = [['..d..d...d....', '.d...d....d...'], ['...d..d..d....', '...d...d.d....'], ['.d...d.d..d...', '.d..d..d...d..']];
const ART = {
 scarabee: LEG.map(l => art(9, SC, ['.....bbbcbb.......', '...bbcccbdbbbe....', '..bbcccbbdbbbee..e', '.abbbbbbbdbbbeee.e', '.aabbbbbbdbbaeedee', '.aaaaaaaadaaaeeee.', '..daaaaaadaaadee..', '...dddddddddd.....', ...l.map(q => q + '....')])),
 dos: [0, 1].map(i => art(9, SC, [...(i ? ['..e...e...e.......', '...e..e..e........'] : ['....e..e....e.....', '....e..e...e......']), '...ffffffffffee...', '..fggfggfggffeee..', '.affffffffffaeee..', '.aabbbbbbbbbaa....', '..aaaaaaaaaaa.....', '....ddddddd.......'])),
 grenouille: [0, 1].map(i => art(11, GR, ['.............aaa......', '............afffa.....', '...........aafefaa....', '......aaaaaaaffaaaa...', '....aabbbbbaaaaaaaaa..', '...abbbbbbbbaaaaaaaa..', '..aabbabbabbaaccccc...', '.aaaaaaaaaaaadddddd' + (i ? 'd..' : '...'), '.caaaaaaaaaddddddd' + (i ? 'dd..' : '....'), 'ccccaaaaaadddddddd....', 'ccaacccaaadddddcc.....', '.cccaaacc..ccc.cc.....', '..cccccccc..cccccc....'])),
 saut: art(16, GR, ['....................aaa....', '...................afffa...', '.................aaafefaa..', '............aaaaaaaaffaaaa.', '.........aaabbbbbaaaaaaaaaa', '.......aaabbbbbbaaaaccccc..', '.....ccaaaaaaaaaaaddddd....', '...ccccccaaaaaaddddd..cc...', '.cccc....cccc...........cc.', 'cc.........................']),
 coccinelle: [0, 1].map(i => art(6, CO, ['...aaaaa....', '..abbaaac...', '.abbcaacac.d', '.aaaaaaacccd', '.acaacaaccec', '.aaaaaaaccc.', i ? '..d..d..d...' : '...d..d.d...'])),
 avion: art(18, AV, ['.a..................................', '..aaaa..............................', '...aaaaaaa..........................', '....aaaaaaaaaa......................', '.....aaaaaaaaaaaaa..................', '......aaaaaaaaaaaaaaaa..............', '.......aaaaaaaaaaaaaaaaaaa..........', '........aaaaaaaaaaaaaaaaaaaaaa......', '.........bbbbbbbbbbbbbbaaaaaaaaaaa..', '........bbbbbbbbbbbbbbbbbbbbbbbbccc.', '......bbbbbbbbbbbbbbbbbbcccccccc....', '.....bbbbbbbbbbcccccccccccccc.......', '....bbb....ccccccccccccccc..........', '...........cccccccccccc.............', '...........ccccccccc................', '............ccccc...................', '............cc......................']),
 tete: art(0, ES, ['e..e.', 'b..b.', '.b.b.', '.b.b.', '.bbbb', 'bbbbb', 'bbbb.', 'bbb..', 'bcc..'])
};
const EC = { t: '#a9643a', u: '#c98653', r: '#9a5630', w: '#e6cfae', e: '#1d1613', n: '#4a2c1c' },
 HE = { s: '#6b5a4a', d: '#a08d75', f: '#cdb491', e: '#1d1815', n: '#2b211c', l: '#8f7a5e' },
 PL = { a: '#e9edf0', b: '#c3ccd3', c: '#8d98a1', d: '#f3efe8' };
export const forme = L => {
 const G = new Map();
 for (const [cx, cy, rx, ry, c] of L) for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) if (((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1 && y < 0) G.set(x + ',' + y, [x, y, c]);
 return bandes([...G.values()]);
};
export const bandes = C => {
 const out = [],
  R = C.sort((a, b) => a[1] - b[1] || a[0] - b[0]);
 for (const [x, y, c] of R) {
  const p = out.at(-1);
  if (p && p[1] === y && p[0] + p[2] === x && p[4] === c) p[2]++;else out.push([x, y, 1, 1, c]);
 }
 const M = [];
 for (const q of out) {
  const m = M.find(m => m[0] === q[0] && m[2] === q[2] && m[4] === q[4] && m[1] + m[3] === q[1]);
  if (m) m[3]++;else M.push(q);
 }
 return M;
};
const ECU = {
 queue: forme([[-9, -5, 6, 6, EC.t], [-14, -13, 7, 10, EC.t], [-15, -26, 7, 10, EC.t], [-10, -36, 7, 5, EC.t], [-16, -25, 4, 10, EC.u], [-11, -36, 5, 3, EC.u], [-14, -13, 3, 6, EC.u]]),
 assis: forme([[0, -11, 8, 12, EC.r], [4, -12, 5, 9, EC.w], [-3, -6, 7, 7, EC.t], [-3, -6, 5, 5, EC.r], [4, -1, 6, 2, EC.n], [1, -33, 2.4, 4.6, EC.n], [2, -32, 1.6, 4, EC.r], [6, -32, 2, 4, EC.r], [4, -25, 7, 6, EC.r], [7, -23, 5, 4, EC.w], [5, -28, 5, 2.6, EC.r], [7, -26, 1.6, 2, EC.e], [12.5, -24.5, 1.6, 1.4, EC.n]]),
 court: [0, 1].map(k => forme([[-18, -13 - k * 3, 11, 5, EC.t], [-28, -15 - k * 4, 6, 5, EC.t], [-20, -14 - k * 3, 9, 2.6, EC.u], [k ? -6 : -12, -2, k ? 3 : 6, 2.2, EC.n], [k ? 5 : 13, -2, k ? 3 : 6, 2.2, EC.n], [-6, -9, 8, 7, EC.r], [4, -9, 10, 6, EC.r], [3, -5, 9, 2.6, EC.w], [12, -21, 2.2, 4, EC.r], [16, -14, 6.5, 5.5, EC.r], [19, -11, 4, 3, EC.w], [18, -16, 1.6, 2, EC.e], [22.6, -13, 1.5, 1.4, EC.n]]))
};
Object.assign(ART, {
 ecureuil: [art(14, EC, ['..uutt......................', '.uutttt.....................', 'uuttttttt...........r.r.....', 'uttttttttt..........rrrr....', '.utt..tttttrrrrrrr.rrrerr...', '......ttrrrrrrrrrrrrrrrrrn..', '.......rrrrrrrrrrrrrrrww....', '......rrrrrrrrrrrrrwww......', '....rrrr..........rrrr......', '..rrr................rrr....']), art(14, EC, ['...uuttt....................', '..uuttttt...................', '..uttttttt.....r.r..........', '..utttttttt....rrrr.........', '...uttttttrrrrrrrerr........', '....uttttrrrrrrrrrrrn.......', '......ttrrrrrrrrrrww........', '........rrrrrrrrww..........', '.........rrrr.rrr...........', '..........rrrrr.............'])],
 boule: art(7, { v: '#8db55a', c: '#a5c96f', s: '#6f9445', n: '#4f6c31', p: '#d8e6a8' }, ['....cccvv.....', '..cccvvsvvv...', '.ccvvsnnsvvv..', '.cvvsnccnsvv..', 'cvvsnccvvnvvs.', 'cvsnccvsvnvvs.', 'vvsncvsnvnvvs.', 'vvsnvvvvsnvss.', '.vvsnnnnnvvs..', '.svvvsvvsvss..', '..sssvvssss...', '....ssss......']),
 cocon: art(7, { a: '#d9ccab', b: '#c4b591', c: '#a4956f', w: '#efe6cc' }, ['.....ww.......', '....wwab......', '...wwaaab.....', '...waaabb.....', '..wwaacabb....', '..waacaabb....', '..waaaaabbb...', '.wwaaaacbbb...', '.waaaccaabbc..', '.waccaaaabbc..', '.waaaaaaabbc..', '.waaaaaccbbc..', '.waaaccaabbc..', '.aaccaaaabbc..', '.baaaaaaabbc..', '.baaaaaccbcc..', '..baaccaabc...', '..bbaaaabbc...', '..cbbaaabcc...', '...cbbbbcc....', '...ccbbcc.....', '..c.cccc.c....', '.c........c...']),
 ecureuilassis: art(9, EC, ['....uttt..........', '..uuttttt.r.r.....', '.uutttttt.rrrr....', '.uttt.ttt.rrerr...', '.utt...tttrrrrn...', '.uttt..ttrrww.....', '..uttt.ttrrwww....', '..utttttrrrwwrr...', '...uttttrrrwwrr...', '....utttrrrrww....', '......rrrrrrrw....', '......rrrr.rrr....']),
 piquants: art(11, HE, ['......d..d...d........', '...d.ssssssssss.d.....', '..dssssssssssssss.....', '..ssssdsssdssssssd....', '.dssssssssssssssss....', '..sssdsssdsssdsssss...', '.dsssssssssssssssssd..', '..ssssdsssdsssdssss...', '.dsssssssffffssssss...', '..sssssssfnffsssssd...', '...sssssssffssssss....', '....dssssssssssss.....'])
});
const TOUR = new Map(),
 PLAN = {
  avion: [AV, ['.a..................................', '..aaaa..............................', '...aaaaaaa..........................', '....aaaaaaaaaa......................', '.....aaaaaaaaaaaaa..................', '......aaaaaaaaaaaaaaaa..............', '.......aaaaaaaaaaaaaaaaaaa..........', '........aaaaaaaaaaaaaaaaaaaaaa......', '.........bbbbbbbbbbbbbbaaaaaaaaaaa..', '........bbbbbbbbbbbbbbbbbbbbbbbbccc.', '......bbbbbbbbbbbbbbbbbbcccccccc....', '.....bbbbbbbbbbcccccccccccccc.......', '....bbb....ccccccccccccccc..........', '...........cccccccccccc.............', '...........ccccccccc................', '............ccccc...................', '............cc......................']],
  plume: [PL, ['....bbbbbbbbb.......', '..bbaaaaaaaaaabb....', '.baaaaaaaaaaaaaabdd.', 'cccccccccccccccccddd', '.cbbbbbbbbbbbbbc....', '...ccbbbbbbbcc......']]
 };
function tourne(n, a) {
 const q = Math.round(a / (Math.PI / 20)),
  k = n + q;
 let v = TOUR.get(k);
 if (!v) {
  const [pal, rows] = PLAN[n],
   A = q * Math.PI / 20,
   c = Math.cos(A),
   s = Math.sin(A),
   w = rows[0].length,
   h = rows.length,
   R = Math.ceil(Math.hypot(w, h) / 2),
   out = [];
  for (let Y = -R; Y <= R; Y++) {
   let l = '';
   for (let X = -R; X <= R; X++) {
    const x = Math.round(X * c - Y * s + w / 2 - 0.5),
     y = Math.round(X * s + Y * c + h / 2 - 0.5);
    l += rows[y]?.[x] ?? '.';
   }
   out.push(l);
  }
  v = art(R, pal, out).map(p => [p[0], p[1] + R, p[2], p[3], p[4]]);
  TOUR.set(k, v);
 }
 return v;
}
function cercle(r, c, ex = 1, ey = 1, from = -1) {
 const out = [],
  rx = r * ex,
  ry = r * ey,
  L = [];
 for (let y = -Math.round(ry); y <= Math.round(ry); y++) L.push([y, Math.round(rx * Math.sqrt(Math.max(0, 1 - (y / (ry + 0.5)) ** 2)))]);
 for (let i = 0; i < L.length;) {
  const [y, x] = L[i];
  let j = i;
  while (j + 1 < L.length && L[j + 1][1] === x) j++;
  const p = Math.min(L[i - 1]?.[1] ?? 0, L[j + 1]?.[1] ?? 0),
   w = Math.max(1, x - p);
  if (y / ry <= -from) out.push([-x, y, w, j - i + 1, c], [x - w + 1, y, w, j - i + 1, c]);
  i = j + 1;
 }
 return out;
}
const BALLONS = [['#d5503f', '#ef8574', '#b93f31'], ['#4f86c4', '#8fb8e6', '#3a68a0'], ['#e0a53a', '#f4cd7c', '#b9822a'], ['#5fa36a', '#93cb99', '#47804f'], ['#c06a9c', '#e09cc2', '#974f7a']];
const PAPIER = ['#e9b24a', '#d5503f', '#5c8ac4', '#6fae6a', '#e8e2d2', '#c06a9c'];
export function fauna(w, { r, between, odds, one, W, H, nx, S, lines }) {
 const HK = Math.max(1, (H / 220) ** 1.3);
 const L = [],
  f = { L },
  TAU = Math.PI * 2,
  birds = () => w.actors.filter(a => a.l.mode === 'perch'),
  kill = b => {
   b.gone = true;
  };
 const main = (b, d, t = 0.2) => S.hand && w.t - S.hand.t < t && Math.hypot(S.hand.x - b.x, S.hand.y - b.y) < d;
 const eclats = (x, y, n, C, v = 60, g) => {
  for (let i = 0; i < n; i++) S.P.push({
   k: 'eclat',
   x,
   y,
   vx: between(-v, v),
   vy: between(v * 0.1, v * 1.5),
   t: 0,
   life: between(0.3, 0.7),
   c: Array.isArray(C) ? one(C) : C
  });
 };
 f.eclats = eclats;
 const pas = (b, dt, v, stop = 0.45) => {
  b.pace = (b.pace ?? 0) - dt;
  if (b.pace < 0) {
   b.go = b.go ? 0 : 1;
   b.pace = b.go ? between(0.5, 1.8) : between(0.2, 1.1) * stop * 2;
  }
  b.v = (b.v ?? 0) + ((b.go ? v : 0) - (b.v ?? 0)) * Math.min(1, dt * 7);
  b.x += b.d * b.v * dt;
  b.leg = (b.leg ?? 0) + b.v * dt;
 };
 const vole = (b, tx, ty, v, dt, wob = 30) => {
  const dx = tx - b.x,
   dy = ty - b.y,
   d = Math.hypot(dx, dy) || 1,
   q = Math.min(v, 14 + d * 2.4);
  b.vx = (b.vx ?? 0) + (dx / d * q - (b.vx ?? 0)) * Math.min(1, dt * 3.4);
  b.vy = (b.vy ?? 0) + (dy / d * q - (b.vy ?? 0)) * Math.min(1, dt * 3.4);
  b.x += (b.vx + Math.sin(b.t * 6.1) * wob) * dt;
  b.y += (b.vy + Math.cos(b.t * 7.7) * wob) * dt;
  if (Math.abs(b.vx) > 6) b.d = Math.sign(b.vx);
  return d < 5;
 };
 const plane = (b, dt, v = 74, wob = 24) => {
  if (b.px === undefined || b.t > b.nx) {
   b.px = Math.max(24, Math.min(W - 24, b.cx + between(-64, 64)));
   b.py = between(b.mini ?? 46, b.haut ?? 104);
   b.nx = b.t + between(0.5, 1.2);
  }
  vole(b, b.px, b.py, v, dt, wob);
 };
 const loin = b => b.y > H + 6 || b.x < -24 || b.x > W + 24;
 const tomber = (b, dt, g, bounce) => {
  b.vy -= g * dt;
  b.x += b.vx * dt;
  b.y += b.vy * dt;
  if (b.y <= 0) {
   b.y = 0;
   if (Math.abs(b.vy) > 40) b.vy = -b.vy * bounce;else b.vy = 0;
   b.vx *= 1 - Math.min(1, dt * 1.6);
  }
 };
 const ligne = P => {
  const D = [0];
  for (let i = 1; i < P.length; i++) D.push(D[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  return {
   P,
   D,
   len: D.at(-1),
   at(s) {
    let i = 1;
    while (i < P.length - 1 && D[i] < s) i++;
    const u = Math.max(0, Math.min(1, (s - D[i - 1]) / (D[i] - D[i - 1] || 1))),
     a = P[i - 1],
     c = P[i];
    return [a[0] + (c[0] - a[0]) * u, a[1] + (c[1] - a[1]) * u, c[0] - a[0], c[1] - a[1]];
   }
  };
 };
 f.ligne = ligne;
 const corde = (R, dt, haut, bas, len, g = 260) => {
  for (let i = 1; i < R.length; i++) {
   const q = R[i],
    vx = (q[0] - q[2]) * 0.982,
    vy = (q[1] - q[3]) * 0.982;
   q[2] = q[0];
   q[3] = q[1];
   q[0] += vx + S.wind * S.gust * 60 * dt * dt * 10;
   q[1] += vy - g * dt * dt;
  }
  for (let k = 0; k < 6; k++) {
   R[0][0] = haut[0];
   R[0][1] = haut[1];
   if (bas) {
    R.at(-1)[0] = bas[0];
    R.at(-1)[1] = bas[1];
   }
   for (let i = 1; i < R.length; i++) {
    const a = R[i - 1],
     c = R[i],
     dx = c[0] - a[0],
     dy = c[1] - a[1],
     d = Math.hypot(dx, dy) || 1,
     e = (d - len) / d / 2;
    a[0] += dx * e;
    a[1] += dy * e;
    c[0] -= dx * e;
    c[1] -= dy * e;
   }
   R[0][0] = haut[0];
   R[0][1] = haut[1];
  }
 };
 f.corde = (x, y, n, len) => Array.from({ length: n }, (_, i) => [x, y - i * len, x, y - i * len]);
 const STEP = {
  scarabee(b, dt) {
   if (b.do === 'vol') {
    if (vole(b, b.tx, 1, Math.max(95, Math.abs(b.tx - b.x) * 0.9), dt)) {
     b.y = 0;
     b.do = 'plie';
     b.at = b.t;
    }
   } else if (b.do === 'plie') {
    if (b.t - b.at > 0.7) b.do = 'marche';
   } else if (b.do === 'monte') {
    b.y += dt * 9;
    if (b.y >= 0) {
     b.y = 0;
     b.do = b.boule ? 'boule' : 'marche';
    }
   } else if (b.do === 'marche') {
    if (b.stop) {
     b.v = 0;
     return;
    }
    pas(b, dt, b.vif ?? 13);
    if (!b.droit && !b.go && odds(dt * 0.35)) b.d *= -1;
    if (b.x < 26) b.d = 1;
    if (b.x > nx - 30) b.d = -1;
    if (b.t > b.life && !b.droit) b.do = odds(0.5) ? 'part' : 'descend';
   } else if (b.do === 'boule') {
    b.v = (b.v ?? 0) + ((b.stop ? 0 : 11 + 5 * Math.sin(b.t * 1.7)) - (b.v ?? 0)) * Math.min(1, dt * 4);
    b.x += b.d * b.v * dt;
    b.leg = (b.leg ?? 0) + b.v * dt * 1.4;
    b.a = (b.a ?? 0) + b.v * dt / 6;
    if (b.d > 0 ? b.x > b.fin : b.x < b.fin) b.do = 'descend';
   } else if (b.do === 'dos') {
    if (b.t > b.until) {
     b.do = 'marche';
     b.vif = 26;
    }
   } else if (b.do === 'plane') plane(b, dt, b.vite ?? 74);else if (b.do === 'lance') {
    tomber(b, dt, 420, 0.3);
    if (b.y === 0 && Math.abs(b.vy) < 1) {
     b.do = 'dos';
     b.until = b.t + between(1.2, 2.6);
    }
   } else if (b.do === 'perche') {
    const q = b.sur();
    b.x = q[0];
    b.y = q[1];
   } else if (b.do === 'part') {
    b.at2 ??= b.t;
    if (b.t - b.at2 > 0.45 && vole(b, b.x + b.d * 200, H + 30, 120, dt)) kill(b);
    if (loin(b)) kill(b);
   } else if (b.do === 'descend') {
    b.y -= dt * 9;
    if (b.y < -14) kill(b);
   }
  },
  fourmis(b, dt) {
   let left = 0,
    avant = null;
   const total = b.long + (b.pont ? b.pont.L.len - Math.abs(b.pont.x1 - b.pont.x0) : 0),
    g = b.pont?.a;
   if (g && (g.l.mode !== 'perch' || Math.abs(g.l.x - b.pont.x) > 3 || b.pont.fini)) {
    for (const q of b.A) if (q.dos) {
     q.fly = true;
     q.fx = q.x;
     q.fy = q.y;
     q.fvx = between(-60, 60);
     q.fvy = between(20, 80);
     q.dos = false;
    }
    b.pont = null;
   }
   for (const q of b.A) {
    if (q.gone) continue;
    left++;
    q.ph = (q.ph ?? r() * 6) + dt * (q.v ?? 0) * 0.55;
    if (q.on) {
     const l = q.on.l,
      a = q.on;
     if (l.mode !== 'perch') {
      q.on = null;
      continue;
     }
     if (q.tu === undefined || Math.hypot(q.tu - q.u, (q.tv - q.h) * 2) < 0.08) {
      q.tu = between(-0.85, 0.85);
      q.tv = between(0.1, 0.86);
     }
     const dx = q.tu - q.u,
      dy = q.tv - q.h,
      d = Math.hypot(dx * 15, dy * 27) || 1;
     q.u += dx / d * 13 * dt;
     q.h += dy / d * 13 * dt;
     q.ph += dt * 7;
     q.dir = dx < 0 ? -1 : 1;
     q.raide = Math.abs(dy * 27) > Math.abs(dx * 15) * 1.3 ? Math.sign(dy) : 0;
     q.x = l.x + q.u * 15 * a.size * Math.sqrt(Math.max(0.1, 1 - (q.h * 2 - 1) ** 2));
     q.y = l.floor + 5 + q.h * 27 * a.size;
     continue;
    }
    if (q.fly) {
     q.fvy -= 420 * dt;
     q.fx += q.fvx * dt;
     q.fy += q.fvy * dt;
     q.x = q.fx;
     q.y = q.fy;
     q.v = 0;
     q.raide = 0;
     if (q.fy <= 0) {
      q.fly = false;
      q.y = 0;
      q.sonne = b.t + between(0.3, 1);
      q.peur = b.t + between(1.4, 3.4);
      q.dir = Math.sign(q.fvx) || 1;
     }
     continue;
    }
    if (q.peur) {
     if (b.t < (q.sonne ?? 0)) continue;
     if (b.t > (q.vire ?? 0)) {
      q.vire = b.t + between(0.25, 0.8);
      q.dir = odds(0.75) ? q.fuite ?? q.dir : -q.dir;
     }
     q.v = 46;
     q.x += q.dir * 46 * dt;
     if (b.t > q.peur || q.x < 10 || q.x > W - 10) {
      q.y -= dt * 14;
      if (q.y < -7) q.gone = true;
     }
     continue;
    }
    if (q.porte) {
     q.v = b.fardeau ? Math.abs(b.fardeau.v) : 0;
     q.ph += dt * 3;
     continue;
    }
    const but = b.stop && !avant ? 0 : b.vif ?? 19 * (q.allure ??= between(0.9, 1.12));
    let v = but;
    if (avant) {
     const e = avant.s - q.s;
     v = e < 8 ? 0 : e < 11 ? (avant.v ?? 0) * 0.9 : e > 15 ? but * 1.45 : but;
    } else if (b.t > (q.halte ??= b.t + between(2.5, 6))) {
     v = 0;
     if (b.t > q.halte + 0.5) q.halte = b.t + between(2.5, 6);
    }
    q.v = (q.v ?? 0) + (v - (q.v ?? 0)) * Math.min(1, dt * 8);
    q.s = (q.s ?? -b.A.indexOf(q) * 11) + q.v * dt;
    avant = q;
    let s = q.s,
     y = 0,
     x;
    q.raide = 0;
    q.dir = b.d;
    q.dos = false;
    const P = b.pont;
    if (P) {
     const s0 = Math.abs(P.x0 - b.x0);
     if (s > s0 && s < s0 + P.L.len) {
      const c = P.L.at(s - s0);
      x = c[0];
      y = c[1];
      q.dos = true;
      if (Math.abs(c[3]) > Math.abs(c[2]) * 1.4) q.raide = Math.sign(c[3]);
     } else if (s >= s0 + P.L.len) x = P.x1 + b.d * (s - s0 - P.L.len);
    }
    x ??= b.x0 + b.d * s;
    const e = total - s;
    if (s < 7) y = s < 0 ? -9 : s * 1.2 - 8.4;
    if (e < 7) y = Math.min(y, e * 1.2 - 8.4);
    q.x = x;
    q.y = y;
    if (e < -3) q.gone = true;
   }
   if (!left) kill(b);
  },
  convoi(b, dt) {
   b.v = (b.v ?? 0) + ((b.stop ? 0 : 10) - (b.v ?? 0)) * dt * 3;
   b.x += b.d * b.v * dt;
   b.y = b.pose ? Math.max(0, (b.y ?? 0) - dt * 8) : Math.min(3, (b.y ?? 0) + dt * 5);
   if (b.d > 0 ? b.x > b.fin : b.x < b.fin) {
    b.bas = (b.bas ?? 0) + dt * 9;
    if (b.bas > 14) kill(b);
   }
  },
  escargot(b, dt) {
   if (b.t > 70 && b.do === '') b.do = 'descend';
   b.peur = Math.max(0, (b.peur ?? 0) - dt);
   b.in = (b.in ?? 0) + ((b.peur > 0 ? 1 : 0) - (b.in ?? 0)) * Math.min(1, dt * (b.peur > 0 ? 9 : 1.3));
   if (b.do === 'monte') {
    b.y += dt * 4;
    if (b.y >= 0) {
     b.y = 0;
     b.do = '';
    }
   } else if (b.do === 'descend') {
    b.y -= dt * 4;
    if (b.y < -20) kill(b);
   } else {
    if (b.glisse) {
     b.x += b.glisse * dt;
     b.glisse *= 1 - Math.min(1, dt * 1.3);
     if (Math.abs(b.glisse) < 3) b.glisse = 0;
    } else if (b.in < 0.2) b.x += b.d * (b.vif ?? 3.4) * dt * (0.55 + 0.45 * Math.sin(b.t * 1.6));
    if (b.d > 0 ? b.x > b.fin : b.x < b.fin) b.do = 'descend';
   }
  },
  coccinelle(b, dt) {
   if (b.do === 'monte') {
    b.y += dt * 7;
    if (b.y >= 0) {
     b.y = 0;
     b.do = 'marche';
    }
   } else if (b.do === 'vol') {
    if (vole(b, b.tx, b.ty ?? 1, 80, dt, 22)) {
     b.y = b.ty ?? 0;
     b.do = 'marche';
    }
   } else if (b.do === 'marche') {
    pas(b, dt, 12, 0.3);
    if (b.t > b.life) b.do = 'part';
   } else if (b.do === 'grimpe') {
    const a = b.on;
    if (!a || a.l.mode !== 'perch' || Math.abs(a.l.x - b.ax) > 3) {
     b.do = 'part';
     return;
    }
    b.pace = (b.pace ?? 1) - dt;
    if (b.pace < -0.7) b.pace = between(0.8, 2.4);
    if (b.pace > 0) {
     b.s = Math.min(b.fin, b.s + dt * 9);
     b.leg = (b.leg ?? 0) + dt * 9;
    }
    const q = b.L.at(b.s);
    b.x = q[0];
    b.y = q[1];
    b.raide = Math.abs(q[3]) > Math.abs(q[2]) * 1.4 ? Math.sign(q[3]) : 0;
    b.d = b.sens;
   } else if (b.do === 'perche') {
    const q = b.sur();
    b.x += (q[0] - b.x) * Math.min(1, dt * 14);
    b.y += (q[1] - b.y) * Math.min(1, dt * 14);
    b.raide = 0;
   } else if (b.do === 'lance') {
    tomber(b, dt, 420, 0.3);
    if (b.y === 0) b.do = 'part';
   } else if (b.do === 'part') {
    b.raide = 0;
    b.at2 ??= b.t;
    if (b.t - b.at2 > 0.35 && (vole(b, b.x + b.d * 160, H + 30, 90, dt, 22) || loin(b))) kill(b);
   }
  },
  araignee(b, dt) {
   if (b.sur) {
    const q = b.sur();
    b.x = b.x0 = q[0];
    b.y = q[1] + 1;
    return;
   }
   if (b.do === 'tombe') {
    tomber(b, dt, 500, 0.2);
    if (b.y === 0) {
     b.do = 'file';
     b.fuite = b.x > W / 2 ? 1 : -1;
    }
    return;
   }
   if (b.do === 'file') {
    b.x += b.fuite * 70 * dt;
    if (b.x < -10 || b.x > W + 10) kill(b);
    return;
   }
   const t = b.up ? H + 10 : b.want;
   b.vy = (b.vy ?? 0) + ((t - b.y) * (b.up ? 5 : 1.1) - (b.vy ?? 0)) * Math.min(1, dt * 3);
   b.y += Math.max(-34 * HK, Math.min(170, b.vy)) * dt;
   const len = Math.max(20, H - b.y);
   b.av = (b.av ?? 0) + (-Math.sin(b.a ?? 0.05) * 700 / len - (b.av ?? 0) * 0.25 + S.wind * S.gust * 6) * dt;
   b.a = (b.a ?? 0.05) + b.av * dt;
   if (main(b, 14)) b.av += Math.sign(b.x - S.hand.x) * dt * 6;
   b.x = b.x0 + Math.sin(b.a) * len;
   if (!b.up && b.t > b.next) {
    b.next = b.t + between(1.5, 4);
    b.want = Math.max(b.low, Math.min(b.low + 60, b.want + between(-24, 20)));
   }
   if (b.up && b.y > H) kill(b);
  },
  gland(b, dt) {
   if (b.do === 'descend') {
    b.y -= dt * 12;
    if (b.y < -9) kill(b);
    return;
   }
   tomber(b, dt, 620, 0.42);
   b.a = (b.a ?? 0) + b.vx * dt / 4;
   if (!b.hit && !b.sage) {
    const a = birds().find(a => Math.abs(a.l.x - b.x) < 12 * a.size && b.y < a.l.floor + 47 * a.size && b.y > a.l.floor + 20 && b.vy < 0);
    if (a) {
     b.hit = a;
     b.y = a.l.floor + 48 * a.size;
     b.vy = 95;
     b.vx = one([-1, 1]) * between(34, 62);
    }
   }
   if (b.x < 10 || b.x > W - 10) {
    b.vy -= 300 * dt;
    if (b.x < 0 || b.x > W) kill(b);
   }
   if (b.t > 60) b.do = 'descend';
  },
  bulle(b, dt) {
   b.w = (b.w ?? 0) * (1 - dt * 1.6);
   if (b.do === 'gonfle') {
    const k = Math.min(1, dt * (b.lent ?? 1.5));
    b.r += (b.R - b.r) * k;
    if (b.src) {
     const q = b.src();
     b.x = q[0];
     b.y = q[1] + b.r;
    } else b.y = b.y0 + (b.r / b.R) ** 2 * b.r;
    if (b.r > b.R * 0.96 && !b.tenue) {
     b.do = '';
     b.w = 1;
     b.vy = b.up * 1.6;
     b.life += b.t;
    }
    return;
   }
   if (b.do === 'perche') {
    const q = b.sur();
    b.x += (q[0] - b.x) * Math.min(1, dt * 10);
    b.y += (q[1] + b.r - b.y) * Math.min(1, dt * 10);
   } else if (b.do === 'porte') {} else {
    b.vx += (Math.sin(b.t * 0.7 + b.ph) * 9 + (b.dx ?? 0) + S.wind * S.gust * 170 - b.vx) * dt * 1.2;
    b.vy += (b.up + Math.sin(b.t * 1.1 + b.ph) * 6 - b.vy) * dt * 1.2;
    if (S.hand && w.t - S.hand.t < 0.2) {
     const dx = b.x - S.hand.x,
      dy = b.y - S.hand.y,
      d = Math.hypot(dx, dy);
     if (d < b.r + 3) b.pop = true;else if (d < b.r + 26) {
      b.vx += dx / d * 160 * dt;
      b.vy += dy / d * 160 * dt;
     }
    }
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    for (const q of L) if (q !== b && q.k === 'bulle' && !q.do && !q.pop && !b.pop && !b.do && q.r <= b.r && Math.hypot(q.x - b.x, q.y - b.y) < (q.r + b.r) * 0.82) {
     b.r = Math.cbrt(b.r ** 3 + q.r ** 3);
     b.w = 1.3;
     kill(q);
    }
    if (b.t > b.life || b.y > H - b.r - 4) b.pop = true;
   }
   if (b.pop && !b.gone) {
    kill(b);
    f.pop?.(b);
    for (let i = 0; i < Math.min(9, 4 + b.r / 3); i++) {
     const a = i / Math.min(9, 4 + b.r / 3) * TAU;
     S.P.push({
      k: 'eclat',
      x: b.x + Math.cos(a) * b.r,
      y: b.y + Math.sin(a) * b.r,
      vx: Math.cos(a) * 34,
      vy: Math.sin(a) * 34 + 16,
      t: 0,
      life: 0.34,
      c: one(['#93a9b8', '#d8b4c8', '#a9cbb6'])
     });
    }
   }
  },
  ballon(b, dt) {
   b.R ??= f.corde(b.x, b.y - 9.5, 8, 5);
   b.w = (b.w ?? 0) * (1 - dt * 2.4);
   if (b.do === 'fuse') {
    b.gaz -= dt * 0.55;
    b.cap += b.tour * dt;
    if (odds(dt * 3)) b.tour = between(-9, 9);
    const v = 90 + 210 * Math.max(0, b.gaz);
    b.vx += (Math.cos(b.cap) * v - b.vx) * dt * 7;
    b.vy += (Math.sin(b.cap) * v - b.vy) * dt * 7;
    if (b.x < 26) b.cap = 0;
    if (b.x > W - 26) b.cap = Math.PI;
    if (b.y > H - 26) b.cap = -1.57;
    if (b.y < 26) b.cap = 1.57;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    if ((b.n = (b.n ?? 0) + 1) % 5 === 0) S.P.push({ k: 'poudre', x: b.x, y: b.y - 6, vx: -b.vx * 0.2, vy: -b.vy * 0.2, t: 0, life: 0.5, s: 1 });
    if (b.gaz <= 0) {
     b.do = 'mou';
     b.vx *= 0.3;
     b.vy = 0;
    }
   } else if (b.do === 'mou') {
    tomber(b, dt, 260, 0);
    b.vx *= 1 - dt * 3;
   } else {
    const T = b.on?.(),
     up = b.free ? 46 : (b.want - b.y) * 0.9 + 5 * Math.sin(b.t * 1.1);
    if (main(b, 24)) {
     b.vx += Math.sign(b.x - S.hand.x) * 260 * dt;
     b.vy += 60 * dt;
    }
    const ex = b.free ? b.d * 9 : b.dx ?? 0;
    b.vx += (ex + S.wind * S.gust * 130 + 5 * Math.sin(b.t * 0.7) - b.vx) * dt * 1.5;
    b.vy += (up - b.vy) * dt * 2.2;
    if (T) {
     const dx = b.x - T[0],
      dy = b.y - 9.5 - T[1],
      d = Math.hypot(dx, dy),
      m = 34;
     if (d > m) {
      b.x -= dx / d * (d - m);
      b.y -= dy / d * (d - m);
      b.vx -= dx / d * Math.max(0, (b.vx * dx + b.vy * dy) / d);
      b.vy -= dy / d * Math.max(0, (b.vx * dx + b.vy * dy) / d);
     }
    }
    b.x += b.vx * dt;
    b.y += b.vy * dt;
   }
   b.p = (b.p ?? 0) + (Math.max(-0.5, Math.min(0.5, -b.vx / 110)) - (b.p ?? 0)) * dt * 4;
   corde(b.R, dt, [b.x - Math.sin(b.p) * 8, b.y - (b.do === 'mou' ? 2 : 9.5)], b.on?.(), b.do === 'mou' ? 3 : 5);
   if (b.y > H + 60 || b.x < -34 || b.x > W + 34) kill(b);
   if (b.do === 'mou' && b.descend) {
    b.bas = (b.bas ?? 0) + dt * 10;
    if (b.bas > 12) kill(b);
   }
  },
  avion(b, dt) {
   if (b.do === 'pose') {
    b.sol = (b.sol ?? 0) + dt;
    if (b.sol > 16) {
     b.bas = (b.bas ?? 0) + dt * 10;
     if (b.bas > 13) kill(b);
    }
    b.v *= 1 - Math.min(1, dt * 2.4);
    b.x += b.d * b.v * dt;
    b.y = 0;
    b.a += (0 - b.a) * Math.min(1, dt * 9);
    if (S.gust > 0.45) {
     b.do = '';
     b.d = Math.sign(S.wind) || 1;
     b.v = 120;
     b.a = 0.5;
    }
    return;
   }
   if (b.do === 'porte') return;
   if (b.do === 'chute') {
    tomber(b, dt, 420, 0.1);
    b.a += b.y > 0 ? b.tour * dt : 0;
    if (b.y === 0) {
     b.do = 'pose';
     b.v = 0;
     b.a = Math.round(b.a / TAU) * TAU;
    }
    return;
   }
   const g = 95,
    V = 82,
    u = b.v / V;
   b.v += (-g * Math.sin(b.a) - (b.frein ?? 9) * u * u) * dt;
   b.v = Math.max(26, b.v);
   b.a += g / V * (u * u * (b.port ?? 1) - Math.cos(b.a)) / Math.max(0.35, u) * dt;
   b.x += b.d * Math.cos(b.a) * b.v * dt;
   b.y += Math.sin(b.a) * b.v * dt + S.wind * 0;
   if (Math.cos(b.a) < 0) b.boucle = 1;
   if (b.y < 1 && b.a < 0.6) {
    b.y = 0;
    b.a = Math.atan2(Math.sin(b.a), Math.cos(b.a));
    b.v *= 0.8;
    b.do = 'pose';
   }
   b.y = Math.max(0, b.y);
   if (b.x < -40 || b.x > W + 40 || b.y > H + 30) kill(b);
  },
  luciole(b, dt) {
   if (b.sur) {
    const q = b.sur();
    vole(b, q[0], q[1], 60, dt, b.colle ? 0 : 5);
   } else {
    if (!b.tx || Math.hypot(b.tx - b.x, b.ty - b.y) < 8) {
     b.tx = Math.max(14, Math.min(W - 14, b.x + between(-90, 90)));
     b.ty = between(12, H * 0.62);
    }
    const h = S.hand;
    if (h && w.t - h.t < 1.2 && Math.hypot(h.x - b.x, h.y - b.y) < 110) {
     b.tx = h.x + between(-14, 14);
     b.ty = h.y + between(-10, 16);
    }
    vole(b, b.tx, b.ty, 26, dt, 9);
   }
   if (b.t > b.life) kill(b);
  },
  etoile(b) {
   if (b.t > 1.1) kill(b);
  },
  astre(b, dt) {
   if (b.t < 0) return;
   if (!b.pose) {
    b.vy -= 210 * dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    if ((b.n = (b.n ?? 0) + 1) % 4 === 0) S.P.push({ k: 'eclat', x: b.x, y: b.y + 2, vx: 0, vy: 10, t: 0, life: 0.35, c: '#c9b67a' });
    if (b.y <= 5) {
     b.y = 5;
     eclats(b.x, 5, 3, ['#fff6dc', '#f1c75b'], 50);
     if (Math.abs(b.vy) < 60) {
      b.pose = true;
      b.vy = 0;
     } else {
      b.vy = -b.vy * 0.5;
      b.vx *= 0.6;
     }
    }
   } else {
    b.vx *= 1 - dt * 2;
    b.x += b.vx * dt;
    if (b.monte) {
     b.y += dt * (10 + (b.t - b.monte) * 40);
     if (b.y > H) kill(b);
    }
   }
  },
  migration(b, dt) {
   const B = b.B ??= Array.from({ length: b.n ?? 11 }, (_, i) => ({
    r: i,
    x: b.x - b.d * Math.ceil(i / 2) * 17 + between(-8, 8),
    y: b.y + (i % 2 ? -1 : 1) * Math.ceil(i / 2) * 6.5 + between(-5, 5),
    vx: b.d * 40,
    vy: 0,
    ph: r() * 6,
    f: between(6.4, 7.4),
    g: 0
   }));
   if (b.t > (b.relais ??= between(6, 9))) {
    b.relais = b.t + between(7, 11);
    for (const q of B) q.r = q.r === 0 ? B.length - 1 : q.r - (q.r === 1 ? 1 : 0) || q.r;
    const T = [...B].sort((p, q) => p.r - q.r);
    T.forEach((q, i) => {
     q.r = i;
    });
   }
   b.x += b.d * (b.v ?? 38) * dt;
   b.y += Math.sin(b.t * 0.55) * 4 * dt;
   let near = 0;
   for (const q of B) {
    const k = Math.ceil(q.r / 2),
     s = q.r % 2 ? -1 : 1,
     tx = b.x - b.d * k * 17 + Math.sin(b.t * 0.6 + q.ph) * 3 - (q.tard ?? 0) * b.d,
     ty = b.y + s * k * 6.5 + Math.cos(b.t * 0.8 + q.ph) * 2.2;
    q.tard = Math.max(0, (q.tard ?? 0) - dt * 9);
    q.vx += ((tx - q.x) * 1.9 - (q.vx - b.d * (b.v ?? 38)) * 2.2) * dt;
    q.vy += ((ty - q.y) * 1.9 - q.vy * 2.2) * dt;
    q.x += q.vx * dt;
    q.y += q.vy * dt;
    q.g = Math.max(0, q.g - dt);
    if (!q.tard && q.g === 0 && odds(dt * 0.09)) q.g = between(0.6, 1.4);
    q.ph2 = (q.ph2 ?? k * 0.8) + dt * (q.g ? 0 : q.f * (q.tard ? 1.5 : 1));
    if (q.x > -30 && q.x < W + 30) near++;
   }
   if (!near && b.t > 6) kill(b);
  },
  rapace(b, dt) {
   b.x += b.d * (b.v ?? 44) * dt;
   b.y += Math.sin(b.t * 0.9) * 3 * dt;
   b.p = Math.sin(b.t * 0.8);
   if (b.d > 0 ? b.x > W + 50 : b.x < -50) kill(b);
  },
  grenouille(b, dt) {
   if (b.langue) {
    b.langue.t += dt;
    if (b.langue.t > 0.34) b.langue = null;
   }
   if (b.sur) {
    const q = b.sur();
    b.x = q[0];
    b.y = q[1];
    return;
   }
   if (b.air) {
    b.vy -= 520 * dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    if (b.y <= (b.do === 'rentre' ? -16 : 0)) {
     if (b.do === 'rentre') return kill(b);
     b.y = 0;
     b.air = false;
     b.n = (b.n ?? 0) + 1;
     b.next = b.t + between(1.2, 3.6);
     const p = w.things.find(t => t.k === 'flaque' && Math.abs(t.x - b.x) < 30);
     if (p) {
      p.ring = 0.5;
      p.rx = b.x;
     }
    }
   } else if (!b.stop && (b.t > b.next || b.saute)) {
    b.saute = false;
    if (b.n >= b.max) b.do = 'rentre';
    if (b.x > nx - 60) b.d = -1;
    if (b.x < 40) b.d = 1;
    b.air = true;
    b.vy = between(120, 165);
    b.vx = b.d * between(48, 80);
   }
  },
  aigrette(b, dt) {
   if (b.do === 'perche') {
    const q = b.sur();
    b.x += (q[0] - b.x) * Math.min(1, dt * 9);
    b.y += (q[1] - b.y) * Math.min(1, dt * 9);
    b.a = (b.a ?? 0) + (0.25 * Math.sin(b.t * 2) - (b.a ?? 0)) * dt * 3;
    return;
   }
   if (b.do === 'pose') {
    b.a = (b.a ?? 0) + (0.12 * Math.sin(b.t * 1.7 + b.ph) - (b.a ?? 0)) * dt * 3;
    if (S.gust > 0.3 || main(b, 16)) {
     b.do = '';
     b.lift = 60;
     b.push = S.wind * 60;
    }
    if (b.t > b.life) {
     b.y -= dt * 5;
     if (b.y < -9) kill(b);
    }
    return;
   }
   const air = Math.sin(w.t * 0.6 + b.x * 0.012) * 16 + Math.sin(w.t * 1.7 + b.y * 0.03 + b.ph) * 7,
    mont = Math.sin(w.t * 0.9 + b.x * 0.02) * 9 + Math.cos(b.t * 1.3 + b.ph) * 4 - 7;
   const ax = (S.wind * S.gust * 230 + air + b.push - b.vx) * 1.5,
    ay = (mont + b.lift - b.vy) * 1.5;
   b.push *= 1 - dt * 0.8;
   b.lift *= 1 - dt * 0.9;
   b.vx += ax * dt;
   b.vy += ay * dt;
   b.a = b.a ?? 0;
   b.va = (b.va ?? 0) + (-b.a * 14 - (b.va ?? 0) * 1.6 - ax * 0.09) * dt;
   b.a = Math.max(-1.1, Math.min(1.1, b.a + b.va * dt));
   b.x += b.vx * dt;
   b.y += b.vy * dt;
   if (main(b, 24)) {
    b.push = Math.sign(b.x - S.hand.x) * 90;
    b.lift = 40;
   }
   if (b.y < 1 && b.vy < 0) {
    b.y = 0;
    b.do = 'pose';
    b.life = b.t + between(4, 12);
   }
   if (b.x < -20 || b.x > W + 20 || b.y > H) kill(b);
  },
  pissenlit(b, dt) {
   b.vb = (b.vb ?? 0) + (-(b.b ?? 0) * 60 - (b.vb ?? 0) * 3 + S.wind * S.gust * 40 + Math.sin(b.t * 1.2) * 0.6) * dt;
   b.b = Math.max(-1.2, Math.min(1.2, (b.b ?? 0) + b.vb * dt));
   if (main(b, 16) || S.hand && w.t - S.hand.t < 0.2 && Math.abs(S.hand.x - b.x) < 10 && S.hand.y < b.h + 8) b.vb += Math.sign(b.x - S.hand.x) * 10 * dt;
   if (b.do === 'fane') {
    b.h -= dt * 9;
    if (b.h < 1) kill(b);
   } else b.h += (b.H - b.h) * Math.min(1, dt * 0.9);
   const q = f.fleur(b);
   if (S.gust > 0.35 && b.stade === 2 && b.n > 0 && odds(dt * 9)) f.graine(b, q);
  },
  plume(b, dt) {
   if (b.do === 'perche') {
    const q = b.sur();
    b.x += (q[0] - b.x) * Math.min(1, dt * 12);
    b.y += (q[1] - b.y) * Math.min(1, dt * 12);
    b.a += ((b.pench ?? 0) - b.a) * dt * 5;
    return;
   }
   if (b.do === 'pose') {
    b.a += (0 - b.a) * dt * 5;
    if (S.gust > 0.35) {
     b.do = '';
     b.lift = 80;
    }
    if (b.t > b.life) {
     b.y -= dt * 6;
     if (b.y < -8) kill(b);
    }
    return;
   }
   b.phi = (b.phi ?? r() * 6) + dt * (1.9 + 0.3 * Math.sin(b.t));
   b.lift = (b.lift ?? 0) * (1 - dt * 1.4);
   b.push = (b.push ?? 0) * (1 - dt * 1.1);
   b.vx += (Math.cos(b.phi) * (b.guide ? 26 : 46) + (b.guide ? (b.guide() - b.x) * 1.6 : 0) + b.push + S.wind * S.gust * 190 - b.vx) * dt * 3;
   b.vy += ((-11 - 13 * Math.abs(Math.cos(b.phi))) * (b.y > 70 ? HK : 1) + b.lift - b.vy) * dt * 3;
   b.a = (b.a ?? 0) + (Math.sin(b.phi) * 0.75 - (b.a ?? 0)) * dt * 4;
   if (main(b, 22)) {
    b.lift = 60;
    b.push = Math.sign(b.x - S.hand.x) * 70;
   }
   b.x += b.vx * dt;
   b.y += b.vy * dt;
   if (b.y <= 1) {
    b.y = 1;
    b.do = 'pose';
    b.life = b.t + between(8, 16);
   }
   if (b.x < -20 || b.x > W + 20) kill(b);
  },
  chenille(b, dt) {
   if (b.do === 'monte') {
    b.y += dt * 6;
    if (b.y >= 0) {
     b.y = 0;
     b.do = 'marche';
    }
   } else if (b.do === 'marche') {
    if (!b.stop) b.c = (b.c + dt * (b.vif ?? 0.75)) % 1;
    const e = b.c < 0.5 ? b.c * 2 : 2 - b.c * 2,
     s = e * e * (3 - 2 * e),
     q = 7 + 9 * s,
     l0 = b.l ?? q;
    if (b.c < 0.5) b.x += 0;else b.x += b.d * Math.max(0, l0 - q);
    b.l = q;
    if (b.d > 0 ? b.x > b.fin : b.x < b.fin) b.do = 'descend';
   } else if (b.do === 'boule') {
    if (b.t > b.until) b.do = 'marche';
   } else if (b.do === 'cocon') {
    b.file = Math.min(1, (b.file ?? 0) + dt / 3.5);
   } else if (b.do === 'descend') {
    b.y -= dt * 6;
    if (b.y < -14) kill(b);
   }
  },
  libellule(b, dt) {
   if (b.do === 'perche') {
    const q = b.sur();
    b.x += (q[0] - b.x) * Math.min(1, dt * 16);
    b.y += (q[1] - b.y) * Math.min(1, dt * 16);
    b.vx = 0;
    return;
   }
   if (b.do === 'part') {
    b.vx += (b.d * 330 - b.vx) * dt * 5;
    b.vy += (40 - b.vy) * dt * 3;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    if (loin(b)) kill(b);
    return;
   }
   if (b.t > (b.next ?? 0)) {
    b.next = b.t + between(0.7, 1.9);
    const c = b.cx?.() ?? W / 2;
    b.tx = Math.max(20, Math.min(W - 20, c + between(-130, 130)));
    b.ty = between(34, 120);
   }
   const dx = b.tx - b.x,
    dy = b.ty - b.y,
    d = Math.hypot(dx, dy) || 1,
    v = Math.min(300, d * 7);
   b.vx += (dx / d * v - b.vx) * Math.min(1, dt * 9);
   b.vy += (dy / d * v - b.vy) * Math.min(1, dt * 9);
   b.x += b.vx * dt;
   b.y += (b.vy + Math.sin(b.t * 5) * 7) * dt;
   if (Math.abs(b.vx) > 12) b.d = Math.sign(b.vx);
  },
  ecureuil(b, dt) {
   if (b.do === 'assis') {
    b.v = 0;
    return;
   }
   if (b.do === 'file') {
    b.ph = (b.ph ?? 0) + dt * 2.6;
    b.x += b.d * (b.vif ?? 150) * dt;
    b.y = Math.max(0, Math.sin(b.ph * TAU)) * 9;
    if (b.but !== undefined && (b.x - b.but) * b.d > 0) {
     b.do = 'assis';
     b.y = 0;
    }
    if (b.x < -30 || b.x > W + 30) kill(b);
   }
  },
  champignon(b, dt) {
   b.g = Math.min(1, (b.g ?? 0) + dt / (b.lent ?? 5));
   b.w = (b.w ?? 0) * (1 - dt * 3);
   if (b.do === 'fane') {
    b.y -= dt * 7;
    if (b.y < -30) kill(b);
   }
  },
  papier(b, dt) {
   b.vx += (Math.sin(b.t * 3 + b.ph) * 26 + S.wind * S.gust * 200 - b.vx) * dt * 2;
   b.vy = (b.vy ?? -190) + (-30 * Math.max(1, Math.sqrt(H / 220)) - (b.vy ?? -190)) * dt * (H > 300 ? 0.9 : 2);
   b.x += b.vx * dt;
   b.y = Math.max(0, b.y + b.vy * dt);
   if (b.y === 0) {
    b.vx = 0;
    b.sol = (b.sol ?? 0) + dt;
    if (b.sol > b.reste) kill(b);
   }
  },
  baie(b, dt) {
   if (b.held) return;
   if (b.do === 'descend') {
    b.y -= dt * 12;
    if (b.y < -9) kill(b);
    return;
   }
   tomber(b, dt, 560, 0.3);
   b.a = (b.a ?? 0) + b.vx * dt / 3;
   if (b.bec) {
    const q = b.bec();
    if (b.vy < 0 && b.y < q[1] + 5) kill(b);
   }
   if (b.t > 60) b.do = 'descend';
  }
 };
 f.add = (k, o = {}) => {
  const b = { k, x: W / 2, y: 0, vx: 0, vy: 0, t: 0, d: 1, ...o };
  if (k === 'fourmis') b.A = Array.from({ length: b.n ?? 10 }, () => ({
   x: -99,
   y: -9,
   load: r() < (b.charge ?? 0.3) ? one([[1, -9, 5, 4, '#8fa85a'], [1, -8, 3, 3, '#e2d3b0'], [0, -10, 6, 5, '#c9604a'], [1, -10, 2, 6, '#7ea04c'], [0, -8, 6, 3, '#d8b4c8']]) : null
  }));
  if (k === 'chenille') b.c = 0;
  L.push(b);
  return b;
 };
 f.has = k => L.find(b => b.k === k && !b.gone);
 f.fleur = b => [b.x + Math.sin(b.b ?? 0) * b.h, b.y + Math.cos(b.b ?? 0) * b.h];
 f.graine = (b, q = f.fleur(b), push = 0, lift = 0) => {
  if (b.n < 1) return null;
  b.n--;
  const a = r() * TAU;
  return f.add('aigrette', {
   x: q[0] + Math.cos(a) * 4,
   y: q[1] + Math.sin(a) * 4,
   push,
   lift,
   ph: r() * 6,
   life: 40,
   vx: push * 0.4,
   vy: lift * 0.4
  });
 };
 f.panique = (b, x, d = 999) => {
  for (const q of b.A) if (!q.fly && !q.on && !q.peur && q.y > -4 && Math.abs(q.x - x) < d) {
   q.peur = b.t + between(1, 2.6);
   q.fuite = q.dir = Math.sign(q.x - x) || one([-1, 1]);
   if (q.load && odds(0.5)) {
    eclats(q.x, 4, 1, q.load[4], 30);
    q.load = null;
   }
  }
 };
 f.prevoir = b => {
  const c = { ...b, t: 0 };
  for (let i = 0; i < 1500 && c.do !== 'pose' && !c.gone; i++) {
   c.t += 1 / 60;
   STEP.avion(c, 1 / 60);
  }
  return c.do === 'pose' ? c.x + c.d * c.v / 2.4 : NaN;
 };
 f.step = dt => {
  for (const b of [...L]) {
   b.t += dt;
   if (b.t < 0 || b.cede) continue;
   if (b.held && ['aigrette', 'plume', 'araignee', 'chenille', 'convoi'].includes(b.k)) continue;
   STEP[b.k](b, dt);
  }
  for (let i = L.length - 1; i >= 0; i--) if (L[i].gone) L.splice(i, 1);
 };
 f.sweep = () => {
  for (const b of L) if (['gland', 'baie', 'papier', 'champignon', 'convoi', 'chenille'].includes(b.k)) kill(b);else if (b.k === 'bulle') b.pop = true;else if (b.k === 'aigrette' || b.k === 'plume') {
   b.do = '';
   b.push = S.wind * 260;
   b.lift = 60;
  } else if (b.k === 'scarabee' || b.k === 'coccinelle') b.do = 'part';else if (b.k === 'fourmis') f.panique(b, 0);
 };
 const D0 = (x, y, R, c) => disc(x, y, R, c).map(q => [q[0], -q[1], q[2], q[3], q[4]]);
 const paroi = (D, s) => s > 0 ? D.map(q => [q[1], -q[0] - q[2], q[3], q[2], q[4]]) : D.map(q => [-q[1] - q[3], q[0], q[3], q[2], q[4]]);
 const DRAW = {
  scarabee(b) {
   const A = '#3f659c',
    B = '#5c8ac4',
    C = '#a9ccee',
    D = '#6b7fa3';
   if (b.do === 'dos') return ART.dos[(b.t * 7 | 0) & 1];
   if (['vol', 'plane', 'lance'].includes(b.do) || b.do === 'part' && b.t - (b.at2 ?? b.t) > 0.3 || b.do === 'plie' && b.t - b.at < 0.4) {
    const q = (b.t * 26 | 0) % 2;
    return [[-7, -8, 13, 5, '#8f7a5e'], [6, -8, 5, 5, D], [11, -10, 1, 3, D], [-10, -15, 8, 6, A], [-9, -16, 5, 1, C], [0, -15, 7, 6, B], [2, -16, 4, 1, C], ...(q ? [[-13, -20, 11, 3, '#8b979f'], [1, -20, 10, 3, '#8b979f']] : [[-14, -10, 9, 2, '#6a747c'], [3, -11, 9, 2, '#6a747c']]), [-3, -3, 1, 3, D], [3, -3, 1, 3, D]];
   }
   const s = ART.scarabee[Math.floor((b.leg ?? 0) / 2) % 3];
   if (!b.boule) return s;
   const a = b.a ?? 0,
    Q = (u, R, w2, c) => [Math.round(18 + Math.cos(a + u) * R - w2 / 2), Math.round(-9 + Math.sin(a + u) * R - 1), w2, 2, c];
   return [...s.map(q => [q[0], q[1] - (q[0] > 2 ? 2 : 0), q[2], q[3], q[4]]), ...D0(18, 9, 9, '#7a5a3c'), ...D0(17, 10, 6, '#8d6b49'), Q(0, 5, 4, '#5f452d'), Q(2.2, 5, 3, '#a98559'), Q(4.1, 5, 4, '#5f452d'), Q(5.2, 2, 2, '#a98559')];
  },
  escargot(b) {
   const i = b.in ?? 0,
    e = Math.round(9 * (1 - i)),
    s = Math.round(Math.sin(b.t * 1.6)),
    body = '#c4ad8a',
    d = '#a08a69';
   return [[-15 + s, -2, 23 + e - s, 2, d], [-12 + s, -4, 21 + e - s, 2, body], ...(e > 2 ? ART.tete.map(q => [q[0] + e + 3, q[1] - 2, q[2], q[3], q[4]]) : []), ...D0(-2, 11, 9, '#8a5638'), ...D0(-3, 12, 6, '#b57a4c'), ...D0(-2, 11, 4, '#74452c'), ...D0(-3, 11, 2, '#c98d5a'), [-7, -18, 5, 1, '#e0ab78']];
  },
  coccinelle(b) {
   if (b.do === 'vol' || b.do === 'lance' || b.do === 'part' && b.t - (b.at2 ?? b.t) > 0.12) {
    const q = (b.t * 26 | 0) % 2;
    return [[-3, -5, 7, 4, '#5e4b4a'], [4, -5, 3, 3, '#2b2223'], [-7, -10, 5, 4, '#d8432f'], [1, -10, 5, 4, '#d8432f'], [-6, -9, 1, 1, '#2b2223'], [3, -9, 1, 1, '#2b2223'], [q ? -10 : -7, q ? -14 : -6, 14, 2, '#8b979f']];
   }
   const D = ART.coccinelle[Math.floor(b.leg ?? 0) & 1];
   return b.raide ? paroi(D, b.raide) : D;
  },
  araignee(b) {
   const q = Math.sin(b.t * (b.do === 'file' ? 24 : 5)) > 0 ? 1 : 0,
    D = '#6b5a52',
    k = b.do === 'file' ? 4 : 0;
   return [[-3, -7, 7, 6, '#8a7468'], [-2, -8, 5, 1, '#a58c7e'], [-2, -1, 5, 3, '#6f5c52'], [-1, 0, 1, 1, '#f3efe8'], [1, 0, 1, 1, '#f3efe8'], [-7, -8 - q, 4, 1, D], [-8, -7 - q, 1, 4, D], [4, -8 - q, 4, 1, D], [8, -7 - q, 1, 4, D], [-6, -3, 3, 1, D], [-7, -2, 1, 4 + q, D], [4, -3, 3, 1, D], [7, -2, 1, 4 + q, D]].map(p => [p[0], p[1] - k, p[2], p[3], p[4]]);
  },
  gland(b) {
   const q = Math.round((b.a ?? 0) / 1.57) & 1;
   return q ? [[-7, -9, 5, 9, '#6b4d2e'], [-8, -8, 1, 7, '#83633f'], [-2, -8, 7, 7, '#b8823f'], [-1, -7, 5, 2, '#d9a861'], [5, -6, 2, 4, '#a06f33'], [-10, -5, 2, 1, '#4a3520']] : [[-4, -13, 9, 5, '#6b4d2e'], [-3, -14, 7, 1, '#83633f'], [-3, -8, 7, 6, '#b8823f'], [-2, -8, 2, 4, '#d9a861'], [-1, -2, 3, 2, '#8a5f2c'], [0, -16, 1, 2, '#4a3520']];
  },
  bulle(b) {
   const R = b.r * 2,
    wo = Math.sin(b.t * 9) * 0.16 * (b.w ?? 0) + Math.sin(b.t * 2.1 + (b.ph ?? 0)) * 0.025,
    ex = 1 + wo,
    ey = 1 - wo,
    a = b.t * 0.8 + (b.ph ?? 0),
    k = Math.round(R * 0.62),
    P = (u, c, n = 2) => [Math.round(Math.cos(a * 0.4 + u) * k * ex) - 1, Math.round(Math.sin(a * 0.4 + u) * k * ey) - 1, n, 2, tone(c, 0.62)];
   if (R < 2) return [[0, 0, 1, 1, '#93a9b8']];
   const C = cercle(R, tone('#93a9b8', 0.7), ex, ey);
   C.push([-Math.round(R * 0.5 * ex), -Math.round(R * 0.62 * ey), Math.max(1, Math.round(R * 0.2)), Math.max(1, Math.round(R * 0.13)), '#f4f8fb']);
   if (R > 30) {
    for (let i = 0; i < 9; i++) {
     const u = 2.35 + i * 0.085 * 1.6,
      v = -0.5 + i * 0.11,
      k = R - 6;
     C.push([Math.round(Math.cos(u + 1.2) * k * ex) - 1, Math.round(Math.sin(u + 1.2) * k * ey) - 1, 3, 3, tone(i < 2 || i > 6 ? '#8fa6b4' : '#dfe9ef', 0.8)]);
     if (i < 7) C.push([Math.round(Math.cos(v) * k * ex) - 1, Math.round(Math.sin(v) * k * ey) - 1, 2, 3, tone(i < 3 ? '#d8b4c8' : i < 5 ? '#e3d3a0' : '#a9cbb6', 0.62)]);
    }
    C.splice(C.findIndex(q => q[4] === '#f4f8fb'), 1);
   } else if (R > 7) C.push(P(0.6, '#d8b4c8', Math.round(R * 0.25)), P(2.7, '#a9cbb6', Math.round(R * 0.22)), P(4.4, '#e3d3a0'));
   return C;
  },
  ballon(b) {
   const [A, B, C] = BALLONS[b.teinte ?? 0];
   if (b.do === 'mou') return [[-7, -3, 12, 3, A], [-4, -5, 6, 2, B], [5, -2, 5, 2, C], [-9, -2, 3, 2, C]];
   const g = b.do === 'fuse' ? 0.4 + 0.6 * Math.max(0, b.gaz) : b.gonfle ?? 1,
    R = Math.round(15 * g),
    wo = Math.sin(b.t * 14) * 0.12 * (b.w ?? 0),
    out = [];
   for (const q of disc(0, 0, R, A)) {
    const y = -q[1],
     c = y + q[3] / 2,
     sh = Math.round(-(b.p ?? 0) * c * 0.5),
     n = Math.round(q[2] * (1 + wo) / 2) * 2;
    out.push([-n / 2 + sh, y - 1, n, q[3] + (c > R * 0.5 ? 1 : 0), A]);
   }
   const T = y => Math.round(-(b.p ?? 0) * y * 0.5);
   out.push([T(-R * 0.4) - Math.round(R * 0.62), -Math.round(R * 0.72), Math.max(2, Math.round(R * 0.2)), Math.round(R * 0.5), B], [T(-R * 0.7) - Math.round(R * 0.45), -Math.round(R * 0.86), Math.max(2, Math.round(R * 0.3)), 2, B], [T(R * 0.6) - Math.round(R * 0.1), Math.round(R * 0.66), Math.round(R * 0.55), 2, C], [T(R) - 2, R + 1, 4, 2, C], [T(R) - 1, R + 3, 2, 1, C]);
   return out;
  },
  avion(b) {
   if (b.do === 'pose' && Math.abs(b.a) < 0.05) return ART.avion;
   return tourne('avion', b.a).map(q => [q[0], q[1] - 6, q[2], q[3], q[4]]);
  },
  luciole(b) {
   const L = [];
   if (b.lien && b.colle && !b.lien.gone) for (let i = 1; i < 5; i++) L.push([Math.round((b.lien.x - b.x) * 2 * i / 5), Math.round((b.y - b.lien.y) * 2 * i / 5), 1, 1, '#8a9150']);
   const a = (b.colle ? 0.88 + 0.12 * Math.sin(b.t * 2 + b.ph) : Math.max(0, Math.sin(b.t * 1.3 + b.ph)) ** 2) * Math.min(1, b.t, b.life - b.t);
   return a < 0.12 ? [[0, 0, 1, 1, '#4a4a34']] : [...L, [-6, -3, 14, 8, tone('#59622c', a * 0.5)], [-3, -6, 8, 14, tone('#59622c', a * 0.5)], [-2, -1, 6, 4, tone('#a3b046', a * 0.8)], [-1, -2, 4, 6, tone('#a3b046', a * 0.8)], [0, 0, 2, 2, tone('#fbffb8', 0.4 + a * 0.6)]];
  },
  etoile(b) {
   const G = b.g ?? 1,
    h = b.t / 0.9 * 1.25,
    out = [],
    P = u => [Math.round(b.d * u * 230 * G), Math.round(u * 92 * G)],
    U = Math.min(1, h),
    f = Math.max(0, Math.min(1, (1.3 - h) * 3));
   for (let i = 5; i-- > 0;) {
    const p = U - i * 0.055,
     q = p - 0.055;
    if (p <= 0) continue;
    trait(...P(Math.max(0, q)), ...P(p), 1, tone('#fff6dc', (1 - i / 5) ** 1.6 * f), out);
   }
   if (h < 1) {
    const q = P(U);
    out.push([q[0] - 2, q[1], 5, 1, tone('#fff6dc', 0.7)], [q[0], q[1] - 2, 1, 5, tone('#fff6dc', 0.7)], [q[0] - 1, q[1] - 1, 3, 3, '#ffffff']);
   }
   return out;
  },
  astre(b) {
   const a = b.pose ? 0.6 + 0.3 * Math.sin(b.t * 3) : 1;
   return [[-10, -4, 20, 9, tone('#6b5d2c', a * 0.4)], [-5, -9, 10, 19, tone('#6b5d2c', a * 0.4)], [-1, -7, 2, 4, '#f1c75b'], [-7, -3, 14, 2, '#f1c75b'], [-4, -1, 8, 3, '#f1c75b'], [-5, 2, 4, 3, '#f1c75b'], [1, 2, 4, 3, '#f1c75b'], [-2, -4, 4, 5, '#fff6dc']];
  },
  migration(b) {
   const out = [];
   for (const q of b.B ?? []) {
    const a = Math.min(1, (q.x - 4) / 46, (W - 4 - q.x) / 46) * 0.8;
    if (a < 0.12) continue;
    const c = tone('#a9a79f', a),
     k = tone('#7f7d76', a),
     X = Math.round((q.x - b.x) * 2),
     Y = Math.round((b.y - q.y) * 2),
     d = b.d,
     R = (x, y, n, h, v) => out.push([X + (d > 0 ? x : -x - n), Y + y, n, h, v]),
     u = q.g ? 0.15 : Math.sin(q.ph2),
     l = Math.round(-u * 5);
    R(-6, 0, 9, 2, c);
    R(3, 0, 4, 1, k);
    R(7, -1, 2, 2, k);
    R(-8, 1, 2, 1, k);
    if (l > 1) {
     R(-3, 2, 4, l - 1, c);
     R(-5, l + 1, 4, 1, k);
    } else if (l < -1) {
     R(-3, l + 1, 4, -l - 1, c);
     R(-5, l, 4, 1, k);
    } else R(-4, -1, 6, 1, k);
   }
   return out;
  },
  rapace(b) {
   const a = Math.min(1, b.x / 60, (W - b.x) / 60) * 0.55;
   if (a < 0.1) return [];
   const c = tone('#8a837a', a),
    k = tone('#6d675f', a),
    p = Math.round((b.p ?? 0) * 2);
   return [[-7, -2, 15, 4, c], [8, -1, 4, 3, k], [-13, -1, 7, 3, k], [-15, 0, 4, 1, k], [-5, -6 - p, 10, 4, c], [-8, -10 - p, 9, 4, c], [-11, -13 - p, 7, 3, k], [-14, -15 - p, 5, 2, k], [-5, 2 + p, 10, 4, c], [-8, 6 + p, 9, 4, c], [-11, 10 + p, 7, 3, k], [-14, 13 + p, 5, 2, k]];
  },
  grenouille(b) {
   const D = b.air ? ART.saut : ART.grenouille[Math.sin(b.t * 5) > 0.4 && b.t % 6 > 3 ? 1 : 0];
   if (!b.langue) return D;
   const u = Math.sin(b.langue.t / 0.34 * Math.PI),
    dx = Math.abs(b.langue.x - b.x) * 2 - 10,
    dy = (b.langue.y - b.y) * 2 - 16,
    T = [];
   trait(10, -14, Math.round(10 + dx * u), Math.round(-14 - dy * u), 2, '#d9767a', T);
   return [...D, ...T, [Math.round(10 + dx * u) - 1, Math.round(-14 - dy * u) - 1, 4, 4, '#f0a0a0']];
  },
  aigrette(b) {
   const a = Math.min(1, b.t * 2),
    k = b.a ?? 0,
    c = tone('#f1eee4', a),
    m = tone('#a9a69c', a),
    s = Math.sin(k),
    X = v => Math.round(s * v),
    y0 = b.do === 'pose' ? -9 : 0;
   return [[X(9) - 1, 6, 2, 3, tone('#8f7950', a)], [X(5), 3, 1, 3, tone('#807b6c', a)], [X(2), 0, 1, 3, tone('#807b6c', a)], [-5 - X(3), -4 + X(3), 3, 1, c], [3 - X(3), -4 - X(3), 3, 1, c], [-3 - X(4), -7 + X(1), 2, 1, c], [2 - X(4), -7 - X(1), 2, 1, c], [-X(5), -8, 1, 3, c], [-3 - X(2), -3, 2, 1, m], [2 - X(2), -3, 2, 1, m], [-1 - X(2), -4, 3, 3, m]].map(q => [q[0], q[1] + y0, q[2], q[3], q[4]]);
  },
  pissenlit(b) {
   const h = b.h * 2,
    n = 6,
    A = b.b ?? 0,
    V = '#6d8a4a',
    out = [];
   let X0 = 0,
    Y0 = 0;
   for (let i = 0; i < n && h >= 1; i++) {
    const u = (i + 1) / n,
     x = Math.round(Math.sin(A * u) * h * u),
     y = Math.round(-Math.cos(A * u) * h * u);
    trait(X0, Y0, x, y, 2, i % 2 ? V : '#7f9d58', out);
    X0 = x;
    Y0 = y;
   }
   if (b.H > 10) {
    const g = Math.min(1, b.h / b.H);
    out.push([-Math.round(9 * g), -3, Math.round(8 * g), 2, '#5d7a3e'], [-Math.round(12 * g), -5, Math.round(5 * g), 2, '#6d8a4a'], [3, -3, Math.round(9 * g), 2, '#5d7a3e'], [Math.round(8 * g), -5, Math.round(5 * g), 2, '#6d8a4a']);
   }
   const X = Math.round(Math.sin(A) * h) + 1,
    Y = -Math.round(Math.cos(A) * h),
    p = (x, y, n1, h1, c) => out.push([X + x, Y + y, n1, h1, c]);
   if (b.stade === 0) {
    p(-2, -5, 4, 5, '#7f9d58');
    p(-1, -7, 2, 2, '#e9b93f');
   } else if (b.stade === 1) {
    const o = b.o ?? 1;
    p(-Math.round(7 * o), -4, Math.round(14 * o), 3, '#e0a52e');
    p(-Math.round(6 * o), -7, Math.round(12 * o), 3, '#f1c640');
    p(-Math.round(4 * o), -9, Math.round(8 * o), 2, '#f8da6c');
    p(-3, -1, 6, 2, '#5d7a3e');
   } else {
    p(-2, -2, 4, 4, '#8f7950');
    const m = b.n ?? 0,
     o = b.o ?? 1;
    for (let i = 0; i < 16; i++) {
     if (i * 7 % 16 >= m) continue;
     const u = i / 16 * TAU,
      R = (i % 2 ? 10 : 7) * o;
     p(Math.round(Math.cos(u) * R) - 1, Math.round(Math.sin(u) * R), i % 2 ? 3 : 2, i % 2 ? 1 : 2, i % 2 ? '#f1eee4' : '#c9c5b8');
     if (i % 2) p(Math.round(Math.cos(u) * R * 0.55), Math.round(Math.sin(u) * R * 0.55), 1, 1, '#a9a69c');
    }
   }
   return out;
  },
  plume(b) {
   return tourne('plume', b.a ?? 0).map(q => [q[0], q[1] - 2, q[2], q[3], q[4]]);
  },
  chenille(b) {
   const C = ['#8db55a', '#a5c96f'],
    out = [];
   if (b.do === 'boule') {
    const t = b.t * 1.0 % 4 < 0.12 ? 1 : 0;
    return ART.boule.map(q => [q[0] + t, ...q.slice(1)]);
   }
   if (b.do === 'cocon' || b.cocon) {
    const g = b.file ?? 1,
     h = Math.round(18 * g);
    if (b.vide) return [...ART.cocon.filter(q => q[1] >= -15), [-3, -15, 5, 3, '#4d4433'], [-2, -12, 3, 4, '#4d4433'], [3, -17, 2, 3, '#c4b591'], [-6, -16, 2, 2, '#d9ccab']];
    const t = b.bouge ? Math.round(Math.sin(b.t * 16)) : 0;
    const top = -Math.round(23 * g);
    return [...(g < 1 ? [[-3, -24, 5, 24, C[0]], [-3, -24, 5, 4, C[1]], [-2, -23, 1, 1, '#2f3a1c'], [1, -23, 1, 1, '#2f3a1c']] : []), ...ART.cocon.flatMap(q => {
     const y = Math.max(q[1], top),
      n = q[1] + q[3] - y;
     return n > 0 ? [[q[0] + Math.round(t * -y / 23), y, q[2], n, q[4]]] : [];
    }), ...(b.fente ? [[0 + t, -20, 1, 12, '#5b5140'], [1 + t, -17, 1, 6, '#5b5140']] : [])];
   }
   const l = (b.l ?? 16) * 2,
    e = Math.sqrt(Math.max(0, 32 * 32 - l * l)) * 0.42,
    n = 7;
   for (let i = 0; i < n; i++) {
    const u = i / (n - 1);
    out.push([Math.round(u * l) - 2, Math.round(-Math.sin(u * Math.PI) * e) - 5, 6, 5, C[i % 2]]);
   }
   const X = Math.round(l);
   out.push([X, -7 - (b.leve ? 4 : 0), 6, 6, '#c9a23f'], [X + 3, -5 - (b.leve ? 4 : 0), 1, 2, '#1b1f16'], [X + 4, -9 - (b.leve ? 4 : 0), 1, 2, '#6f9445'], [-1, -1, 1, 1, '#6f9445'], [X - 2, -1, 1, 1, '#6f9445']);
   return out;
  },
  libellule(b) {
   const q = (b.t * 30 | 0) % 2,
    B = '#4fa3b8',
    C = '#86cfe0',
    A = tone('#cfe2ea', 0.55);
   return [[-18, -3, 15, 2, B], [-18, -3, 3, 2, '#2f6f80'], [-10, -3, 3, 2, C], [-3, -5, 8, 5, B], [-2, -5, 5, 1, C], [5, -5, 5, 5, '#3d8799'], [7, -4, 2, 2, '#d9f0f5'], ...(b.do === 'perche' && b.calme ? [[-14, -8, 16, 2, A], [-11, -11, 13, 2, A]] : q ? [[-9, -14, 5, 10, A], [0, -15, 4, 11, A]] : [[-13, -8, 11, 2, A], [0, -9, 11, 2, A], [-10, 1, 8, 2, tone('#cfe2ea', 0.3)]]), [1, 0, 1, 2, '#2f6f80']];
  },
  ecureuil(b) {
   const g = (x, y) => [[x - 4, y - 8, 9, 5, '#6b4d2e'], [x - 3, y - 9, 7, 1, '#83633f'], [x - 3, y - 3, 7, 6, '#b8823f'], [x - 2, y - 3, 2, 4, '#d9a861'], [x - 1, y + 3, 3, 1, '#8a5f2c']];
   if (b.do === 'assis') {
    const t = b.tic ? Math.round(Math.sin(b.t * 5) * 1.4) : 0,
     m = b.croque ? (b.t * 12 | 0) & 1 : 0;
    return [...ECU.queue.map(q => q[1] < -14 ? [q[0] + t, ...q.slice(1)] : q), ...ECU.assis, ...(b.porte ? g(12, -14 - (b.croque ? 5 : 0) + m) : []), ...(b.porte ? [[7, -15 - (b.croque ? 5 : 0), 5, 3, EC.r], [11, -15 - (b.croque ? 5 : 0), 2, 3, EC.n]] : [[6, -14, 5, 3, EC.r], [10, -13, 2, 2, EC.n]])];
   }
   return [...ECU.court[Math.sin((b.ph ?? 0) * TAU) > -0.2 ? 0 : 1], ...(b.porte ? g(25, -13) : [])];
  },
  champignon(b) {
   const g = b.g ?? 1,
    h = Math.round(20 * g),
    R = Math.round(15 * Math.max(0.35, g * 1.15 - 0.15)),
    k = Math.round((b.w ?? 0) * 3 * Math.sin(b.t * 14)),
    y = -h + Math.max(0, k),
    C = '#c4523c',
    E = '#dd7a5e',
    out = [[-3, -h, 7, h, '#e6dcc6'], [2, -h, 2, h, '#c4b89d'], [-4, -Math.round(h * 0.55), 9, 2, '#cfc4aa']];
   out.push([-R, y - 4, R * 2, 4, C], [-R + 2, y - 7, R * 2 - 4, 3, C], [-R + 5, y - 10, R * 2 - 10, 3, C], [-Math.round(R * 0.4), y - 12, Math.round(R * 0.8), 2, E], [-R + 1, y, R * 2 - 2, 2, '#b8a98c']);
   if (g > 0.5) out.push([-R + 4, y - 6, 4, 3, '#f0e6d4'], [-1, y - 9, 5, 3, '#f0e6d4'], [R - 8, y - 5, 4, 2, '#f0e6d4']);
   return out;
  },
  papier(b) {
   const q = Math.abs(Math.sin(b.t * 7 + b.ph)),
    c = PAPIER[b.c];
   return b.y === 0 ? [[-2, -1, 4, 1, c]] : q > 0.5 ? [[-2, -2, 4, 4, c]] : [[-2, 0, 4, 1, c]];
  },
  baie(b) {
   const q = Math.round((b.a ?? 0) / 1.57) & 1;
   return [[-4, -7, 8, 6, '#b8354a'], [-3, -8, 6, 8, '#b8354a'], [q ? -2 : 1, -6, 2, 2, '#ec8796'], [q ? 2 : -1, -10, 1, 3, '#5a7a3c']];
  }
 };
 const BACK = new Set(['etoile', 'migration', 'luciole', 'rapace', 'corde', 'champignon', 'pissenlit']);
 const DROIT = new Set(['bulle', 'ballon', 'araignee', 'luciole', 'etoile', 'migration', 'aigrette', 'gland', 'baie', 'astre', 'pissenlit', 'champignon', 'papier']),
  LIBRE = new Set(['ballon', 'bulle', 'migration', 'avion', 'libellule', 'plume', 'astre']);
 const trait = (x0, y0, x1, y1, n, c, out, k = 1) => {
  const dx = x1 - x0,
   dy = y1 - y0,
   m = Math.max(1, Math.ceil((Math.min(Math.abs(dx), Math.abs(dy)) + 1) / k)),
   V = Math.abs(dy) >= Math.abs(dx);
  for (let i = 0; i < m; i++) {
   const a = V ? y0 + dy * i / m : x0 + dx * i / m,
    z = V ? y0 + dy * (i + 1) / m : x0 + dx * (i + 1) / m,
    p = Math.round(Math.min(a, z)),
    q = Math.max(1, Math.round(Math.max(a, z)) - p),
    o = Math.round((V ? x0 : y0) + (V ? Math.sign(dx) : Math.sign(dy)) * i * k);
   out.push(V ? [o, p, n, q, c] : [p, o, q, n, c]);
  }
 };
 const fil = (R, x, y, n = 1, C = i => '#8f8d85') => {
  const out = [],
   P = R.map(q => [Math.round((q[0] - x) * 2), Math.round((y - q[1]) * 2)]);
  for (let i = 1; i < P.length; i++) trait(P[i - 1][0], P[i - 1][1], P[i][0], P[i][1], n, C(i - 1), out);
  return out;
 };
 const fourmi = (q, t) => {
  const p = Math.floor(q.ph ?? 0) & 1,
   on = q.on || q.dos,
   C = on ? '#a8714f' : '#96674a',
   h = on ? '#d0a07c' : '#b98562',
   an = Math.sin((q.ph ?? 0) * 1.7 + t * 3) > 0 ? 1 : 0,
   D = [[-6, -5, 4, 3, C], [-2, -4, 3, 2, C], [1, -5, 3, 3, h], [4, -6 - an, 2, 1, h], [-4 + p, -2, 1, 2, C], [-1 - p, -2, 1, 2, C], [2 + p - 1, -2, 1, 2, C]];
  if (q.load && !on) {
   const l = q.load;
   D.push([l[0], l[1] - p, l[2], l[3], l[4]]);
  }
  let E = q.fly ? D.map(z => (t * 12 | 0) & 1 ? z : [z[0], -5 - z[1] - z[3], z[2], z[3], z[4]]) : D;
  if (q.raide) E = paroi(E, q.raide);
  return q.dir < 0 ? E.map(z => [-z[0] - z[2], ...z.slice(1)]) : E;
 };
 f.kit = { STEP, DRAW, BACK, DROIT, LIBRE, trait, f, S, r, between, odds, one, W, H };
 f.paint = () => {
  const out = [];
  for (const b of L) {
   if (b.t < 0 || b.held) continue;
   if (b.k === 'fourmis') {
    for (const q of b.A) if (!q.gone && q.y > -5) out.push({
     x: q.x,
     y: q.y,
     dots: cut(fourmi(q, b.t), q.y)
    });
    continue;
   }
   if (b.k === 'convoi') {
    const y = (b.y ?? 0) - (b.bas ?? 0) + (b.v > 2 ? 0.5 * Math.round(Math.sin(b.t * 9)) : 0);
    for (let i = 0; i < b.n; i++) {
     const q = {
      dir: b.d,
      ph: b.t * (b.v > 1 ? 7 : 0) + i * 2,
      x: b.x + (i - (b.n - 1) / 2) * 5,
      y: -(b.bas ?? 0)
     };
     out.push({
      x: q.x,
      y: q.y,
      dots: cut(fourmi(q, b.t), q.y)
     });
    }
    out.push({
     x: b.x,
     y,
     dots: cut(DRAW.baie(b), y)
    });
    continue;
   }
   if (b.k === 'corde') {
    if (b.R) {
     const [fil, perle] = DRAW.corde(b);
     out.push({ x: b.x, y: H, back: !b.sur, dots: fil }, { x: b.x, y: H, back: !b.on, dots: perle });
    }
    continue;
   }
   if (b.k === 'araignee' && !b.do) {
    const pente = Math.abs(b.x0 - b.x) / Math.max(20, H - b.y),
     top = Math.min(H, b.y + 150 - 85 * Math.min(1, pente * 2)),
     m = [],
     X = y => b.x + (b.x0 - b.x) * Math.min(1, (y - b.y) / Math.max(20, H - b.y));
    for (let i = 0; i < 4; i++) {
     const p = b.y + 4 + (top - b.y - 4) * i / 4,
      q = b.y + 4 + (top - b.y - 4) * (i + 1) / 4;
     trait(Math.round((X(q) - b.x) * 2), Math.round((b.y - q) * 2), Math.round((X(p) - b.x) * 2), Math.round((b.y - p) * 2), 1, tone('#8f8d85', (1 - i / 4) * 0.8), m);
    }
    out.push({ x: b.x, y: b.y, dots: m });
   }
   if (b.k === 'ballon' && b.R) out.push({
    x: b.x,
    y: b.y,
    dots: fil(b.R, b.x, b.y, 1, i => i % 2 ? '#8f8d85' : '#a7a59c')
   });
   const y = b.y - (b.bas ?? 0);
   let D = DRAW[b.k](b);
   if (b.d < 0 && !DROIT.has(b.k)) D = D.map(q => [-q[0] - q[2], ...q.slice(1)]);
   const lim = b.k === 'bulle' && b.do === 'gonfle' && !b.src ? cut(D, b.y, 1) : LIBRE.has(b.k) && !b.bas && y >= 0 ? D : cut(D, y);
   out.push({
    x: b.x,
    y,
    dots: lim,
    back: BACK.has(b.k) && !b.devant
   });
  }
  return out;
 };
 const cut = (D, y, tout) => y >= 0 && !tout ? D : D.flatMap(q => {
  const lim = Math.round(y * 2),
   h = Math.min(q[3], lim - q[1]);
  return h > 0 ? [[q[0], q[1], q[2], h, q[4]]] : [];
 });
 return f;
}
