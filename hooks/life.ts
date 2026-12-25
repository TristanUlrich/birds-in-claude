// @ts-nocheck: number work on small records, where every part named exists by construction.
// What the bird does and how it moves. A gesture only says where each part should go; springs take it there,
// so a gesture can be cut at any moment by another, by your hand or by a key, without a jump.
// What beats or shakes goes by drawn pictures, not by the clock (`beat`): each stroke has the same few
// pictures whatever the machine's pace, or it would flicker.
// Distances in the world are screen points: x from the region's left edge, y up from the message box.
import { STANCE, STRIDE, REST, type Bird, type Phrase, type Pose } from './boule'

export type Mood = 'idle' | 'work' | 'sing' | 'call' | 'sleep'
type Step = [number, Record<string, number>]
type Mode = 'perch' | 'held' | 'thrown' | 'down' | 'fly' | 'away'
/** The take it sings: how loud it is along its length, 240 digits; `t`, where it is now, and how long it lasts, in seconds. */
export type Song = { e: string; t: number; dur: number }
/** A place to fly through: how fast, how far off (1 small and distant, 0 here), a trick on the way, or seconds spent out of sight. */
export type Stop = { x: number; y: number; v?: number; far?: number; trick?: string; wait?: number; carry?: string }
export type Bit = { k: string; x: number; y: number; vx: number; vy: number; t: number; for: number; w: number }
export type Ledge = { x0: number; x1: number; y: number } // the top of something in the chat it may stand on
export type Seed = { x: number; y: number; vx: number; vy: number; still: number; held?: boolean; thrown?: boolean; tossed?: boolean }
export type Life = {
  b: Bird; k: number; W: number; H: number; home: number; free: boolean
  mode: Mode; x: number; y: number; vx: number; vy: number; face: number; floor: number; far: number
  p: Pose; v: Pose; to: Pose; lift: number; jump: number; go: number // lift: how high it is over where it stands, in drawing units
  q: Step[]; left: number; doing: string; rest: number; last: string[]; mood: Mood; t: number; m: number
  blink: number; glance: number; hx: number; hy: number; near: number; pet: number; petT: number
  keys: number; keyT: number; heat: number; n: number; beats: boolean; turnT: number; held: number; hits: number
  grip: number[]; hand: number[]; track: number[][]; swing: number; swingV: number; spin: number; spinV: number; stay: number; crouch: number; grump: number; trip: number; edge: number; quiet: number
  song: Song | null; voice: number; vim: number; full: number; rnd: () => number
  path: Stop[]; land: { x: number; y: number }; trick: { k: string; t: number; d: number } | null; carry: string; ledges: Ledge[]; on: boolean
  trips: number; bits: Bit[]; signs: boolean; signT: number; seed: Seed | null; bug: { x: number; y: number; t: number } | null; nest: number | null; news: string[]
  extra?: Record<string, number> // what a scene lays over its pose: a tail that trails behind, a quicker breath
}

const WALKS = new Set('wood-pigeon rock-dove collared-dove carrion-crow raven magpie australian-magpie herring-gull ground-hornbill curlew stone-curlew bittern lyrebird skylark woodlark hoopoe'.split(' '))
const HEAVY = new Set('golden-eagle bald-eagle red-tailed-hawk tawny-owl eagle-owl ground-hornbill raven herring-gull bittern curlew loon'.split(' '))
const BOBS = new Set('magpie hoopoe australian-magpie'.split(' ')), WADDLES = new Set('raven carrion-crow herring-gull ground-hornbill golden-eagle bald-eagle loon'.split(' '))
const STILL = new Set(['aigle', 'chouette']) // birds that would not hop about
const CREST = new Set(['huppe', 'alouette'])
const big = (l: Life) => HEAVY.has(l.b.id)

// how fast each part answers, and how much it overshoots: a head is quick and exact, a tail swings
const SPRING: Record<string, [number, number]> = {
  dx: [20, 0.85], dy: [26, 0.8], sq: [21, 0.5], puff: [11, 0.85], lean: [15, 0.7], sway: [15, 0.65], roll: [15, 0.7],
  fx: [21, 0.8], fy: [21, 0.8], ft: [20, 0.74], turn: [19, 0.9], gx: [40, 1], gy: [40, 1], lid: [34, 1], beak: [34, 0.85], crest: [15, 0.5], meche: [17, 0.3],
  wing: [18, 0.62], fly: [20, 0.95], flap: [16, 0.8], tail: [16, 0.45], fan: [13, 0.75], patte: [15, 0.85], scr: [16, 1], une: [15, 0.85], etend: [13, 0.8], pend: [15, 0.6], rentre: [14, 0.95], marche: [20, 1],
  drape: [11, 0.85], veil: [7, 0.8], shk: [15, 1], trem: [12, 1], lift: [15, 0.8],
}
const SNAP = ['joie', 'rond'] // these change at once
const FULL_REST = { ...REST, shk: 0, trem: 0, lift: 0 }

const s = (...a: Step[]) => a
const times = (n: number, ...a: Step[]): Step[] => Array.from({ length: n }, () => a).flat()
const BLINK = s([0.1, { lid: 1 }], [0.09, { lid: 0 }])
const hop = (h = 7, o: Record<string, number> = {}): Step[] => s([0.46, { hop: h, ...o }])
const ruffle = (d = 0.6): Step[] => s([d, { shk: 1, puff: 0.07, lid: 0.45, fan: 0.4 }], [0.3, { shk: 0, puff: 0.04, lid: 0 }], [0.3, { puff: 0, fan: 0 }])

