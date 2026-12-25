// The panel's pictures: the birds that move in the lists, the waves, and the corners of its cards.
// A bird here is one Svg with a few poses in it, shown in turn by its own style: the app draws it as an image,
// so thirty of them moving cost no redraw and no message.
export type Alive = { w: number; h: number; foot: number; g: [number, string][] } // g: layers in the order they are painted, each with the poses it shows in, one bit a pose
export type Manner = 'idle' | 'work' | 'call' | 'sleep'

export const GROUND = '#191919', CARD = '#252523', PICKED = '#363633', WELL = '#181817', LINE = '#333330'
export const FG = '#f7f6f2', MID = '#b7b5ab', LOW = '#8f8d85', WARM = '#ffc46b'

// the poses, in the order the workshop writes them (ecoute/essais/dense/boule/vivantes.mjs)
const BASE = 0, BLINK = 1, LOOK = 2, AWAY = 3, BEAK = 4, UP = 5, DOWN = 6
type Beat = [number, number, number?] // seconds, pose, how high it is off the ground in pixels

function beats(how: Manner, r: () => number): Beat[] {
  const a = (x: number, y: number) => x + (y - x) * r()
  const blink: Beat[] = [[0.11, BLINK]], hop = (p: number): Beat[] => [[0.05, p, 3], [0.09, p, 6], [0.05, p, 3], [0.12, p]]
  if (how === 'sleep') return [[1.7, BLINK], [1.7, BLINK, 1]]
  if (how === 'call') return [[0.15, BEAK], [0.13, LOOK], [0.15, BEAK], [0.5, LOOK], ...hop(LOOK), [0.7, LOOK], ...blink, [0.5, LOOK]]
  if (how === 'work') return [[a(0.5, 1), AWAY], [0.3, BASE], [0.4, AWAY], ...blink, [a(0.4, 0.9), AWAY], [0.6, LOOK], ...hop(BASE), [a(0.3, 0.8), AWAY], [0.12, BEAK], [0.5, BASE]]
  const calm: Beat[] = [[a(1.5, 4), BASE], ...blink, [a(1, 3), BASE], [a(0.7, 1.6), LOOK], ...blink, [0.4, LOOK], [a(1.5, 3.5), BASE], [a(0.5, 1.2), AWAY], [a(1, 2.5), BASE], ...blink, [0.12, BASE], ...blink]
  const n = r()
  if (n < 0.3) { // off the ground for a moment, on beating wings
    const up: Beat[] = [2, 6, 9, 11, 11, 9, 6, 2].flatMap((h, i) => [[0.07, i % 2 ? DOWN : UP, h]] as Beat[])
    return [...calm, ...up, [0.12, BASE], ...blink, [a(1, 2.5), LOOK]]
  }
  return n < 0.65 ? [...calm, ...hop(BASE), ...hop(BASE), [a(0.6, 1.5), BASE]] : [...calm, [0.14, BEAK], [0.1, BASE], [0.18, BEAK], [a(0.5, 1.5), BASE]]
}

/** The drawing's insides and its style, to be set in a picture of any size. */
const composed = new WeakMap<Alive, Map<string, { style: string; body: string }>>()
export function moving(b: Alive, how: Manner, seed: number): { style: string; body: string } {
  let kept = composed.get(b)
  if (!kept) composed.set(b, kept = new Map())
  const key = how + seed, had = kept.get(key)
  if (had) return had
  const made = compose(b, how, seed)
  if (kept.size > 8) kept.clear()
  kept.set(key, made)
  return made
}
function compose(b: Alive, how: Manner, seed: number): { style: string; body: string } {
  let s = (seed * 2654435761) >>> 0
  const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296 }
  const list = beats(how, r), T = list.reduce((n, [d]) => n + d, 0), late = -(r() * T)
  const at: number[] = []; let t = 0
  for (const [d] of list) { at.push(Math.round((t / T) * 10000) / 100); t += d }
  const run = (name: string, frames: string) => `.${name}{animation:${name} ${T.toFixed(2)}s steps(1,end) ${late.toFixed(2)}s infinite}@keyframes ${name}{${frames}}`
  const track = (of: (b: Beat) => string) => { let was = '', out = ''; list.forEach((q, i) => { const v = of(q); if (v !== was) { out += `${at[i]}%{${v}}`; was = v } }); return out }
  let style = '', body = ''
  for (const [m, d] of b.g) {
    const on = (q: Beat) => (m >> q[1]) & 1
    if (list.every(on)) body += d
    else if (list.some(on)) { style += run(`p${m}`, track(q => `opacity:${on(q) ? 1 : 0}`)); body += `<g class="p${m}">${d}</g>` }
  }
  if (list.some(q => q[2])) { style += run('up', track(q => `transform:translateY(${-(q[2] ?? 0)}px)`)); body = `<g class="up">${body}</g>` }
  // with less motion asked for, the bird keeps its first pose
  return { style: `<style>${style}@media (prefers-reduced-motion:reduce){*{animation-play-state:paused!important;animation-delay:0s!important}}</style>`, body }
}

