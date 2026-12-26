// @ts-nocheck: typed-array work, where every index is in range by construction.
// Draws a round bird live: vector pieces (assets/birds.json) and a pose in, a small picture out, as coloured
// boxes. Nothing is stored as images: any movement can follow any other, and stop halfway.
// Units: a bird stands in a 100 by 100 square, feet at the bottom, beak to the left.

export type Bird = {
  id: string; box: [number, number]; outline: string; lid?: string; lidline?: string
  layers: any[] // [part, colour, kind, numbers, width]: a capital part is a mark cut to its part
  vol: { L: number; C: number; doigts: number; c: string; r: string; k: string; barre?: string; bout?: string } // the open wing
  vif: number; style: string; q: number; sig: Phrase; song: Phrase; job: Phrase // how lively, its manner, where its tail rests
}
export type Phrase = [number, Record<string, number>][] // how long, and where each part goes
export type Pose = Record<string, number>
export type Picture = { x: number; y: number; w: number; h: number; rects: number[]; pal: string[]; beak: number[] } // x, y: from its feet; five numbers a box; where the tip of its beak is, from its feet too

export const REST: Pose = {
  dx: 0, dy: 0, sq: 0, puff: 0, lean: 0, sway: 0, roll: 0, flip: 0, // the whole body
  fx: 0, fy: 0, ft: 0, turn: 0, gx: 0, gy: 0, lid: 0, joie: 0, rond: 0, beak: 0, crest: 1, meche: 0, // the head
  wing: 0, fly: 0, flap: 0, tail: 0, fan: 0, // wings and tail
  patte: 0, scr: 0, une: 0, etend: 0, pend: 0, rentre: 0, pas: 0, marche: 0, bas: 0, // the legs; `bas`: how far under its feet its beak may go, in a nest or in snow
  drape: 0, veil: 0, // wings let down and spread on the ground; a lyrebird's plumes thrown over its head
}
export const TURN = 0.45 // three-quarter: the face starts turned towards us

const PX = 46, PT = 56, PB = 24, SS = 4
const rgb = (c: string) => { const n = parseInt(c.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255] }
const hex = (r: number, g: number, b: number) => '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)
export const shade = (c: string, k: number) => { const [r, g, b] = rgb(c); return hex(r * k | 0, g * k | 0, b * k | 0) }
const rot = (x: number, y: number, cx: number, cy: number, a: number) => { const c = Math.cos(a), s = Math.sin(a); x -= cx; y -= cy; return [cx + x * c - y * s, cy + x * s + y * c] }

function smooth(p: number[], n = 6): number[] { // a closed curve through the points
  const out: number[] = [], m = p.length / 2, at = (i: number, k: number) => p[((i + m) % m) * 2 + k]
  for (let i = 0; i < m; i++) for (let q = 0; q < n; q++) {
    const t = q / n, t2 = t * t, t3 = t2 * t
    for (let k = 0; k < 2; k++) out.push(0.5 * (2 * at(i, k) + (at(i + 1, k) - at(i - 1, k)) * t + (2 * at(i - 1, k) - 5 * at(i, k) + 4 * at(i + 1, k) - at(i + 2, k)) * t2 + (3 * at(i, k) - at(i - 1, k) - 3 * at(i + 1, k) + at(i + 2, k)) * t3))
  }
  return out
}
function oval(x: number, y: number, a: number, b: number, n = 28, e = 1): number[] {
  const out: number[] = []
  for (let i = 0; i < n; i++) { const t = i * 2 * Math.PI / n, c = Math.cos(t), s = Math.sin(t); out.push(x + a * Math.sign(c) * Math.abs(c) ** e, y + b * Math.sign(s) * Math.abs(s) ** e) }
  return out
}