type Gesture = { w: number; no?: (b: Bird) => boolean; make: (l: Life) => Step[] }
const calm = (b: Bird) => STILL.has(b.style)
const pick = (l: Life, a: number, b: number) => a + (b - a) * l.rnd()
/** What it does of itself, each with how often. */
export const GESTURES: Record<string, Gesture> = {
  // the eyes go first, the head follows in one quick turn, and the body gives way a little
  look: { w: 5, make: l => l.rnd() < 0.5
    ? s([0.12, { gx: -1 }], [pick(l, 0.8, 1.7), { turn: 1.7, fx: 4, ft: 0.08, sway: 0.05, gx: 0 }], ...BLINK, [pick(l, 0.2, 0.7), { ft: 0.2 }], [0.3, { turn: 0, fx: 0, ft: 0, sway: 0 }])
    : s([0.12, { gx: 1 }], [pick(l, 0.7, 1.5), { turn: -0.7, fx: -4, ft: -0.06, lean: 0.1, tail: 0.1, gx: 0 }], ...BLINK, [pick(l, 0.2, 0.6), { ft: 0.14 }], [0.3, { turn: 0, fx: 0, ft: 0, lean: 0, tail: 0 }]) },
  // here, there: never two turns the same way
  glances: { w: 5, make: l => Array.from({ length: 2 + (l.rnd() * 3 | 0) }, (_, i) => { const back = i % 2 ? -0.6 : 1; return [pick(l, 0.35, 1.1), { turn: back > 0 ? pick(l, 1.1, 1.7) : pick(l, -0.7, 0), fx: back * pick(l, 2, 5), ft: pick(l, -0.14, 0.26), fy: pick(l, -2, 2), sway: back * 0.04 }] as Step }) },
  // the head laid on one side, to see it with one eye, then with the other
  tilt: { w: 5, make: l => s([pick(l, 0.7, 1.3), { ft: 0.42, turn: 0.5, sway: 0.09, sq: 0.03 }], ...BLINK, [pick(l, 0.5, 1.1), { ft: -0.34, turn: 0.2, sway: -0.07, fx: -2, fy: 2 }], [0.3, { ft: 0, turn: 0, sway: 0, sq: 0, fx: 0, fy: 0 }]) },
  sky: { w: 2, make: () => s([0.15, { gy: -1 }], [0.8, { ft: 0.55, turn: 0.3, fy: -3, lean: -0.1, sq: -0.05, tail: -0.1 }], [0.7, { fx: 5, ft: 0.46, turn: 1.1 }], ...BLINK, [0.5, { fx: 7, ft: 0.36, turn: 1.8 }], [0.3, { ft: 0, fx: 0, fy: 0, turn: 0, lean: 0, sq: 0, tail: 0, gy: 0 }]) },
  doubleTake: { w: 1.5, make: () => s([0.5, { turn: 1.1 }], [0.45, { turn: -0.1 }], [1, { turn: 1.3, rond: 1, sq: -0.07, crest: 1.3 }], [0.1, { rond: 0 }], ...BLINK) },
  behind: { w: 2, make: () => s([0.4, { sq: -0.06, turn: 1.4, fx: 4 }], [1.2, { turn: 2.4, fx: 10, ft: 0.1, sway: 0.1 }], ...BLINK, [0.4, { turn: 0.6, fx: 0, ft: 0, sway: 0, sq: 0 }]) },
  turnRound: { w: 3, no: calm, make: l => s(...hop(7, { flip: 1 - l.face }), [pick(l, 1.6, 3.4), { turn: 0.3 }], ...BLINK, [0.6, { ft: 0.2 }], [0.3, { ft: 0 }]) },
  yawn: { w: 0.5, make: () => s([0.4, { ft: 0.16, lid: 0.4 }], [0.9, { beak: 1, lid: 1, ft: 0.32, sq: -0.06, wing: 0.18 }], [0.35, { beak: 0, ft: 0, sq: 0.04, wing: 0 }], [0.4, { lid: 0.5, sq: 0 }], ...BLINK) },
  shake: { w: 4, make: () => s([0.45, { puff: 0.12, sq: 0.04, lid: 0.5, fan: 0.6 }], [0.95, { shk: 1.15, sq: 0 }], [0.35, { shk: 0, puff: 0.06, lid: 0 }], [0.4, { puff: 0, fan: 0 }]) },
  preenWing: { w: 5, make: l => s([0.45, { turn: 1.5, ft: -0.22, fy: 3, wing: 0.28, lid: 0.5 }], ...times(2 + (l.rnd() * 3 | 0), [0.24, { ft: -0.32, beak: 0.3, fy: 5 }], [0.24, { ft: -0.2, beak: 0, fy: 2 }]), [0.4, { ft: 0.1, fy: 0, wing: 0, turn: 0.5, lid: 0 }], ...ruffle(0.35)) },
  preenBreast: { w: 4, make: () => s([0.4, { ft: -0.34, fy: 4, lean: 0.08, lid: 0.6, puff: 0.05, turn: -0.2 }], ...times(3, [0.22, { fy: 7, ft: -0.4, beak: 0.3 }], [0.22, { fy: 3, ft: -0.3, beak: 0 }]), [0.4, { ft: 0.12, fy: 0, lean: 0, lid: 0, puff: 0, turn: 0 }]) },
  preenTail: { w: 2, make: () => s([0.45, { turn: 1.7, ft: -0.14, tail: 0.4, lean: -0.08, lid: 0.4 }], ...times(3, [0.26, { ft: -0.26, beak: 0.3, tail: 0.28 }], [0.24, { ft: -0.14, beak: 0, tail: 0.46 }]), [0.35, { lid: 0 }]) },
  // one wing and the leg under it go out together, as every bird does on waking
  stretchWing: { w: 3, make: () => s([0.35, { sq: 0.05, lean: 0.06 }], [1.3, { drape: 1, etend: 1, tail: -0.12, fan: 0.6, lean: 0.12, lid: 0.55, sway: -0.06, sq: 0 }], [0.55, { drape: 0, etend: 0, tail: 0, fan: 0, lean: 0, lid: 0, sway: 0 }]) },
  stretchUp: { w: 2, make: () => s([0.3, { sq: 0.08 }], [1, { sq: -0.09, fly: 1, flap: 1.25, lean: 0.1, lid: 0.7, fan: 0.6, tail: 0.1 }], [0.5, { sq: 0.05, flap: -0.4, fly: 0, lean: 0, lid: 0, fan: 0, tail: 0 }], [0.3, { sq: 0 }]) },
  // it shifts its weight to one leg, leans into it, and the other comes up to the cheek; quick strokes, a pause to enjoy it, more
  scratch: { w: 4, no: calm, make: () => s([0.35, { sway: 0.09, dx: -1.5, turn: 0.1 }], [0.38, { patte: 1, ft: -0.24, fy: 3, sq: 0.03, lid: 0.9 }], [0.85, { scr: 1, ft: -0.28 }], [0.45, { scr: 0, joie: 1, ft: -0.18 }], [0.75, { scr: 1, ft: -0.28 }], [0.2, { scr: 0 }], [0.4, { patte: 0, ft: 0, fy: 0, sway: 0, dx: 0, sq: 0, joie: 0, lid: 0 }], ...ruffle(0.4)) },
  peck: { w: 4, no: calm, make: l => s([0.45, { ft: -0.14, gy: 1, turn: -0.1 }], ...times(1 + (l.rnd() * 3 | 0), [0.2, { lean: 0.55, tail: 0.2, beak: 0.3 }], [0.12, { beak: 0 }], [0.22, { lean: 0.3 }]), [0.3, { lean: 0, ft: 0.22, tail: 0, gy: 0 }], ...times(2, [0.13, { beak: 0.4 }], [0.13, { beak: 0 }]), [0.2, { ft: 0 }]) },
  oneLeg: { w: 1.5, no: calm, make: l => s([pick(l, 3, 6), { une: 1, puff: 0.07, lid: 0.35, sway: 0.03 }], ...BLINK, [0.4, { une: 0, puff: 0, sway: 0 }]) },
  sneeze: { w: 0.8, make: () => s([0.6, { ft: 0.22, sq: -0.06, lid: 0.5, puff: 0.04 }], [0.25, { ft: 0.3, lid: 0.8 }], [0.2, { ft: -0.32, sq: 0.12, lid: 1, beak: 0.6, wing: 0.3, tail: 0.3 }], [0.35, { beak: 0, sq: 0, ft: -0.05, wing: 0, tail: 0 }], [0.7, { rond: 1, lid: 0, ft: 0, turn: 0.8, puff: 0 }], [0.1, { rond: 0 }]) },
  nod: { w: 0.4, make: () => s([0.7, { lid: 0.5, puff: 0.05 }], [1, { lid: 0.7, ft: -0.12, fy: 2 }], [1, { lid: 1, ft: -0.26, fy: 4 }], [0.6, { rond: 1, lid: 0, ft: 0.14, fy: -1, sq: -0.08, puff: 0, wing: 0.25 }], [0.8, { sq: 0, wing: 0, turn: 0.8, rond: 0, ft: 0, fy: 0 }], ...BLINK) },
  sway: { w: 1.5, no: calm, make: () => s(...times(3, [0.38, { sway: 0.1, ft: -0.13, sq: 0.03 }], [0.38, { sway: -0.1, ft: 0.13 }]), [0.3, { sway: 0, ft: 0, sq: 0 }], ...hop(6, { joie: 1 }), [0.3, { joie: 0 }]) },
  peer: { w: 3, make: () => s([0.7, { lean: 0.36, tail: 0.3, gy: 1 }], [0.5, { ft: 0.18, fx: -2 }], [0.6, { ft: -0.1 }], ...BLINK, [0.35, { lean: 0, tail: 0, ft: 0, fx: 0, gy: 0 }]) },
  hum: { w: 3, make: l => s([0.3, { ft: 0.12, joie: 1 }], ...Array.from({ length: 4 }, () => s([0.24, { beak: pick(l, 0.35, 0.65), sway: 0.03, tail: 0.1, puff: 0.03 }], [0.2, { beak: 0, sway: -0.03, tail: 0, puff: 0 }])).flat(), [0.3, { ft: 0, sway: 0, joie: 0 }]) },
  fluff: { w: 1.5, make: l => s([pick(l, 1.6, 3.4), { puff: 0.14, fy: 2, lid: 0.25, fan: 0.4 }], [0.5, { shk: 0.6 }], [0.4, { shk: 0, lid: 0.5 }], [0.5, { puff: 0, fy: 0, fan: 0, lid: 0 }]) },
  tail: { w: 4, make: () => times(2, [0.17, { tail: 0.36, sq: 0.03 }], [0.26, { tail: -0.02, sq: 0 }]) },
  walk: { w: 6, no: calm, make: l => l.free ? stroll(l) : s(...hop(4, { dx: -4 }), ...hop(4, { dx: -8 }), [1, {}], ...hop(4, { dx: 0 })) },
  own: { w: 8, make: l => phrase(l.b.sig) },
  own2: { w: 9, no: b => !HABITS[b.id], make: l => { const h = HABITS[l.b.id]!; return HABIT[h[l.rnd() * h.length | 0]!]!(l) } },
  drink: { w: 1.5, no: b => b.style === 'pigeon', make: () => s(...times(2, [0.45, { lean: 0.5, ft: -0.18, gy: 1 }], [0.18, { beak: 0.3 }], [0.12, { beak: 0 }], [0.5, { lean: -0.04, ft: 0.46, gy: -1 }], ...times(2, [0.15, { beak: 0.25 }], [0.15, { beak: 0 }]), [0.3, { lid: 0.5 }]), [0.3, { lean: 0, ft: 0, gy: 0, lid: 0 }]) }, // a sip, then the head goes up to let it run down; pigeons alone need not
  // it leans to the light, lets one wing down and spread on the ground, ruffles, pants a little, eyes nearly shut
  sun: { w: 1.5, make: l => s([0.6, { sway: 0.1, puff: 0.06, sq: 0.05, ft: 0.12 }], [0.9, { drape: 1, fan: l.b.id === 'lyrebird' ? 0 : 0.8, sway: 0.15, puff: 0.1, sq: 0.09, lid: 0.55 }], ...times(3, [0.5, { beak: 0.3, sq: 0.1 }], [0.5, { beak: 0.12, sq: 0.075 }]), [pick(l, 0.4, 1.4), { lid: 0.86, beak: 0.2 }], [0.6, { drape: 0, fan: 0, beak: 0, lid: 0, sway: 0, sq: 0, puff: 0.05, ft: 0 }], ...ruffle(0.6)) },
  hunt: { w: 4, no: calm, make: l => hunt(l) },
  // on the spot, for the pleasure of its wings: up, held in the air, down
  flutter: { w: 2.5, make: l => { const h = big(l) ? 9 : 17; return s([0.24, { sq: 0.12, lean: 0.06 }], [0.42, { beats: 1, fly: 1, sq: -0.05, lift: h, rentre: 0.4, lean: -0.08 }], [0.8, { lift: h + 3 }], [0.4, { lift: 0, rentre: 0, lean: 0 }], [0.22, { beats: 0, fly: 0, flap: 0.3, sq: 0.09 }], [0.35, { sq: 0 }]) } },
  dance: { w: 1.2, no: b => b.vif < 1, make: () => s(...times(2, ...hop(6, { sway: 0.08, joie: 1 }), ...hop(6, { sway: -0.08 })), [0.3, { sway: 0 }], [0.3, { joie: 0 }]) },
}
/** A small fly comes by: it follows it with its eyes, gathers itself, leaps and shuts its beak on it. */
function hunt(l: Life): Step[] {
  const side = l.face ? 1 : -1
  return s([0.3, { bug: 1, turn: 0.2 }], [0.9, { rond: 1, sq: 0.03 }], [0.45, { lean: 0.16, sq: 0.1, gy: -0.4, shk: 0.22, tail: 0.12 }], [0.12, { shk: 0 }], [0.2, { hop: 15, by: l.free ? side * 20 : 0, lean: -0.06, tail: 0, wing: 0.7, beak: 0.9 }], [0.3, { beak: 0, snap: 1, wing: 0.2 }], [0.3, { wing: 0, rond: 0, joie: 1, ft: 0.16 }], ...times(2, [0.14, { beak: 0.35 }], [0.14, { beak: 0 }]), [0.3, { ft: 0, joie: 0 }])
}
/** What some birds are known for, beside what each already has of its own (its `sig`). */
const HABIT: Record<string, (l: Life) => Step[]> = {
  // owls and hawks cannot roll their eyes: the whole head slides from side to side, then up and round, to judge how far a thing is
  gauge: l => s([0.45, { rond: 1, turn: 0.75, sq: -0.05, lean: 0.06 }], [0.55, { fx: -6, dx: -3, ft: 0.05 }], [0.5, { fx: 7, dx: 3, ft: -0.05 }], [0.45, { fx: 0, dx: 0, fy: -5, sq: -0.09 }], [0.4, { fx: -5, fy: 0, ft: 0.16 }], [0.4, { fx: 0, fy: 5, ft: 0, sq: 0.04 }], [0.4, { fx: 5, fy: 0, ft: -0.16 }], [0.5, { fx: 0, fy: 0, ft: 0, sq: 0, dx: 0 }], [pick(l, 0.6, 1.2), { ft: 0.24 }], ...BLINK, [0.3, { rond: 0, ft: 0, lean: 0 }]),
  // it scrapes itself a hollow, sinks in, and throws the earth over its back
  dust: l => s([0.4, { lean: 0.3, sq: 0.05 }], ...times(2, [0.18, { lean: 0.42, etend: 0.8, dust: 2 }], [0.18, { lean: 0.32, etend: 0 }]), [0.45, { lean: 0, sq: 0.17, puff: 0.08, dy: 3, lid: 0.5, fan: 0.6 }], ...times(3, [0.55, { shk: 0.9, drape: 0.55, dust: 5 }], [0.35, { shk: 0.15, drape: 0.25, sway: 0.08 }], [0.1, { sway: -0.04 }]), [0.4, { shk: 0, drape: 0, sway: 0, sq: 0.03, dy: 0, lid: 0 }], [0.8, { shk: 1.2, puff: 0.1, sq: 0, dust: 6 }], [0.4, { shk: 0, puff: 0, fan: 0 }]),
  tumble: l => l.free ? s([0.05, { air: 1 }]) : phrase(l.b.sig), // ravens and keas play in the air for the sake of it
  clap: l => l.free ? s([0.05, { air: 2 }]) : phrase(l.b.sig), // the wood pigeon climbs, claps its wings and glides down
  soar: l => l.free ? s([0.05, { air: 3 }]) : phrase(l.b.sig), // larks sing on the wing, high over their field
  // wings held out and over its catch, tail spread, a look round for thieves, then it tears at it
  mantle: () => s([0.4, { lean: 0.2, gy: 1, rond: 1 }], [0.7, { drape: 1, fan: 0.9, lean: 0.24, puff: 0.07, sq: 0.06, turn: 0.2 }], [0.55, { turn: 1.3, ft: 0.06, gy: 0 }], [0.55, { turn: -0.2, ft: -0.04 }], ...times(2, [0.26, { lean: 0.5, beak: 0.5, gy: 1 }], [0.2, { beak: 0 }], [0.3, { lean: 0.26, ft: 0.18 }]), [0.5, { ft: 0, turn: 0.7 }], [0.6, { drape: 0, fan: 0, lean: 0, puff: 0, sq: 0, rond: 0, gy: 0, turn: 0 }], ...ruffle(0.4)),
  crestUp: () => s([0.6, { crest: 1.6, sq: -0.05, turn: 0.9 }], [0.3, { crest: 0.7 }], [0.3, { crest: 1.6 }], [0.8, { ft: 0.15 }], [0.5, { crest: 1, sq: 0, ft: 0 }]),
  // the lyrebird's display: the tail comes up, over, and falls as a silver veil before its eyes, trembling while it sings and steps
  shiver: () => s([0.4, { sq: 0.06, lean: 0.06 }], [0.9, { veil: 1, sq: 0, lean: 0.12, wing: 0.15, tail: 0.2 }], [1, { trem: 1, beak: 0.5 }], [0.3, { beak: 0.15 }], ...hop(4, { dx: -4 }), [0.7, { beak: 0.6 }], ...hop(4, { dx: 4 }), [0.7, { beak: 0.4 }], [0.35, { trem: 0, beak: 0, dx: 0 }], [0.9, { veil: 0, lean: 0, wing: 0, tail: 0 }], ...ruffle(0.4)),
}
const HABITS: Record<string, string[]> = {
  'tawny-owl': ['gauge'], 'eagle-owl': ['gauge', 'mantle'], 'scops-owl': ['gauge'], 'red-tailed-hawk': ['gauge', 'mantle'], 'golden-eagle': ['mantle'], 'bald-eagle': ['mantle'], kookaburra: ['gauge'], nightjar: ['clap'],
  skylark: ['soar', 'dust'], woodlark: ['soar', 'dust'], hoopoe: ['dust', 'crestUp'], wren: ['dust'], kea: ['tumble', 'tumble', 'dust'], raven: ['tumble'], magpie: ['tumble'], 'carrion-crow': ['tumble'], 'wood-pigeon': ['clap'], 'rock-dove': ['clap'], 'collared-dove': ['clap'], lyrebird: ['shiver'],
}
const WORKING: Record<string, Gesture> = { // while Claude works: it follows along, busy too
  read: { w: 5, make: () => s([0.4, { lean: 0.14, ft: -0.08, gy: 0.6 }], ...times(3, [0.34, { fx: -3, gx: -1 }], [0.3, { fx: -1, gx: 0 }], [0.3, { fx: 2, gx: 1 }], [0.2, { fx: -3, gx: -1, fy: 1 }]), ...BLINK, [0.4, { turn: 0.5 }]) },
  job: { w: 4, make: l => phrase(l.b.job) },
  peck: { ...GESTURES.peck!, w: 4 }, think: { w: 3, make: () => s([1, { ft: 0.26, turn: 0.4, gy: -1, gx: 0.6 }], [0.8, { ft: 0.18, gx: -0.6 }], ...BLINK, [0.4, { ft: -0.1, gy: 0, gx: 0 }]) },
  peer: { ...GESTURES.peer!, w: 3 }, tail: { ...GESTURES.tail!, w: 3 }, look: { ...GESTURES.look!, w: 2 }, own: { ...GESTURES.own!, w: 3 }, walk: { ...GESTURES.walk!, w: 3 }, shake: { ...GESTURES.shake!, w: 1 }, scratch: { ...GESTURES.scratch!, w: 1 },
}
const CALLING: Record<string, Gesture> = { // Claude waits for you: it wants you to look
  call: { w: 5, make: l => s([0.4, { turn: 1, sq: -0.05, crest: CREST.has(l.b.style) ? 1.4 : 1 }], ...times(2, [0.24, { beak: 0.85, wing: 0.25, ft: 0.08 }], [0.26, { beak: 0, wing: 0, ft: 0 }]), [0.9, {}], ...BLINK) },
  hops: { w: 3, no: calm, make: () => s([0.2, { turn: 0.9 }], ...hop(7), ...hop(9, { wing: 0.6 }), [0.9, { wing: 0, turn: 1 }], ...BLINK) },
  flaps: { w: 3, make: () => s([0.3, { turn: 0.9, sq: 0.06 }], [0.8, { beats: 1, fly: 1, sq: -0.05 }], [0.7, { beats: 0, fly: 0, flap: 0.3, sq: 0 }]) },
  wait: { w: 4, make: () => s([1.3, { turn: 0.95, ft: 0.2 }], ...BLINK, [0.9, { ft: -0.12 }]) },
}
const REACT: Record<string, (l: Life) => Step[]> = {
  sent: l => s([0.12, { joie: 1, turn: 0.4 }], ...hop(9, { wing: 0.5 }), [0.4, { wing: 0 }], [0.2, { joie: 0 }], ...(l.rnd() < 0.5 ? times(2, [0.17, { tail: 0.35 }], [0.2, { tail: 0 }]) : [])),
  done: l => l.rnd() < 0.5 ? s([0.25, { turn: 0.8, joie: 1 }], ...hop(10, { wing: 0.8 }), ...hop(7), [0.5, { wing: 0, puff: 0.05 }], [0.3, { joie: 0, puff: 0 }]) : s([0.2, { turn: 0.8, sq: 0.1 }], [0.9, { beats: 1, fly: 1, lift: 10, sq: -0.04, joie: 1 }], [0.35, { lift: 0 }], [0.5, { beats: 0, fly: 0, flap: 0.3 }], [0.3, { joie: 0 }]),
  error: () => s([0.14, { sq: 0.1, rond: 1 }], [0.7, { sq: -0.08, puff: 0.09, crest: 1.4, wing: 0.35, tail: 0.3, turn: 0.6 }], [0.6, { ft: 0.2, wing: 0, tail: 0 }], [0.6, { ft: -0.12, puff: 0 }], [0.2, { rond: 0 }], ...BLINK),
  read: () => WORKING.read!.make({} as Life), find: () => s([0.45, { lean: 0.2, turn: -0.2, gy: 0.5 }], [0.45, { turn: 1.2, ft: 0.12 }], [0.45, { turn: 0.1, ft: -0.1 }], [0.4, { turn: 0.9 }]),
  edit: () => s(...times(3, [0.2, { lean: 0.5, beak: 0.25 }], [0.2, { lean: 0.24, beak: 0 }]), [0.4, { lean: 0, ft: 0.18 }]),
  run: () => s(...times(3, [0.2, { sq: 0.06, une: 0.6, tail: 0.15 }], [0.2, { sq: 0, une: 0, tail: 0 }]), [0.4, { ft: 0.2 }]),
  web: () => GESTURES.sky!.make({} as Life), agent: () => s([0.3, { ft: 0.2, turn: 0.4 }], ...times(2, [0.2, { beak: 0.6, puff: 0.03 }], [0.2, { beak: 0, puff: 0 }]), [0.9, { ft: 0.26, turn: 1.1 }]),
  poke: l => s([0.1, { sq: 0.12 }], ...hop(9, { rond: 1, puff: 0.06, wing: 0.7, crest: CREST.has(l.b.style) ? 1.5 : 1.2 }), [0.5, { wing: 0, turn: 0.9 }], ...BLINK, [0.2, { rond: 0, puff: 0, crest: 1 }], ...ruffle(0.4)),
  huff: () => s([0.4, { puff: 0.12, lid: 0.5, turn: 0.2 }], [0.7, { shk: 1.1 }], [0.6, { shk: 0, turn: 1, lid: 0.35 }], [0.5, { turn: -0.2, puff: 0.03 }], [0.3, { lid: 0, puff: 0, turn: 0 }]),
  tidy: () => s([0.3, { wing: 0.3, sq: 0.03 }], [0.25, { wing: 0, sq: 0 }], ...ruffle(0.35), [0.5, { turn: 0.8 }], ...BLINK),
  love: () => s([1.4, { joie: 1, puff: 0.09, ft: 0.14, sq: 0.03, sway: 0.05 }], [0.4, { joie: 0, puff: 0.02, ft: 0, sway: 0 }]),
  slim: () => s([0.3, { puff: 0.12, sq: 0.06 }], [0.9, { shk: 1.2, dust: 3 }], [0.4, { shk: 0, puff: 0, sq: -0.06, rond: 1 }], [0.8, { turn: 1.2, sq: 0 }], [0.3, { rond: 0 }]), // the conversation was summed up: lighter all at once
  yum: () => s([0.14, { lean: 0.6, beak: 0.6, gy: 1 }], [0.14, { beak: 0, eat: 1 }], [0.4, { lean: 0, ft: 0.28, gy: 0 }], ...times(2, [0.14, { beak: 0.4 }], [0.14, { beak: 0 }]), [0.7, { ft: 0, joie: 1, puff: 0.05 }], [0.3, { joie: 0, puff: 0 }]),
  build: () => s([0.35, { lean: 0.42, gy: 1 }], [0.2, { drop: 1, beak: 0.5 }], ...times(3, [0.17, { lean: 0.5, sway: 0.05, beak: 0 }], [0.17, { lean: 0.36, sway: -0.05 }]), [0.4, { lean: 0, sway: 0, gy: 0, ft: 0.16 }], [0.6, { ft: 0, turn: 0.8 }]),
  feed: () => s([0.35, { lean: 0.5, gy: 1 }], ...times(2, [0.2, { beak: 0.5 }], [0.2, { beak: 0 }]), [0.4, { lean: 0, gy: 0 }]),
  nap: () => [],
}
const phrase = (P: Phrase): Step[] => P.map(([d, o]) => { // the birds' own movements were written fast: they take the time to be seen
  const k = { ...o } as Record<string, number>
  if ('wing' in k) { if (k.wing > 0.9) { k.fly = 1; k.flap = (k.wing - 0.5) * 1.1; k.wing = 0 } else if (k.wing < 0) { k.fly = 1; k.flap = -0.7; k.wing = 0 } else k.fly = 0 }
  return [Math.max(d / 15, 0.13), k]
})
/** Which way there is room: a few steps along the box, or along the line it stands on. */
function stroll(l: Life): Step[] {
  const [a, z] = room(l), far = (a + z) / 2 - l.x, side = l.x < a + 40 ? 1 : l.x > z - 40 ? -1 : l.rnd() < (far > 0 ? 0.62 : 0.38) ? 1 : -1, n = 2 + (l.rnd() * 6 | 0)
  if (WALKS.has(l.b.id)) return s([0.2, { flip: side > 0 ? 1 : 0 }], [n * 0.42, { marche: 1, go: side * 26 }], [0.25, { marche: 0, go: 0, fx: 0, sway: 0 }], [0.8, { ft: 0.2 }], ...BLINK, [0.2, { ft: 0 }])
  return s([0.2, { flip: side > 0 ? 1 : 0 }], ...Array.from({ length: n }, () => [0.4, { hop: 5, by: side * 9 }] as Step), [0.9, { ft: 0.2 }], ...BLINK, [0.2, { ft: 0 }])
}
/** From where to where it may go on foot. */
const room = (l: Life): [number, number] => {
  const g = l.on && under(l)
  return g ? [g.x0 + 10, g.x1 - 10] : [l.edge + 26, l.nest === null ? l.W - l.edge - 22 : l.nest - 20 * l.k / 0.42]
}
const under = (l: Life): Ledge | undefined => l.ledges.find(g => Math.abs(g.y - l.floor) < 5 && l.x > g.x0 - 4 && l.x < g.x1 + 4)

