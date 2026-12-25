// The bird on the message box, living its life: wild/ decides what it does (moods, small habits, weather, now and
// then something rare), life.ts moves its body, and here is what ties them to the session: your keys, your hand,
// a song being played, a seed, the nest, a bird that waits for you.
// perch.ts stays for the panel, for places too small and for reduced motion.
import type { ClientModule } from 'claude-code'
import { drag, drop, grab, play, react, release, sings, twig as fetch, typed, GESTURES } from './life'
import { nest as nestOf, seed as seedOf, type Dot, type Nest } from './things'
import { nestAt, type PerchProps } from './perch'
import { world, STEP } from './wild/world'
import { boxes } from './wild/paint'

export type WildProps = PerchProps & { surprises?: number } // how often something rare happens: 1 as usual, 0 never
type Own = {
  w: any; id: string; W: number; H: number; off: number; at: number; last: number; pace: number; slow: number; since: number; tree: any; keys: number; back: number; ev: number; song: number; visit: string; guest: any
  twigs: number; due: number; shownNest: Nest | undefined; nest: Nest | undefined; nestKey: string; nestDots: Dot[]; land: string; busy: string; down: number[] | null; downAt: number; idle?: number; held: any; ball: boolean; snow: boolean; seedTrack: number[][]
  px0: number | null; rub: { n: number; d: number; t: number }; was: string; faults: number; p: WildProps
}
const owns = new WeakMap<object, Own>()
/** For the tests: what stands behind a surface. */
export const own = (s: object) => owns.get(s)
const LATE = 0.06, MORE = 0.1, EMPTY = '#00000001' // too faint to be seen, enough to answer the pointer
const r3 = (n: number) => Math.round(n * 1000) / 1000
/** The message box from the left edge of what it draws on, and its width: the world is as wide as the box. */
const frame = (p: PerchProps) => { const off = Math.round(p.edge ?? 0); return { off, W: Math.max(200, Math.round(p.W - 2 * off)) } }

/** A world with this bird in it. `x`: where it stands. */
export function make(p: WildProps, seed: number, x?: number): any {
  const { off, W } = frame(p), k = p.u * p.px, at = new Date(), t = p.trips ?? 1, pace = p.vim ?? 1
  const w = world({ [p.bird.id]: p.bird }, {
    W, H: p.H, u: p.u, px: p.px, seed, id: p.bird.id, month: at.getMonth() + 1, hour: at.getHours(), start: 'seul', solo: true, doux: true, lines: [],
    nx: W - 30 * k / 0.42, hi: W - 76 * k / 0.42, lo: 34, out: off + 46, x: x ?? p.home - off, surprises: p.surprises ?? 1, pace: pace > 1 ? 1.9 : pace < 1 ? 0.55 : 1, taste: { part: t, voltige: t, longe: p.land === false ? 0 : 1 },
  })
  w.hero.l.signs = p.signs !== false
  return w
}
/** The tops of the messages that leave room for a bird, in the world's own measure. */
function ledges(beneath: readonly { x: number; y: number; columns: number; rows: number; kind: string }[], p: PerchProps, off: number, W: number) {
  const R = beneath.map(b => ({ x0: b.x * p.cw - off, x1: (b.x + b.columns) * p.cw - off, top: p.H - b.y * p.ch, low: p.H - (b.y + b.rows) * p.ch, talk: b.kind === 'conversation' })), tall = 62 * p.u * p.px / 0.42
  return R.filter(r => r.talk && r.x1 - r.x0 > 50 && r.top > 8 && r.top < p.H - 50 && !R.some(o => o !== r && o.x0 < r.x1 && o.x1 > r.x0 && o.low < r.top + tall && o.top > r.top + 2)).map(r => ({ x0: Math.max(0, r.x0), x1: Math.min(W, r.x1), y: r.top })).slice(0, 12)
}
const standing = (a: any) => a.l.mode === 'perch'
/** It leaves what it was doing: for your hand, or when Claude needs you. */
const leave = (w: any) => { w.prends(w.hero) }