type Piece = { g: string; clip: boolean; col: string; line: boolean; pts: number[]; w: number; src: any; eye?: number }
type Rig = {
  b: Bird; L: Piece[]; c: number[]; R: number[]; feet: number[]; ground: number; tail: number[]; wing: number[]; crest: number[]
  droop: number; reach: number; beak: Piece | null; tip: number[]; at: number[]; bk: number[]; long: number; pupils: { x: number; y: number; rx: number; ry: number; col: string; line: string }[]; legs: number
}
const rigs = new WeakMap<Bird, Rig>()
export function rigOf(b: Bird): Rig {
  let r = rigs.get(b)
  if (r) return r
  const L: Piece[] = b.layers.map(([g, col, kind, a, w]) => ({
    g: g.toLowerCase(), clip: g !== g.toLowerCase(), col, line: kind === 'line', w: w || 0, src: a,
    pts: kind === 'ell' ? oval(a[0], a[1], a[2], a[3], g === 'e' ? 40 : 28, g === 'e' ? 0.9 : 1) : kind === 'cr' ? smooth(a) : a,
    ell: kind === 'ell',
  }))
  const pts = (g: string) => L.filter(l => l.g === g).flatMap(l => Array.from({ length: l.pts.length / 2 }, (_, i) => [l.pts[i * 2], l.pts[i * 2 + 1]]))
  const least = (P: number[][], f: (p: number[]) => number, or: number[]) => P.length ? P.reduce((a, q) => f(q) < f(a) ? q : a) : or
  const body = L.find(l => l.g === 'b' && l.ell)!.src, c = [body[0], body[1]], legs = pts('l')
  const beak = L.find(l => l.g === 'k' && !l.line) || null
  let bk = c
  if (beak) {
    const P = pts('k').slice(0, beak.pts.length / 2), mx = Math.max(...P.map(p => p[0])), near = P.filter(p => p[0] > mx - 2.5)
    bk = [mx, near.reduce((s, p) => s + p[1], 0) / near.length]
  }
  const lum = (h: string) => { const [x, y, z] = rgb(h); return 0.3 * x + 0.59 * y + 0.11 * z }
  const eyes = L.filter(l => l.g === 'e' && l.ell), dk = Math.min(...eyes.map(l => lum(l.col)))
  const inside = (x: number, y: number, p: number[]) => { let k = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) if ((p[i + 1] > y) !== (p[j + 1] > y) && x < p[i] + (y - p[i + 1]) * (p[j] - p[i]) / (p[j + 1] - p[i + 1])) k = !k; return k }
  const pupils = eyes.filter(l => lum(l.col) <= dk + 8).map(l => {
    const [x, y] = l.src, ring = eyes.filter(q => Math.abs(q.src[0] - x) < 2.6 && Math.abs(q.src[1] - y) < 2.6).reduce((a, q) => q.src[2] > a.src[2] ? q : a)
    const under = L.filter(q => !'ekm'.includes(q.g) && !q.line && inside(x, y - ring.src[3] * 0.6, q.pts))
    const col = b.lid || (under.length ? under[under.length - 1].col : body.col)
    return { x, y, rx: ring.src[2], ry: ring.src[3], col, line: b.lidline || shade(col, 0.55) }
  })
  for (const l of L) if (l.g === 'e') { // each piece of an eye follows its own pupil
    let x = 0, y = 0; for (let i = 0; i < l.pts.length; i += 2) { x += l.pts[i]; y += l.pts[i + 1] } x /= l.pts.length / 2; y /= l.pts.length / 2
    l.eye = pupils.reduce((a, p, i) => (p.x - x) ** 2 + (p.y - y) ** 2 < (pupils[a].x - x) ** 2 + (pupils[a].y - y) ** 2 ? i : a, 0)
  }
  const crest = L.filter(l => l.g === 'c' && l.line)
  r = {
    b, L, c, R: [body[2], body[3]], feet: [c[0], legs.length ? Math.min(...legs.map(p => p[1])) : 88], ground: legs.length ? Math.max(...L.filter(l => l.g === 'l').flatMap(l => l.pts.filter((_, i) => i % 2).map(y => y + (l.line ? l.w / 2 : 0)))) : 97,
    tail: least(pts('t'), p => (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2, c), wing: least(pts('w'), p => p[0] + 0.3 * p[1], c),
    crest: crest.length ? [crest.reduce((s, l) => s + l.pts[0], 0) / crest.length, Math.max(...crest.map(l => l.pts[1])) + 4] : c,
    beak, bk, at: bk, tip: beak ? least(pts('k').slice(0, beak.pts.length / 2), p => p[0], bk) : bk, long: beak ? Math.min(1, 13 / Math.max(1, bk[0] - Math.min(...pts('k').map(p => p[0])))) : 1, pupils, legs: L.filter(l => l.g === 'l').length, droop: 0, reach: 1,
  }
  r.reach = Math.max(20, ...pts('t').map(q => Math.hypot(q[0] - r!.tail[0], q[1] - r!.tail[1]))); r.droop = Math.max(0, tailEnd(r, b.q, (x, y) => [x, y]) - r.ground)
  rigs.set(b, r)
  return r
}

// The wing open, seen three-quarter: it beats up and down, the tip a little late, the near one towards us.
type Shape = { col: string; line: boolean; pts: number[]; w: number; g: string; clip: boolean; veil?: boolean }
function openWing(r: Rig, p: Pose, near: boolean): Shape[] {
  const v = r.b.vol, o = Math.max(p.fly, p.drape), L = v.L * (0.45 + 0.55 * o), N = 6, H = r.c[1] - 54
  const x0 = near ? 56 : 44, y0 = (near ? 50 : 46) + H, k = near ? 1 : 0.92
  // seen from the side a wing at mid-beat would be a thin line: it jumps over that, as drawn birds do
  const m = Math.sin(p.flap), e = Math.sign(m || 1) * (0.4 + 0.6 * Math.abs(m)), late = p.lag ?? 0
  const dr = p.drape
  const at = (s: number, c: number): number[] => { // s along the wing, c from its front edge backwards
    if (dr > 0.02) { // let down: from the shoulder it slides along the flank and opens like a fan, its ends on the ground
      const w = c / v.C, a = near ? 0.66 + (0.75 * w - 0.14) * dr : 2.3 + (0.15 - 0.5 * w) * dr, l = v.L * (0.1 + 0.9 * s) * (near ? 0.98 : 0.86 * dr) * (0.74 + 0.26 * dr) * (1 - 0.16 * (w - 0.5) ** 2 * 4), slim = (1 - dr) * (w - 0.5) * v.C * 0.7 // half open it is a narrow blade, never a stump
      const X = (near ? 56 : 42) + Math.cos(a) * l * 1.05, Y = y0 + 5 + Math.sin(a) * l + slim
      return [X, Math.min(r.ground - 0.5, Y)]
    }
    const up = e * s - late * 0.35 * s * s, out = (0.1 + 0.34 * (1 - Math.abs(e))) * s + 0.16 * s * s
    return [x0 + L * out * k * (near ? 1 : 0.7) + c, y0 - L * up * k * (up < 0 ? 0.82 : 1) + c * 0.16]
  }
  const front = (s: number) => -3 + 7 * s * s, back = (s: number) => front(s) + v.C * (s < 0.55 ? 1 : 1 - 0.62 * ((s - 0.55) / 0.45) ** 1.5) * (0.75 + 0.25 * o)
  const edge: number[] = [], cov: number[] = [], bar: number[] = []
  for (let i = 0; i <= N; i++) edge.push(...at(i / N, front(i / N)))
  for (let i = N * 2; i >= 0; i--) { // the feathers' ends: rounded, spread like fingers on the birds of prey
    const s = i / (N * 2), out = s > 0.5 ? v.doigts : 0.12
    edge.push(...at(Math.min(1.05, s + (i % 2 ? 0 : 0.03)), back(s) + (i % 2 ? -v.C * out * 0.42 : v.C * 0.06)))
  }
  for (let i = 0; i <= N; i++) cov.push(...at(i / N * 0.9, front(i / N)))
  for (let i = N; i >= 0; i--) { const s = i / N * 0.9, q = front(i / N) + (back(i / N) - front(i / N)) * (0.52 - 0.12 * s); cov.push(...at(s, q)); bar.push(...at(s, q + 0.8)) }
  const f = near ? 1 : 0.76, S = (col: string, pts: number[], line = false, w = 0): Shape => ({ col: f === 1 ? col : shade(col, f), pts, line, w, g: near ? 'w' : 'v', clip: false })
  const out = [S(v.r, edge)]
  for (let i = 1; i < N * 2; i += 2) { const s = i / (N * 2); out.push(S(shade(v.r, 0.74), [...at(s * 0.94, front(s) + (back(s) - front(s)) * 0.5), ...at(s, back(s) - v.C * 0.2)], true, 1.2)) }
  out.push(S(v.c, cov))
  if (v.barre) out.push(S(v.barre, bar, true, 2.3))
  const tips: number[] = []; for (let i = 0; i <= N; i++) tips.push(...at(i / N * 0.8, front(i / N) + v.C * 0.24))
  out.push(S(v.k, tips, true, 1.6))
  if (v.bout) { const t: number[] = []; for (const s of [0.86, 0.96, 1.04]) t.push(...at(s, front(s) - 1)); for (const s of [1.02, 0.94, 0.86]) t.push(...at(s, back(s) - v.C * 0.1)); out.push(S(v.bout, t)) }
  return out
}

