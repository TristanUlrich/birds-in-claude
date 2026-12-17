// The perched bird, drawn from shapes: a body, a neck, a head, a wing, a tail, a beak, an eye,
// shaded by a light from the upper left and outlined in a darker shade of each colour.
// Gestures are a few key poses; every frame in between is drawn whole, twelve to the second.
// The SVG keeps the first frame and, for each distinct later one, only the pixels that change;
// a frame that comes back is shown again by the same layer.

export type Mood = 'idle' | 'work' | 'sing' | 'call' | 'sleep'

export type Pose = {
  dy: number        // the whole bird up (negative) or down
  hx: number; hy: number // head offset
  tilt: number      // head tilted, radians, beak up when positive
  back: number      // head turned over the shoulder when > 0.5
  blink: number     // 0 open, 1 half, 2 shut
  open: number      // beak gap, 0 to 2
  puff: number      // feathers fluffed, 0 to 1
  throat: number    // throat swelled while singing, 0 to 1
  breath: number    // -1 to 1
  tail: number      // degrees added to the tail
  fan: number       // tail spread, 0 to 1
  wing: number      // wing lifted, 0 to 1
  lean: number      // body tipped forward (positive), radians
  air: number       // feet off the twig when > 0.5
  tuck: number      // head sunk into the shoulders, 0 to 1
}
const REST: Pose = { dy: 0, hx: 0, hy: 0, tilt: 0, back: 0, blink: 0, open: 0, puff: 0, throat: 0, breath: 0, tail: 0, fan: 0, wing: 0, lean: 0, air: 0, tuck: 0 }

type Rgb = [number, number, number]
type Part = 'twig' | 'leaf' | 'leg' | 'tail' | 'body' | 'wing' | 'head' | 'beak' | 'mouth' | 'eye' | 'ring'
/** Where a pixel sits within its part, for the species' markings (in robin-sized units). */
export type Spot = { part: Part; x: number; y: number; u: number; v: number }

export type Species = {
  colors: Record<string, string>
  /** The colour key of a pixel, from its part and its place on the bird. */
  mark: (s: Spot) => string
  size?: number                    // 1 is a robin
  head?: number                    // head radius
  tail?: [length: number, angle: number, width?: number]
  beak?: [length: number, depth: number]
  body?: [rx: number, ry: number, tilt: number]
  legs?: number
  eyeRing?: string
}

const G = 1.3 // pixels to a robin unit: the finer grid
export const W = 52, H = 44
const TWIG_Y = 38