/** It sings this take, `t` seconds in. */
export function sings(l: Life, e: string, t: number, dur: number) { l.song = { e, t, dur }; if (l.rnd() < 0.3) sign(l, 'note') }

export function born(b: Bird, k: number, W: number, H: number, home: number, free: boolean, rnd = Math.random, edge = 0): Life {
  const p = { ...FULL_REST, tail: b.q }, v = Object.fromEntries(Object.keys(FULL_REST).map(n => [n, 0]))
  return {
    b, k, W, H, home, free, mode: 'perch', x: home, y: 0, vx: 0, vy: 0, face: 0, floor: 0, far: 0, p, v, to: { ...p }, lift: 0, jump: 0, go: 0,
    q: [], left: 0, doing: '', rest: 0.6 + rnd(), last: [], mood: 'idle', t: rnd() * 10, m: 0, blink: 1 + rnd() * 3, glance: 0, hx: 0, hy: 0, near: 0, pet: 0, petT: 0,
    keys: 0, keyT: 9, heat: 0, n: 0, beats: false, turnT: 0, held: 0, hits: 0, grip: [0, 0], hand: [0, 0], track: [], swing: 0, swingV: 0, spin: 0, spinV: 0, stay: 0, crouch: 0, grump: 0, trip: 20 + rnd() * 30, edge, quiet: 0,
    song: null, voice: 0, vim: 1, full: 0, rnd, path: [], land: { x: home, y: 0 }, trick: null, carry: '', ledges: [], on: false,
    trips: 1, bits: [], signs: true, signT: -99, seed: null, bug: null, nest: null, news: [],
  }
}