/** The colour its thigh has: that of the belly, just over the legs. */
const L0 = (r: Rig): string => { const x = r.c[0] - 6, y = r.ground - 18; let c = r.L.find(l => l.g === 'b' && l.ell)!.col; for (const l of r.L) if (l.g === 'b' && !l.line && within(x, y, l.pts)) c = l.col; return c }
const within = (x: number, y: number, p: number[]) => { let k = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) if ((p[i + 1] > y) !== (p[j + 1] > y) && x < p[i] + (y - p[i + 1]) * (p[j] - p[i]) / (p[j + 1] - p[i + 1])) k = !k; return k }
/** The lyrebird's display: two barred feathers bent like a lyre, and between them a veil of silver threads falling over its head. */
function plumes(r: Rig, p: Pose, to: (x: number, y: number) => number[]): Shape[] {
  const k = p.veil, x0 = r.tail[0] - 4, y0 = r.tail[1] - 6, out: Shape[] = []
  const arc = (reach: number, high: number, fall: number, n = 7) => { // from the tail up, over, and down in front
    const q: number[] = [], e = k * k * (3 - 2 * k), ax = x0 + 16 + (reach * -0.45 - 16) * e, ay = y0 - high, bx = x0 + 26 + (-reach - 26) * e, by = y0 - 14 + (fall - 14) * e * 0 + (14 - high + fall) * e
    for (let i = 0; i <= n; i++) { const t = i / n, m = 1 - t; q.push(...to(m * m * x0 + 2 * m * t * ax + t * t * bx, m * m * y0 + 2 * m * t * ay + t * t * by)) }
    return q
  }
  const S = (col: string, w: number, pts: number[]) => out.push({ col, line: true, w, pts, g: 't', clip: false }), sh = Math.sin((p.pas || 0)) * 1.5
  for (const [a, h, f] of [[64, 104, 6], [98, 80, 46]]) { S('#7d3f1d', 5.4, arc(a + sh, h, f)); S('#d9813f', 3.4, arc(a + sh, h, f)) }
  for (let i = 0; i < 3; i++) S(i % 2 ? '#c9c1b5' : '#f4efe6', 2.6, arc(72 + i * 11 + sh * (i % 2 ? 1 : -1), 96 - i * 8, 16 + i * 11))
  return out
}

/** A step: how far a foot goes either side of the hip, and how much of the time it is on the ground. */
export const STRIDE = 7.5, STANCE = 0.56
/** How low the tail comes, held at that angle. */
function tailEnd(r: Rig, tail: number, bodyOf: (x: number, y: number) => number[]): number { let y = -1e9; for (const l of r.L) if (l.g === 't') for (let i = 0; i < l.pts.length; i += 2) { const q = rot(l.pts[i], l.pts[i + 1], r.tail[0], r.tail[1], -tail); y = Math.max(y, bodyOf(q[0], q[1])[1]) } return y }

