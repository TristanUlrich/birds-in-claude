// What stands beside the bird, drawn as it is: coloured boxes on the same small pixels, as few as will do.
// Each list is five numbers or so a box: x, y from the feet, y down, width, height, colour.
export type Dot = [number, number, number, number, string]
export type Nest = { twigs: number; egg?: string; chick?: string; warm?: number; id?: string } // how many twigs lie there; an egg's or a chick's colour; how far along it is, 0 to 1
export const FULL = 12 // twigs in a finished nest
/** The nest as it is kept: `egg` or `chick`, which bird it is; `warm`, how many replies it has had; `raised`, who grew up here. */
export type Brood = { twigs: number; egg?: string; chick?: string; warm: number; raised: Record<string, number> }
export const NEW: Brood = { twigs: 0, warm: 0, raised: {} }
export const HATCH = 6, FLEDGE = 6 // replies for an egg to hatch, and for the young one to leave
/** One more reply from Claude: a twig, then an egg, then a young bird that grows and leaves; the wind takes half the nest and it starts again. */
export function grow(n: Brood, birds: readonly string[], rnd: () => number = Math.random): { next: Brood; what: 'twig' | 'egg' | 'warm' | 'hatched' | 'left' } {
  if (n.chick) return n.warm + 1 < FLEDGE ? { next: { ...n, warm: n.warm + 1 }, what: 'warm' } : { next: { twigs: FULL / 2, warm: 0, raised: { ...n.raised, [n.chick]: (n.raised[n.chick] ?? 0) + 1 } }, what: 'left' }
  if (n.egg) return n.warm + 1 < HATCH ? { next: { ...n, warm: n.warm + 1 }, what: 'warm' } : { next: { twigs: n.twigs, warm: 0, raised: n.raised, chick: n.egg }, what: 'hatched' }
  if (n.twigs < FULL) return { next: { ...n, twigs: n.twigs + 1 }, what: 'twig' }
  const fresh = birds.filter(b => !n.raised[b]), from = fresh.length && rnd() < 0.75 ? fresh : birds // more often one you have not raised yet
  return { next: { ...n, warm: 0, egg: from[Math.floor(rnd() * from.length)]! }, what: 'egg' }
}