/** What the session tells it since the last time. */
function hear(o: Own, p: WildProps, now: number) {
  const { w } = o, a = w.hero, l = a.l
  l.mood = p.mood; l.full = p.full ?? 0; l.signs = p.signs !== false; w.loin = p.sky || 0
  w.nichoir = p.nest ? nestAt(p.W, p.edge ?? 0, p.u * p.px) - o.off : null
  const keys = (p.keys ?? 0) - o.keys, back = (p.back ?? 0) > o.back; o.keys = p.keys ?? 0; o.back = p.back ?? 0
  if (keys > 0) { if (a.soft || a.libre || !standing(a)) typed(l, keys, back); else { l.keyT = 0; l.v.fy += 10; l.v.sq += 0.2 } }
  if (p.ev && p.ev.n !== o.ev) {
    o.ev = p.ev.n; const what = p.ev.what
    if (what === 'seed') drop(l, Math.max(40, Math.min(o.W - 90, l.x + (l.x > o.W / 2 ? -1 : 1) * (70 + Math.random() * 60))), p.H * 0.9)
    else if (what === 'fly') w.perform(a, 'part')
    else a.agenda.unshift({ end() {}, *f() { // it ends its gesture first
      if (!standing(a)) return
      if (what.startsWith('do:')) { const ask = GESTURES[what.slice(3)], g = ask?.no?.(l.b) ? GESTURES.own : ask; if (g) play(l, '!do', g.make(l)) } else react(l, what)
      const tag = l.doing, end = w.t + 8; if (tag.startsWith('!')) { a.busy = true; yield () => l.doing !== tag || w.t > end; a.busy = false }
    } })
  }
  if ((p.song?.from ?? 0) !== o.song) { o.song = p.song?.from ?? 0; if (p.song) sings(l, p.song.e, (now - p.song.from) / 1000, p.song.dur); else l.song = null }
  o.nest = p.nest
  if (p.nest && p.nest.twigs > o.twigs) { if (!o.due) o.due = w.t + 3.5 } else { o.shownNest = p.nest; o.twigs = p.nest?.twigs ?? 0; o.due = 0 }
  if ((p.visit?.id ?? '') !== o.visit) {
    if (o.guest) { w.quitte(o.guest); o.guest = null }
    if (!w.actors.some((q: any) => q.role === 'guest')) { o.visit = p.visit?.id ?? ''; if (p.visit) { w.birds[p.visit.bird.id] = p.visit.bird; o.guest = w.visit(p.visit.bird.id, 1e9) } } // the last one has left first
  }
}
/** What takes over from its own ideas: Claude needs you, a song, a seed, a twig to fetch, your typing. Its body then answers by reflex (life.ts). */
function pulls(o: Own): string {
  const { w } = o, l = w.hero.l, m = o.p.mood
  if (m === 'call') return 'call'
  if (l.seed) return 'seed'
  if (l.song || m === 'sing') return 'song'
  if (o.due && w.t > o.due) return 'twig'
  return l.keyT < 2.5 && l.heat > 2 ? 'keys' : ''
}
/** One turn of the clock. */
export function advance(o: Own, dt: number, post: (m: any) => void) {
  const { w } = o, a = w.hero, l = a.l, pull = pulls(o)
  if (pull && !a.libre && !a.agenda.some((t: any) => t.libre) && l.mode !== 'held') {
    if (pull !== 'keys' || a.soft) { o.busy = pull; o.since = w.t; w.laisse(a, () => !!pulls(o)) }
  }
  if (pull === 'call' && !a.libre && w.t - o.since > 5 && standing(a)) { o.since = w.t; leave(w); w.repose(a); w.laisse(a, () => !!pulls(o)) } // it was busy: this comes first
  if (pull === 'twig' && a.libre && standing(a) && w.t < o.due + 1000 && !l.doing.startsWith('!')) { o.due = w.t - 1e4; fetch(l) }
  if (o.due && o.due < w.t - 1e4 - 40) { o.due = 0; o.shownNest = o.nest; o.twigs = o.nest?.twigs ?? 0; if (l.carry) l.carry = '' }
  const was = l.mode, wide = o.p.sky, right = l.x > o.W / 2
  for (let n = Math.min(12, Math.round(dt / STEP)); n > 0; n--) w.step()
  if (wide && was !== 'away' && l.mode === 'away') post({ sky: right ? 'left' : 'right' })
  if (l.news.length) { for (const q of l.news) { if (q === 'twig') { o.due = 0; o.shownNest = o.nest; o.twigs = o.nest?.twigs ?? 0 } else post({ news: q }) } l.news = [] }
  const h = new Date(); w.hour = h.getHours() + h.getMinutes() / 60
}
export function start(p: WildProps, now: number, old?: Own, calm = false): Own {
  const f = frame(p), same = old && old.w.hero.l.b.id.split('#')[0] === p.bird.id, w = make(p, 1 + Math.floor(Math.random() * 9000), same ? old!.w.hero.l.x * f.W / old!.W : undefined)
  const o: Own = {
    w, id: `${p.bird.id}|${p.u}|${p.px}|${p.surprises}|${p.vim}|${p.trips}|${p.land}`, W: f.W, H: p.H, off: f.off, at: now, last: now, pace: 16, slow: 0, since: 0, tree: null, keys: p.keys ?? 0, back: p.back ?? 0, ev: p.ev?.n ?? 0, song: 0, visit: '', guest: null,
    twigs: p.nest?.twigs ?? 0, due: 0, shownNest: p.nest, nest: p.nest, nestKey: '', nestDots: [], land: '', busy: '', down: null, downAt: 0, held: null, ball: false, snow: false, seedTrack: [], px0: null, rub: { n: 0, d: 0, t: 0 }, was: '', faults: 0, p,
  }
  if (!same && !calm) w.entre(w.hero)
  return o
}
/** The picture: the world's coloured boxes, the nest, the seed, and faint margins that answer the pointer. */
export function paint(o: Own, p: WildProps) {
  const { w, off } = o, l = w.hero.l, X = p.px / p.cw, Y = p.px / p.ch, H = o.H
  const flat = (d: Dot) => ({ p: { left: r3(d[0] * X), top: r3(d[1] * Y), width: r3(d[2] * X + MORE / p.cw), height: r3(d[3] * Y + MORE / p.ch), backgroundColor: d[4] }, children: [] as any[] })
  const thing = (x: number, y: number, dots: Dot[]) => ({ p: { left: r3(Math.round(x / p.px) * X + LATE / p.cw), top: r3(Math.round((H - y) / p.px) * Y + LATE / p.ch), width: r3(X), height: r3(Y) }, children: dots.map(flat) })
  const hit = (x: number, y: number, wide: number, tall: number) => ({ p: { left: r3((x - wide / 2) / p.cw), top: r3((H - y - tall) / p.ch), width: r3(wide / p.cw), height: r3(tall / p.ch), backgroundColor: EMPTY }, children: [] as any[] })
  const tree = boxes(w, { W: o.W, H, px: p.px, cw: p.cw, ch: p.ch, clip: true }), N = o.shownNest, G = l.seed
  const nk = N ? `${N.twigs}|${N.egg}|${N.chick}|${N.warm}|${N.egg || N.chick ? (w.t * 4 | 0) : 0}` : ''; if (nk !== o.nestKey) { o.nestKey = nk; o.nestDots = N ? nestOf(N, w.t) : [] }
  const hits: any[] = [], k = p.u * p.px / 0.42
  for (const a of w.actors) if (a.l.mode !== 'away') { const m = a.l.mode === 'perch' ? 7 : a.l.mode === 'held' ? 60 : 16; hits.push(hit(a.l.x, a.l.y - (a.l.mode === 'perch' ? 0 : m), 34 * k + 2 * m, 40 * k + 2 * m)) }
  for (const b of w.betes.L) if (!b.gone && !b.cede && (b.k === 'balle' || b.k === 'chat' && b.o1 > 0.25 || w.clics && b.k !== 'chat')) hits.push(b.k === 'chat' ? hit(b.x, 0, 60, 56 * b.o1) : hit(b.x, b.y - 4, 26, 26))
  if (G) hits.push(hit(G.x, G.y - 4, 28, 22))
  const kids = [thing(w.nichoir ?? 0, 0, N && w.nichoir ? o.nestDots : []), { p: { left: 0, top: 0, width: 0.1, height: 0.1 }, children: hits }, ...tree.children, G ? thing(G.x, G.y, seedOf(!!G.still)) : thing(0, 0, [])]
  return { p: { position: 'absolute', left: r3(off / p.cw), top: 0, width: r3(o.W / p.cw), height: r3(H / p.ch) }, children: kids }
}