function posed(r: Rig, p: Pose, u: number): Shape[] {
  const sq = p.sq > 0.16 ? 0.16 + (p.sq - 0.16) * 0.45 : p.sq // it may crouch, never turn into a pancake
  const b = r.b, puff = p.puff > 0.1 ? 0.1 + (p.puff - 0.1) * 0.5 : p.puff, sx = 1 + sq + puff, sy = 1 - sq + puff * 0.7, beak = p.beak * r.long, out: Shape[] = []
  const T = TURN + (1 - TURN) * p.turn, [fxx, fyy] = r.feet, cy = fyy + (r.c[1] - fyy) * sy
  const place = (x: number, y: number): number[] => { // rolls round its own middle, then turned over for the other side
    let q = p.roll ? rot(x, y, r.c[0], cy, p.roll) : [x, y]
    if (p.flip > 0.5) q = [2 * fxx - q[0], q[1]]
    return [q[0] + p.dx, q[1] + p.dy]
  }
  const bodyOf = (x: number, y: number) => { const q = rot(fxx + (x - fxx) * sx, fyy + (y - fyy) * sy, fxx, fyy, -p.lean + p.sway); return place(q[0], q[1]) }
  const faceOf = (x: number, y: number) => { const q = rot(x + T * 9, y, r.c[0], r.c[1], p.ft); return bodyOf(q[0] + p.fx, q[1] + p.fy) }
  if (!p.roll && !(p.pend > 0.1) && !(p.fly > 0.3 && p.rentre > 0.3)) { // the ground stops the beak, however long it is, and the tail
    const floor = r.ground + 0.6 + (p.bas || 0), low = beak > 0.02 ? rot(r.tip[0], r.tip[1], r.bk[0], r.bk[1], -beak * 0.6) : r.tip, under = () => Math.max(faceOf(r.tip[0], r.tip[1])[1], faceOf(low[0], low[1])[1]) > floor
    if (p.lean > 0.12 && under()) { let a = 0, z = p.lean; for (let i = 0; i < 7; i++) { p.lean = (a + z) / 2; if (under()) z = p.lean; else a = p.lean } p.lean = a }
    for (let i = 0; i < 3; i++) { const over = tailEnd(r, p.tail, bodyOf) - floor - r.droop; if (over <= 0.5) break; p.tail += over / r.reach }
  }
  const snap = (x: number, y: number) => { const q = faceOf(x, y); return [Math.round((q[0] - x) * u) / u, Math.round((q[1] - y) * u) / u] }
  const eyes = r.pupils.map(e => snap(e.x, e.y))
  { // where it holds things: between the two halves of the beak as drawn (shorter when the face turns to us), a little inside the tip
    const nar = 1 - 0.3 * T, [kx, ky] = r.bk, end = (a: number) => { const q = rot(r.tip[0], r.tip[1], kx, ky, a); return faceOf(kx + (q[0] - kx) * nar * 0.9, ky + (q[1] - ky) * 0.9) }
    const h = beak > 0.02 ? end(beak * 0.4) : end(0), g = beak > 0.02 ? end(-beak * 0.6) : h; r.at = [(h[0] + g[0]) / 2, (h[1] + g[1]) / 2]
  }
  const map = (P: number[], f: (x: number, y: number) => number[]) => { const o = new Array(P.length); for (let i = 0; i < P.length; i += 2) { const q = f(P[i], P[i + 1]); o[i] = q[0]; o[i + 1] = q[1] } return o as number[] }
  const open = p.fly > 0.04 || p.drape > 0.04
  if (open) for (const s of openWing(r, p, false)) out.push({ ...s, pts: map(s.pts, bodyOf) })
  let leg = -1, last = 0, wings = false, front: Shape[] | null = null
  for (const l of r.L) {
    let P = l.pts, w = l.w ? l.w * (sx + sy) / 2 : 0
    if (l.g === 'w' && open) { if (!wings) { wings = true; out.push({ col: '', line: false, pts: [], w: 0, g: 'W', clip: false }) } continue }
    if (l.g === 'w') P = map(P, (x, y) => rot(x, y, r.wing[0], r.wing[1], -p.wing))
    else if (l.g === 't') P = map(P, (x, y) => { const q = rot(x, y, r.tail[0], r.tail[1], -p.tail); const d = (y - r.tail[1] - (x - r.tail[0]) * 0.32) * p.fan; return [q[0], q[1] + d] })
    else if (l.g === 'c') P = map(P, (x, y) => faceOf(r.crest[0] + (x - r.crest[0]) * (1 + (p.crest - 1) * 1.3), r.crest[1] + (y - r.crest[1]) * p.crest))
    else if (l.g === 'm') P = map(P, (x, y) => { const q = rot(x, y, l.pts[0], l.pts[1], p.meche); return faceOf(q[0], q[1]) })
    else if (l.g === 'k') {
      const nar = 1 - 0.3 * T, f = (a: number) => (x: number, y: number) => { const q = a ? rot(x, y, r.bk[0], r.bk[1], a) : [x, y]; return faceOf(r.bk[0] + (q[0] - r.bk[0]) * nar, q[1]) }
      if (l === r.beak && beak > 0.02) { // the mouth and the lower half, under the beak
        const up = map(P, f(beak * 0.4)), low = map(P, f(-beak * 0.6)), tip = (q: number[]) => { let j = 0; for (let i = 0; i < P.length; i += 2) if (P[i] < P[j]) j = i; return [q[j], q[j + 1]] }
        out.push({ col: '#2a1218', line: false, pts: [...faceOf(r.bk[0], r.bk[1]), ...tip(up), ...tip(low)], w: 0, g: 'k', clip: false }, { col: shade(l.col, 0.78), line: false, pts: low, w: 0, g: 'k', clip: false })
      }
      P = map(P, f(beak > 0.02 ? beak * 0.4 : 0))
    } else if (l.g === 'e') {
      const e = r.pupils[l.eye!], d = eyes[l.eye!], ring = l.ell && l.src[2] > e.rx * 0.97 && e.rx > 0, k = 1 + 0.16 * p.rond, m = p.flip > 0.5
      const gx = ring ? 0 : p.gx * e.rx * 0.2, gy = ring ? 0 : p.gy * e.ry * 0.18
      // an eye keeps its shape: it slides by whole pixels, and is never squashed nor turned
      if (m) { const c = faceOf(e.x, e.y); P = map(P, (x, y) => [c[0] - (x - e.x) * k - gx, c[1] + (y - e.y) * k + gy]) }
      else P = map(P, (x, y) => [e.x + (x - e.x) * k + d[0] + gx, e.y + (y - e.y) * k + d[1] + gy])
    } else if (l.g === 'f') P = map(P, faceOf)
    else if (l.g === 'l') {
      leg++
      const near = leg === 0, sgn = leg % 2 ? -1 : 1, top = Math.min(...P.filter((_, i) => i % 2)), H = r.ground - top
      if (near && l.line && p.patte > 0.01) { // it scratches its cheek: thigh, shank and an open foot, all in front of the body
        const k = p.patte, n = P.length, hip = bodyOf(r.c[0] + 2, r.ground - 15), e = r.pupils[0]
        const rest = place(P[n - 2] + 3, P[n - 1]), cheek = faceOf(e.x + 5, e.y + e.ry + 7 - 5 * p.scr), foot = [rest[0] + (cheek[0] - rest[0]) * k + 1.6 * p.scr * k, rest[1] + (cheek[1] - rest[1]) * k]
        const m = p.flip > 0.5 ? -1 : 1, dx = foot[0] - hip[0], dy = foot[1] - hip[1], d = Math.hypot(dx, dy) || 1, bend = Math.sqrt(Math.max(49, 17 * 17 - d * d / 4)) * 0.8
        const knee = [hip[0] + dx * 0.42 + bend * m * Math.abs(dy) / d, hip[1] + dy * 0.42 + bend * 0.35] // it folds backwards, away from the face
        const col = b.layers.find(q => q[0] === 'l')[1], line = (c: string, w: number, pts: number[]) => ({ col: c, line: true, w, g: 'l', clip: false, pts })
        const u1 = [dx / d, dy / d], toe = (a: number, q: number) => { const c = Math.cos(a), t = Math.sin(a); return [foot[0] + (u1[0] * c - u1[1] * t) * q, foot[1] + (u1[0] * t + u1[1] * c) * q] }
        const belly = L0(r), toes = [-0.75, 0, 0.75].flatMap(a => [line(col, 2.4, [...foot, ...toe(a, 7)])])
        front = [line(shade(col, 0.45), 6, [...knee, ...foot]), line(shade(belly, 0.7), 14, [...hip, ...knee]), line(belly, 11, [...hip, ...knee]), line(col, 3.4, [...knee, ...foot]), ...toes]
        continue
      }
      // a foot on the ground stays where it is while the body goes over it, then comes up and swings forward
      const at = p.marche ? (((p.pas / (2 * Math.PI) + (sgn > 0 ? 0 : 0.5)) % 1) + 1) % 1 : 0, back = at / STANCE, on = (at - STANCE) / (1 - STANCE)
      const lift = near ? p.une : 0, step = p.marche * (at < STANCE ? 2 * back - 1 : Math.cos(Math.PI * on)), high = at < STANCE ? 0 : Math.sin(Math.PI * on) * p.marche
      P = map(P, (x, y) => {
        const d = (y - top) / H // 0 at the hip, 1 at the foot
        let X = x + step * STRIDE * d + (near ? p.etend * 13 * d : 0), Y = y - (lift * 0.72 + p.rentre * 0.55 + high * 0.42) * H * d - (near ? p.etend * 3 * d : 0)
        if (p.pend) { X += p.pend * d * (3 + sgn * 2 + (p.balance ?? 0) * 6); Y += p.pend * d * 4.5 }
        const lean = rot(X, Y, fxx, fyy, (p.pend || p.rentre) ? (-p.lean + p.sway) : 0)
        return place(lean[0], lean[1])
      })
    } else P = map(P, bodyOf)
    if (l.g === 'w' || l.g === 't') P = map(P, bodyOf)
    out.push({ col: l.col, line: l.line, pts: P, w, g: l.g, clip: l.clip, veil: b.id === 'lyrebird' })
    if (l.g === 'e') last = out.length
  }
  if (front) out.push(...front)
  if (p.veil > 0.02) out.push(...plumes(r, p, bodyOf))
  if (p.lid > 0.2 || p.joie > 0.5) {
    const lid: Shape[] = []
    r.pupils.forEach((e, i) => {
      const d = eyes[i], c = faceOf(e.x, e.y), m = p.flip > 0.5, k = 1 + 0.16 * p.rond, F = (x: number, y: number) => m ? [c[0] - (x - e.x), c[1] + y - e.y] : [x + d[0], y + d[1]]
      const R = e.rx * 1.12 * k, Ry = e.ry * 1.12 * k, add = (col: string, pts: number[], w = 0) => lid.push({ col, line: w > 0, pts: map(pts, F), w, g: 'e', clip: false })
      if (p.joie > 0.5) { add(e.col, oval(e.x, e.y, R, Ry)); add(e.line, [e.x - e.rx, e.y + e.ry * 0.4, e.x, e.y - e.ry * 0.4, e.x + e.rx, e.y + e.ry * 0.4], 2.2) }
      else if (p.lid > 0.86) { add(e.col, oval(e.x, e.y, R, Ry)); add(e.line, [-0.95, 0.05, -0.5, 0.42, 0, 0.55, 0.5, 0.42, 0.95, 0.05].map((v, j) => j % 2 ? e.y + e.ry * v : e.x + e.rx * v), 2.2) }
      else { // the lid comes down over the eye
        const y = e.y - Ry + 2 * Ry * p.lid * 0.92, P: number[] = [], q = oval(e.x, e.y, R, Ry, 40), half = Math.sqrt(Math.max(0, 1 - ((y - e.y) / Ry) ** 2)) * R
        for (let j = 20; j < 40; j++) { const Y = q[j * 2 + 1]; if (Y <= y) P.push(q[j * 2], Y) }
        if (y > e.y) { P.length = 0; for (let j = 0; j < 40; j++) P.push(q[j * 2], Math.min(y, q[j * 2 + 1])) }
        if (P.length > 4) add(e.col, P)
        add(e.line, [e.x - half * 0.96, y, e.x + half * 0.96, y], Math.max(1.2, e.ry * 0.22))
      }
    })
    out.splice(last, 0, ...lid)
  }
  if (open) { const i = out.findIndex(s => s.col === ''), W = openWing(r, p, true).map(s => ({ ...s, pts: map(s.pts, bodyOf) })); i < 0 ? out.push(...W) : out.splice(i, 1, ...W) }
  return out
}