const NAP = 720 // seconds alone before it naps
const calmDown = (l: Life) => { Object.assign(l.to, FULL_REST, { tail: l.b.q, flip: l.face }); for (const k of SNAP) l.p[k] = 0; l.go = 0; l.beats = false; l.bug = null }
export function play(l: Life, name: string, q: Step[]) { calmDown(l); l.q = q.slice(); l.left = 0; l.doing = name }
export function react(l: Life, what: string) {
  l.quiet = 0
  if (what === 'love') sign(l, 'heart')
  if (what === 'error' || what === 'poke') sign(l, 'bang')
  if (l.mode !== 'perch' || !REACT[what]) return
  if (!['poke', 'done', 'error', 'sent', 'slim', 'love'].includes(what) && l.doing.startsWith('!')) return
  play(l, `!${what}`, REACT[what]!(l))
}
/** A small sign over its head: seldom, and never two at once. */
export function sign(l: Life, k: string, n = k === 'note' ? 2 : k === 'zed' ? 3 : 1) {
  if (!l.signs || l.t - l.signT < (k === 'heart' ? 3 : k === 'bang' ? 40 : 30) || l.mode === 'away') return
  l.signT = l.t
  for (let i = 0; i < n; i++) l.bits.push({ k, x: l.x + (l.face ? 14 : -14) * l.k / 0.42 + i * 3, y: l.y + 88 * l.k, vx: (l.face ? 5 : -5) + i * 3, vy: 15, t: -i * 0.55, for: 1.9, w: l.rnd() * 6 })
}
const puffs = (l: Life, k: string, n: number) => { for (let i = 0; i < n && l.bits.length < 22; i++) l.bits.push({ k, x: l.x + pick(l, -20, 20) * l.k / 0.42, y: l.y + pick(l, 0, 5), vx: pick(l, -34, 34), vy: pick(l, 26, 74), t: 0, for: pick(l, 0.5, 0.9), w: l.rnd() * 6 }) }

/** You type: it follows the keys. `back`: a key that takes text away. */
export function typed(l: Life, n: number, back: boolean) {
  l.heat = Math.min(12, l.heat + n); l.keys += n; l.quiet = 0
  if (l.mode !== 'perch') { l.keyT = 0; return }
  const first = l.keyT > 2.5
  l.keyT = 0
  if (first || !l.doing.startsWith('!')) { if (l.doing !== 'typing') { play(l, 'typing', []); l.rest = 1e3 } if (first) l.v.sq = -1.2 }
  l.v.fy += 16; l.v.sq += 0.3; l.v.tail += (l.keys % 2 ? 1 : -1) * 0.9 // each key: a small nod
  if (l.keys % 5 === 0) l.to.fx = pick(l, -3, 1)
  if (back) l.v.ft += 2.6
}