function rgb(hex: string): Rgb {
  const n = parseInt(hex.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}
function hex([r, g, b]: Rgb): string {
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')
  return `#${c(r)}${c(g)}${c(b)}`
}
/** Towards white (k > 0) or towards a deep, slightly cool shadow (k < 0). */
const shades = new Map<string, string>()
function shade(col: string, k: number): string {
  const memo = col + k
  let out = shades.get(memo)
  if (!out) shades.set(memo, out = shadeOf(col, k))
  return out
}
function shadeOf(col: string, k: number): string {
  const [r, g, b] = rgb(col)
  if (k >= 0) return hex([r + (255 - r) * k, g + (255 - g) * k, b + (255 - b) * k])
  const m = 1 + k
  return hex([r * m + 6 * -k, g * m + 4 * -k, b * m + 16 * -k])
}

function inEllipse(px: number, py: number, cx: number, cy: number, rx: number, ry: number, rot: number) {
  const c = Math.cos(rot), s = Math.sin(rot)
  const dx = px - cx, dy = py - cy
  const u = (dx * c + dy * s) / rx, v = (-dx * s + dy * c) / ry
  return { inside: u * u + v * v <= 1, u, v }
}

type Cell = { part: Part; col: string; light: number } | undefined
export type Frame = (string | undefined)[][]

const BARK = '#7a5a3e', BARK_DARK = '#4f3a29', BARK_LIGHT = '#94704f', LEAF = '#7fa356', LEAF_DARK = '#57773a', LEAF_LIGHT = '#a9c77a'

/** One frame: a grid of colours, undefined where the tile shows. */
export function draw(sp: Species, p: Pose): Frame {
  const k = (sp.size ?? 1) * G
  const [brx, bry, btilt] = sp.body ?? [8.2, 6.2, -0.42]
  const tilt = btilt - p.lean
  const breath = p.breath * 0.3
  const dy = p.dy * G - p.air * 2.5 * G
  const legLen = (sp.legs ?? 3.2) * k
  const rx = brx * k + p.puff * 1.1 * G, ry = bry * k + p.puff * 1.0 * G
  const bcx = 27, bcy = TWIG_Y - legLen - ry * 0.92 + dy
  const brx2 = rx + breath * 0.5 * G, bry2 = ry + breath * 0.7 * G // breathing swells the chest, nothing moves
  const hr = (sp.head ?? 5.3) * k + p.puff * 0.5 * G
  const hcx = bcx - rx * 0.78 + p.hx * G + p.tuck * 2.2 * G - p.lean * 6 * G
  const hcy = bcy - ry * 0.95 - hr * 0.35 + p.hy * G + p.tuck * 2.6 * G + p.lean * 5 * G
  const dir = p.back > 0.5 ? 1 : -1 // where the beak points
  const ht = p.tilt * (dir < 0 ? 1 : -1)
  const [tl, ta, tw] = sp.tail ?? [8, 26, 2.2]
  const tang = ((ta + p.tail) * Math.PI) / 180 + p.lean * 0.8
  const tx0 = bcx + Math.cos(tilt) * rx * 0.7, ty0 = bcy + 0.6 * G
  const tx1 = tx0 + Math.cos(tang) * tl * k, ty1 = ty0 + Math.sin(tang) * tl * k
  const [bl0, bd] = sp.beak ?? [3.2, 1.3]
  const bl = bl0 * k * (1 - p.tuck * 0.55), bdk = bd * G
  const ex = hcx + dir * hr * 0.36, ey = hcy - hr * 0.22
  // the eye follows the head's tilt
  const exr = hcx + (ex - hcx) * Math.cos(ht) - (ey - hcy) * Math.sin(ht)
  const eyr = hcy + (ex - hcx) * Math.sin(ht) + (ey - hcy) * Math.cos(ht)
  const ix = Math.floor(exr + 0.5), iy = Math.floor(eyr + 0.5)
  const wl = p.wing
  const legColor = sp.colors.legs ?? '#8a6d5a'

  const grid: Cell[][] = []
  for (let y = 0; y < H; y++) {
    const row: Cell[] = []
    for (let x = 0; x < W; x++) {
      const px = x + 0.5, py = y + 0.5
      let cell: Cell
      const put = (part: Part, s: Spot, light: number) => {
        const col = sp.colors[sp.mark(s)] ?? sp.colors[part] ?? '#ff00ff'
        cell = { part, col, light }
      }
      const lightOf = (nx: number, ny: number) => -(nx * -0.55 + ny * -0.83)
      // the branch, with bark, a knot, a side twig and two leaves
      const by = TWIG_Y + (x - 26) * 0.04
      if (py >= by - 0.2 && py <= by + 2.2 && x >= 2 && x <= 49) {
        const top = py < by + 0.9, knot = (x === 12 || x === 39) && top
        cell = { part: 'twig', col: knot ? BARK_DARK : top ? ((x * 5) % 11 === 0 ? BARK_LIGHT : BARK) : (x % 7 === 3 ? BARK : BARK_DARK), light: 0 }
      }
      if (x >= 43 && x <= 46 && Math.abs(py - (TWIG_Y - (x - 42) * 0.9)) < 0.7) cell = { part: 'twig', col: BARK, light: 0 }
      const lf1 = inEllipse(px, py, 48.2, TWIG_Y - 5.2, 2.6, 1.3, -0.6), lf2 = inEllipse(px, py, 44.6, TWIG_Y - 5.6, 2.2, 1.1, 0.7)
      if (lf1.inside || lf2.inside) {
        const l = lf1.inside ? lf1 : lf2
        cell = { part: 'leaf', col: Math.abs(l.v) < 0.25 ? LEAF_DARK : l.v < 0 ? LEAF_LIGHT : LEAF, light: 0 }
      }
      // legs and toes
      const footY = p.air > 0.5 ? bcy + ry + 2.5 * G : TWIG_Y
      for (const lx of [bcx - 1.6 * G, bcx + 1.1 * G]) {
        const top = bcy + ry * 0.6
        if (Math.abs(px - lx) < 0.55 && py > top && py < footY) cell = { part: 'leg', col: legColor, light: 0 }
        if (p.air <= 0.5 && Math.floor(py) === TWIG_Y - 1 && px > lx - 2.8 && px < lx + 1.2) cell = { part: 'leg', col: shade(legColor, -0.2), light: 0 }
      }
      // tail: a fan of feathers from the rump
      {
        const vx = tx1 - tx0, vy = ty1 - ty0, len2 = vx * vx + vy * vy
        const t = ((px - tx0) * vx + (py - ty0) * vy) / len2
        if (t >= 0 && t <= 1.04) {
          const cx = tx0 + vx * t, cy = ty0 + vy * t
          const side = ((px - cx) * -vy + (py - cy) * vx) / Math.sqrt(len2)
          const half = ((tw ?? 2.2) * (0.55 + (0.6 + p.fan * 0.6) * t)) * k / G * 1.15
          const tipCut = t > 1 - 0.08 * (1 - Math.abs(side) / half) // a notched tip
          if (Math.abs(side) <= half && !tipCut) put('tail', { part: 'tail', x: t, y: side / half, u: t, v: side / half }, side < 0 ? 0.3 : -0.25)
        }
      }
      // body
      const b = inEllipse(px, py, bcx - breath * 0.3 * G, bcy + breath * 0.2 * G, brx2, bry2, tilt)
      if (b.inside) put('body', { part: 'body', x: (px - bcx) / G, y: (py - bcy) / G, u: b.u, v: b.v }, lightOf(b.u, b.v) - (b.v > 0.55 ? 0.35 : 0))
      // the neck joins head and body
      const nk = inEllipse(px, py, (bcx + hcx) / 2 + 0.6 * G, (bcy + hcy) / 2 + 0.8 * G, hr * 0.95, hr * 1.05, 0)
      if (nk.inside && !b.inside) put('body', { part: 'body', x: (px - bcx) / G, y: (py - bcy) / G, u: -1, v: (py - bcy) / ry }, lightOf(nk.u, nk.v))
      // wing on the body, primaries towards the tail; lifted, it opens upwards
      const wg = inEllipse(px, py, bcx + rx * 0.3 - wl * 0.8 * G, bcy - ry * 0.05 - wl * 2.2 * G, rx * (0.68 + wl * 0.12), ry * (0.5 + wl * 0.18), tilt + 0.05 - wl * 0.55)
      if (wg.inside) put('wing', { part: 'wing', x: (px - bcx) / G, y: (py - bcy) / G, u: wg.u, v: wg.v }, lightOf(wg.u * 0.6, wg.v) + 0.1)
      // head, and in its own frame: beak towards fx > 0, tilted with the head
      const hd = inEllipse(px, py, hcx, hcy, hr, hr * (0.95 + p.throat * 0.08), 0)
      const rx0 = (px - hcx) * dir, ry0 = py - hcy
      const fx = rx0 * Math.cos(p.tilt) + ry0 * Math.sin(p.tilt), fy = -rx0 * Math.sin(p.tilt) + ry0 * Math.cos(p.tilt)
      if (hd.inside) put('head', { part: 'head', x: fx / G, y: fy / G, u: fx / hr, v: fy / hr }, lightOf(hd.u, hd.v))
      if (p.throat > 0 && !hd.inside) {
        const th = inEllipse(fx, fy, hr * 0.35, hr * 0.72, hr * 0.62, hr * 0.42 * p.throat + 0.4, 0)
        if (th.inside) put('head', { part: 'head', x: fx / G, y: fy / G, u: fx / hr, v: fy / hr }, 0)
      }
      // beak: two mandibles, apart when it sings
      {
        const ax = fx - hr * 0.86
        if (ax > -0.6 && ax <= bl) {
          const tt = Math.max(0, ax) / bl
          const half = bdk * (1 - tt * 0.85)
          const gap = p.open * tt * 1.1 * G
          const c = hr * 0.12
          const upper = fy >= c - half - gap && fy <= c - gap * 0.2
          const lower = fy > c + gap * 0.8 && fy <= c + half * 0.7 + gap
          if (upper || lower) put('beak', { part: 'beak', x: ax, y: fy, u: tt, v: upper ? -1 : 1 }, upper ? 0.25 : -0.2)
          else if (p.open > 0.2 && fy > c - gap && fy <= c + gap && tt < 0.7) cell = { part: 'mouth', col: sp.colors.mouth ?? '#b5402e', light: 0 }
        }
      }
      // eye: two pixels with a glint, a ring where the species has one
      if (cell?.part === 'head') {
        const isEye = (x === ix || x === ix - 1) && (y === iy || y === iy - 1)
        const closed = p.blink >= 1.5 || p.tuck > 0.5
        if (sp.eyeRing && !isEye && !closed && (x === ix - 2 || x === ix + 1) && (y === iy || y === iy - 1)) cell = { part: 'ring', col: sp.eyeRing, light: 0 }
        if (sp.eyeRing && !isEye && !closed && y === iy + 1 && (x === ix || x === ix - 1)) cell = { part: 'ring', col: sp.eyeRing, light: 0 }
        if (isEye) {
          const fc = cell.col
          if (closed) cell = { part: 'eye', col: y === iy ? shade(fc, -0.55) : fc, light: 0 }
          else if (p.blink >= 0.5) cell = { part: 'eye', col: y === iy ? '#120d0a' : shade(fc, -0.35), light: 0 }
          else cell = { part: 'eye', col: x === (dir < 0 ? ix - 1 : ix) && y === iy - 1 ? '#f4efe6' : '#120d0a', light: 0 }
        }
      }
      row.push(cell)
    }
    grid.push(row)
  }

  // shading, then an outline in a darker shade of whatever it surrounds
  const flat = (part: Part) => part === 'eye' || part === 'mouth' || part === 'twig' || part === 'ring' || part === 'leaf'
  const out: Frame = grid.map(r => r.map(c => {
    if (!c) return undefined
    if (flat(c.part)) return c.col
    return c.light > 0.5 ? shade(c.col, 0.16) : c.light < -0.45 ? shade(c.col, -0.2) : c.col
  }))
  const solid = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H && grid[y]![x] !== undefined && grid[y]![x]!.part !== 'leg'
  const edge: Frame = out.map(r => r.slice())
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const c = grid[y]![x]
    if (!c || c.part === 'twig' || c.part === 'leg' || c.part === 'leaf') continue
    const n = [[0, -1], [0, 1], [-1, 0], [1, 0]].filter(([a, b]) => !solid(x + a!, y + b!) || grid[y + b!]![x + a!]!.part === 'twig' || grid[y + b!]![x + a!]!.part === 'leaf')
    if (n.length) {
      const lit = n.some(([a, b]) => a! < 0 || b! < 0) && !n.some(([a, b]) => a! > 0 || b! > 0)
      edge[y]![x] = shade(c.part === 'eye' ? '#2a1d14' : c.col, lit ? -0.4 : -0.58)
      continue
    }
    // seams: under the wing, along the tail's feathers, the beak's line
    if (c.part === 'wing') {
      const below = grid[y + 1]?.[x], behind = grid[y]?.[x + 1]
      if ((below && below.part !== 'wing' && below.part !== 'leg') || (behind && behind.part === 'body')) edge[y]![x] = shade(c.col, -0.36)
    }
    if (c.part === 'head' && grid[y]?.[x + dir]?.part === 'beak' && grid[y - 1]?.[x]?.part === 'head') edge[y]![x] = shade(c.col, -0.25)
  }
  return edge
}

