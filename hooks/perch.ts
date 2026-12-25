// The live bird: on the top edge of the message box, or in the panel. It draws itself (boule.ts), lives its own
// life (life.ts), and can be picked up, thrown and petted. These places take boxes, not images, so a picture
// is a list of coloured boxes painted one over the other, all in one box that moves.
// What a picture costs is its boxes, so where it is and what it looks like go at two paces: the place at every
// turn of the clock, or it would judder; the pose some twenty times a second, in a lighter drawing while it moves.
import type { ClientModule } from 'claude-code'
import { draw, keyOf, steps, REST, type Bird, type Picture } from './boule'
import { arrive, beat, born, drag, drop, flyTo, gone, grab, high, live, outing, play, react, release, shown, sign as signs, sings, stirs, twig as fetch, typed, GESTURES, type Ledge, type Life, type Mood } from './life'
import { bug, nest as nestOf, seed, sign, twig, type Dot, type Nest } from './things'

export type PerchProps = {
  bird: Bird; mood: Mood
  u: number; px: number // bird pixels a drawing unit, screen points a bird pixel
  cw: number; ch: number; W: number; H: number // a cell's size, and the region's, in points
  home: number; free: boolean; edge?: number // `edge`: the empty margin beside the message box, in points; where it stands from the left, and whether it may leave
  vim?: number // how long it rests between two gestures: 1 as usual, less is livelier
  keys?: number; back?: number; ev?: { n: number; what: string }
  song?: { e: string; from: number; dur: number } // the recording being played: its loudness, when it started (ms), how long (s)
  // what happened so far: keys typed, keys taken away, the last event
  full?: number // how full the conversation is, 0 to 1: it grows with it
  nest?: Nest; visit?: { bird: Bird; id: string } // the nest beside it; the bird of a session that waits for you
  sky?: number // seconds it stays away while it is seen crossing the whole window; 0, no such crossing
  signs?: boolean; land?: boolean; trips?: number // small signs over its head; whether it may stand on the lines of the chat; how often it flies about of itself, 0 never
}
/** A bird on the screen: its life, and the picture last drawn of it. */
export type Actor = { l: Life; loss: number; key: string; pic: Picture | null; seen: Map<string, Picture>; at: number; stir: number }
type Own = {
  me: Actor; guest: Actor | null; visit: string; leaving: boolean; id: string; keys: number; back: number; ev: number; at: number; last: number; pace: number; song: number; land: string
  slow: number; trips: number; down: number[] | null; downAt: number; twigs: number; due: number; shownNest: Nest | undefined; nest: Nest | undefined; seedTrack: number[][]; nestKey: string; nestDots: Dot[]
}
const owns = new WeakMap<object, Own>()
// Boxes may fall between two screen pixels, where a thin line of the background would show: they all start a
// hair later and end a hair further, so two that touch always round to the same screen pixel.
const LATE = 0.06, MORE = 0.1
const r3 = (n: number) => Math.round(n * 1000) / 1000
export const actor = (l: Life): Actor => ({ l, loss: 0, key: '', pic: null, seen: new Map(), at: 0, stir: -9 })
/** Where the nest is, seen from the left: at the right end of the message box. */
export const nestAt = (W: number, edge: number, k: number) => W - edge - 30 * k / 0.42