// ---------- the picture ----------
const WIDE = 960, HIGH = 800
const big = new Uint8Array(WIDE * HIGH), mask = new Uint8Array(WIDE * HIGH), rows = new Uint32Array(big.buffer)
const G = new Uint8Array(300 * 240), K = new Uint8Array(300 * 240), F = new Uint16Array(300 * 240)
const PART: Record<string, number> = { b: 1, f: 1, w: 2, v: 4, t: 8 }
const CROSS = 64, xs = new Float64Array(HIGH * CROSS), many = new Uint8Array(HIGH) // where each line of the picture meets the shape's edges, sorted

function fill(P: number[], c: number, set: number, only: number) {
  let lo = Infinity, hi = -Infinity
  for (let i = 1; i < P.length; i += 2) { if (P[i] < lo) lo = P[i]; if (P[i] > hi) hi = P[i] }
  const y0 = Math.max(0, Math.ceil(lo - 0.5)), y1 = Math.min(HIGH - 1, Math.floor(hi - 0.5)), n = P.length
  if (y1 < y0) return
  many.fill(0, y0, y1 + 1)
  for (let i = 0, j = n - 2; i < n; j = i, i += 2) {
    const a = P[i + 1], b = P[j + 1]
    if (a === b) continue
    const x = P[i], k = P[j] - x, e = b - a, z = Math.min(y1, Math.ceil(Math.max(a, b) - 0.5) - 1)
    for (let y = Math.max(y0, Math.ceil(Math.min(a, b) - 0.5)); y <= z; y++) {
      const at = x + (y + 0.5 - a) * k / e, o = y * CROSS; let m = many[y]
      if (m === CROSS) continue
      many[y] = m + 1; m += o
      while (m > o && xs[m - 1] > at) { xs[m] = xs[m - 1]; m-- }
      xs[m] = at
    }
  }
  for (let y = y0; y <= y1; y++) {
    const o = y * CROSS, m = o + many[y], row = y * WIDE
    for (let k = o; k + 1 < m; k += 2) {
      const a = row + Math.max(0, Math.ceil(xs[k] - 0.5)), b = row + Math.min(WIDE - 1, Math.floor(xs[k + 1] - 0.5))
      if (b < a) continue
      if (only) { for (let i = a; i <= b; i++) if (mask[i] & only) big[i] = c } else { big.fill(c, a, b + 1); if (set) for (let i = a; i <= b; i++) mask[i] |= set }
    }
  }
}
function stroke(P: number[], w: number, c: number, set: number, only: number) {
  const h = Math.max(0.6, w / 2), n = P.length
  for (let i = 0; i + 3 < n; i += 2) {
    const dx = P[i + 2] - P[i], dy = P[i + 3] - P[i + 1], d = Math.hypot(dx, dy) || 1, nx = -dy / d * h, ny = dx / d * h
    fill([P[i] + nx, P[i + 1] + ny, P[i + 2] + nx, P[i + 3] + ny, P[i + 2] - nx, P[i + 3] - ny, P[i] - nx, P[i + 1] - ny], c, set, only)
    if (i) fill(oval(P[i], P[i + 1], h, h, 10), c, set, only)
  }
}