// ---------- gestures ----------

type Key = [t: number, pose: Partial<Pose>]
/** A gesture: key poses at times in seconds, eased between, from rest and back. */
type Gesture = Key[]

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const NUM = Object.keys(REST) as (keyof Pose)[]

function sample(g: Gesture, t: number): Partial<Pose> {
  let i = 0
  while (i < g.length - 1 && g[i + 1]![0] <= t) i++
  const [t0, a] = g[i]!, next = g[i + 1]
  if (!next) return a
  const [t1, b] = next
  const f = ease(Math.min(1, Math.max(0, (t - t0) / (t1 - t0))))
  const out: Partial<Pose> = {}
  for (const key of NUM) {
    const va = a[key] ?? REST[key], vb = b[key] ?? REST[key]
    if (va !== REST[key] || vb !== REST[key]) out[key] = va + (vb - va) * f
  }
  return out
}
const span = (g: Gesture) => g[g.length - 1]![0]

// The gestures, each from rest back to rest.
const G_ = {
  rest: (s: number): Gesture => [[0, {}], [s, {}]],
  blink: (): Gesture => [[0, {}], [0.05, { blink: 1 }], [0.1, { blink: 2 }], [0.17, { blink: 1 }], [0.22, {}]],
  doubleBlink: (): Gesture => [[0, {}], [0.06, { blink: 2 }], [0.14, {}], [0.3, {}], [0.36, { blink: 2 }], [0.44, {}]],
  tailFlick: (): Gesture => [[0, {}], [0.08, { tail: -16, fan: 0.4 }], [0.2, { tail: 4 }], [0.3, { tail: -8, fan: 0.2 }], [0.45, {}]],
  curious: (): Gesture => [[0, {}], [0.25, { tilt: 0.35, hy: -0.6 }], [1.4, { tilt: 0.38, hy: -0.6 }], [1.55, { tilt: 0.38, hy: -0.6, blink: 2 }], [1.65, { tilt: 0.38, hy: -0.6 }], [2.0, { tilt: -0.25, hx: 0.5 }], [2.9, { tilt: -0.28, hx: 0.5 }], [3.3, {}]],
  lookUp: (): Gesture => [[0, {}], [0.3, { hy: -1.2, tilt: 0.45 }], [1.5, { hy: -1.2, tilt: 0.5 }], [1.9, {}]],
  lookDown: (): Gesture => [[0, {}], [0.35, { hy: 0.8, hx: -0.8, tilt: -0.55, lean: 0.12 }], [1.6, { hy: 0.9, hx: -0.8, tilt: -0.6, lean: 0.12 }], [2.0, {}]],
  shake: (): Gesture => [[0, {}], [0.12, { puff: 1, wing: 0.25 }], [0.2, { puff: 0.7, hx: -0.5, tail: -6 }], [0.28, { puff: 1, hx: 0.5, tail: 6 }], [0.36, { puff: 0.7, hx: -0.5 }], [0.44, { puff: 1, hx: 0.4 }], [0.7, { puff: 0.2 }], [0.9, {}]],
  preen: (): Gesture => [[0, {}], [0.35, { back: 1, hx: 3.6, hy: 2.2, tilt: -0.5 }], [0.6, { back: 1, hx: 4, hy: 2.6, tilt: -0.6, wing: 0.25 }], [0.8, { back: 1, hx: 3.6, hy: 2.0, tilt: -0.4, wing: 0.15 }], [1.0, { back: 1, hx: 4, hy: 2.6, tilt: -0.6, wing: 0.3 }], [1.25, { back: 1, hx: 3.6, hy: 2.2, tilt: -0.5 }], [1.6, {}]],
  stretch: (): Gesture => [[0, {}], [0.4, { wing: 1, tail: -10, fan: 0.8, lean: 0.1 }], [1.1, { wing: 1, tail: -12, fan: 1, lean: 0.12 }], [1.5, {}]],
  wipe: (): Gesture => [[0, {}], [0.3, { lean: 0.35, hy: 2.4, hx: -0.6, tilt: -0.7 }], [0.45, { lean: 0.35, hy: 2.6, hx: 0.6, tilt: -0.7 }], [0.6, { lean: 0.35, hy: 2.4, hx: -0.8, tilt: -0.7 }], [0.75, { lean: 0.35, hy: 2.6, hx: 0.6, tilt: -0.7 }], [1.05, {}]],
  hop: (): Gesture => [[0, {}], [0.08, { dy: 0.6, wing: 0.2 }], [0.2, { air: 1, dy: -0.6, wing: 0.9, tail: -10 }], [0.32, { air: 1, dy: -0.2, wing: 0.4 }], [0.4, { dy: 0.5 }], [0.55, {}]],
  lookBack: (hold: number): Gesture => [[0, {}], [0.18, { hx: 1 }], [0.3, { back: 1, hx: 1.2 }], [0.3 + hold, { back: 1, hx: 1.2, tilt: 0.15 }], [0.45 + hold, { back: 1, hx: 1.2, tilt: 0.15, blink: 2 }], [0.55 + hold, { back: 1, hx: 1.2 }], [0.65 + hold * 1.6, { back: 1, hx: 1.2, tilt: -0.2 }], [0.85 + hold * 1.6, { hx: 0.8 }], [1.0 + hold * 1.6, {}]],
  phrase: (notes: number): Gesture => {
    const g: Gesture = [[0, {}], [0.2, { hy: -1, tilt: 0.3, throat: 0.4, puff: 0.2 }]]
    let t = 0.2
    for (let i = 0; i < notes; i++) {
      const wide = i % 3 === 1 ? 2 : 1.4
      g.push([t + 0.06, { hy: -1.4, tilt: 0.42, throat: 1, open: wide, puff: 0.35, fan: 0.3 }])
      g.push([t + 0.2, { hy: -1.2, tilt: 0.38, throat: 0.5, open: 0.4, puff: 0.3 }])
      t += 0.24 + (i % 2) * 0.06
    }
    g.push([t + 0.3, { hy: -0.6, tilt: 0.15 }], [t + 0.6, {}])
    return g
  },
  call: (): Gesture => [[0, {}], [0.15, { hy: -0.8, tilt: 0.25, throat: 0.5, open: 2 }], [0.35, { hy: -0.8, tilt: 0.25, open: 0.2 }], [0.5, { hy: -0.8, tilt: 0.25, throat: 0.5, open: 2 }], [0.7, {}]],
  sleepBreath: (): Gesture => [[0, { tuck: 1, puff: 1, blink: 2 }], [1.7, { tuck: 1, puff: 1, blink: 2, breath: 1 }], [3.4, { tuck: 1, puff: 1, blink: 2 }]],
}