// ---------- in your hand ----------
/** As high as its feet may go: the app cuts whatever is drawn above the region, so its head must stay under the edge. */
export const roof = (l: Life) => Math.max(12, l.H - 66 * (1 - 0.4 * l.far) * l.k / 0.42)
const MID = 43 // from its feet to the middle it turns about, in drawing units
export function grab(l: Life, px: number, py: number) {
  l.y += (l.p.lift ?? 0) * l.k; l.p.lift = l.v.lift = l.to.lift = 0
  l.mode = 'held'; l.held = 0; l.far = 0; l.on = false; l.trick = null; l.path = []
  l.grip = [px - l.x, py - l.y - MID * l.k]; l.hand = [px, py]; l.track = [[l.t, px, py]]; l.q = []; l.doing = ''; l.jump = 0; l.air = 0; l.crouch = 0; l.spin = 0
  l.swing = l.p.roll * (l.face ? -1 : 1); l.swingV = 0; l.hv = [0, 0]; l.ha = [px, py]
  calmDown(l); l.p.rond = 1; l.to.pend = 1; l.v.sq = -1.4
}
export function drag(l: Life, px: number, py: number) { l.hand = [px, py]; l.track.push([l.t, px, py]); if (l.track.length > 10) l.track.shift(); hang(l) }
/** Under your fingers, exactly: whatever else is late, this never is. */
function hang(l: Life) {
  const R = 17 * l.k / 0.42, e = Math.min(1, l.held / 0.22), g = 1 - (1 - e) ** 3, ox = l.grip[0] * (1 - g) + Math.sin(l.swing) * R * g, oy = l.grip[1] * (1 - g) + Math.cos(l.swing) * R * g
  l.x = l.hand[0] - ox; l.y = Math.min(roof(l), l.hand[1] - oy - MID * l.k)
}
export function release(l: Life) {
  if (l.mode !== 'held') return
  const T = l.track.filter(a => l.t - a[0]! < 0.1), a = T[0], z = l.track[l.track.length - 1]!, d = a ? Math.max(0.016, l.t - a[0]!) : 1
  l.vx = a ? Math.max(-1700, Math.min(1700, (z[1]! - a[1]!) / d)) : 0; l.vy = a ? Math.max(-1200, Math.min(1500, (z[2]! - a[2]!) / d)) : 0
  const speed = Math.hypot(l.vx, l.vy)
  calmDown(l); l.hits = 0; l.m = 0; l.floor = 0
  if (speed < 170) { // let go gently: it goes down under your hand, and lives there from now on
    l.home = Math.max(l.edge + 30, Math.min(l.W - l.edge - 26, l.x))
    if (l.y < 12 && onBox(l)) { l.y = Math.max(0, l.y); l.p.roll *= 0.4; perch(l, 'set') } else flyTo(l, [], l.home, 0)
    return
  }
  l.p.rond = 1; l.mode = 'thrown'; l.spin = l.p.roll; l.spinV = Math.max(-12, Math.min(12, l.vx * 0.011)); l.stay = 0.5 + l.rnd() * 0.6; l.grump = Math.min(2, speed / 800)
}
/** Over the message box, and not over the empty margins beside it. */
const onBox = (l: Life) => l.x > l.edge + 14 && l.x < l.W - l.edge - 10

// ---------- in the air ----------
/** Takes off, passes by these places, and lands at `x`, on what is `y` high. */
export function flyTo(l: Life, path: Stop[], x: number, y = 0) {
  if (l.mode === 'perch') { l.y = l.floor + (l.p.lift ?? 0) * l.k; l.vy = Math.max(l.vy, 150); l.vx = Math.sign((path[0]?.x ?? x) - l.x) * 60; l.v.sq = -2.2 }
  const y0 = l.y, lift = l.p.lift; l.p.lift = l.v.lift = 0
  calmDown(l); l.mode = 'fly'; l.m = 0; l.q = []; l.doing = ''; l.on = false; l.air = 0; l.crouch = 0; l.trick = null
  const dir = Math.sign(x - (path[path.length - 1]?.x ?? l.x)) || 1, D = Math.abs(x - (path[path.length - 1]?.x ?? l.x))
  // it comes in from a little above and behind, then lets itself down
  l.path = [...path, ...(D > 90 ? [{ x: x - dir * 46, y: y + 44, v: 210 }] : [])]
  l.land = { x, y }; l.to.fly = 1; l.to.rentre = 1; l.to.pend = 0; void y0; void lift
}
const out = (l: Life, side: number) => side > 0 ? l.W + 46 : -46
/** A bird just chosen, or a new session: it comes from afar, small at first, over the chat. */
export function arrive(l: Life) {
  const side = l.home > l.W / 2 ? -1 : 1
  l.x = side > 0 ? l.W * 0.97 : l.W * 0.03; l.far = 1; l.y = Math.min(l.H * 0.92, roof(l)); l.vx = -side * 120; l.vy = -10; l.mode = 'fly'
  l.face = l.p.flip = l.to.flip = side > 0 ? 0 : 1; l.p.fly = 1; l.p.rentre = 1
  flyTo(l, [{ x: l.W * (side > 0 ? 0.7 : 0.3), y: l.H * 0.56, v: 190, far: 0.62 }, { x: l.W * 0.5, y: l.H * 0.34, v: 250, far: 0.2 }, { x: l.home + side * 90, y: l.H * 0.52, v: 260, far: 0 }], l.home, 0)
}
/** Somewhere to land: along the box, or, when a line of the chat stands free, on top of it. */
function spot(l: Life): [number, number] {
  const g = l.ledges.filter(q => q.x1 - q.x0 > 50 && q.y > 46 && q.y < l.H - 52 * l.k / 0.42)
  if (g.length && l.rnd() < 0.5) { const q = g[l.rnd() * g.length | 0]!; return [pick(l, q.x0 + 18, Math.min(q.x1 - 18, q.x0 + 340)), q.y] }
  const a = l.edge + 34, z = l.W - l.edge - 30
  let x = pick(l, a, z); if (Math.abs(x - l.x) < 90) x = l.x > (a + z) / 2 ? pick(l, a, l.x - 60) : pick(l, l.x + 60, z)
  if (l.nest !== null && Math.abs(x - l.nest) < 44) x = l.nest - 60
  return [Math.max(a, Math.min(z, x)), 0]
}
/** A flight of its own: across the chat, up onto a line, or right out of sight for a while. */
export function outing(l: Life, kind = l.rnd()) {
  if (l.mode !== 'perch' || !l.free) return
  const [x, y] = l.on ? [l.home, 0] : spot(l), H = l.H, side = x < l.x ? -1 : 1
  if (kind < 0.55) flyTo(l, [{ x: (l.x + x) / 2, y: Math.max(y + 30, H * pick(l, 0.45, 0.85)) }], x, y)
  else if (kind < 0.8) { const c = side > 0 ? l.W * 0.06 : l.W * 0.94; flyTo(l, [{ x: c, y: H * 0.78, v: big(l) ? 260 : 330 }, { x: l.W / 2, y: H * pick(l, 0.5, 0.9), far: pick(l, 0, 0.5) }, ...(TUMBLER.has(l.b.id) ? [{ x: l.W * 0.55, y: H * 0.7, trick: 'roll' }] : [])], x, y) }
  else gone(l, x, y)
  if (y === 0) l.home = x
}
const TUMBLER = new Set(['raven', 'kea', 'magpie', 'carrion-crow', 'rock-dove'])
/** Out of the picture and back, with something in its beak or not. */
export function gone(l: Life, x: number, y: number, carry = '') {
  const side = l.x > l.W / 2 ? 1 : -1, back = l.rnd() < 0.5 ? side : -side
  flyTo(l, [{ x: l.x + side * 60, y: l.H * 0.5 }, { x: out(l, side), y: l.H * pick(l, 0.55, 0.8), wait: pick(l, 2.4, 4.6), carry }, { x: out(l, back), y: l.H * pick(l, 0.5, 0.85), v: 1e5 }, { x: l.W / 2 + back * l.W * 0.22, y: l.H * 0.5 }], x, y)
}
/** For the nest: it goes to look for a twig and lays it down. */
export function twig(l: Life) { if (l.nest === null || !l.free) return; gone(l, l.nest - 30 * l.k / 0.42, 0, 'twig'); l.home = l.land.x }
/** What some do in the air: roll over, clap their wings, sing on the way up. */
function stunt(l: Life, n: number) {
  const H = l.H, x = l.x, d = x > l.W / 2 ? -1 : 1, a = l.edge + 40, z = l.W - l.edge - 36, at = (v: number) => Math.max(a, Math.min(z, v))
  if (n === 1) flyTo(l, [{ x: x + d * 90, y: H * 0.62 }, { x: x + d * 170, y: H * 0.72, trick: 'roll' }, { x: x + d * 300, y: H * 0.5 }, { x: x + d * 330, y: H * 0.66 }, { x: x + d * 230, y: H * 0.7, trick: 'roll' }, { x: x + d * 120, y: H * 0.4 }], at(x))
  else if (n === 2) flyTo(l, [{ x: x + d * 60, y: H * 0.45, v: 230 }, { x: x + d * 120, y: H * 0.86, v: 230, trick: 'clap' }, { x: x + d * 250, y: H * 0.52, v: 200, trick: 'glide' }], at(x + d * 330))
  else flyTo(l, [{ x: x + d * 24, y: H * 0.5, v: 120, trick: 'sing' }, { x: x - d * 20, y: H * 0.86, v: 90, trick: 'sing' }, { x: x + d * 26, y: H * 0.88, v: 45, trick: 'sing' }, { x: x - d * 6, y: H * 0.84, v: 45, trick: 'sing' }, { x: x + d * 10, y: H * 0.36, v: 130, trick: 'glide' }], at(x + d * 14))
  l.home = l.land.x
}

function choose(l: Life) {
  const set = l.mood === 'work' ? WORKING : l.mood === 'call' ? CALLING : GESTURES
  let sum = 0; const list: [string, number][] = []
  for (const [n, g] of Object.entries(set)) { if (g.no?.(l.b) || l.last.includes(n)) continue; sum += g.w; list.push([n, g.w]) }
  let r = l.rnd() * sum; const n = (list.find(([, w]) => (r -= w) <= 0) ?? list[0] ?? ['own', 1])[0]
  l.last.push(n); while (l.last.length > (set === GESTURES ? 8 : 3)) l.last.shift()
  play(l, n, (set[n] ?? GESTURES.own!).make(l))
}