/** The steps a movement goes by: smaller than a pixel, it would only make the outline shimmer. */
export function steps(p: Pose, u: number): Pose {
  const s: Record<string, number> = { dx: 1 / u, dy: 1 / u, fx: 1 / u, fy: 1 / u, sq: 1 / (72 * u), puff: 1 / (40 * u), lean: 1.2 / (60 * u), sway: 1.2 / (60 * u), ft: 1.2 / (30 * u), turn: 1 / (5 * u),
    wing: 1.2 / (26 * u), tail: 1.2 / (26 * u), fan: 0.12, patte: 0.2, beak: 0.15, crest: 0.08, meche: 1.2 / (12 * u), roll: 1 / (34 * u), fly: 0.1, flap: 0.1, lid: 0.22, joie: 1, rond: 0.5, gx: 0.5, gy: 0.5, une: 0.1, etend: 0.1, pend: 0.2, rentre: 0.2, pas: 0.35, marche: 0.25, scr: 0.25, drape: 0.1, veil: 0.06, flip: 1, balance: 0.25, lag: 0.2 }
  const o: Pose = {}
  if (p.pas > 6.284 || p.pas < 0) p = { ...p, pas: ((p.pas % 6.2832) + 6.2832) % 6.2832 } // one round of steps is always the same pictures
  for (const k in p) o[k] = s[k] ? Math.round(p[k] / s[k]) * s[k] : p[k]
  return o
}
export const keyOf = (p: Pose) => { let k = ''; for (const n in REST) k += (p[n] * 1000 | 0) + ','; return k + ((p.balance ?? 0) * 100 | 0) + ',' + ((p.lag ?? 0) * 100 | 0) }

/** A pose drawn at `u` pixels a unit, as few boxes painted one over the other.
 * `lite`: the drawing of a bird on the move, for a third of the boxes: 1 leaves out the plumes' small strokes,
 * 2 also the outline, which the dark ground hides. The eye does not follow them in flight.
 * `loss`: how many stray pixels may go to spare a box; two halve the boxes, and nothing shows at half a point a pixel. */