const nest = (b: Alive, body: string, x: number, y: number, k: number) =>
  `<svg x="${x}" y="${y}" width="${b.w * k}" height="${(b.h + 7) * k}" viewBox="0 -7 ${b.w} ${b.h + 7}" overflow="visible" shape-rendering="crispEdges">${body}</svg>`

/** One bird alone, standing on the picture's lower edge. */
export function aliveSvg(b: Alive, how: Manner, seed: number, w: number, h: number): string {
  const { style, body } = moving(b, how, seed), k = Math.min(0.5, w / b.w, h / (b.h + 7))
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${style}${nest(b, body, (w - b.w * k) / 2, h - (b.h + 7) * k, k)}</svg>`
}

/** The nest as it stands, for the panel. */
export function nestSvg(dots: readonly (readonly [number, number, number, number, string])[], w: number, h: number): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${-w / 2} ${-h} ${w} ${h}" shape-rendering="crispEdges">${dots.map(d => `<rect x="${d[0]}" y="${d[1]}" width="${d[2]}" height="${d[3]}" fill="${d[4]}"/>`).join('')}</svg>`
}

const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;')
export const TILE_H = 86
/** A bird to pick: itself, its name on one line or two, the chosen one's in white with a tick. */
export function tileSvg(b: Alive, name: string, seed: number, w: number, chosen: boolean): string {
  const { style, body } = moving(b, 'idle', seed), k = Math.min(0.5, (w - 6) / b.w, 48 / (b.h + 7))
  const cut = name.length * 6.1 > w - 6 ? name.lastIndexOf(' ') : -1, lines = cut > 0 ? [name.slice(0, cut), name.slice(cut + 1)] : [name]
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${TILE_H}" viewBox="0 0 ${w} ${TILE_H}">${style}${nest(b, body, (w - b.w * k) / 2, 54 - (b.h + 7) * k, k)}`
    + `<g font-family="-apple-system,BlinkMacSystemFont,system-ui,sans-serif" font-size="11.5" text-anchor="middle" fill="${chosen ? FG : MID}"${chosen ? ' font-weight="600"' : ''}>${lines.map((l, i) => `<text x="${w / 2}" y="${67 + i * 13.5}">${esc(l)}</text>`).join('')}</g>${chosen ? `<path d="M${w / 2 + lines[lines.length - 1]!.length * 3.25 + 6} ${63.5 + (lines.length - 1) * 13.5}l2.6 2.7 4.8-5.6" fill="none" stroke="${FG}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>` : ''}</svg>`
}