const mix = (a: string, b: string, k: number) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('')
/** Rows of a round shape, as boxes: `w` wide, `h` high, its bottom at `y`, narrower at the top by `egg`. */
const ball = (x: number, y: number, w: number, h: number, col: string, egg = 0): Dot[] => {
  const out: Dot[] = []
  for (let i = 0; i < h; i += 2) {
    const v = (i + 1) / h * 2 - 1, r = Math.sqrt(Math.max(0, 1 - v * v)) * (v < 0 ? 1 - egg * -v : 1), q = Math.round(r * w / 2) * 2, last = out[out.length - 1]
    if (last && last[2] === q) last[3] += 2; else out.push([Math.round(x - q / 2), y - h + i, q, 2, col])
  }
  return out
}
const WOOD = ['#7a5838', '#94703f', '#684a30', '#a98352']
/** The nest, twig after twig: three to a row, each row wider than the one under it; the last two make its rim. */
export function nest(n: Nest, t = 0): Dot[] {
  const back: Dot[] = [], front: Dot[] = []
  for (let i = 0; i < Math.min(FULL, n.twigs); i++) {
    const row = i / 3 | 0, k = i % 3, half = 19 + row * 5, x = -half + k * (half * 2 / 3) - 3 + (row % 2) * 2, w = Math.round(half * 0.67) + 7, c = WOOD[(i * 7 + row) % 4]!, y = -4 - row * 4
    const sag = [2, 0, 2][k]!, list = row === 3 && k === 1 ? back : front
    list.push([Math.round(x), y - (2 - (2 - sag)), Math.round(w / 2), 4, c], [Math.round(x + w / 2), y - (k === 0 ? 0 : k === 2 ? 4 : 2), Math.round(w / 2), 4, mix(c, '#2a1c12', 0.18)])
    if (i % 4 === 1) front.push([Math.round(x + (k === 2 ? w : -5)), y - 6 - (k === 2 ? 2 : 0), 6, 2, mix(c, '#e8c890', 0.25)]) // an end that sticks out
  }
  const inside: Dot[] = []
  if (n.twigs >= FULL) inside.push([-24, -18, 48, 6, '#2c2019'])
  if (n.chick) {
    const g = 0.75 + 0.25 * (n.warm ?? 0), w = Math.round(13 * g) * 2, h = Math.round(12 * g) * 2, up = t % 7 < 0.9 ? 2 : 0, y = -11 - up
    inside.push(...ball(0, y, w, h, mix(n.chick, '#fff2dc', 0.3)), [-2, y - h - 4, 2, 4, mix(n.chick, '#fff2dc', 0.1)], [2, y - h - 2, 2, 2, mix(n.chick, '#fff2dc', 0.1)])
    const eye = y - Math.round(h * 0.62)
    inside.push([-8, eye, 4, t % 4.3 < 0.13 ? 1 : 5, '#17141c'], [-8, eye, 2, t % 4.3 < 0.13 ? 0 : 2, '#ffffff'], [-w / 2 - 3, eye + 5, 6, 2, '#ffc04a'], [-w / 2 - 3, eye + 7 + up, 6, 2, '#e08a2c'])
  } else if (n.egg) {
    const x = (n.warm ?? 0) > 0.8 && t % 5 < 0.5 ? ((t * 10 | 0) % 2 ? 1 : -1) : 0, c = mix(n.egg, '#f6efe2', 0.62)
    inside.push(...ball(x, -11, 20, 24, c, 0.3), [x + 4, -22, 3, 3, mix(n.egg, '#f6efe2', 0.25)], [x - 5, -26, 2, 2, mix(n.egg, '#f6efe2', 0.25)], [x - 1, -18, 2, 2, mix(n.egg, '#f6efe2', 0.25)], [x - 6, -31, 3, 4, '#fffaf0'])
    if ((n.warm ?? 0) > 0.8) inside.push([x - 3, -28, 2, 4, '#5a4634'], [x - 1, -26, 3, 2, '#5a4634'], [x + 2, -28, 2, 3, '#5a4634'])
  }
  return [...back, ...inside, ...front].filter(d => d[2] > 0 && d[3] > 0)
}
/** A sunflower seed; `flat`: lying on its side. */
export const seed = (flat: boolean): Dot[] => flat
  ? [[-6, -5, 12, 4, '#3a3230'], [-4, -7, 8, 8, '#3a3230'], [-4, -5, 8, 1, '#d8cbb4'], [-3, -2, 6, 1, '#d8cbb4']]
  : [[-3, -12, 6, 12, '#3a3230'], [-4, -9, 8, 7, '#3a3230'], [-2, -10, 1, 8, '#d8cbb4'], [1, -9, 1, 7, '#d8cbb4']]
/** What it holds in its beak; from the beak's tip. */
export const twig: Dot[] = [[-13, 0, 10, 2, '#94703f'], [-3, 1, 12, 2, '#7a5838'], [-9, -3, 2, 3, '#a98352'], [5, 3, 2, 3, '#a98352']]
const art = (rows: string[], col: string, s = 2): Dot[] => rows.flatMap((r, y) => [...r.matchAll(/#+/g)].map(m => [(m.index! - r.length / 2) * s, (y - rows.length) * s, m[0].length * s, s, col] as Dot))
const SIGNS: Record<string, Dot[]> = {
  heart: [...art(['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'], '#e8536a'), [-4, -10, 2, 2, '#ffb3bd']],
  note: art(['..###', '..#.#', '..#..', '###..', '###..'], '#cfc7ba'),
  zed: art(['####', '..#.', '.#..', '####'], '#9a94a6'),
  bang: art(['##', '##', '##', '..', '##'], '#ffc04a'),
  dust: [[-2, -3, 4, 4, '#8b7560']], crumb: [[-1, -2, 3, 2, '#d8cbb4']],
}
export const sign = (k: string): Dot[] => SIGNS[k] ?? []
/** A small fly, its wings blurred. */
export const bug = (n: number): Dot[] => [[-2, -2, 4, 3, '#4a4652'], n % 2 ? [-1, -5, 4, 3, '#b9c4d8'] : [-3, -4, 4, 2, '#b9c4d8']]