const MOST = 620 // a drawing past 100,000 characters is dropped by the app, about 145 a box
export function draw(b: Bird, pose: Pose, u: number, lite = 0, loss = 0): Picture {
  let d = paint(b, pose, u, 0, lite, loss)
  for (const thin of [1.5, 1.9, 3]) if (d.rects.length > MOST * 5) d = paint(b, pose, u, thin, lite, loss) // the finest marks go first
  return d
}
function paint(b: Bird, pose: Pose, u: number, thin: number, lite: number, loss: number): Picture {
  const r = rigOf(b), p = { ...REST, ...pose }, L = posed(r, p, u), s = u * SS
  const cols: number[][] = [[0, 0, 0]], part: string[] = [' '], ids = new Map<string, number>()
  let x0 = WIDE, y0 = HIGH, x1 = 0, y1 = 0
  // the fine plumes of a lyrebird's tail fold away while its wings are out
  const folded = p.fly! > 0.5
  const list = L.filter(l => l.pts.length && !(p.veil! > 0.25 && l.g === 't' && l.veil) && !(folded && l.g === 't' && l.line && l.w < 2) && !(thin && l.line && l.w < thin && (l.clip || l.g === 'w' || l.g === 'v')) && !(lite && l.line && l.w < 2.2 && (l.clip || l.g === 'w' || l.g === 'v'))).map(l => {
    const P = new Array(l.pts.length)
    for (let i = 0; i < P.length; i += 2) { P[i] = (l.pts[i] + PX) * s; P[i + 1] = (l.pts[i + 1] + PT) * s; if (!l.clip) { const e = l.w * s; if (P[i] - e < x0) x0 = P[i] - e; if (P[i] + e > x1) x1 = P[i] + e; if (P[i + 1] - e < y0) y0 = P[i + 1] - e; if (P[i + 1] + e > y1) y1 = P[i + 1] + e } }
    const k = l.col + l.g; let i = ids.get(k)
    if (i === undefined) { i = cols.length; ids.set(k, i); cols.push(rgb(l.col)); part.push(l.g) }
    return { P, i, l }
  })
  // the drawing's own rectangle, in whole pixels, with room for the outline
  const X0 = Math.max(0, Math.floor(x0 / SS) - 2), Y0 = Math.max(0, Math.floor(y0 / SS) - 2), W = Math.min(238, Math.ceil(x1 / SS) + 2 - X0, WIDE / SS - X0), H = Math.min(198, Math.ceil(y1 / SS) + 2 - Y0, HIGH / SS - Y0)
  for (let y = Y0 * SS; y < (Y0 + H) * SS; y++) { big.fill(0, y * WIDE + X0 * SS, y * WIDE + (X0 + W) * SS); mask.fill(0, y * WIDE + X0 * SS, y * WIDE + (X0 + W) * SS) }
  for (const { P, i, l } of list) {
    const m = PART[l.g] || 0
    if (l.line) stroke(P, Math.max(1, l.w * s), i, l.clip ? 0 : m, l.clip ? m : 0); else fill(P, i, l.clip ? 0 : m, l.clip ? m : 0)
  }
  const n = W * H, cnt = new Uint8Array(cols.length)
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { // the colour most of a pixel has
    const a = ((Y0 + y) * SS * WIDE + (X0 + x) * SS) >> 2, w = WIDE >> 2, v = rows[a], o = y * W + x
    if (v === rows[a + w] && v === rows[a + 2 * w] && v === rows[a + 3 * w] && (v & 255) === (v >>> 8 & 255) && (v & 65535) === (v >>> 16)) { G[o] = v & 255; continue }
    let best = 0, top = 0, none = 0
    for (let q = 0; q < 4; q++) { const t = rows[a + q * w]; for (let z = 0; z < 32; z += 8) { const c = (t >>> z) & 255; if (!c) none++; else if (++cnt[c] > top) { top = cnt[c]; best = c } } }
    for (let q = 0; q < 4; q++) { const t = rows[a + q * w]; cnt[t & 255] = cnt[t >>> 8 & 255] = cnt[t >>> 16 & 255] = cnt[t >>> 24] = 0 }
    G[o] = none > 8.8 ? 0 : best
  }
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const o = y * W + x; if (G[o] && !G[o - 1] && !G[o + 1] && !G[o - W] && !G[o + W]) G[o] = 0 }
  const kind = part.map(g => g === 'b' || g === 'f' ? 1 : g === 'w' || g === 'v' ? 2 : 0)
  for (let o = 0; o < n; o++) K[o] = kind[G[o]]
  // the round shadow on the body and the wing's own on what it lies on
  const sx = 1 + p.sq + p.puff, sy = 1 - p.sq + p.puff * 0.7, m = rot(r.feet[0], r.feet[1] + (r.c[1] - r.feet[1]) * sy, r.feet[0], r.feet[1], -p.lean + p.sway), f = p.flip > 0.5 ? -1 : 1
  const cx = (f > 0 ? m[0] : 2 * r.feet[0] - m[0]) + p.dx - r.R[0] * sx * 0.17 * f, cy = m[1] + p.dy - r.R[1] * sy * 0.2, rx = r.R[0] * sx * 1.02, ry = r.R[1] * sy * 1.02
  const pal: string[] = [], named = new Map<number, number>(), name = (R: number, Gg: number, B: number) => { const k = R << 16 | Gg << 8 | B; let i = named.get(k); if (i === undefined) { i = pal.length; named.set(k, i); pal.push(hex(R, Gg, B)) } return i + 1 }
  const shades = new Map<number, number>(), fine = new Set<number>() // eyes, beak and an open veil keep every pixel
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const o = y * W + x, g = G[o]
    if (!g) { F[o] = 0; continue }
    let d = 0
    if (K[o] === 1) {
      const ux = (X0 + x + 0.5) / u - PX, uy = (Y0 + y + 0.5) / u - PT
      const dim = ((ux - cx) / rx) ** 2 + ((uy - cy) / ry) ** 2 > 1, under = (y > 0 && K[o - W] === 2) || (x > 0 && K[o - 1] === 2) || (y > 1 && u > 0.7 && K[o - 2 * W] === 2)
      d = lite > 1 ? (dim ? 0.17 : 0) : under ? (dim ? 0.29 : 0.26) : dim ? 0.17 : 0
    }
    const k = g << 8 | (d * 100 | 0); let i = shades.get(k)
    if (i === undefined) { const c = cols[g]; i = name(c[0] + (26 - c[0]) * d | 0, c[1] + (22 - c[1]) * d | 0, c[2] + (52 - c[2]) * d | 0); shades.set(k, i); if (part[g] === 'e' || part[g] === 'k' || (part[g] === 't' && p.veil! > 0.25)) fine.add(i) }
    F[o] = i
  }
  // the outline: a pixel round it, part its neighbour's colour, part its own
  const oc = rgb(b.outline), tint = pal.map(c => { const [a, d, e] = rgb(c); return [a * 0.38 + oc[0] * 0.62 | 0, d * 0.38 + oc[1] * 0.62 | 0, e * 0.38 + oc[2] * 0.62 | 0] })
  const edge = new Uint16Array(n)
  if (lite < 2) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const o = y * W + x; if (F[o]) continue
    const c = (x + 1 < W && F[o + 1]) || (x && F[o - 1]) || (y + 1 < H && F[o + W]) || (y && F[o - W])
    if (c) { const t = lite ? oc : tint[c - 1]; edge[o] = name(t[0], t[1], t[2]) }
  }
  for (let o = 0; o < n; o++) if (edge[o]) F[o] = edge[o]
  return { x: X0 - (r.feet[0] + PX) * u, y: Y0 - (r.ground + PT) * u, w: W, h: H, rects: boxes(F, W, H, pal.length, loss, fine), pal, beak: [(r.at[0] - r.feet[0]) * u, (r.at[1] - r.ground) * u] }
}

