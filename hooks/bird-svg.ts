// The session's bird as a small pixel-art SVG. Each pose is a group of pixel runs;
// CSS steps between them on a loop, so it moves without any timer of ours, and a
// new mood is just a new drawing.
import { SPRITES } from './sprites'

export type Mood = 'idle' | 'work' | 'sing' | 'call' | 'sleep'
export type Sprite = { palette: Record<string, string>; base: string[]; patches: Record<string, number[][]> }
export type Look = { poses: string[]; up?: boolean; flip?: boolean }

export function spriteFor(id: string): Sprite {
  const all = SPRITES as unknown as Record<string, Sprite & { like?: string }>
  const s = all[id] ?? all.robin!
  if (!s.like) return s
  const base = all[s.like]!
  return { base: base.base, patches: base.patches, palette: { ...base.palette, ...s.palette } }
}

/** The grid for a look: patches laid over the base, lifted a pixel for a hop, mirrored to look back. */
export function frame(sprite: Sprite, look: Look): string[] {
  const g = sprite.base.map(r => r.split(''))
  for (const p of look.poses) for (const [x, y, c] of (sprite.patches[p] ?? []) as [number, number, string][]) if (g[y]) g[y]![x] = c
  let rows = g.map(r => r.join(''))
  if (look.up) rows = [...rows.slice(1), '.'.repeat(rows[0]!.length)]
  if (look.flip) rows = rows.map(r => [...r].reverse().join(''))
  return rows
}

/** Poses and how long each holds, in seconds, looped. */
const TIMELINES: Record<Mood, [Look, number][]> = {
  idle: [
    [{ poses: [] }, 2.4], [{ poses: ['blink'] }, 0.14], [{ poses: [] }, 2.6],
    [{ poses: ['flick'] }, 0.16], [{ poses: [] }, 0.16], [{ poses: ['flick'] }, 0.16],
    [{ poses: [] }, 2.8], [{ poses: ['blink'] }, 0.14], [{ poses: [] }, 1.6],
  ],
  work: [
    [{ poses: [] }, 1.6], [{ poses: [], flip: true }, 1.9], [{ poses: ['blink'], flip: true }, 0.14],
    [{ poses: [], flip: true }, 0.6], [{ poses: [] }, 1.2], [{ poses: ['flick'] }, 0.16], [{ poses: [] }, 0.9],
  ],
  sing: [
    [{ poses: ['open', 'puff'] }, 0.34], [{ poses: ['puff'] }, 0.18], [{ poses: ['open', 'puff'] }, 0.24],
    [{ poses: ['puff'] }, 0.2], [{ poses: ['open', 'puff'] }, 0.16], [{ poses: ['puff'] }, 0.28],
  ],
  call: [
    [{ poses: ['tuck'], up: true }, 0.18], [{ poses: [] }, 0.24], [{ poses: ['tuck'], up: true }, 0.18],
    [{ poses: [] }, 0.5], [{ poses: ['open'] }, 0.55], [{ poses: [] }, 1.6],
  ],
  sleep: [[{ poses: ['blink', 'puff'] }, 2.2], [{ poses: ['blink'] }, 2.2]],
}

/** Horizontal runs of one colour, as rects. */
function rects(sprite: Sprite, rows: string[], px: number, dy: number): string {
  let out = ''
  rows.forEach((row, y) => {
    let x = 0
    while (x < row.length) {
      const c = row[x]!
      let n = 1
      while (row[x + n] === c) n++
      const fill = sprite.palette[c]
      if (fill) out += `<rect x="${x * px}" y="${(y + dy) * px}" width="${n * px}" height="${px}" fill="${fill}"/>`
      x += n
    }
  })
  return out
}

/** The bird in a mood, `px` CSS pixels to a pixel, on its twig. */
export function birdSvg(id: string, mood: Mood, px = 3, bg?: string): string {
  const sprite = spriteFor(id)
  const w = sprite.base[0]!.length, h = sprite.base.length
  const steps = TIMELINES[mood]
  const total = steps.reduce((n, [, d]) => n + d, 0)
  // The twig the bird stands on: two pixel rows under its feet, a little longer than the bird.
  const twig = `<rect x="0" y="${h * px}" width="${w * px}" height="${px}" fill="#6b5440"/>`
    + `<rect x="${2 * px}" y="${(h + 1) * px}" width="${(w - 6) * px}" height="${px}" fill="#4e3d2f"/>`
  let groups = '', css = ''
  let t = 0
  steps.forEach(([look, d], i) => {
    const a = (t / total) * 100, b = ((t + d) / total) * 100
    groups += `<g class="f${i}">${rects(sprite, frame(sprite, look), px, 0)}</g>`
    css += `.f${i}{opacity:0;animation:k${i} ${total.toFixed(2)}s steps(1,end) infinite}`
      + `@keyframes k${i}{0%{opacity:${a === 0 ? 1 : 0}}${a.toFixed(3)}%{opacity:1}${b.toFixed(3)}%{opacity:0}100%{opacity:0}}`
    t += d
  })
  css += '@media (prefers-reduced-motion: reduce){g{animation:none!important}.f0{opacity:1!important}}'
  const W = w * px, H = (h + 2) * px
  // On a tile, the dark outline stays readable against the app's dark panel.
  if (bg) {
    const m = 4 * px
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${W + 2 * m}" height="${H + 2 * m}" viewBox="0 0 ${W + 2 * m} ${H + 2 * m}"><style>${css}</style>`
      + `<rect width="${W + 2 * m}" height="${H + 2 * m}" rx="${3 * px}" fill="${bg}"/><g transform="translate(${m} ${m})" shape-rendering="crispEdges">${twig}${groups}</g></svg>`
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" shape-rendering="crispEdges"><style>${css}</style>${twig}${groups}</svg>`
}