/** A mood: its gestures in order, with breathing under the still parts. */
const SEQUENCES: Record<Mood, Gesture[][]> = {
  // three idle loops, so the bird does not repeat itself every few seconds
  idle: [
    [G_.rest(1.6), G_.blink(), G_.rest(1.4), G_.tailFlick(), G_.rest(0.8), G_.curious(), G_.rest(1.2), G_.doubleBlink(), G_.rest(1.4), G_.shake(), G_.rest(1.2)],
    [G_.rest(1.2), G_.lookDown(), G_.rest(0.9), G_.tailFlick(), G_.rest(1.4), G_.preen(), G_.rest(1.2), G_.blink(), G_.rest(1.0), G_.wipe(), G_.rest(1.4)],
    [G_.rest(1.0), G_.lookUp(), G_.rest(1.3), G_.hop(), G_.rest(1.2), G_.stretch(), G_.rest(1.4), G_.blink(), G_.rest(0.8), G_.tailFlick(), G_.rest(1.6)],
  ],
  work: [[G_.rest(0.8), G_.lookBack(1.4), G_.rest(1.0), G_.blink(), G_.rest(0.6), G_.curious(), G_.rest(0.8), G_.lookBack(1.8), G_.rest(1.2), G_.tailFlick()]],
  sing: [[G_.rest(0.4), G_.phrase(5), G_.rest(0.8), G_.blink(), G_.rest(0.4), G_.phrase(7), G_.rest(1.0), G_.tailFlick(), G_.rest(0.6)]],
  call: [[G_.hop(), G_.rest(0.15), G_.hop(), G_.call(), G_.rest(0.5), G_.curious(), G_.rest(0.3)]],
  sleep: [[G_.sleepBreath(), G_.sleepBreath(), G_.sleepBreath()]],
}
export const VARIANTS = (mood: Mood) => SEQUENCES[mood].length