/** Its pose now, from the drawings already made if it is among them. `most`: the boxes it may cost, standing; a bird with fine plumes gives up more of them. */
export function picture(q: Actor, u: number, least = 0, most = 200): Picture {
  const { l } = q
  if (!q.loss) for (q.loss = 2; q.loss < 5 && draw(l.b, steps({ ...REST, tail: l.b.q }, u), u, least, q.loss).rects.length > most * 5;) q.loss++
  const quick = l.mode !== 'perch', small = quick ? Math.round((1 - 0.52 * l.far) * 12) / 12 : 1
  if (quick || stirs(l) || l.air) q.stir = l.t
  const lite = Math.max(least, quick ? 2 : l.t - q.stir < 0.25 ? 1 : 0), v = r3(u * small)
  const pose = steps(shown(l), v), key = `${keyOf(pose)}|${lite}|${v}`
  if (key !== q.key || !q.pic) {
    let got = q.seen.get(key)
    if (!got) { let g = q.loss; got = draw(l.b, pose, v, lite, g); while (got.rects.length > most * 5.75 && g < 8) got = draw(l.b, pose, v, lite, ++g) // a rare pose that would cost more gives up more
      if (q.seen.size > 300) q.seen.clear(); q.seen.set(key, got) }
    q.key = key; q.pic = got
  }
  return q.pic!
}
const place = (q: Actor, p: PerchProps): [number, number] => [Math.round(q.l.x / p.px + q.pic!.x), Math.round((p.H - q.l.y - high(q.l)) / p.px + q.pic!.y)]
/** The tops of what stands in the chat that leave room for a bird. */
function ledges(beneath: readonly { x: number; y: number; columns: number; rows: number; kind: string }[], p: PerchProps): Ledge[] {
  const R = beneath.map(b => ({ x0: b.x * p.cw, x1: (b.x + b.columns) * p.cw, top: p.H - b.y * p.ch, low: p.H - (b.y + b.rows) * p.ch, talk: b.kind === 'conversation' }))
  const tall = 62 * p.u * p.px / 0.42
  return R.filter(r => r.talk && r.x1 - r.x0 > 50 && !R.some(o => o !== r && o.x0 < r.x1 && o.x1 > r.x0 && o.low < r.top + tall && o.top > r.top + 2)).map(r => ({ x0: r.x0, x1: r.x1, y: r.top })).slice(0, 12)
}