/** Few rectangles, painted in order: a colour runs on under what is painted over it later, and over itself. */
const LFT = new Int16Array(300 * 240), RGT = new Int16Array(300 * 240), SUM = new Int32Array(301 * 240)
/** `loss`: a box that would add no more pixels than this is left out, and what lies under it shows; never for the colours in `fine`. */
export function boxes(at: Uint16Array, w: number, h: number, colours: number, loss = 0, fine?: Set<number>): number[] {
  const l = new Int32Array(colours + 1).fill(w), t = new Int32Array(colours + 1).fill(-1), r = new Int32Array(colours + 1).fill(-1), d = new Int32Array(colours + 1)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = at[y * w + x]; if (!c) continue; if (x < l[c]) l[c] = x; if (x > r[c]) r[c] = x; if (t[c] < 0) t[c] = y; d[c] = y }
  const order: number[] = []; for (let c = 1; c <= colours; c++) if (t[c] >= 0) order.push(c)
  const area = (c: number) => (r[c] - l[c] + 1) * (d[c] - t[c] + 1)
  order.sort((a, b) => area(b) - area(a))
  const rank = new Int32Array(colours + 1); order.forEach((c, i) => { rank[c] = i + 1 })
  const out: number[] = [], W1 = w + 1
  for (const c of order) {
    const spare = fine?.has(c) ? 0 : loss, k = rank[c], y1 = d[c], xa = l[c], xz = r[c] // nothing of it lies further out
    // for each pixel this colour may cover, how far it may go left and right; and its own pixels still bare, summed along the row
    for (let y = t[c]; y <= y1; y++) {
      const o = y * w; let a = -1
      for (let x = xa; x <= xz; x++) { if (rank[at[o + x]] >= k) { if (a < 0) a = x; LFT[o + x] = a } else { a = -1; LFT[o + x] = -1 } }
      a = -1
      for (let x = xz; x >= xa; x--) if (LFT[o + x] >= 0) { if (a < 0) a = x; RGT[o + x] = a } else a = -1
      let n = 0; SUM[y * W1 + xa] = 0
      for (let x = xa; x <= xz; x++) { if (at[o + x] === c) n++; SUM[y * W1 + x + 1] = n }
    }
    for (let y = t[c]; y <= y1; y++) for (let x = l[c]; x <= r[c]; x++) {
      const q = y * W1
      if (SUM[q + x + 1] === SUM[q + x]) continue
      // from the first bare pixel down: the rectangle that covers most, whatever else of this colour it covers again
      let L = xa, R = xz, most = 0, g = 0, bb = y, bl = x, br = x
      for (let b = y; b <= y1; b++) {
        const i = b * w + x; if (LFT[i] < 0) break
        const L2 = Math.max(L, LFT[i]), R2 = Math.min(R, RGT[i])
        if (L2 === L && R2 === R) g += SUM[b * W1 + R + 1] - SUM[b * W1 + L]
        else { L = L2; R = R2; g = 0; for (let j = y; j <= b; j++) g += SUM[j * W1 + R + 1] - SUM[j * W1 + L] }
        if (g > most) { most = g; bb = b; bl = L; br = R }
      }
      // no wider than its own pixels need
      let L3 = br, R3 = bl
      for (let j = y; j <= bb; j++) { const s = j * W1; let a = bl; while (a <= br && SUM[s + a + 1] === SUM[s + bl]) a++; if (a <= br) { if (a < L3) L3 = a; let z = br; while (SUM[s + z] === SUM[s + br + 1]) z--; if (z > R3) R3 = z } }
      let adds = 0; if (spare) for (let j = y; j <= bb; j++) adds += SUM[j * W1 + R3 + 1] - SUM[j * W1 + L3]
      if (!spare || adds > spare) out.push(L3, y, R3 - L3 + 1, bb - y + 1, c - 1)
      for (let j = y; j <= bb; j++) { const s = j * W1, a0 = SUM[s + L3], cut = SUM[s + R3 + 1] - a0; if (!cut) continue; for (let z = L3 + 1; z <= R3; z++) SUM[s + z] = a0; for (let z = R3 + 1; z <= xz + 1; z++) SUM[s + z] -= cut }
    }
  }
  return out
}