const FPS = 12

/** Poses rounded to what a pixel can show, so near-identical moments share one frame. */
function quantise(p: Pose): Pose {
  const q = { ...p }
  for (const k of NUM) q[k] = Math.round(p[k] * 4) / 4
  return q
}

/** Every frame of a mood's loop as poses, FPS to the second. */
export function poses(mood: Mood, variant = 0): Pose[] {
  const out: Pose[] = []
  const breathes = mood !== 'sleep'
  let clock = 0
  const seq = SEQUENCES[mood]
  for (const g of seq[variant % seq.length]!) {
    const n = Math.max(1, Math.round(span(g) * FPS))
    for (let i = 0; i < n; i++) {
      const p = { ...REST, ...sample(g, i / FPS) }
      // quiet breathing, quantised so still moments share frames
      if (breathes && p.puff < 0.1 && p.air < 0.5) p.breath = Math.round((0.5 - 0.5 * Math.cos((clock / 3.2) * 2 * Math.PI)) * 2) / 2
      out.push(quantise(p))
      clock += 1 / FPS
    }
  }
  return out
}

/** Runs of one colour as compact path commands, in grid units. */
function paths(px: Map<string, [number, number][]>): string {
  let out = ''
  for (const [col, cells] of px) {
    cells.sort((a, b) => a[1] - b[1] || a[0] - b[0])
    let d = ''
    for (let i = 0; i < cells.length;) {
      const [x, y] = cells[i]!
      let n = 1
      while (cells[i + n] && cells[i + n]![1] === y && cells[i + n]![0] === x + n) n++
      d += `M${x} ${y}h${n}v1h-${n}z`
      i += n
    }
    out += `<path fill="${col}" d="${d}"/>`
  }
  return out
}