/** Whether two pictures are the same: most differ within their first few boxes. */
const same = (a: any, b: any): boolean => {
  const p = a.p, q = b.p, K = a.children, L = b.children
  if (p.left !== q.left || p.top !== q.top || p.width !== q.width || p.height !== q.height || p.backgroundColor !== q.backgroundColor || K.length !== L.length) return false
  for (let i = 0; i < K.length; i++) if (!same(K[i], L[i])) return false
  return true
}

const WildClient: ClientModule<any, { n: number }> = (p: WildProps, s) => {
  const { Box } = s.elements, now = Date.now(), f = frame(p)
  let o = owns.get(s)
  if (!o || o.id !== `${p.bird.id}|${p.u}|${p.px}|${p.surprises}|${p.vim}|${p.trips}|${p.land}`) { o = start(p, now, o, s.isMotionReduced); owns.set(s, o) }
  else if (o.W !== f.W || o.H !== p.H || o.off !== f.off) { if (now - o.slow > 400) { const kept = o.shownNest, fresh = start(p, now, o); fresh.shownNest = kept; fresh.slow = now; o = fresh; owns.set(s, o) } }
  o.p = p; hear(o, p, now)
  if (p.land !== false) { const b = s.beneath ?? [], key = b.length ? `${b.length}|${b[0]!.y}|${b[b.length - 1]!.y}|${p.W}` : ''; if (key !== o.land) { o.land = key; o.w.lines.splice(0, 99, ...ledges(b as any, p, o.off, o.W)) } }

  if (s.state === undefined) {
    let n = 0
    const show = () => { const q = owns.get(s)!, old = q.tree; q.tree = paint(q, q.p); if (!old || !same(old, q.tree)) { q.idle = 0; s.setState({ n: ++n }) } else q.idle = (q.idle ?? 0) + 1 }
    s.every(16, () => {
      const q = owns.get(s)!, { w } = q, t = Date.now(), L = w.hero.l
      q.pace += (Math.min(200, t - q.last) - q.pace) * 0.06; q.last = t
      const quick = w.actors.some((a: any) => a.l.mode !== 'perch' && a.l.mode !== 'away') || !!L.seed && !L.seed.still || w.betes.L.length > 0
      if (s.isMotionReduced || !s.isWindowFocused && !quick && !w.sky.busy && !L.song && (w.hero.soft || L.mode === 'away' && !w.hero.duty) && (L.p.lid ?? 0) < 0.1) { q.at = t; return } // another window in front: it waits, eyes open
      if (t - q.at < (quick || q.down ? q.pace * 1.3 - 12 : Math.max(w.sky.busy || !w.hero.soft ? 28 : w.hero.busy ? 42 : (q.idle ?? 0) > 1 ? 130 : 66, q.pace * 1.5))) return // short of breath: fewer pictures, evenly spread; at rest three pictures in four are the same, so it looks less often
      if (q.down && L.mode === 'perch' && t - q.downAt > 190) take(q, q.down[0]!, q.down[1]!)
      const dt = Math.min(0.2, (t - q.at) / 1000); q.at = t - (dt % STEP) * 1000
      const held = L.mode === 'held'; try { advance(q, dt, m => s.post(m)) } catch { const fresh = start(q.p, t, q, true); fresh.shownNest = q.shownNest; owns.set(s, fresh); return } // whatever went wrong, it starts another day in the same place
      if (q.was === 'thrown' && !held && standing(w.hero)) { q.was = ''; w.repose(w.hero) }
      show()
    })
    s.every(15000, () => { if (s.isWindowFocused) s.post({ look: true }) })
    const take = (q: Own, x: number, y: number) => { leave(q.w); q.was = ''; grab(q.w.hero.l, x, y) }
    s.onPointer((e: any) => {
      const q = owns.get(s)!, { w } = q, a = w.hero, L = a.l, G = L.seed, x = (e.fine?.x ?? e.x) * p.cw - q.off, y = q.H - (e.fine?.y ?? e.y) * p.ch
      const over = (b: any) => b.l.mode !== 'away' && Math.abs(b.l.x - x) < 26 && y > b.l.y - 14 && y < b.l.y + 58
      if (e.type === 'down') {
        if (G && Math.hypot(x - G.x, y - G.y - 4) < 20) { G.held = true; G.thrown = false; G.still = 0; q.seedTrack = [[Date.now(), x, y]]; return }
        if (w.saisit?.(x, y)) { q.ball = true; return }
        const g = q.guest && over(q.guest) && (!over(a) || Math.abs(q.guest.l.x - x) < Math.abs(L.x - x)) ? q.guest : null
        if (g) { react(g.l, 'poke'); s.post({ who: q.visit }); return }
        if ((w.clics || !over(a)) && w.tape?.(x, y)) return
        if (over(a)) { q.down = [x, y]; q.downAt = Date.now(); L.v.sq = 1.6; if (!standing(a)) take(q, x, y) }
        else if (w.sky.grab(x, y)) q.snow = true
      } else if (e.type === 'move') {
        if (G?.held) { G.x = x; G.y = Math.max(0, y); q.seedTrack.push([Date.now(), x, y]); if (q.seedTrack.length > 6) q.seedTrack.shift() }
        else if (q.ball) { w.mene(x, y); w.sky.hand = { x, y, t: w.t } } else if (q.snow) w.sky.move(x, y)
        else if (L.mode === 'held') drag(L, x, y)
        else if (q.down && Math.hypot(x - q.down[0]!, y - q.down[1]!) > 3) { take(q, q.down[0]!, q.down[1]!); drag(L, x, y) }
        else {
          const d = q.px0 === null ? 0 : x - q.px0; q.px0 = x; if (Math.abs(d) > 0.5 && Math.abs(d) < 60) w.sky.touch(x, y, d)
          if (over(a) && standing(a)) { // your pointer over it: it looks, and stroking pleases it
            L.hx = x - L.x; L.hy = y - L.y - 22; L.near = 1.2; const c = Math.sign(d); if (w.t - q.rub.t > 0.8) q.rub.n = 0; if (c && c !== q.rub.d) { q.rub = { n: q.rub.n + 1, d: c, t: w.t } } if (q.rub.n > 4) { q.rub.n = 0; w.perform(a, 'calin') }
          }
          return
        }
        show()
      } else if (e.type === 'up' || e.type === 'leave') {
        if (G?.held) {
          const T = q.seedTrack, b = T[0]!, z = T[T.length - 1]!, d = Math.max(0.03, (z[0]! - b[0]!) / 1000); G.held = false; G.still = 0
          G.vx = Math.max(-520, Math.min(520, (z[1]! - b[1]!) / d)); G.vy = Math.max(-300, Math.min(620, (z[2]! - b[2]!) / d)); G.thrown = Math.hypot(G.vx, G.vy) > 140; G.tossed = true
        } else if (q.ball) w.lache()
        else if (q.snow) w.sky.release()
        else if (L.mode === 'held') { release(L); q.was = 'thrown' }
        else if (q.down && e.type === 'up') { if (a.soft) react(L, 'poke'); s.post({ open: true }) }
        q.down = null; q.ball = q.snow = false; if (e.type === 'leave') q.px0 = null
      }
    })
  }
  if (!o.tree) o.tree = paint(o, p)
  const node = (b: any): any => Box({ position: 'absolute', ...b.p, ...(b.children.length ? { children: b.children.map(node) } : {}) })
  return Box({ width: r3(p.W / p.cw), height: r3(p.H / p.ch), children: [node(o.tree)] })
}
export default WildClient