/** One more picture is drawn: whatever beats or shakes goes on by one. */
export const beat = (l: Life) => { l.n++ }

/** `dt` seconds go by, in small steps: when the machine is slow it misses pictures, it never slows down. */
export function live(l: Life, dt: number) { for (let left = Math.min(dt, 0.4); left > 0; left -= 0.04) tick(l, Math.min(left, 0.04)) }
function tick(l: Life, dt: number) {
  l.t += dt; l.m += dt; l.keyT += dt; l.heat = Math.max(0, l.heat - dt * 5); l.near = Math.max(0, l.near - dt)
  const { p, v, to } = l
  for (const q of l.bits) { q.t += dt; if (q.t > 0) { q.x += q.vx * dt; q.y += q.vy * dt; if (q.k === 'dust' || q.k === 'crumb') { q.vy -= 190 * dt; if (q.y < l.floor) { q.y = l.floor; q.vy = 0; q.vx *= 0.8 } } else q.vx *= 1 - dt * 0.8 } }
  if (l.bits.some(q => q.t > q.for)) l.bits = l.bits.filter(q => q.t <= q.for)
  if (l.song) { // the beak follows the recording itself: open on a note, shut between two
    const S = l.song, at = S.t / S.dur * S.e.length | 0; S.t += dt
    if (at >= S.e.length) l.song = null
    const n = l.song && at >= 0 ? Number(S.e[at]) / 9 : 0
    l.voice += (n - l.voice) * Math.min(1, dt * (n > l.voice ? 45 : 26))
  } else if (l.voice) l.voice = l.voice < 0.02 ? 0 : l.voice * Math.exp(-dt * 14)
  seedling(l, dt)
  if (l.mode === 'perch') perched(l, dt)
  else if (l.mode === 'held') held(l, dt)
  else if (l.mode === 'thrown') thrown(l, dt)
  else if (l.mode === 'down') stunned(l, dt)
  else if (l.mode === 'fly') flying(l, dt)
  else if ((l.gone -= dt) <= 0) { l.mode = 'fly'; const n = l.path.shift()!; l.x = n.x; l.y = n.y; l.vx = -Math.sign(n.x) * 0 + (n.x < 0 ? 200 : -200); l.vy = 0; l.face = p.flip = to.flip = l.vx > 0 ? 1 : 0; l.m = 0.6 }

  if ((l.blink -= dt) <= 0) { l.blink = l.rnd() < 0.18 ? 0.26 : pick(l, 1.8, 5.5); l.shut = 0.15 }
  l.shut = Math.max(0, (l.shut ?? 0) - dt)
  // it turns round through the front, not in one picture
  if (l.face !== p.flip || l.turnT > 0) { l.turnT += dt / 0.2; if (l.turnT >= 0.5) p.flip = to.flip = l.face; if (l.turnT >= 1) l.turnT = 0 }
  to.meche = Math.max(-1, Math.min(1, -(Math.abs(l.vx) * 0.0014) - v.ft * 0.05 - v.lift * 0.002)); if (l.mode === 'perch') { l.vx = 0; l.vy = 0 }
  const over = l.air ? 'lift' : ''
  for (const n in SPRING) { // the springs, in small steps so they never blow up
    if (n === over) continue
    const [w, z] = SPRING[n]!; let a = p[n]!, b = v[n]!; const e = to[n]!, h = dt / 3
    if (a === e && Math.abs(b) < 1e-4) continue
    for (let i = 0; i < 3; i++) { b += (w * w * (e - a) - 2 * z * w * b) * h; a += b * h }
    p[n] = a; v[n] = b
  }
}

/** Walking: as many steps as the ground asks for, so that no foot slides; a pigeon keeps its head where it is, then throws it forward. */
export function stepping(l: Life, ahead: number, dt: number) {
  const { p, v, to } = l, turn = 2 * Math.PI, pace = Math.min(34, Math.max(6, Math.abs(ahead) * turn * STANCE / (2 * STRIDE * l.k)))
  p.pas = (((p.pas + (ahead < 0 ? -1 : 1) * pace * dt) % turn) + turn) % turn
  if (l.b.style === 'pigeon' || BOBS.has(l.b.id)) { const q = (p.pas / Math.PI) % 1; p.fx = to.fx = q < 0.68 ? -4.5 + 9 * q / 0.68 : 4.5 - 9 * (q - 0.68) / 0.32; v.fx = 0 } else to.fx = Math.sin(p.pas * 2) * 1.4
  if (l.b.style === 'pigeon' || WADDLES.has(l.b.id)) to.sway = Math.sin(p.pas) * 0.07
}
function perched(l: Life, dt: number) {
  const { p, v, to } = l
  if (l.on && !under(l)) { l.on = false; l.v.sq = -2; flyTo(l, [], l.home, 0); return } // the line it stood on has gone: off it goes
  l.y = l.floor
  // Nobody typed, pointed or worked for twelve minutes: a nap of a minute or two, then it is up again.
  l.quiet = l.mood === 'idle' && l.near <= 0 ? l.quiet + dt : 0
  const naps = l.quiet > NAP && (l.quiet - NAP) % 420 < 90
  if (naps) { if (l.doing !== 'sleep') { play(l, 'sleep', []); l.signT = -99; sign(l, 'zed'); Object.assign(to, { lid: 1, puff: 0.1, fy: 3, ft: -0.12, crest: 0.8, turn: calm(l.b) ? 0 : 1.2 }) } to.puff = 0.1 + 0.03 * Math.sin(l.t * 1.7); to.sq = 0.012 * Math.sin(l.t * 1.7) }
  else if (l.doing === 'sleep') play(l, '!wake', GESTURES.yawn!.make(l))
  else if (l.mood === 'sing' && l.doing !== 'sing' && !l.doing.startsWith('!')) play(l, 'sing', phrase(l.b.song))
  if (l.doing === 'typing' && l.keyT < 1.6) { // eyes on the text, leaning in when it goes fast
    const f = Math.min(1, l.heat / 7); l.face = 0
    Object.assign(to, { lean: 0.12 + 0.1 * f, ft: -0.13, gy: 1, gx: -0.7, turn: -0.15, puff: 0.02 * f, tail: l.b.q + 0.1 * f, rond: 0 })
    if (f > 0.9) { to.sway = 0.05 * Math.sin(l.t * 9); p.joie = l.keys % 40 > 30 ? 1 : 0 } else to.sway = 0
  } else if (l.doing === 'typing') play(l, 'after', s([1, { turn: 0.9, ft: 0.14 }], ...BLINK, [0.3, {}]))
  l.left -= dt
  while (l.left <= 0 && l.q.length && l.crouch <= 0) {
    const [d, o] = l.q.shift()!; l.left += d
    for (const n in o) {
      const x = o[n]!
      if (n === 'hop') { l.crouch = 0.09; to.sq = 0.12; l.jump = x; l.go = 0; l.hopBy = o.by ?? 0; l.hopFlip = o.flip }
      else if (n === 'by') continue
      else if (n === 'go') l.go = x
      else if (n === 'beats') { l.beats = !!x; if (x) l.n = big(l) ? 2 : 1 }
      else if (n === 'tail') to.tail = l.b.q + x
      else if (n === 'flip') { if (o.hop === undefined) l.face = x }
      else if (n === 'dust') puffs(l, 'dust', x)
      else if (n === 'bug') { const f = l.face ? 1 : -1; l.bug = { x: f * 62, y: 58, t: 0 } }
      else if (n === 'snap') { if (l.bug) { l.bug = null; puffs(l, 'crumb', 2) } }
      else if (n === 'air') { stunt(l, x); return }
      else if (n === 'drop') { l.carry = ''; l.news.push('twig') }
      else if (n === 'eat') { if (l.seed) { l.seed = null; l.news.push('fed'); puffs(l, 'crumb', 4); l.signT = Math.min(l.signT, l.t - 20); if (l.rnd() < 0.4) { l.signT = -99; sign(l, 'heart') } } }
      else { to[n] = x; if (SNAP.includes(n)) p[n] = x }
    }
  }
  if (l.bug) { // it goes round in small loops, nearer and nearer, and the eyes go with it
    const g = l.bug, f = l.face ? 1 : -1, k = l.k / 0.42, a = Math.min(1, g.t / 1.4); g.t += dt
    g.x = f * (62 - 36 * a + 7 * Math.sin(g.t * 6.1) * (1 - a * 0.7)) * k; g.y = (58 - 22 * a + 6 * Math.cos(g.t * 7.7) * (1 - a * 0.7)) * k
    to.ft = Math.max(-0.2, Math.min(0.3, (g.y / k - 26) / 90)); to.gy = -Math.max(-1, Math.min(1, (g.y / k - 24) / 20)); to.fx = -1.5; to.gx = -1
  }
  if (l.crouch > 0) { l.crouch -= dt; if (l.crouch <= 0) { v.lift = Math.sqrt(2 * 560 * l.jump); l.air = 1; to.sq = -0.05; v.sq = -1.2; if (l.jump > 6) to.wing = Math.max(to.wing, 0.3); l.hopT = 2 * v.lift / 560; if (l.hopFlip !== undefined) { l.face = l.hopFlip; l.hopFlip = undefined } } }
  if (l.air) { // a real hop: up, a turn at the top, down
    v.lift -= 560 * dt; p.lift += v.lift * dt
    if (l.hopBy) l.x += l.hopBy * (l.k / 0.42) * dt / l.hopT
    if (p.lift <= 0) { p.lift = 0; v.lift = 0; to.lift = 0; l.air = 0; l.hopBy = 0; to.sq = 0; v.sq = 1.5; v.tail += 1.8; v.meche += 4; if (to.wing <= 0.31) to.wing = 0; v.fy += 16 }
  }
  if (l.go) { l.x += l.go * dt; if (to.marche) stepping(l, l.go * (l.face ? 1 : -1), dt) }
  const [a, z] = room(l); l.x = Math.max(a, Math.min(z, l.x))
  if (!l.q.length && l.left <= 0 && !naps && l.doing !== 'typing') {
    if (l.doing) { l.doing = ''; calmDown(l); l.rest = l.mood === 'sing' ? 0.1 : l.mood === 'call' ? pick(l, 0.5, 1.5) : l.b.vif > 1 ? pick(l, 0.4, 2.2) : pick(l, 0.8, l.b.vif ? 3.4 : 4.6); if (l.mood === 'idle') l.rest *= l.vim }
    l.rest -= dt
    if (l.near > 0) { to.gx = Math.max(-1, Math.min(1, l.hx / 40)); to.gy = Math.max(-1, Math.min(1, -l.hy / 40)); to.turn = l.hx > 10 ? 1.2 : l.hx < -30 ? -0.2 : 0.6; to.ft = Math.max(-0.2, Math.min(0.3, l.hy / 160)) }
    else if ((l.glance -= dt) <= 0) { l.glance = pick(l, 0.8, 3); to.turn = pick(l, -0.25, 0.6); to.ft = pick(l, -0.06, 0.12); to.gx = pick(l, -1, 1); to.gy = pick(l, -0.4, 0.4) }
    if (l.rest <= 0) choose(l)
  }
  // wings are for flying: every half minute or so, never under your typing nor while it has something to say
  if (l.free && l.keyT > 5 && l.near <= 0 && !l.seed && (l.mood === 'idle' || l.mood === 'work') && !l.doing.startsWith('!') && !naps && !l.song && (l.trip -= dt * l.trips) < 0) { l.trip = l.on ? 9 + l.rnd() * 9 : 22 + l.rnd() * 40; outing(l) }
}

