import { scene } from './sky'
import { expect, test } from 'claude-code/testing'
import { GESTURES, arrive, born, drag, drop, grab, live, outing, play, release, shown, sings, twig } from './life'
import { FLEDGE, FULL, HATCH, NEW, grow } from './things'

const ROUND = { box: [100, 100], outline: '#221100', layers: [['b', '#aa5500', 'ell', [50, 54, 35, 36]], ['l', '#ddaa66', 'line', [44, 88, 44, 96, 40, 96], 2.6], ['k', '#333333', 'cr', [18, 42, 9, 45, 18, 48]], ['e', '#14121c', 'ell', [30, 40, 6, 6]]],
  vol: { L: 50, C: 26, doigts: 0.1, c: '#884400', r: '#663300', k: '#995511' }, vif: 1, style: 'gazouille', q: 0, sig: [[3, { ft: 0.2 }]], song: [[3, { beak: 0.6 }]], job: [[3, { lean: 0.4 }]] }

test('the beak follows the recording: open on a note, shut in a silence, still after the end', () => {
  const l = born(ROUND as any, 0.42, 700, 220, 400, true, () => 0.5)
  sings(l, '0'.repeat(100) + '9'.repeat(40) + '0'.repeat(100), 0, 6)
  const beak = (to: number) => { while (l.song && l.song.t < to) live(l, 0.02); return shown(l).beak! }
  expect(beak(2.2)).toBe(0)
  expect(beak(3.2)).toBeGreaterThan(0.7)
  expect(beak(4.5)).toBe(0)
  for (let i = 0; i < 200; i++) live(l, 0.02)
  expect(l.song).toBe(null)
})

for (const id of ['robin', 'skylark', 'kea', 'wood-pigeon', 'lyrebird', 'golden-eagle', 'tawny-owl', 'nightjar']) test(`every gesture of the ${id} ends with it standing where it can, right side up`, () => {
  for (const n in GESTURES) {
    const b = { ...(ROUND as any), id }, g = GESTURES[n]!
    if (g.no?.(b)) continue
    const l = born(b, 0.42, 700, 220, 400, true, () => 0.4)
    play(l, n, g.make(l)); l.trip = 1e9
    for (let i = 0; i < 900 && (l.doing === n || l.mode !== 'perch'); i++) live(l, 0.033)
    expect(`${id} ${n} ${l.doing === n}`).toBe(`${id} ${n} false`)
    for (let i = 0; i < 40; i++) live(l, 0.033)
    expect(Math.abs(l.p.roll!)).toBeLessThan(0.3)
    expect(l.x).toBeGreaterThan(0); expect(l.x).toBeLessThan(700)
  }
})

test('a slow machine does not slow it', () => {
  const a = born(ROUND as any, 0.42, 700, 220, 400, true, () => 0.4), z = born(ROUND as any, 0.42, 700, 220, 400, true, () => 0.4), t = a.t
  for (let i = 0; i < 60; i++) live(a, 0.05)
  for (let i = 0; i < 10; i++) live(z, 0.3)
  expect(Math.abs(a.t - z.t)).toBeLessThan(0.01); expect(a.t - t).toBeGreaterThan(2.9)
})

test('a bird just chosen flies in and lands at its place', () => {
  const l = born(ROUND as any, 0.42, 700, 220, 560, true, () => 0.5)
  arrive(l)
  expect(l.x).toBeLessThan(60)
  for (let i = 0; i < 400 && l.mode !== 'perch'; i++) live(l, 0.02)
  expect(l.mode).toBe('perch'); expect(Math.abs(l.x - 560)).toBeLessThan(8)
})


const until = (l: any, done: () => boolean, most = 900) => { let i = 0; while (i++ < most && !done()) live(l, 0.02); return done() }

test('in your hand it hangs right under the pointer, and let go it lands on its feet', () => {
  const l = born(ROUND as any, 0.42, 700, 220, 560, true, () => 0.5)
  grab(l, 560, 20)
  for (let i = 0; i < 60; i++) { drag(l, 560 - i * 4, 20 + i * 2); live(l, 0.016) }
  drag(l, 320, 140)
  expect(Math.hypot(l.x - 320, l.y + 43 * 0.42 - 140)).toBeLessThan(22)
  release(l)
  expect(until(l, () => l.mode === 'perch')).toBe(true); expect(Math.abs(l.p.roll!)).toBeLessThan(0.3)
})

test('its own flights end on a perch, wherever chance sends it', () => {
  for (const r of [0.05, 0.3, 0.6, 0.7, 0.95]) {
    const l = born({ ...(ROUND as any), id: 'raven' }, 0.42, 700, 220, 560, true, () => r)
    outing(l, r)
    expect(`${r} ${until(l, () => l.mode === 'perch', 1500)}`).toBe(`${r} true`)
    expect(l.x).toBeGreaterThan(20); expect(l.x).toBeLessThan(690)
  }
})

test('it leaves for a twig and lays it by the nest', () => {
  const l = born(ROUND as any, 0.42, 700, 220, 560, true, () => 0.5)
  l.nest = 660; l.trips = 0; twig(l)
  expect(until(l, () => l.mode === 'away')).toBe(true)
  expect(until(l, () => l.news.includes('twig'), 2000)).toBe(true); expect(l.carry).toBe('')
})

test('a seed left alone is eaten after a while', () => {
  const l = born(ROUND as any, 0.42, 700, 220, 560, true, () => 0.5)
  l.trips = 0; drop(l, 480, 200)
  expect(until(l, () => l.news.includes('fed'), 1500)).toBe(true); expect(l.seed).toBe(null)
})

test('the nest: twigs, an egg, a young bird that leaves, and it starts again', () => {
  let n = NEW; const seen: string[] = []
  for (let i = 0; i < FULL + 1 + HATCH + FLEDGE; i++) { const r = grow(n, ['robin', 'kea'], () => 0.6); n = r.next; seen.push(r.what) }
  expect(seen.filter(w => w !== 'warm' && w !== 'twig')).toEqual(['egg', 'hatched', 'left'])
  expect(n).toEqual({ twigs: FULL / 2, warm: 0, raised: { kea: 1 } })
})

test('across the window: nothing drawn at rest, a scene the app can draw while it crosses', () => {
  expect(scene(undefined, 0, true).includes('<path')).toBe(false)
  const svg = scene(ROUND as any, 1, false); expect(svg.includes('<path') && svg.length < 60_000 && !/url\(|href|NaN|undefined/.test(svg)).toBe(true)
})

test('called for a long while, it never runs out of gestures', () => {
  const l = born({ ...(ROUND as any), id: 'robin' }, 0.42, 600, 200, 560, true)
  for (let i = 0; i < 60 * 40; i++) live(l, 1 / 60)
  l.mood = 'call'
  for (let i = 0; i < 60 * 60; i++) live(l, 1 / 60)
  expect(l.last.length).toBeLessThan(9)
})