const cache = new Map<string, string>()

/** The bird in a mood as an animated SVG on a tile of colour `bg`, `px` screen pixels to a pixel. */
export function animatedBird(sp: Species, mood: Mood, px: number, bg: string, variant = 0, id = ''): string {
  const memo = `${id}|${mood}|${variant}|${px}|${bg}`
  if (id && cache.has(memo)) return cache.get(memo)!
  const drawn = new Map<string, Frame>()
  const all = poses(mood, variant).map(p => {
    const k = NUM.map(n => p[n]).join(',')
    if (!drawn.has(k)) drawn.set(k, draw(sp, p))
    return drawn.get(k)!
  })
  const total = all.length / FPS
  const base = all[0]!
  const collect = (f: Frame, against: Frame | undefined, x0 = 0, y0 = 0, x1 = W, y1 = H) => {
    const m = new Map<string, [number, number][]>()
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const c = f[y]![x]
      if (against ? c === against[y]![x] : !c) continue
      const col = c ?? bg
      if (!m.has(col)) m.set(col, [])
      m.get(col)!.push([x, y])
    }
    return m
  }
  // The picture is cut into tiles, each with its own distinct states in time: a tail that
  // flicks while the head turns costs the two separately, not every pairing of them.
  const TW = W, TH = H
  // names unique to this drawing, so two birds on one page never drive each other's layers
  const seed = memo + base.map(r => r.join('')).join('') + all.length
  let hash = 7
  for (let i = 0; i < seed.length; i++) hash = (Math.imul(hash, 31) + seed.charCodeAt(i)) >>> 0
  const pre = 'b' + hash.toString(36)
  let css = '', groups = '', n = 0
  const pct = (i: number) => +((i / all.length) * 100).toFixed(3)
  for (let ty = 0; ty < H; ty += TH) for (let tx = 0; tx < W; tx += TW) {
    const x1 = Math.min(W, tx + TW), y1 = Math.min(H, ty + TH)
    const tileKey = (f: Frame) => {
      let k = ''
      for (let y = ty; y < y1; y++) for (let x = tx; x < x1; x++) k += (f[y]![x] ?? '') + ','
      return k
    }
    const baseKey = tileKey(base)
    const states = new Map<string, { frame: Frame; windows: [number, number][] }>()
    let prev = ''
    all.forEach((f, i) => {
      const k = tileKey(f)
      if (!states.has(k)) states.set(k, { frame: f, windows: [] })
      const w = states.get(k)!.windows
      if (k === prev && w.length) w[w.length - 1]![1] = i + 1
      else w.push([i, i + 1])
      prev = k
    })
    for (const [k, { frame, windows }] of states) {
      if (k === baseKey) continue
      n++
      let kf = '0%{visibility:hidden}'
      for (const [a, b] of windows) kf += `${pct(a)}%{visibility:visible}${pct(b)}%{visibility:hidden}`
      groups += `<g class="${pre}${n}">${paths(collect(frame, base, tx, ty, x1, y1))}</g>`
      css += `.${pre}${n}{animation:${pre}k${n} ${total.toFixed(2)}s steps(1,end) infinite}@keyframes ${pre}k${n}{${kf}}`
    }
  }
  css += `@media (prefers-reduced-motion: reduce){[class^=${pre}]{animation:none!important;visibility:hidden!important}}`
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W * px}" height="${H * px}" viewBox="0 0 ${W} ${H}" shape-rendering="crispEdges">`
    + `<style>[class^=${pre}]{visibility:hidden}${css}</style><rect width="${W}" height="${H}" rx="3.5" fill="${bg}"/>${paths(collect(base, undefined))}${groups}</svg>`
  if (id) cache.set(memo, svg)
  return svg
}