function held(l: Life, dt: number) { // hanging from your fingers: it swings, struggles, then gets used to it
  const { p, v, to } = l, K = 1 - Math.exp(-dt * 22)
  l.held += dt
  const hvx = (l.hand[0] - l.ha[0]) / dt, hvy = (l.hand[1] - l.ha[1]) / dt, was = l.hv[0]; l.ha = [...l.hand]
  l.hv[0] += (hvx - l.hv[0]) * K; l.hv[1] += (hvy - l.hv[1]) * K; l.vx = l.hv[0]; l.vy = l.hv[1]
  const push = Math.max(-9000, Math.min(9000, (l.hv[0] - was) / dt))
  for (let i = 0, h = dt / 3; i < 3; i++) { l.swingV += (-74 * Math.sin(l.swing) - 4.2 * l.swingV + push * 0.021) * h; l.swing += l.swingV * h }
  if (Math.abs(l.swing) > 1.25) { l.swing = 1.25 * Math.sign(l.swing); l.swingV *= -0.3 }
  hang(l)
  p.roll = to.roll = l.swing * (p.flip > 0.5 ? -1 : 1); v.roll = 0; p.balance = Math.max(-1, Math.min(1, -l.swingV * 0.16))
  const fast = Math.hypot(l.vx, l.vy), panic = l.held < 1.3 || (l.held % 5.2) < 0.7 || fast > 900
  p.rond = panic ? 1 : 0; to.pend = 1; to.turn = 0.7 + 0.35 * Math.sin(l.t * 1.1); to.gy = -0.8; to.sq = -0.04; to.beak = panic && (l.held % 0.9) < 0.35 ? 0.7 : 0; to.tail = l.b.q - 0.1
  l.beats = panic; to.fly = panic ? 1 : 0; if (!panic) { to.flap = 0.2; to.lid = l.held > 7 ? 0.4 : 0; if (l.held > 9 && fast < 40) p.joie = 1; else p.joie = 0 } else p.joie = 0
}

function thrown(l: Life, dt: number) {
  const { p, v, to } = l
  l.vy -= 1350 * dt; l.vx *= 1 - dt * 0.25; l.x += l.vx * dt; l.y += l.vy * dt; if (l.y > roof(l)) { l.y = roof(l); l.vy = Math.min(0, -l.vy * 0.25) } l.spin += l.spinV * dt; p.roll = to.roll = l.spin; v.roll = 0
  to.pend = 0; to.rentre = 1; to.fly = 0.7; l.beats = true; to.beak = 0.7; to.tail = l.b.q - 0.2
  if (l.x < -40 || l.x > l.W + 40) { // right out of the picture: it comes back by itself, ruffled
    const side = l.x < 0 ? -1 : 1; upright(l); p.roll = 0
    flyTo(l, [], l.home, 0); l.path = [{ x: out(l, side), y: l.H * 0.6, v: 1e5 }, { x: l.W / 2 + side * l.W * 0.25, y: l.H * 0.62 }, ...l.path]; l.mode = 'away'; l.gone = 0.9 + l.rnd()
  } else if (!onBox(l) && l.y < 70 && l.vy < 0) { upright(l); flyTo(l, [{ x: l.x < l.W / 2 ? l.edge + 70 : l.W - l.edge - 70, y: 90 }], l.home = l.x < l.W / 2 ? l.edge + 120 : l.W - l.edge - 110); p.rond = 1 } // nothing to land on there
  else if (l.y <= 0) {
    l.y = 0; l.hits++; v.sq += 1.8; l.spinV *= -0.5; puffs(l, 'dust', 3)
    if (Math.abs(l.vy) < 260) { l.mode = 'down'; l.m = 0; l.vy = 0; p.roll -= Math.round(l.spin / (2 * Math.PI)) * 2 * Math.PI; l.spin = 0; to.roll = 0; to.rentre = 0; to.fly = 0; l.beats = false; to.beak = 0; to.tail = l.b.q; l.stay = 0.8 + l.grump * 0.6 }
    else { l.vy = -l.vy * 0.42; l.vx *= 0.6; v.sq = 2 }
  } else if (l.m > l.stay && l.y > 40 && l.hits < 2) { // it catches itself in the air and makes a round of it
    upright(l); const d = l.vx > 0 ? 1 : -1, x = Math.max(l.edge + 60, Math.min(l.W - l.edge - 60, l.x + d * 120)); const f = [l.vx * 0.6, Math.max(l.vy, -120)]
    l.home = Math.max(l.edge + 34, Math.min(l.W - l.edge - 30, l.x - d * 60)); flyTo(l, [{ x, y: l.H * 0.72 }], l.home); l.vx = f[0]; l.vy = f[1]; p.rond = 1
  }
}
function stunned(l: Life, dt: number) { // on the box, stunned: it wobbles, shakes itself, gets up
  const { p, to } = l, n = l.stay
  l.vx *= Math.exp(-dt * 6); l.x = Math.max(l.edge + 24, Math.min(l.W - l.edge - 20, l.x + l.vx * dt)); p.rond = 0; l.y = l.floor = 0
  if (l.m < n) { to.sway = 0.12 * Math.sin(l.m * 7) * (1 - l.m / n); to.ft = 0.18 * Math.sin(l.m * 5.5); to.lid = 0.45; to.gx = Math.cos(l.m * 8); to.gy = Math.sin(l.m * 8); to.sq = 0.06 }
  else { l.home = l.x; perch(l, l.grump > 1 ? 'huff' : 'tidy') }
}