/** How loud a take is along its length: one digit for each of 240 parts (assets/songs.json). */
type Loud = { env: number[]; from: number; to: number }
const loudness = new Map<string, Loud>()
function envelope(song: string) {
  let got = loudness.get(song)
  if (!got) {
    const T = song.length, a = [...song].map(Number)
    let i = 0, z = T - 1
    while (i < z && a[i]! <= 1) i++
    while (z > i && a[z]! <= 1) z--
    if (loudness.size > 60) loudness.clear()
    loudness.set(song, got = { env: a.slice(i, z + 1), from: T ? i / T : 0, to: T ? (z + 1) / T : 1 })
  }
  return got
}
/** The wave as round bars. Playing, what is still to come is dimmed by a veil in the card's colour that slides away. */
export function barsSvg(song: string, w: number, h: number, ink: string, veil: string, play?: { at: number; dur: number }): string {
  const { env, from, to } = envelope(song), n = Math.max(1, Math.floor((w + 2) / 5)), v: number[] = []
  for (let i = 0; i < n; i++) { const a = Math.floor(i * env.length / n), z = Math.max(a + 1, Math.floor((i + 1) * env.length / n)); let s = 0; for (let j = a; j < z; j++) s += env[j] ?? 0; v.push(s / (z - a)) }
  const top = Math.max(...v) || 1
  const bars = v.map((x, i) => { const y = Math.max(3, Math.round(x / top * h * 10) / 10); return `<rect x="${i * 5}" y="${((h - y) / 2).toFixed(1)}" width="3" height="${y}" rx="1.5"/>` }).join('')
  const t0 = from * (play?.dur ?? 0), t1 = to * (play?.dur ?? 0)
  const style = play ? `<style>.ph{animation:ph ${Math.max(0.1, t1 - t0).toFixed(2)}s linear ${(t0 - play.at).toFixed(2)}s both}@keyframes ph{from{transform:translateX(0px)}to{transform:translateX(${w}px)}}</style>` : ''
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" fill="${ink}">${style}${bars}${play ? `<rect class="ph" width="${w}" height="${h}" fill="${veil}" fill-opacity=".7"/>` : ''}</svg>`
}

/** A card's corner: a box of the card's colour has square ones, so each is covered by the ground around a quarter circle. */
export function cornerSvg(which: 0 | 1 | 2 | 3, ground = GROUND, r = 12): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${r}" height="${r}" viewBox="0 0 ${r} ${r}"><path transform="rotate(${which * 90} ${r / 2} ${r / 2})" fill="${ground}" d="M-1-1H${r}V0A${r} ${r} 0 0 0 0 ${r}H-1z"/></svg>`
}
export const tickSvg = (on: boolean) => on
  ? '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 18 18"><rect width="18" height="18" rx="5" fill="#5a5954"/><path d="m5 9.300 2.700 2.700L13 6.500" fill="none" stroke="#f7f6f2" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  : '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 18 18"><rect x=".75" y=".75" width="16.500" height="16.500" rx="4.500" fill="none" stroke="#7c7b74" stroke-width="1.500"/></svg>'
export const heartSvg = (on: boolean) => `<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 22 22"><path d="M11 18.600C5.200 14.700 2.800 11.700 2.800 8.500A4.300 4.300 0 0 1 11 6.700a4.300 4.300 0 0 1 8.200 1.800c0 3.200-2.400 6.200-8.200 10.100z" fill="${on ? '#ef6a5b' : 'none'}" stroke="${on ? '#ef6a5b' : LOW}" stroke-width="1.600" stroke-linejoin="round"/></svg>`
export const speakerSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="${MID}" stroke-width="1.500" stroke-linecap="round" stroke-linejoin="round"><path d="M2 6.200v3.600h2.300L8 13V3L4.300 6.200z" fill="${MID}"/><path d="M10.700 5.800a3 3 0 0 1 0 4.400M12.700 3.800a6 6 0 0 1 0 8.400"/></svg>`

/** A bird's colour made vivid enough for a switch that is on to look on. */
export function vivid(hex: string): string {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255) as [number, number, number]
  const hi = Math.max(r, g, b), lo = Math.min(r, g, b), d = hi - lo, l = (hi + lo) / 2, s0 = d / (1 - Math.abs(2 * l - 1) || 1)
  const hue = s0 < 0.1 ? 40 : 60 * (hi === r ? ((g - b) / d + 6) % 6 : hi === g ? (b - r) / d + 2 : (r - g) / d + 4)
  const S = Math.max(s0, 0.58), L = Math.min(0.64, Math.max(l, 0.55)), c = S * Math.min(L, 1 - L)
  const f = (n: number) => { const k = (n + hue / 30) % 12; return Math.round((L - c * Math.max(-1, Math.min(k - 3, 9 - k, 1))) * 255).toString(16).padStart(2, '0') }
  return `#${f(0)}${f(8)}${f(4)}`
}