const BirdClient: ClientModule<any, { n: number }> = (p: PerchProps, s) => {
  const { Box } = s.elements
  const id = `${p.bird.id}|${p.u}|${p.px}`, now = Date.now(), k = p.u * p.px, calm = s.isMotionReduced
  let o = owns.get(s)
  if (!o || o.id !== id) {
    const same = o && o.me.l.b.id === p.bird.id
    o = {
      me: actor(born(p.bird, k, p.W, p.H, p.home, p.free, Math.random, p.edge ?? 0)), guest: null, visit: '', leaving: false, id, keys: p.keys ?? 0, back: p.back ?? 0, ev: p.ev?.n ?? 0, at: now, last: now, pace: 16, song: 0, land: '',
      slow: 0, trips: p.trips ?? 1, down: null, downAt: 0, twigs: p.nest?.twigs ?? 0, due: 0, shownNest: p.nest, nest: p.nest, seedTrack: [], nestKey: '', nestDots: [],
    }
    owns.set(s, o)
    if (p.free && !calm && !same) arrive(o.me.l) // a new session or a new bird: it comes from afar
  }
  const { l } = o.me
  if (l.home !== p.home && l.W !== p.W) { const d = p.W - l.W; if (l.mode === 'perch' && !l.on) l.x += d; l.home = Math.max(30, Math.min(p.W - 30, l.home + d)); l.land.x += d } // the window changes width: everything holds to the right
  l.W = p.W; l.H = p.H; l.edge = p.edge ?? 0; l.mood = p.mood; l.vim = p.vim ?? 1; l.full = p.full ?? 0; l.signs = p.signs !== false; o.trips = p.trips ?? 1
  l.nest = p.nest ? nestAt(p.W, l.edge, k) : null
  if (p.land !== false && p.free) { const b = s.beneath ?? [], key = b.length ? `${b.length}|${b[0].y}|${b[b.length - 1].y}|${p.W}` : ''; if (key !== o.land) { o.land = key; l.ledges = ledges(b, p) } } else l.ledges = []
  if ((p.keys ?? 0) > o.keys) typed(l, p.keys! - o.keys, (p.back ?? 0) > o.back)
  o.keys = p.keys ?? 0; o.back = p.back ?? 0
  if (p.ev && p.ev.n !== o.ev) {
    o.ev = p.ev.n; const w = p.ev.what
    if (w === 'seed') drop(l, l.x + (l.x > p.W / 2 ? -1 : 1) * (70 + Math.random() * 60), p.H * 0.9)
    else if (w === 'fly') { l.quiet = 0; if (p.sky) outing(l, 1); else outing(l) } else if (w.startsWith('do:')) { const ask = GESTURES[w.slice(3)], g = ask?.no?.(l.b) ? GESTURES.own : ask; if (g && l.mode === 'perch') play(l, '!do', g.make(l)) } else react(l, w)
  }
  if ((p.song?.from ?? 0) !== o.song) { o.song = p.song?.from ?? 0; if (p.song) sings(l, p.song.e, (now - p.song.from) / 1000, p.song.dur); else l.song = null }
  o.nest = p.nest
  // the nest: a new twig is one the bird goes to fetch; the rest is shown at once
  if (p.nest && p.nest.twigs > o.twigs && p.free && !calm) { if (!o.due) o.due = l.t + 3.5 } else { o.shownNest = p.nest; o.twigs = p.nest?.twigs ?? 0; o.due = 0 }
  // someone else's bird comes to stand beside yours, looking the same way
  if (p.free && !calm && (p.visit?.id ?? '') !== o.visit) {
    o.visit = p.visit?.id ?? ''
    if (p.visit) {
      const gap = 118 * k, x = l.home - gap > l.edge + 30 ? l.home - gap : l.home + gap, g = born(p.visit.bird, k, p.W, p.H, x, true, Math.random, l.edge)
      g.trip = 1e6; g.signs = false; o.guest = actor(g); o.me.loss = 0; o.me.seen.clear(); o.leaving = false; arrive(g)
    } else if (o.guest) { o.leaving = true; if (o.guest.l.mode === 'perch') gone(o.guest.l, 0, 0); else flyTo(o.guest.l, [{ x: p.W + 60, y: p.H * 0.7, wait: 9 }], 0) }
  }

  if (s.state === undefined) {
    let was = '', n = 0
    const show = () => { s.setState({ n: ++n }) }
    s.every(16, () => {
      const q = owns.get(s)!, t = Date.now(), L = q.me.l, quick = L.mode !== 'perch' || !!q.guest && q.guest.l.mode !== 'perch' || !!L.seed && !L.seed.still
      q.pace += (Math.min(200, t - q.last) - q.pace) * 0.06; q.last = t
      // another window in front: it ends what it was doing, eyes open, and waits
      if (s.isMotionReduced || (!s.isWindowFocused && !quick && !L.q.length && !L.song && !L.bits.length && (L.p.lid ?? 0) < 0.1 && !L.shut)) { q.at = t; return }
      if (t - q.at < (quick ? q.pace * 1.3 - 12 : Math.max(28, q.pace * 1.5))) return // short of breath: fewer pictures, evenly spread
      if (q.pace > 55) q.slow = t; L.trips = t - q.slow < 20000 ? 0 : (q.trips ?? 1) // the machine is struggling: it stays on its feet until that is over
      if (q.down && p.free && L.mode === 'perch' && t - q.downAt > 190) grab(L, q.down[0]!, q.down[1]!) // pressed a moment: it is in your hand
      const dt = (t - q.at) / 1000; q.at = t
      // on a machine short of breath it takes fewer poses; what it does keeps its own speed (life.ts)
      let at = ''
      for (const a of [q.me, q.guest]) {
        if (!a) continue
        const was = a.l.mode; live(a.l, dt)
        if (a === q.me && p.sky && p.free && was !== 'away' && a.l.mode === 'away') { const right = a.l.x > p.W / 2, n = a.l.path[0]; a.l.gone = Math.max(a.l.gone, p.sky - 0.4); if (n) n.x = right ? -50 : p.W + 50; s.post({ sky: right ? 'left' : 'right' }) } // out on one side, across the window, back in on the other
        const gap = a.l.mode === 'perch' ? 0 : Math.max(44, q.pace * 1.7) // on its feet, a pose at every turn: two clocks would miss each other
        if (!a.pic || t - a.at >= gap) { a.at = t; beat(a.l); picture(a, p.u, q.guest ? 1 : 0, q.guest ? 140 : 200) }
        at += `${a.key}|${place(a, p)}|${a.l.mode}|${a.l.carry};`
      }
      if (q.guest && q.leaving && q.guest.l.mode === 'away') { q.guest = null; q.me.loss = 0; q.me.seen.clear() }
      if (L.news.length) { for (const w of L.news) { if (w === 'twig') { q.due = 0; q.shownNest = q.nest; q.twigs = q.nest?.twigs ?? 0 } else s.post({ news: w }) } L.news = [] }
      if (q.due && L.t > q.due && L.mode === 'perch' && !L.doing.startsWith('!') && L.keyT > 3) { q.due = L.t + 60; fetch(L) }
      const G = L.seed
      at += L.bits.length || L.bug ? `${q.me.at}` : ''
      at += G ? `${Math.round(G.x / p.px)},${Math.round(G.y / p.px)}` : ''; at += `|${q.shownNest?.twigs}|${q.shownNest?.warm}${q.shownNest?.chick || q.shownNest?.egg ? (L.t * 4 | 0) : ''}`
      if (at !== was) { was = at; show() }
    })
    if (p.free) s.every(15000, () => { if (s.isWindowFocused) s.post({ look: true }) }) // the mod sees whether another session waits, and how full this one is
    s.onPointer((e: any) => {
      const q = owns.get(s)!, L = q.me.l, G = L.seed, x = (e.fine?.x ?? e.x) * p.cw, y = p.H - (e.fine?.y ?? e.y) * p.ch
      if (e.type === 'down') {
        if (G && Math.hypot(x - G.x, y - G.y - 4) < 20) { G.held = true; G.thrown = false; G.still = 0; q.seedTrack = [[Date.now(), x, y]]; return }
        if (q.guest && q.guest.l.mode === 'perch' && Math.abs(x - q.guest.l.x) < Math.abs(x - L.x)) { react(q.guest.l, 'poke'); s.post({ who: q.visit }); return }
        q.down = [x, y]; q.downAt = Date.now(); L.quiet = 0; L.v.sq = 1.6; if (L.mode !== 'perch' && !s.isMotionReduced) { grab(L, x, y); show() }
      } else if (e.type === 'move') {
        if (G?.held) { G.x = x; G.y = Math.max(0, y); q.seedTrack.push([Date.now(), x, y]); if (q.seedTrack.length > 6) q.seedTrack.shift(); show() }
        else if (L.mode === 'held') { drag(L, x, y); show() } // under your hand at once, not at the next turn of the clock
        else if (q.down && p.free && !s.isMotionReduced && Math.hypot(x - q.down[0]!, y - q.down[1]!) > 3) { grab(L, q.down[0]!, q.down[1]!); drag(L, x, y); show() }
        else if (!q.down && L.mode === 'perch') { // your pointer over it: it looks, and stroking pleases it
          const step = Math.abs(x - L.x - L.hx); L.hx = x - L.x; L.hy = y - L.y - 22; L.near = 1.2; L.quiet = 0
          L.pet = L.t - L.petT > 1 ? step : L.pet + step; L.petT = L.t
          if (L.pet > 90) { L.pet = 0; react(L, 'love') }
        }
      } else if (e.type === 'up' || e.type === 'leave') { // left: the button came up out of sight
        if (G?.held) {
          const T = q.seedTrack, a = T[0]!, z = T[T.length - 1]!, d = Math.max(0.03, (z[0]! - a[0]!) / 1000); G.held = false; G.still = 0
          G.vx = Math.max(-520, Math.min(520, (z[1]! - a[1]!) / d)); G.vy = Math.max(-300, Math.min(620, (z[2]! - a[2]!) / d)); G.thrown = Math.hypot(G.vx, G.vy) > 140; G.tossed = true
        } else if (L.mode === 'held') release(L)
        else if (q.down && e.type === 'up') { react(L, 'poke'); s.post(p.free ? { open: true } : { hello: true }) }
        q.down = null
      }
    })
  }

  // ---- the picture ----
  const X = p.px / p.cw, Y = p.px / p.ch
  const box = (d: Dot) => Box({ position: 'absolute', left: r3(d[0] * X), top: r3(d[1] * Y), width: r3(d[2] * X + MORE / p.cw), height: r3(d[3] * Y + MORE / p.ch), backgroundColor: d[4] })
  const spot = (x: number, y: number, kids: unknown[], w = 1, h = 1) => Box({ position: 'absolute', left: r3(x * X + LATE / p.cw), top: r3(y * Y + LATE / p.ch), width: r3(w * X), height: r3(h * Y), children: kids as any })
  const thing = (x: number, y: number, dots: Dot[]) => spot(Math.round(x / p.px), Math.round((p.H - y) / p.px), dots.map(box))
  const bird = (q: Actor | null, mine: boolean) => {
    if (!q || q.l.mode === 'away') return spot(0, 0, [])
    if (!q.pic) picture(q, p.u, o!.guest ? 1 : 0, o!.guest ? 140 : 200)
    const d = q.pic!, [x, y] = place(q, p), kids: unknown[] = []
    // A bird is small to catch: a margin round it answers the pointer too, wider in flight and in your hand. Too faint to be seen.
    if (p.free) { const m = (q.l.mode === 'perch' ? 7 : q.l.mode === 'held' ? 60 : 16) / p.px; kids.push(Box({ position: 'absolute', left: r3(-m * X), top: r3(-m * Y), width: r3((d.w + 2 * m) * X), height: r3((d.h + (q.l.mode === 'perch' && !q.l.on ? 1 : 2) * m) * Y), backgroundColor: '#00000001' })) }
    for (let i = 0; i < d.rects.length; i += 5) kids.push(box([d.rects[i]!, d.rects[i + 1]!, d.rects[i + 2]!, d.rects[i + 3]!, d.pal[d.rects[i + 4]!]!]))
    if (mine && q.l.carry) { const bx = Math.round(d.beak[0]! - d.x), by = Math.round(d.beak[1]! - d.y), f = q.l.p.flip > 0.5 ? -1 : 1; for (const t of twig) kids.push(box([bx + (f > 0 ? t[0] : -t[0] - t[2]), by + t[1], t[2], t[3], t[4]])) }
    return spot(x, y, kids, d.w, d.h)
  }
  const N = o.shownNest, G = l.seed, nk = N ? `${N.twigs}|${N.egg}|${N.chick}|${N.warm}|${N.egg || N.chick ? (l.t * 4 | 0) : 0}` : ''
  if (nk !== o.nestKey) { o.nestKey = nk; o.nestDots = N ? nestOf(N, l.t) : [] }
  const over: unknown[] = l.bits.filter(b => b.t > 0).map(b => thing(b.x + (b.vy < 20 && b.k !== 'dust' ? 2 * Math.sin(b.t * 4 + b.w) : 0), b.y, sign(b.k)))
  if (l.bug) over.push(thing(l.x + l.bug.x, l.y + l.bug.y, bug(l.n)))
  return Box({
    width: r3(p.W / p.cw), height: r3(p.H / p.ch), children: [
      thing(nestAt(p.W, l.edge, k), 0, o.nestDots), bird(o.guest, false), bird(o.me, true),
      G ? spot(Math.round(G.x / p.px), Math.round((p.H - G.y) / p.px), [Box({ position: 'absolute', left: r3(-28 * X), top: r3(-32 * Y), width: r3(56 * X), height: r3(36 * Y), backgroundColor: '#00000001' }), ...seed(!!G.still).map(box)]) : spot(0, 0, []),
      spot(0, 0, over as any),
    ],
  })
}
export default BirdClient