function flying(l: Life, dt: number) {
  const { p, v, to } = l, B = big(l), n = l.path[0], top = B ? 290 : 350, k = l.k / 0.42
  if (n) { // towards the next place, in curves: the speed turns little by little
    const dx = n.x - l.x, dy = Math.min(n.y, roof(l) - 6) - l.y, d = Math.hypot(dx, dy) || 1, sp = Math.min(1e3, n.v ?? top) * (1 - 0.45 * l.far)
    if (d < (n.wait ? 26 : Math.max(24, sp * 0.13))) {
      if (n.wait) { l.mode = 'away'; l.gone = n.wait; l.carry = n.carry ?? ''; l.path.shift(); l.seenOff = true; return }
      if (n.trick && n.trick !== l.trick?.k) l.trick = { k: n.trick, t: 0, d: n.trick === 'roll' ? 1.05 : n.trick === 'clap' ? 0.7 : 1 }
      l.path.shift()
    }
    const e = Math.min(1, dt * (l.path.length < 2 ? 5 : 3.6)); l.vx += (dx / d * sp - l.vx) * e; l.vy += (dy / d * sp - l.vy) * e
    l.far += ((n.far ?? 0) - l.far) * Math.min(1, dt * 1.5)
  } else { // the last yards: upright, feet out, wings braking
    l.far *= Math.exp(-dt * 5)
    const dx = l.land.x - l.x, dy = l.land.y - l.y, w = 5.4, over = Math.abs(dx) > 14 ? Math.min(34, Math.abs(dx) * 0.5) : 0
    l.vx += (w * w * dx - 2 * w * l.vx) * dt; l.vy += (w * w * 1.25 * (dy + over) - 2 * w * l.vy) * dt; l.vx = Math.max(-top, Math.min(top, l.vx)); l.vy = Math.max(-260, l.vy)
    if (Math.abs(dx) < 4 && l.y - l.land.y < 2.5) { l.x = l.land.x; l.floor = l.land.y; l.on = l.floor > 8; if (l.on && !under(l)) l.on = false; if (!l.on && l.floor) { l.floor = 0; flyTo(l, [], l.home, 0); return } perch(l, l.carry ? 'build' : l.grump > 1.1 ? 'huff' : 'tidy'); return }
  }
  const R = roof(l), room = R - l.y; if (l.vy > 0 && room < 36) l.vy = Math.min(l.vy, 14 + Math.max(0, room) * 7) // it levels off under the top of the region, never through it
  l.x += l.vx * dt; l.y = Math.min(Math.max(R, l.y - 160 * dt), Math.max(l.land.y < 1 && onBox(l) ? 0 : -60, l.y + l.vy * dt))
  if (Math.abs(l.vx) > 40) l.face = l.vx > 0 ? 1 : 0
  if (l.m > 0.6) p.rond = 0
  const close = !n && Math.abs(l.land.x - l.x) < 46 && l.y - l.land.y < 60, T = l.trick
  let glide = !close && l.vy < 40 && l.m > 0.5 && (B ? Math.sin(l.t * 1.9) > 0.1 : Math.sin(l.t * 5.2) > 0.62) // small birds bound, large ones glide
  to.roll = 0; to.beak = 0; to.fan = close ? 0.9 : 0.15; to.turn = 0; to.lid = 0
  to.lean = close ? -0.28 : Math.max(-0.26, Math.min(0.42, 0.16 - l.vy / 900)); to.ft = close ? -0.1 : 0.06; to.rentre = close ? 0 : 1; to.pend = close ? 0.7 : 0; to.tail = l.b.q + (close ? -0.3 : 0.1); to.flap = B ? 0.5 : 0.25; to.fly = glide && !B ? 0.35 : 1
  if (T) { T.t += dt; const f = Math.min(1, T.t / T.d)
    if (T.k === 'roll') { // over onto its back, a moment there with its wings half shut, and over again
      const g = f < 0.4 ? 0.5 * ease(f / 0.4) : f < 0.58 ? 0.5 : 0.5 + 0.5 * ease((f - 0.58) / 0.42); p.roll = 2 * Math.PI * g; v.roll = 0; to.roll = 0; glide = true; to.fly = 0.55; to.flap = 0.35; to.lean = 0.1; to.fan = 0; p.joie = f > 0.36 && f < 0.7 ? 1 : 0; l.vy -= 60 * dt
    } else if (T.k === 'clap') { glide = true; l.clapT = (l.clapT ?? 0) + 1; p.flap = to.flap = (l.n >> 1) % 2 ? 1.45 : 0.75; to.fly = 1; to.lean = -0.15; to.fan = 0.8 } // the wings meet over its back
    else if (T.k === 'sing') { glide = false; to.beak = (l.t * 5 | 0) % 2 ? 0.65 : 0.15; to.lean = -0.1; to.fan = 0.7; to.ft = 0.16; T.t = 0 }
    else if (T.k === 'glide') { glide = true; to.fly = 1; to.flap = 0.7; to.fan = 1; to.pend = 0.4; to.lean = 0.05; T.t = 0; if (close) l.trick = null } // wings in a V, tail spread, down like a parachute
    if (f >= 1) { l.trick = null; if (T.k === 'roll') p.roll = 0; p.joie = 0 }
    if (!l.path.length && T.k !== 'roll' && T.k !== 'glide') l.trick = null
  }
  l.beats = !glide; void k
}
const ease = (f: number) => f * f * (3 - 2 * f)
const upright = (l: Life) => { l.p.roll -= Math.round(l.p.roll / (2 * Math.PI)) * 2 * Math.PI; l.spin = 0; l.to.roll = 0 }
function perch(l: Life, how: string) { // lands: knees bend, wings fold, and it puts its feathers in order
  upright(l); l.mode = 'perch'; l.y = l.floor; l.vx = l.vy = 0; l.trick = null; l.far = 0; l.path = []; l.seenOff = false
  const crest = l.b.style === 'huppe' && how !== 'set' ? s([0.6, { crest: 1.6 }], [0.3, { crest: 1 }]) : []
  play(l, '!home', s([0.2, { sq: 0.1 }], [0.2, { sq: 0 }], ...crest, ...(how === 'set' ? s([0.7, { turn: 0.9, ft: 0.1 }], ...BLINK, ...REACT.tidy!(l)) : REACT[how]!(l)))); l.p.rond = 0; l.v.sq = 1.8; l.v.tail = -2.4; l.grump = 0
}

// ---------- the seed ----------
/** A seed falls beside it; or you hold it, and throw it. */
export function drop(l: Life, x: number, y: number) { if (!l.seed && l.free) l.seed = { x: Math.max(l.edge + 24, Math.min(l.W - l.edge - 24, x)), y, vx: 0, vy: 0, still: 0 } }
function seedling(l: Life, dt: number) {
  const g = l.seed; if (!g) return
  if (!g.held && !g.still) {
    g.vy -= 900 * dt; g.x += g.vx * dt; g.y += g.vy * dt
    if (g.x < -30 || g.x > l.W + 30) { l.seed = null; return }
    const lo = l.edge + 18, hi = l.W - l.edge - 18
    if (g.y <= 0) { g.y = 0; if (g.x < lo || g.x > hi) { g.x = Math.max(lo, Math.min(hi, g.x)); g.vx *= -0.5 } if (Math.abs(g.vy) < 90) { g.still = 0.01; g.vx = g.vy = 0; g.thrown = false } else { g.vy *= -0.42; g.vx *= 0.6 } }
  } else if (g.still) g.still += dt
  const d = g.x - l.x, R = 24 * l.k / 0.42
  if (l.mode === 'fly' && l.chase) { // in the air after it: it aims where the seed is now
    const n = l.path[0]; if (n && g.y > 14 && !g.held) { n.x = g.x; n.y = g.y - 20 }
    if (Math.hypot(d, g.y - l.y - 20) < 26 && !g.held && g.y > 14) { l.seed = null; l.chase = false; l.path = []; l.land.x = Math.max(l.edge + 34, Math.min(l.W - l.edge - 30, l.x + Math.sign(l.vx) * 80)); l.home = l.land.x; l.news.push('fed'); puffs(l, 'crumb', 4); l.signT = -99; sign(l, 'heart'); return }
    if (g.still) l.chase = false
    return
  }
  if (l.mode !== 'perch' || l.doing === '!seed' || l.doing === '!yum') return
  if (g.held) { l.near = 0.6; l.hx = d; l.hy = g.y - 20; if (Math.abs(d) > 14) l.face = d > 0 ? 1 : 0; return } // it does not take its eyes off it
  if (g.thrown && l.floor < 1) { g.thrown = false; l.chase = true; flyTo(l, [{ x: g.x, y: g.y, v: 420 }], l.home); l.vy = 260; return }
  if (g.still > (g.tossed ? 0.6 : 5) && l.crouch <= 0 && !l.air) {
    if (l.on || Math.abs(d) > 190) { const x = g.x - Math.sign(d) * R; l.home = x; flyTo(l, [], x, 0); return }
    const f = d > 0 ? 1 : -1, by = d - f * R, n = Math.max(0, Math.round(Math.abs(by) / 13))
    play(l, n ? '!seed' : '!yum', s([0.18, { flip: f > 0 ? 1 : 0, rond: 1 }], ...Array.from({ length: n }, () => [0.38, { hop: 5, by: by / n / (l.k / 0.42) }] as Step), [0.12, { rond: 0 }], ...REACT.yum!(l)))
  }
}

/** What to draw: the pose with its breath, its blink and its wingbeats. How high it is comes apart (`high`). */
export function shown(l: Life): Pose {
  const o: Pose = { ...l.p }, br = Math.sin(l.t * 2.4), n = l.n
  if (l.doing !== 'sleep' && l.mode === 'perch') { o.puff += 0.008 * br + 0.008; o.fy += 0.3 * br }
  if (l.full > 0.05) { const f = Math.min(1, l.full); o.puff += 0.24 * f * f + 0.05 * f; o.sq += 0.05 * f } // the fuller the conversation, the rounder
  if (o.shk > 0.03) { const w = [0, 1, 0, -1][n & 3]! * o.shk; o.sway += 0.12 * w; o.ft -= 0.11 * w; o.wing += 0.16 * o.shk * (n & 1); o.tail += 0.1 * w }
  if (o.trem > 0.03) { const w = n & 1 ? 1 : -1; o.pas = w; o.tail += 0.02 * w * o.trem }
  if (o.scr > 0.03) { const q = [0, 0.55, 1, 0.55][n & 3]!; o.ft += 0.03 * q * o.scr; o.scr = q * Math.min(1, o.scr) }
  if (l.beats && o.fly > 0.15) { const N = HEAVY.has(l.b.id) ? 8 : 5, a = (n % N) / N * 2 * Math.PI + 0.3; o.flap = 0.15 + 0.95 * Math.sin(a); o.lag = Math.cos(a); o.dy += (HEAVY.has(l.b.id) ? 2.4 : 1.8) * Math.sin(a) } else o.lag = 0
  if (l.turnT > 0) { const c = Math.sin(Math.PI * l.turnT); o.turn = o.turn * (1 - c) + 1.7 * c; o.sq -= 0.05 * c }
  if (l.song || l.voice) { const q = l.voice; o.beak = q < 0.16 ? 0 : 0.25 + 0.75 * q; o.ft += 0.05 + 0.1 * q; o.puff += 0.035 * q; o.sq -= 0.03 * q; o.fy -= 1.2 * q; o.tail -= 0.06 * q }
  if (l.carry && o.beak < 0.18) o.beak = 0.18
  if (l.shut > 0 && o.joie < 0.5) o.lid = Math.max(o.lid, l.shut > 0.11 || l.shut < 0.04 ? 0.5 : 1)
  if (l.extra) for (const n in l.extra) (o as unknown as Record<string, number>)[n]! += l.extra[n]!
  for (const n of ['lid', 'fly', 'wing', 'beak', 'patte', 'une', 'pend', 'rentre', 'fan', 'etend', 'marche', 'drape', 'veil']) o[n] = Math.max(0, Math.min(n === 'wing' ? 1.2 : 1, o[n]!))
  return o
}
/** How high over its feet's place it is, in points. */
export const high = (l: Life) => l.p.lift * l.k
/** Whether something of it moves now, that a next picture would show. */
export const stirs = (l: Life) => l.mode !== 'perch' || l.beats || l.p.shk > 0.03 || l.p.trem > 0.03 || l.p.scr > 0.03 || l.turnT > 0
