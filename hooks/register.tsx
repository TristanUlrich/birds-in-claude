import { CROSSING, scene } from './sky'
import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, RenderChildren } from 'claude-code'
import { BIRDS, type Bird } from './birds'
import type { Mood } from './life'
import { DRAWN_IDS } from './drawn'
import { segMin } from './seg'
import { branch } from './aviary'
import { CARD, GROUND, LINE, LOW, MID, PICKED, TILE_H, WARM, nestSvg, aliveSvg, barsSvg, cornerSvg, heartSvg, speakerSvg, tickSvg, tileSvg, vivid, type Alive, type Manner } from './look'
import { FLEDGE, FULL, HATCH, NEW, grow, nest as nestDots, type Brood } from './things'
import { SWITCH_W, SWITCH_H } from './switch'
import type { Bird as Round } from './boule'

// The round birds (assets/birds.json): a few kilobytes of shapes each, drawn as they move (boule.ts).
let roundBirds: Promise<Record<string, Round>> | undefined
function round($: EngineInterface, id: string): Promise<Round | undefined> {
  roundBirds ??= (async () => {
    const text = await $.fs.read(`${$.plugin.root}/assets/birds.json`).catch(() => '')
    const all = (text ? JSON.parse(String(text)) : {}) as Record<string, Round>
    for (const k in all) all[k]!.id = k
    return all
  })()
  return roundBirds.then(all => all[id])
}
// One real bird per project. It sings a short phrase when Claude finishes, comes to
// your window when Claude needs you, comes back once a minute later if you have not
// answered, then lets you be. Nothing ever loops.

export type Kind = 'done' | 'call' | 'visit'
type Prefs = {
  volume: number
  whenDone: 'phrase' | 'visit' | 'forest' | 'silent'
  whenHelper: 'call' | 'silent'
  whenWaiting: 'call' | 'once' | 'silent'
  minTurnMs: number
  inFront: 'softer' | 'silent' | 'same'
  presence: keyof typeof PRESENCE
  quietInFocus: boolean
  quietHours: string
  quietInCalls: boolean
  showName: boolean
  newBird: 'keep' | 'day' | 'session'
  size: 'hidden' | 'small' | 'normal' | 'large'
  pace: 'calm' | 'usual' | 'lively'
  space: Space
  movement: Movement
  notify: 'calls' | 'all' | 'none'
  flights: 'never' | 'rare' | 'usual' | 'often'
  surprises: 'never' | 'rare' | 'usual' | 'often'
  lands: boolean; nest: boolean; visitors: boolean; seeds: boolean; signs: boolean; grows: boolean; missed: boolean
}

// New projects get the gentlest birds first; the loud and strange ones are for choosing.
const GENTLE_FIRST = [
  'blackbird', 'robin', 'great-tit', 'chaffinch', 'wren', 'song-thrush', 'nightingale', 'blackcap',
  'golden-oriole', 'cuckoo', 'hoopoe', 'woodlark', 'goldfinch', 'wood-thrush', 'hermit-thrush',
  'collared-dove', 'wood-pigeon', 'australian-magpie', 'tui', 'lyrebird',
]
const REMINDER_MS = 60_000
const REMINDER_GAIN = 0.6
// Where a song comes from: 0 your desk, 1 the window, 2 the garden, 3 the far end of it.
// Far takes are their own files: the air has eaten the highs and the garden adds space.
const STEPS = [
  { far: false, gain: 1.4 },
  { far: false, gain: 1.0 },
  { far: true, gain: 1.6 }, // far files sit 11 dB down: this brings the garden to about 7 dB below the window
  { far: true, gain: 0.9 },
] as const
const PRESENCE = { desk: 0, window: 1, garden: 2 } as const
const CHORUS_MAX = 3 // a fourth finish stays quiet rather than turn the garden into noise
const FAR_TAIL_S = 0.35
const DEFAULT: Bird = BIRDS.find(b => b.id === 'blackbird') ?? BIRDS[0]!
const HEADINGS: Record<string, string> = { classic: 'Classic', ambient: 'Ambient', eerie: 'Eerie', wild: 'Wild' }
// Apps that mean "a call is on" when they are in front.
const CALL_APPS = new Set(['com.apple.FaceTime', 'com.microsoft.teams2', 'com.microsoft.teams', 'us.zoom.xos'])
// TERM_PROGRAM -> bundle id, for terminals that do not pass __CFBundleIdentifier on.
const TERMINALS: Record<string, string> = {
  Apple_Terminal: 'com.apple.Terminal', 'iTerm.app': 'com.googlecode.iterm2', ghostty: 'com.mitchellh.ghostty',
  vscode: 'com.microsoft.VSCode', WezTerm: 'com.github.wez.wezterm', WarpTerminal: 'dev.warp.Warp-Stable',
  Hyper: 'co.zeit.hyper', Tabby: 'org.tabby',
}

// ---------- pure helpers (exported for the tests) ----------

const fold = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
export const short = (b: Bird) => b.name.replace(/\s*\(.*\)\s*/, '')
const byId = (id: string | undefined) => BIRDS.find(b => b.id === id)
export const projectName = (root: string) => (homeDir && root.replace(/\/+$/, '') === homeDir.replace(/\/+$/, '') ? 'home' : root.split(/[\\/]/).filter(Boolean).pop() ?? root)

export function findBird(text: string): Bird | undefined {
  const t = fold(text)
  if (!t) return undefined
  const words = (b: Bird) => [fold(b.id), fold(b.name), fold(short(b)), fold(b.latin)]
  return BIRDS.find(b => words(b).includes(t))
    ?? BIRDS.find(b => words(b).some(w => w.startsWith(t)))
    ?? BIRDS.find(b => words(b).some(w => w.split(' ').includes(t)))
    ?? BIRDS.find(b => words(b).some(w => w.includes(t)))
}

/** "22-8", "22:30-7", "13-14": true when `minutes` (since midnight) falls inside. */
export function inQuietHours(rule: string, minutes: number): boolean {
  const m = /^\s*(\d{1,2})(?::(\d{2}))?\s*-\s*(\d{1,2})(?::(\d{2}))?\s*$/.exec(rule)
  if (!m) return false
  const a = Number(m[1]) * 60 + Number(m[2] ?? 0), b = Number(m[3]) * 60 + Number(m[4] ?? 0)
  if (a === b) return false
  return a < b ? minutes >= a && minutes < b : minutes >= a || minutes < b
}

/** "", "45", "45m", "2h", "1h30", "off". Minutes, 0 for off, undefined when unreadable. */
export function parseDuration(text: string): number | undefined {
  const t = text.trim().toLowerCase()
  if (!t) return 60
  if (['off', 'stop', 'end', 'done', 'no', '0'].includes(t)) return 0
  const m = /^(?:(\d+)\s*h)?\s*(?:(\d+)\s*(?:m|min|mins|minutes)?)?$/.exec(t)
  if (!m || (!m[1] && !m[2])) return undefined
  return Number(m[1] ?? 0) * 60 + Number(m[2] ?? 0)
}

/** The app in front, from `lsappinfo list`: the bundle id under the "(in front)" entry. */
export function frontBundle(list: string): string | undefined {
  const at = list.indexOf('(in front)')
  if (at < 0) return undefined
  return /bundleID="([^"]+)"/.exec(list.slice(at, at + 600))?.[1]
}

/** Whether a Focus is on, from macOS's Assertions.json. */
export function focusIsOn(json: string): boolean {
  try {
    const data = (JSON.parse(json) as { data?: { storeAssertionRecords?: unknown[] }[] }).data ?? []
    return data.some(d => (d.storeAssertionRecords ?? []).length > 0)
  } catch {
    return false
  }
}

const clock = (ms: number) => new Date(ms).toTimeString().slice(0, 5)

function readPrefs(options: Record<string, unknown>): Prefs {
  const pick = <T extends string>(v: unknown, all: readonly T[], d: T): T => (all as readonly unknown[]).includes(v) ? v as T : d
  return {
    volume: Math.max(0, Math.min(100, Number(options.volume ?? 60))) / 100,
    whenDone: pick(options.when_done, ['phrase', 'visit', 'forest', 'silent'] as const, 'forest'),
    whenHelper: pick(options.when_helper, ['call', 'silent'] as const, 'call'),
    whenWaiting: pick(options.when_waiting, ['call', 'once', 'silent'] as const, 'call'),
    minTurnMs: Math.max(0, Number(options.min_turn ?? 20)) * 1000,
    inFront: pick(options.in_front, ['softer', 'silent', 'same'] as const, 'softer'),
    quietHours: String(options.quiet_hours ?? ''),
    quietInCalls: options.quiet_in_calls !== false,
    presence: pick(options.presence, ['desk', 'window', 'garden'] as const, 'window'),
    quietInFocus: options.quiet_in_focus !== false,
    showName: options.show_name !== false,
    space: pick(options.space, ['moving', 'fixed', 'off'] as const, 'moving'),
    movement: pick(options.movement, ['subtle', 'natural', 'wide'] as const, 'natural'),
    newBird: pick(options.new_bird, ['keep', 'day', 'session'] as const, 'keep'),
    size: pick(options.size, ['hidden', 'small', 'normal', 'large'] as const, 'normal'),
    pace: pick(options.pace, ['calm', 'usual', 'lively'] as const, 'usual'),
    notify: pick(options.notify, ['calls', 'all', 'none'] as const, 'all'),
    flights: pick(options.flights, ['never', 'rare', 'usual', 'often'] as const, 'usual'),
    surprises: pick(options.surprises, ['never', 'rare', 'usual', 'often'] as const, 'usual'),
    lands: options.lands !== false, nest: options.nest === true, visitors: options.visitors !== false, missed: options.missed !== false,
    seeds: options.seeds !== false, signs: options.signs !== false, grows: options.grows !== false,
  }
}

// ---------- the project's bird ----------

/**
 * The folder a path belongs to, when it lies inside a home folder: its first folder under
 * home (~/nonet/src/a.ts is ~/nonet). Hidden folders, Library and home itself say nothing.
 */
export function projectUnderHome(path: string, home: string): string | undefined {
  const h = home.replace(/\/+$/, '')
  if (!path.startsWith(h + '/')) return undefined
  const rest = path.slice(h.length + 1).split('/')
  const first = rest[0] ?? ''
  if (rest.length < 2 && !path.endsWith('/')) {
    // a file right in home (~/notes.md) or a bare folder (~/nonet): only a folder counts
    if (first.includes('.')) return undefined
  }
  if (!first || first.startsWith('.') || first === 'Library') return undefined
  return `${h}/${first}`
}

/** Folders a tool call touches: file paths, and a shell command's cd. */
export function pathsOf(input: Record<string, unknown>): string[] {
  const out: string[] = []
  for (const k of ['file_path', 'notebook_path', 'path']) {
    const v = input[k]
    if (typeof v === 'string' && v.startsWith('/')) out.push(v)
  }
  const cmd = input.command
  if (typeof cmd === 'string') {
    for (const m of cmd.matchAll(/(?:^|[;&|]\s*)cd\s+("[^"]+"|'[^']+'|[^\s;&|]+)/g)) out.push(m[1]!.replace(/^["']|["']$/g, ''))
  }
  return out
}

// Where Claude has been working in this session, for sessions started in the home folder:
// counted per turn, so the project of the latest turn wins.
let homeDir: string | undefined
let worked = new Map<string, number>()
let workProject: string | undefined

function noteWork(paths: string[]) {
  if (!homeDir) return
  for (let p of paths) {
    if (p.startsWith('~/')) p = homeDir + p.slice(1)
    const proj = projectUnderHome(p, homeDir)
    if (proj) worked.set(proj, (worked.get(proj) ?? 0) + 1)
  }
  let best: string | undefined, n = 0
  for (const [k, v] of worked) if (v > n) { best = k; n = v }
  if (best) workProject = best
}

/** The session's project: its root, or, for a session that sits in home, where it works. */
async function projectRoot($: EngineInterface): Promise<string> {
  const root: string = await $.session.root()
  homeDir ??= (await $.env.get('HOME')) ?? ''
  if (homeDir && root.replace(/\/+$/, '') === homeDir.replace(/\/+$/, '') && workProject) return workProject
  return root
}


type Projects = Record<string, string>

type Seat = { bird: string; root: string; at: number; status?: 'busy' | 'waiting' | 'idle'; topic?: string; day?: string; ended?: number } // ended: when Claude last stopped working there
type Seats = Record<string, Seat>
const LIVE_MS = 12 * 3600_000 // a session not heard from for this long no longer holds its bird
const KEEP_MS = 7 * 24 * 3600_000

/**
 * The bird of this session. Every open session has its own, so a song says which one
 * finished: the project's bird for the first session there, a free one for the others.
 */
let turnover: Prefs['newBird'] = 'keep' // whether a session keeps its bird, as last read from the settings
const dayOf = (t: number) => { const d = new Date(t); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}` }
async function favouritesOf($: EngineInterface): Promise<string[]> { return ((await $.store.get('favourites')) as string[] | undefined) ?? [] }
async function projectBird($: EngineInterface): Promise<{ bird: Bird; root: string; isNew: boolean }> {
  const root = await projectRoot($)
  const sid = await $.session.id()
  for (let attempt = 0; attempt < 4; attempt++) {
    const read = await $.store.get('sessions', { isVersioned: true })
    const seats: Seats = (read.value as Seats) ?? {}
    const mine = seats[sid]
    const known = byId(mine?.bird)
    const now: number = await $.clock.now()
    // two live sessions on one bird (a race between versions): the lower id keeps it, the other picks again
    const clash = known && Object.entries(seats).some(([id, s]) => id !== sid && id < sid && s.bird === known.id && now - s.at < LIVE_MS)
    const today = dayOf(now), stale = turnover === 'day' && !!known && mine?.day !== today
    if (known && !clash && !stale) return { bird: known, root, isNew: false }
    const taken = new Set(Object.entries(seats).filter(([id, s]) => id !== sid && now - s.at < LIVE_MS).map(([, s]) => s.bird))
    const projects: Projects = ((await $.store.get('projects')) as Projects) ?? {}
    const own = byId(projects[root])
    // A free bird, and one no other project already has where possible, so each place keeps its own voice.
    const others = new Set(Object.entries(projects).filter(([r]) => r !== root).map(([, id]) => id))
    // shortcut: only the hand-drawn birds are handed out until every species is drawn
    const order = [...GENTLE_FIRST, ...BIRDS.map(b => b.id)].filter(id => !taken.has(id) && byId(id) && DRAWN_IDS.includes(id))
    const free = order.find(id => !others.has(id)) ?? order[0]
    let chosen = own && !taken.has(own.id) ? own : byId(free) ?? DEFAULT
    if (stale || (turnover !== 'keep' && !known)) { // another one, among the favourites if there are enough of them
      const all = await favouritesOf($), liked = all.filter(id => !taken.has(id) && id !== (known ?? own)?.id && DRAWN_IDS.includes(id) && byId(id))
      const any = all.length > 1 && liked.length ? liked : order.filter(id => id !== (known ?? own)?.id)
      chosen = byId(any[Math.floor(Math.random() * any.length)]) ?? chosen
    }
    const kept: Seats = Object.fromEntries(Object.entries(seats).filter(([, s]) => now - s.at < KEEP_MS))
    const { isSet } = await $.store.set('sessions', { ...kept, [sid]: { ...(stale ? mine : {}), bird: chosen.id, root, at: now, day: today } }, { ifVersion: read.version })
    if (!isSet) continue
    if (!own) await setProjectDefault($, root, chosen.id)
    return { bird: chosen, root, isNew: true }
  }
  return { bird: DEFAULT, root, isNew: false }
}

/**
 * Once: birds handed out before they were drawn are taken back, so every session gets a drawn
 * one of its own instead of the same stand-in. A bird picked by hand later is kept.
 */
async function forgetUndrawn($: EngineInterface) {
  if (await $.store.get('drawn_v1')) return
  const seats = ((await $.store.get('sessions')) as Seats | undefined) ?? {}
  const projects = ((await $.store.get('projects')) as Projects | undefined) ?? {}
  await $.store.set('sessions', Object.fromEntries(Object.entries(seats).filter(([, s]) => DRAWN_IDS.includes(s.bird))))
  await $.store.set('projects', Object.fromEntries(Object.entries(projects).filter(([, id]) => DRAWN_IDS.includes(id))))
  await $.store.set('drawn_v1', true)
}

/** Tells the other sessions what this one is doing (their panels show it). */
async function seatStatus($: EngineInterface, status: 'busy' | 'waiting' | 'idle', about: string) {
  const sid = await $.session.id()
  for (let attempt = 0; attempt < 3; attempt++) {
    const read = await $.store.get('sessions', { isVersioned: true })
    const seats: Seats = (read.value as Seats) ?? {}
    const mine = seats[sid]
    if (!mine || (mine.status === status && mine.topic === about)) return
    const now = await $.clock.now()
    const { isSet } = await $.store.set('sessions', { ...seats, [sid]: { ...mine, status, topic: about, at: now, ...(status !== 'busy' && mine.status === 'busy' ? { ended: now } : {}) } }, { ifVersion: read.version })
    if (isSet) return
  }
}

/** Keeps this session's seat warm, so other sessions do not take its bird. */
async function touchSeat($: EngineInterface) {
  const sid = await $.session.id()
  const read = await $.store.get('sessions', { isVersioned: true })
  const seats: Seats = (read.value as Seats) ?? {}
  const now: number = await $.clock.now()
  if (!seats[sid] || now - seats[sid]!.at < 3600_000) return
  await $.store.set('sessions', { ...seats, [sid]: { ...seats[sid]!, at: now } }, { ifVersion: read.version })
}

async function setProjectDefault($: EngineInterface, root: string, id: string) {
  for (let attempt = 0; attempt < 4; attempt++) {
    const read = await $.store.get('projects', { isVersioned: true })
    const { isSet } = await $.store.set('projects', { ...((read.value as Projects) ?? {}), [root]: id }, { ifVersion: read.version })
    if (isSet) return
  }
}

/** A bird picked by hand: this session takes it, and the project starts with it next time. */
async function setProjectBird($: EngineInterface, root: string, id: string) {
  const now: number = await $.clock.now()
  const sid = await $.session.id()
  for (let attempt = 0; attempt < 4; attempt++) {
    const read = await $.store.get('sessions', { isVersioned: true })
    const seats: Seats = (read.value as Seats) ?? {}
    const { isSet } = await $.store.set('sessions', { ...seats, [sid]: { ...seats[sid], bird: id, root, at: now, day: dayOf(now) } }, { ifVersion: read.version })
    if (isSet) break
  }
  await setProjectDefault($, root, id)
}

async function mutedProjects($: EngineInterface): Promise<string[]> {
  return ((await $.store.get('muted')) as string[] | undefined) ?? []
}

// ---------- when to keep quiet ----------

async function hushedUntil($: EngineInterface): Promise<number> {
  const until = Number((await $.store.get('hush_until')) ?? 0)
  return until > (await $.clock.now()) ? until : 0
}

/** Why the bird should not sing right now, or undefined. */
async function quietReason($: EngineInterface, prefs: Prefs, root: string): Promise<string | undefined> {
  if ((await mutedProjects($)).includes(root)) return 'muted'
  const now = new Date(await $.clock.now())
  if (inQuietHours(prefs.quietHours, now.getHours() * 60 + now.getMinutes())) return 'quiet hours'
  return undefined
}

/** What is around you: the app in front, a call, a Focus. Read on a Mac; elsewhere nothing. */
async function surroundings($: EngineInterface): Promise<{ front?: string; inCall: boolean; inFocus: boolean }> {
  if (await useWav($)) return { inCall: false, inFocus: false }
  try {
    const home = await $.env.get('HOME')
    const [list, zoom, focus, mic] = await Promise.all([
      $.process.run(['/usr/bin/lsappinfo', 'list'], { timeoutMs: 1500 }),
      $.process.run(['/usr/bin/pgrep', '-x', 'CptHost'], { timeoutMs: 1500 }),
      // macOS keeps the active Focus here; when the system keeps the file closed, we read nothing.
      $.process.run(['/bin/cat', `${home}/Library/DoNotDisturb/DB/Assertions.json`], { timeoutMs: 1500 }),
      // Any app listening to a microphone: a call in Meet, Discord, Slack, WhatsApp...
      $.process.run(['/usr/bin/osascript', '-l', 'JavaScript', `${$.plugin.root}/player/mic.js`], { timeoutMs: 2500 }).catch(() => undefined),
    ])
    const front = frontBundle(list.stdout)
    return {
      front,
      inCall: zoom.exitCode === 0 || (front !== undefined && CALL_APPS.has(front)) || mic?.stdout.trim() === '1',
      inFocus: focus.exitCode === 0 && focusIsOn(focus.stdout),
    }
  } catch {
    return { inCall: false, inFocus: false }
  }
}

let host: string | undefined
async function hostBundle($: EngineInterface): Promise<string | undefined> {
  if (host === undefined) {
    const own = await $.env.get('__CFBundleIdentifier')
    const term = await $.env.get('TERM_PROGRAM')
    host = own ?? (term ? TERMINALS[term] : undefined) ?? ''
  }
  return host || undefined
}

// afplay plays m4a on a Mac. Anywhere else the app is handed the clip, and it takes WAV only.
async function useWav($: EngineInterface): Promise<boolean> {
  const info = await $.session.info()
  return info.platform !== undefined && (info.platform !== 'macos' || info.isHosted === true)
}

// ---------- singing ----------

/** Never the same take twice in a row, even across sessions. */
async function pickTake($: EngineInterface, bird: Bird, kind: Kind): Promise<number> {
  const n = bird[kind].length
  const key = `last:${bird.id}:${kind}`
  const before = Number((await $.store.get(key)) ?? 0)
  const off = new Set((((await $.store.get('takes_off')) as Record<string, number[]> | undefined) ?? {})[`${bird.id}:${kind}`] ?? [])
  const pool = Array.from({ length: n }, (_, k) => k + 1).filter(k => !off.has(k))
  const from = pool.length ? pool : Array.from({ length: n }, (_, k) => k + 1)
  let i = from[Math.floor(Math.random() * from.length)]!
  if (from.length > 1 && i === before) i = from[(from.indexOf(i) + 1) % from.length]!
  await $.store.set(key, i)
  return i
}

// The garden every session shares: who is singing now, and until when.
type Voice = { bird: string; from: number; until: number }

async function chorus($: EngineInterface): Promise<{ voices: Voice[]; version: number }> {
  const read = await $.store.get('chorus', { isVersioned: true })
  const now: number = await $.clock.now()
  return { voices: ((read.value as Voice[]) ?? []).filter(v => v.until > now), version: read.version }
}

async function joinChorus($: EngineInterface, v: Voice) {
  for (let attempt = 0; attempt < 4; attempt++) {
    const { voices, version } = await chorus($)
    if ((await $.store.set('chorus', [...voices, v], { ifVersion: version })).isSet) return
  }
}

async function leaveChorus($: EngineInterface, v: Voice) {
  for (let attempt = 0; attempt < 4; attempt++) {
    const { voices, version } = await chorus($)
    const rest = voices.filter(x => !(x.bird === v.bird && x.from === v.from))
    if (rest.length === voices.length) return
    if ((await $.store.set('chorus', rest, { ifVersion: version })).isSet) return
  }
}

const between = (a: number, b: number) => a + Math.random() * (b - a)

/**
 * One take, from a distance, in a garden other sessions share. Birds do not queue: a
 * newcomer sings over the others but from further back, and slips in a moment later.
 * If the bird already singing is about to stop, it waits and answers instead, as birds
 * do. A call stays close whatever else sings: it is for you.
 */
// ---------- space: each bird has a territory and moves around in it ----------

export type Space = 'moving' | 'fixed' | 'off'
export type Movement = 'subtle' | 'natural' | 'wide'
let space: Space = 'moving' // set from the settings when the mod loads
let movement: Movement = 'natural'
/** How far either side of its home a bird roams, how far it hops, how much it shifts mid-song. */
const REACH: Record<Movement, { territory: number; hop: number; drift: number }> = {
  subtle: { territory: 0.25, hop: 0.08, drift: 0.04 },
  natural: { territory: 0.4, hop: 0.2, drift: 0.14 },
  wide: { territory: 0.6, hop: 0.35, drift: 0.3 },
}
const clampPan = (x: number) => Math.max(-0.9, Math.min(0.9, x))

/**
 * Where a bird sings from next. Mostly a hop from where it last sang; now and then
 * another perch anywhere in its territory. Never beyond it: a robin keeps to its corner.
 */
export function nextPerch(home: number, last: number | undefined, mode: Space, rnd: () => number = Math.random, how: Movement = movement): number {
  if (mode === 'off') return 0
  if (mode === 'fixed') return home
  const { territory, hop } = REACH[how]
  const from = last ?? home
  const to = rnd() < 0.65 ? from + (rnd() * 2 - 1) * hop : home + (rnd() * 2 - 1) * territory
  return clampPan(Math.max(home - territory, Math.min(home + territory, to)))
}

/**
 * How the bird moves while it sings, as keyframes (time 0 to 1, pan -1 to 1). A phrase
 * barely shifts on its branch. A call leaves the tree for your window. A visit flies in
 * from its side of the garden, settles, sings, and flies off, sometimes over the house.
 * Far birds sit a little closer to the middle: across a garden, the space blurs direction.
 */
export function flight(kind: Kind, perch: number, mode: Space, far: boolean, rnd: () => number = Math.random, how: Movement = movement): [number, number][] {
  if (mode === 'off') return [[0, 0]]
  const p = far ? perch * 0.85 : perch
  const r = (x: number) => Math.round(x * 100) / 100
  if (kind === 'call') return [[0, r(p)], [0.12, r(p * 0.25)], [1, 0]]
  if (kind === 'visit') {
    const edge = clampPan((p < 0 ? -1 : 1) * 0.9)
    const settle = clampPan(p + (rnd() - 0.5) * 0.2)
    return [[0, r(edge)], [0.08, r(p)], [0.5, r(settle)], [0.9, r(settle)], [1, r(rnd() < 0.7 ? edge : -edge)]]
  }
  if (mode === 'fixed') return [[0, r(p)]]
  // A phrase: the bird turns or shifts along its branch while it sings.
  return [[0, r(p)], [1, r(clampPan(p + (rnd() * 2 - 1) * REACH[how].drift))]]
}

/** Plays through macOS's own player, placed and moving. False when that player cannot run. */
async function placedPlay($: EngineInterface, bird: Bird, kind: Kind, asset: string, gain: number, far: boolean, signal: AbortSignal): Promise<boolean> {
  const key = `perch:${bird.id}`
  const perch = nextPerch(bird.pan, (await $.store.get(key)) as number | undefined, space)
  await $.store.set(key, perch)
  const path = flight(kind, perch, space, far).map(([t, x]) => `${t}:${x}`).join(',')
  const root = $.plugin.root
  try {
    const run = $.process.spawn({ argv: ['/usr/bin/osascript', '-l', 'JavaScript', `${root}/player/play.js`, `${root}/${asset}`, String(Math.min(1, gain)), path] })
    for await (const _ of run) { if (signal.aborted) break } // leaving the loop stops the bird
    if (signal.aborted) return true
    return (await run.result).code === 0
  } catch {
    return false
  }
}

async function voice($: EngineInterface, bird: Bird, kind: Kind, step: number, volume: number, signal: AbortSignal, shared: boolean) {
  if (bird[kind].length < 1 || volume <= 0) return
  const i = await pickTake($, bird, kind)
  if (shared) {
    const now: number = await $.clock.now()
    const others = (await chorus($)).voices.filter(v => v.bird !== bird.id)
    if (others.length) {
      if (kind !== 'call' && others.length >= CHORUS_MAX) return
      if (kind !== 'call') step += 1
      const soonest = Math.min(...others.map(v => v.until)) - now
      const wait = soonest < 1500 ? soonest + between(200, 900) : between(300, 2200)
      await $.clock.sleep(Math.round(wait), { signal })
    }
  }
  if (signal.aborted) return
  const s = STEPS[Math.min(step, STEPS.length - 1)]!
  const asWav = await useWav($)
  const far = s.far && kind !== 'visit' && !asWav // visits and app WAVs have no far twin
  const gain = volume * s.gain * (s.far && !far ? 0.5 : 1)
  const asset = asWav
    ? `sounds/${bird.id}/${kind === 'call' ? 'call' : 'done'}-1.wav`
    : `sounds/${bird.id}/${kind}-${i}${far ? '-far' : ''}.m4a`
  const from: number = await $.clock.now()
  const seconds = (asWav ? bird[kind === 'call' ? 'call' : 'done'][0] ?? 5 : bird[kind][i - 1] ?? 5) + (far ? FAR_TAIL_S : 0)
  const me: Voice = { bird: bird.id, from, until: from + seconds * 1000 }
  void $.store.set(`last_sung:${bird.id}`, { kind, n: i, at: from }).catch(() => {})
  if (shared) await joinChorus($, me)
  const heard = tune = { bird: bird.id, key: asWav ? `${kind === 'call' ? 'call' : 'done'}-1` : `${kind}-${i}`, from, dur: seconds - (far ? FAR_TAIL_S : 0) }
  void nudge($)
  const placed = !asWav && space !== 'off' && (await placedPlay($, bird, kind, asset, gain, far, signal))
  if (!placed && !signal.aborted) {
    try {
      await $.audio.play({ asset }, { gain: Math.min(4, gain), signal })
    } catch { /* no player here (a Linux or Windows terminal): stay silent */ }
  }
  if (tune === heard) tune = undefined
  if (shared) await leaveChorus($, me)
}

// The take being heard from this session, so that the bird on the message box opens its beak on its notes.
let tune: { bird: string; key: string; from: number; dur: number } | undefined
const nudge = ($: EngineInterface) => update($, perch, p => ({ ...p, beat: p.beat + 1 })).catch(() => {})

// The take this session is singing for an event; a new one cuts it.
let singing: AbortController | undefined

async function sing($: EngineInterface, bird: Bird, kind: Kind, step: number, volume: number, shared = true) {
  singing?.abort()
  const me = new AbortController()
  singing = me
  void perchMood($, kind === 'call' ? 'call' : 'sing')
  await voice($, bird, kind, step, volume, me.signal, shared)
  if (singing === me) void perchMood($, session === 'busy' ? 'work' : session === 'waiting' ? 'call' : 'idle')
}

function stopSinging() {
  tune = undefined
  singing?.abort()
  singing = undefined
}

function say($: EngineInterface, prefs: Prefs, bird: Bird, root: string, what: string) {
  if (!prefs.showName) return
  const about = topic ? ` · ${topic}` : ''
  $.ui.toast(`${short(bird)} · ${projectName(root)} ${what}${about}`, { place: 'bar', key: 'birds-in-claude', priority: 'low', timeoutMs: 8000 })
}

// ---------- radio: the birds of your projects around you, near and far ----------

let radio: { stop: AbortController; until: number } | undefined

async function cast($: EngineInterface, own: Bird): Promise<Bird[]> {
  const projects: Projects = ((await $.store.get('projects')) as Projects) ?? {}
  const ids = new Set([own.id, ...Object.values(projects)])
  for (const id of GENTLE_FIRST) { if (ids.size >= 4) break; ids.add(id) }
  return [...ids].map(byId).filter((b): b is Bird => b !== undefined)
}

async function playRadio($: EngineInterface, prefs: Prefs, minutes: number) {
  radio?.stop.abort()
  const stop = new AbortController()
  const until = (await $.clock.now()) + minutes * 60_000
  radio = { stop, until }
  void showStatus($).catch(() => {})
  const { bird, root } = await projectBird($)
  const birds = await cast($, bird)
  try {
    while (!stop.signal.aborted && (await $.clock.now()) < until) {
      await $.clock.sleep(Math.round(between(3000, 14000)), { signal: stop.signal })
      if (stop.signal.aborted) break
      if ((await quietReason($, prefs, root)) || (await hushedUntil($))) continue
      const around = await surroundings($)
      if ((prefs.quietInCalls && around.inCall) || (prefs.quietInFocus && around.inFocus)) continue
      const who = birds[Math.floor(Math.random() * birds.length)]!
      // Mostly far, now and then one comes to the window; a long visit once in a while.
      const kind: Kind = Math.random() < 0.08 ? 'visit' : 'done'
      void voice($, who, kind, 1 + Math.floor(Math.random() * 3), prefs.volume * 0.8, stop.signal, true).catch(() => {})
    }
  } finally {
    if (radio?.stop === stop) radio = undefined
    void showStatus($).catch(() => {})
  }
}

function stopRadio() {
  radio?.stop.abort()
  radio = undefined
}

// ---------- the status line: hush and radio ----------

let statusTimer: AbortController | undefined

async function showStatus($: EngineInterface) {
  const hushed = await hushedUntil($)
  const parts = [hushed ? `birds hushed until ${clock(hushed)}` : '', radio ? `bird radio until ${clock(radio.until)}` : ''].filter(Boolean)
  $.ui.status(parts.length ? parts.join(' · ') : undefined)
  statusTimer?.abort()
  statusTimer = undefined
  if (!hushed) return
  // Clear the line when the hush runs out, without waiting for the next turn.
  const t = new AbortController()
  statusTimer = t
  void $.clock.sleep(hushed - (await $.clock.now()) + 500, { signal: t.signal })
    .then(async () => { if (!t.signal.aborted && !(await hushedUntil($))) void showStatus($) })
    .catch(() => {})
}

/** What this session is about, for the line and the notification: the start of the last request. */
let topic = ''
export function topicOf(text: string): string {
  // what the app slips into a prompt (<system-reminder> and the like) is not what the person asked
  const line = text.replace(/<([a-z][\w-]*)[^>]*>[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
  return line.length > 48 ? `${line.slice(0, 47).trimEnd()}…` : line
}
let session: 'busy' | 'waiting' | 'idle' = 'idle' // this session's state, read by the queue
let saidFirst = '' // the first sentence of Claude's last answer, from the Stop hook
let busyAfter = '' // background work still running when the turn ended
let turnMs = 0 // how long the last turn took
export function firstSentence(text: string): string {
  const plain = text.replace(/```[\s\S]*?```/g, ' ').replace(/`([^`]*)`/g, '$1').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[*_#>]+/g, '').replace(/\s+/g, ' ').trim()
  const m = /^.{12,}?[.!?](?=\s|$)/.exec(plain)
  const one = m ? m[0] : plain
  return one.length > 110 ? `${one.slice(0, 109).trimEnd()}…` : one
}
const span = (ms: number) => ms < 90_000 ? `${Math.max(1, Math.round(ms / 1000))} s` : ms < 90 * 60_000 ? `${Math.round(ms / 60_000)} min` : `${(ms / 3_600_000).toFixed(1)} h`
let notifyKey: string | undefined

/** A notification from the app: a click on it opens this session. */
async function notifyOut($: EngineInterface, prefs: Prefs, kind: Kind, bird: Bird, root: string, what: string) {
  if (prefs.notify === 'none' || (prefs.notify === 'calls' && kind !== 'call')) return
  if (!notifyKey) {
    const path = (await $.session.info()).transcriptPath ?? ''
    let h = 0
    for (const c of path) h = (h * 31 + c.charCodeAt(0)) | 0
    notifyKey = `bird-${(h >>> 0).toString(36)}`
  }
  // Tristan, 17/12: a notification that only says the bird is done tells nothing. It says what was asked,
  // how long it took, and the first sentence of Claude's answer (or what it waits on).
  const head = kind === 'call' ? 'Needs you' : turnMs ? `Done in ${span(turnMs)}` : 'Done'
  const first = kind === 'call' ? '' : saidFirst
  const body = [topic ? `${head} · ${topic}` : head, first, kind !== 'call' && busyAfter ? `Still running: ${busyAfter}` : ''].filter(Boolean).join('\n')
  try { await $.ui.notify(body, { title: `${short(bird)} · ${projectName(root)}`, key: notifyKey }) } catch { /* no channel: the line by the prompt is enough */ }
}

// ---------- held sounds: kept for later, never lost, never all at once ----------

type Held = { kind: Kind; gainScale: number; at: number }
let held: Held | undefined
let waiting = false
export const HOLD_MAX_MS = 2 * 60 * 60_000
const HOLD_CHECK_MS = 8_000

/** Why a sound must wait (a call, a dictation, a hush, a Focus), or undefined. */
async function holdReason($: EngineInterface, prefs: Prefs, kind: Kind): Promise<string | undefined> {
  if (await hushedUntil($)) return 'hushed'
  const around = await surroundings($)
  if (prefs.quietInCalls && around.inCall) return 'microphone'
  if (kind !== 'call' && prefs.quietInFocus && around.inFocus) return 'focus'
  return undefined
}

/** Keeps one sound per session: a call outranks a finish, a newer one replaces an older. */
function hold($: EngineInterface, prefs: Prefs, kind: Kind, gainScale: number, at: number) {
  if (!held || kind === 'call' || held.kind !== 'call') held = { kind, gainScale, at }
  if (!waiting) { waiting = true; void release($, prefs).catch(() => {}).finally(() => { waiting = false }) }
}

/** Still worth singing? A finish is old news once you are back at work; a call once answered. */
function stillTrue(h: Held, now: number): boolean {
  if (now - h.at > HOLD_MAX_MS) return false
  return h.kind === 'call' ? session === 'waiting' : session !== 'busy'
}

async function release($: EngineInterface, prefs: Prefs) {
  while (held) {
    await $.clock.sleep(HOLD_CHECK_MS)
    const h: Held | undefined = held
    if (!h) return
    if (!stillTrue(h, await $.clock.now())) { held = undefined; return }
    if (await holdReason($, prefs, h.kind)) continue
    // Free again. Sessions that held sounds take turns, a few seconds apart, in no set order.
    await $.clock.sleep(Math.round(between(1500, 6000)))
    for (let tries = 0; tries < 20; tries++) {
      const read = await $.store.get('released_at', { isVersioned: true })
      const last = Number(read.value ?? 0)
      const now: number = await $.clock.now()
      const gap = last + Math.round(between(5000, 9000)) - now
      if (gap > 0) { await $.clock.sleep(gap); continue }
      if ((await $.store.set('released_at', now, { ifVersion: read.version })).isSet) break
    }
    const again: Held | undefined = held
    if (!again || !stillTrue(again, await $.clock.now()) || (await holdReason($, prefs, again.kind))) continue
    held = undefined
    const { bird } = await projectBird($)
    await sing($, bird, again.kind, again.kind === 'call' ? 1 : PRESENCE[prefs.presence], prefs.volume * again.gainScale)
  }
}

/** Something worth a sound happened: check the quiet rules, pick a distance, sing and say. */
async function announce($: EngineInterface, prefs: Prefs, kind: Kind, what: string, gainScale = 1) {
  const { bird, root, isNew } = await projectBird($)
  if (isNew) $.ui.toast(`A ${short(bird).toLowerCase()} keeps this session company in ${projectName(root)}.`, { timeoutMs: 8000 })
  const reason = await quietReason($, prefs, root)
  if (reason === 'muted') return
  say($, prefs, bird, root, what)
  if (gainScale === 1) void notifyOut($, prefs, kind, bird, root, what) // a reminder does not notify twice
  if (reason === 'quiet hours') return
  if (await holdReason($, prefs, kind)) return hold($, prefs, kind, gainScale, await $.clock.now())
  // A call comes to the window, or to the desk: it is for you, Focus or not.
  let step: number = kind === 'call' ? Math.min(PRESENCE[prefs.presence], 1) : PRESENCE[prefs.presence]
  if (kind !== 'call') {
    const own = await hostBundle($)
    // With Claude in front you may be watching: the bird sings from further back.
    if (own && (await surroundings($)).front === own) {
      if (prefs.inFront === 'silent') return
      if (prefs.inFront === 'softer') step += 1
    }
  }
  await sing($, bird, kind, step, prefs.volume * gainScale)
}


// ---------- the panel: everything without typing a command ----------

// a cell of the desktop pane in points, guessed as for the perch
const CW_PT = 8, CH_PT = 17
const PANE = 'birds-in-claude'

/** Seats this session's bird in the corner of the chat (the desktop app's widget). */
async function perchOpen($: EngineInterface, why = '') {
  const { bird } = await projectBird($)
  const surfaces = await $.session.surfaces().catch(() => [] as string[])
  const r = await $.ui.open({ id: PANE, title: short(bird), placement: 'widget' }).catch((err: unknown) => ({ isPlaced: false, reason: String(err) }))
  // What the app answered, kept for diagnosis (the last ten opens).
  const log = ((await $.store.get('perchlog').catch(() => undefined)) as unknown[] | undefined) ?? []
  await $.store.set('perchlog', [...log.slice(-9), { at: Date.now(), sid: await $.session.id().catch(() => ""), why, surfaces, r }]).catch(() => {})
}
// what each drawn choice (seg.ts) does when pressed, as last drawn
const segPicks = new Map<string, (v: string) => unknown>()
const tick = atom({ plugin: 'birds-in-claude', key: 'tick' } as const, 0)
const stir = atom({ plugin: 'birds-in-claude', key: 'stir' } as const, { keys: 0, back: 0, n: 0, what: '', look: 0 })
// What the bird on the message box has seen so far: keys typed, keys that took text away, the last event.
// A burst of keys goes out as one change, at most nine a second.
let stirred = { keys: 0, back: 0, n: 0, what: '', look: 0 }, stirAt = 0, stirWaits = false
async function stirUp($: EngineInterface) {
  if (stirWaits) return
  stirWaits = true
  const wait = 110 - (Date.now() - stirAt)
  if (wait > 0) await $.clock.sleep(wait).catch(() => {})
  stirWaits = false; stirAt = Date.now()
  await update($, stir, () => ({ ...stirred })).catch(() => {})
}
async function birdSees($: EngineInterface, what: string) { stirred = { ...stirred, n: stirred.n + 1, what }; await stirUp($) }
// The nest, one for all your sessions: each reply that Claude finishes brings a twig, then an egg, then a young bird.
const nestOf = async ($: EngineInterface): Promise<Brood> => ((await $.store.get('nest').catch(() => undefined)) as Brood | undefined) ?? NEW
async function nestGrows($: EngineInterface) {
  for (let attempt = 0; attempt < 3; attempt++) {
    const had = await $.store.get('nest', { isVersioned: true })
    const { next, what } = grow((had.value as Brood | undefined) ?? NEW, DRAWN_IDS)
    if (!(await $.store.set('nest', next, { ifVersion: had.version })).isSet) continue
    const who = byId(next.chick ?? '')
    if (what === 'hatched' && who) await $.ui.toast(`The egg hatched: ${plainName(who)}`).catch(() => {})
    return
  }
}
// What the bird on the message box has around it: the nest, how full the conversation is, a session that waits.
type Around = { nest?: { twigs: number; egg?: string; chick?: string; warm: number }; full: number; visit?: { id: string; bird: string; root: string; topic: string; done?: boolean } }
let around: Around = { full: 0 }, looked = false
// Back after a while: what the other sessions did meanwhile, in one line, and the bird of the last one comes to tell.
const AWAY_MS = 5 * 60_000
let messenger: { id: string; until: number } | undefined
const listed = (names: string[]) => names.length < 2 ? names[0] ?? '' : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`
export function missedLine(seats: Record<string, { root: string; status?: string; ended?: number }>, sid: string, muted: string[], from: number, to: number): { line: string; id?: string } {
  const news = Object.entries(seats).filter(([id, s]) => id !== sid && s.ended && s.ended > from && s.ended <= to && s.status !== 'busy' && !muted.includes(s.root)).sort(([, a], [, b]) => b.ended! - a.ended!)
  const named = (asks: boolean) => [...new Set(news.filter(([, s]) => (s.status === 'waiting') === asks).map(([, s]) => projectName(s.root)))]
  const asks = named(true), done = named(false).filter(n => !asks.includes(n)), short = (l: string[]) => listed(l.length > 3 ? [...l.slice(0, 2), `${l.length - 2} more`] : l)
  const parts = [asks.length ? `${short(asks)} ${asks.length > 1 ? 'need' : 'needs'} you` : '', done.length ? `${short(done)} ${done.length > 1 ? 'are' : 'is'} done` : ''].filter(Boolean)
  return { line: parts.length ? `While you were away: ${parts.join(', ')}` : '', id: news.find(([, s]) => s.status !== 'waiting')?.[0] }
}
async function welcomeBack($: EngineInterface, prefs: Prefs) {
  const [had, now] = await Promise.all([$.store.get('last_seen', { isVersioned: true }), $.clock.now()]), from = Number(had.value ?? 0)
  if (from && now - from < 30_000) return
  if (!(await $.store.set('last_seen', now, { ifVersion: had.version })).isSet || !from || now - from < AWAY_MS || !prefs.missed) return
  const [seats, muted, sid] = await Promise.all([$.store.get('sessions'), mutedProjects($), $.session.id()])
  const { line, id } = missedLine((seats as Seats | undefined) ?? {}, sid, muted, from, now)
  if (!line) return
  if (id) messenger = { id, until: now + 3 * 60_000 }
  await $.ui.toast(line)
}
async function lookAround($: EngineInterface, prefs: Prefs) {
  looked = true
  const [n, use, seats, muted, sid, now] = await Promise.all([
    prefs.nest ? nestOf($) : undefined, prefs.grows ? $.session.usage().catch(() => undefined) : undefined,
    prefs.visitors ? $.store.get('sessions').then(s => (s as Seats | undefined) ?? {}, () => ({} as Seats)) : ({} as Seats), mutedProjects($), $.session.id(), $.clock.now(),
  ])
  const asks = Object.entries(seats).filter(([id, s]) => id !== sid && s.status === 'waiting' && now - s.at < 10 * 60_000 && !muted.includes(s.root) && byId(s.bird)).sort(([, a], [, b]) => b.at - a.at)
  if (messenger && now > messenger.until) messenger = undefined
  const told = messenger && seats[messenger.id] && seats[messenger.id]!.status !== 'busy' && byId(seats[messenger.id]!.bird) ? [messenger.id, seats[messenger.id]!] as const : undefined
  const [id, s] = asks.find(([k]) => k === around.visit?.id) ?? asks[0] ?? told ?? []
  const next: Around = {
    full: Math.round(Math.max(0, Math.min(1, ((use?.context.percent ?? 0) - 25) / 65)) * 10) / 10, // nothing shows before a quarter full
    ...(n ? { nest: { twigs: n.twigs, warm: n.warm / (n.chick ? FLEDGE : HATCH), ...(n.egg ? { egg: await inkOf($, n.egg) } : {}), ...(n.chick ? { chick: await inkOf($, n.chick) } : {}) } } : {}),
    ...(id && s ? { visit: { id, bird: s.bird, root: s.root, topic: s.topic ?? '', ...(s.status === 'waiting' ? {} : { done: true }) } } : {}),
  }
  if (JSON.stringify(next) === JSON.stringify(around)) return
  around = next; stirred = { ...stirred, look: stirred.look + 1 }; await stirUp($)
}
const TOOLS: Record<string, string> = { Read: 'read', Grep: 'find', Glob: 'find', Edit: 'edit', Write: 'edit', NotebookEdit: 'edit', Bash: 'run', WebFetch: 'web', WebSearch: 'web', Agent: 'agent', Task: 'agent' }
const perch = atom({ plugin: 'birds-in-claude', key: 'perch' } as const, { mood: 'idle' as Mood, beat: 0 })
// The bird seen far off over the whole window while it is away from the message box (sky.ts): an experiment, off
// unless asked for, since it takes the place of the window's own background.
const sky = atom({ plugin: 'birds-in-claude', key: 'sky' } as const, { n: 0, flying: false, right: false })
let skyOn = false, crossings = 0
const openSky = async ($: EngineInterface) => { skyOn = true; return $.theme.set({ backdrop: { scene: 'sky', glass: { blur: 0, opacity: 0 } } }) }
async function crossSky($: EngineInterface, right: boolean) {
  const n = ++crossings
  await update($, sky, () => ({ n, flying: true, right }))
  await $.clock.sleep(CROSSING * 1000 + 300)
  if (n === crossings) await update($, sky, () => ({ n, flying: false, right }))
}
/** What the perched bird does now; a new beat restarts its gesture. */
async function perchMood($: EngineInterface, mood: Mood) {
  await update($, perch, p => ({ mood, beat: p.beat + 1 })).catch(() => {})
}

/** `hex` moved towards `to` by `k`, 0 to 1. */
const blend = (hex: string, to: string, k: number) => '#' + [1, 3, 5].map(i => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - k) + parseInt(to.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('')
type Choice = readonly (readonly [string, string])[]
// the birds by what they sound like
const FLOCKS: Choice = [['classic', 'Classics'], ['ambient', 'Singers'], ['eerie', 'Dusk'], ['wild', 'Exotic']]
/** The name people use: without the 'Common' or 'Eurasian' that nobody says. */
const plainName = (b: Bird) => b.name.replace(/ \(.*/, '').replace(/^(Common|Eurasian|European|Northern|Southern|Laughing|Superb) (?=\w)/, '').replace(/^\w/, c => c.toUpperCase())
const STATUS: Record<string, string> = { LC: 'Least concern', NT: 'Near threatened', VU: 'Vulnerable', EN: 'Endangered' }
const seedOf = (t: string) => { let n = 7; for (let i = 0; i < t.length; i++) n = (n * 31 + t.charCodeAt(i)) >>> 0; return n }

// What the panel reads from the mod's own files, once each.
type Article = { order: string; family: string; lead: string; sections: [string, string][] }
type About = { len?: string; span?: string; mass?: string; where: string; eats: string; note: string; status: string; wiki: string; photo?: { by: string; lic: string; page: string; side: number } }
const fileJson = <T,>($: EngineInterface, name: string): Promise<Record<string, T>> => $.fs.read(`${$.plugin.root}/assets/${name}`).then(t => t ? JSON.parse(String(t)) as Record<string, T> : {}, () => ({}))
let aliveAll: Promise<Record<string, Alive>> | undefined, factsAll: Promise<Record<string, About>> | undefined
function aliveOf($: EngineInterface) { return aliveAll ??= fileJson<Alive>($, 'alive.json') }
let articlesAll: Promise<Record<string, Article>> | undefined
function articlesOf($: EngineInterface) { return articlesAll ??= fileJson<Article>($, 'articles.json') }
function factsOf($: EngineInterface) { return factsAll ??= fileJson<About>($, 'about.json') }
const photos = new Map<string, string>() // the last few seen, as the app wants them
async function photoOf($: EngineInterface, id: string): Promise<string | undefined> {
  const had = photos.get(id)
  if (had) return had
  const got = await $.fs.read(`${$.plugin.root}/assets/photos/${id}.png`, { as: 'bytes' }).then(f => f.base64 || undefined, () => undefined)
  if (got) { if (photos.size > 5) photos.delete(photos.keys().next().value!); photos.set(id, got) }
  return got
}
const stateWord = (st?: string) => st === 'waiting' ? 'Needs you' : st === 'busy' ? 'Working' : st === 'idle' ? 'Done' : 'Open'

let songsAll: Promise<Record<string, Record<string, string>>> | undefined
/** How loud each take of a bird is along its length, for its wave and for its beak. */
async function songsOf($: EngineInterface, id: string): Promise<Record<string, string>> { return (await (songsAll ??= fileJson<Record<string, string>>($, 'songs.json')))[id] ?? {} }
/** The bird's own main colour, light enough to read on a dark pane. */
let inksAll: Promise<Record<string, string>> | undefined // made by the workshop with stillOf
const inkCache = new Map<string, string>()
// the black birds have no light colour of their own: their sheen, or the blackbird's beak
const DARK_INK: Record<string, string> = { blackbird: '#e8b020', 'carrion-crow': '#8d9ad0', magpie: '#78aec4' }
async function inkOf($: EngineInterface, id: string): Promise<string> {
  if (DARK_INK[id]) return DARK_INK[id]!
  if (inkCache.has(id)) return inkCache.get(id)!
  const ink = (await (inksAll ??= fileJson<string>($, 'inks.json')))[id] ?? '#c8b48f'
  inkCache.set(id, ink)
  return ink
}
// Timings, shown only in the test bench session (the mod's own folder), to find what makes the pane slow.
const probe = { on: false, msgAt: 0, wait: 0, ipc: 0, draw: 0, renders: 0, msgs: 0, log: [] as string[] }
const note = (w: string) => { probe.log.push(w); if (probe.log.length > 8) probe.log.shift() }

// The take the person is listening to from the panel, if any: the panel draws its playhead and a
// stop sign, and the bird on the message box sings along.
let listening: { bird: string; key: string; from: number; dur: number; ctl: AbortController } | undefined
/** One take, chosen by the person, at their volume. */
async function playTake($: EngineInterface, bird: Bird, kind: Kind, i: number, volume: number, own = true) {
  // `own`: this session's bird, which sings along on the message box; another one is only being tried
  const show = (m: Mood) => own ? perchMood($, m) : update($, tick, n => n + 1).then(() => {}, () => {})
  const key = `${kind}-${i}`
  const now = await $.clock.now()
  // In the app one click can arrive twice (the button is drawn anew under the pointer as it turns
  // into a stop sign): a second press of the same take within 400 ms is the same click.
  if (listening?.bird === bird.id && listening.key === key && now - listening.from < 400) { note('dup'); return }
  const again = listening?.bird === bird.id && listening.key === key
  listening?.ctl.abort()
  listening = undefined
  stopSinging()
  // a second press stops it; the perch's change redraws the pane (it reads the perch), once
  if (again) { note('stop'); await show('idle'); return }
  note(`play ${key}`)
  const me = { bird: bird.id, key, from: now, dur: bird[kind][i - 1] ?? 5, ctl: new AbortController() }
  listening = me
  tune = own ? { bird: bird.id, key, from: now, dur: me.dur } : undefined
  await $.store.set(`last_sung:${bird.id}`, { kind, n: i, at: now }).catch(() => {})
  await show(kind === 'call' ? 'call' : 'sing') // redraws the pane too, once
  // the player may answer before the sound ends, so the take's length is counted here; the panel's
  // play button counts too and posts { ended } (see endTake), whichever comes first ends it
  void $.clock.sleep(Math.round(me.dur * 1000) + 150, { signal: me.ctl.signal })
    .then(() => listening === me ? endTake($, key) : undefined, () => {})
  void $.audio.play({ asset: `sounds/${bird.id}/${kind}-${i}.m4a` }, { gain: Math.min(4, volume), signal: me.ctl.signal })
    .catch(() => { /* no player here */ })
}
async function endTake($: EngineInterface, key: string) {
  if (!listening || listening.key !== key) return
  if ((await $.clock.now()) < listening.from + listening.dur * 1000 - 300) { note('early'); return } // too early: not this take's end
  note('end')
  listening = tune = undefined
  await perchMood($, 'idle')
}

// settings that are a plain yes or no: a switch, the first of their two options being yes
const YES_NO = new Set(['when_helper', 'quiet_in_calls', 'quiet_in_focus', 'show_name', 'lands', 'nest', 'visitors', 'seeds', 'signs', 'grows', 'missed'])
const ROWS: readonly (readonly [string, string, Choice])[] = [
  ['when_done', 'Claude is done', [['phrase', 'Song'], ['visit', 'Long'], ['forest', 'Repeat'], ['silent', 'Off']]],
  ['when_helper', 'A subagent is done', [['call', 'A call'], ['silent', 'Nothing']]],
  ['when_waiting', 'Claude needs you', [['call', 'Twice'], ['once', 'Once'], ['silent', 'Off']]],
  ['in_front', 'While Claude is in front', [['same', 'Same'], ['softer', 'Softer'], ['silent', 'Off']]],
  ['presence', 'Distance', [['desk', 'Near'], ['window', 'Window'], ['garden', 'Far']]],
  ['motion', 'Movement in stereo', [['wide', 'Wide'], ['natural', 'Natural'], ['subtle', 'Subtle'], ['fixed', 'Fixed'], ['off', 'Off']]],
  ['quiet_in_calls', 'Quiet during calls', [['true', 'Wait'], ['false', 'Sing']]],
  ['quiet_in_focus', 'Quiet in Focus', [['true', 'Wait'], ['false', 'Sing']]],
  ['size', 'Size', [['hidden', 'Hidden'], ['small', 'Small'], ['normal', 'Normal'], ['large', 'Large']]],
  ['pace', 'Liveliness', [['calm', 'Calm'], ['usual', 'Usual'], ['lively', 'Lively']]],
  ['flights', 'Flies about', [['never', 'Never'], ['rare', 'Rarely'], ['usual', 'Usual'], ['often', 'Often']]],
  ['surprises', 'Surprises and weather', [['never', 'Never'], ['rare', 'Rarely'], ['usual', 'Usual'], ['often', 'Often']]],
  ['lands', 'Lands on messages', [['true', 'On'], ['false', 'Off']]],
  ['nest', 'Builds a nest', [['true', 'On'], ['false', 'Off']]],
  ['visitors', 'Visits from other sessions', [['true', 'On'], ['false', 'Off']]],
  ['seeds', 'Seeds after long tasks', [['true', 'On'], ['false', 'Off']]],
  ['signs', 'Hearts and notes', [['true', 'On'], ['false', 'Off']]],
  ['grows', 'Gets rounder as the context fills', [['true', 'On'], ['false', 'Off']]],
  ['new_bird', 'New bird', [['keep', 'Never'], ['day', 'Every day'], ['session', 'Every session']]],
  ['notify', 'Notifications', [['all', 'All'], ['calls', 'Needs you'], ['none', 'Off']]],
  ['missed', 'What you missed', [['true', 'On'], ['false', 'Off']]],
  ['show_name', 'Bird name in status bar', [['true', 'Shown'], ['false', 'Hidden']]],
]

type Overrides = Record<string, unknown>
async function overrides($: EngineInterface): Promise<Overrides> {
  return ((await $.store.get('settings')) as Overrides | undefined) ?? {}
}

/** The settings file, then whatever was picked in the panel (shared by every session). */
async function refreshPrefs($: EngineInterface, prefs: Prefs, options: Record<string, unknown>) {
  const o = await overrides($)
  const motion = o.motion as string | undefined
  const merged: Record<string, unknown> = { ...options, ...o }
  if (motion === 'off' || motion === 'fixed') merged.space = motion
  else if (motion) { merged.space = 'moving'; merged.movement = motion }
  Object.assign(prefs, readPrefs(merged))
  space = prefs.space
  movement = prefs.movement
  turnover = prefs.newBird
}

/** What a row shows now, as the settings file or the panel spells it. */
function current(prefs: Prefs, key: string): string {
  switch (key) {
    case 'volume': return String(Math.round(prefs.volume * 100))
    case 'when_done': return prefs.whenDone
    case 'when_helper': return prefs.whenHelper
    case 'when_waiting': return prefs.whenWaiting
    case 'presence': return prefs.presence
    case 'motion': return prefs.space === 'moving' ? prefs.movement : prefs.space
    case 'in_front': return prefs.inFront
    case 'notify': return prefs.notify
    case 'new_bird': return prefs.newBird
    case 'size': return prefs.size
    case 'pace': return prefs.pace
    case 'quiet_in_calls': return String(prefs.quietInCalls)
    case 'quiet_in_focus': return String(prefs.quietInFocus)
    case 'min_turn': return String(Math.round(prefs.minTurnMs / 1000))
    case 'quiet_hours': return prefs.quietHours.replace(/\s/g, '')
    case 'show_name': return String(prefs.showName)
    case 'flights': return prefs.flights
    case 'surprises': return prefs.surprises
    case 'lands': case 'nest': case 'visitors': case 'seeds': case 'signs': case 'grows': case 'missed': return String(prefs[key])
    default: return ''
  }
}


// ---------- the mod ----------

export const register: Register = (on, options) => {
  const prefs = readPrefs(options as Record<string, unknown>)
  const opts = options as Record<string, unknown>
  space = prefs.space
  movement = prefs.movement

  let state: 'busy' | 'waiting' | 'idle' = 'idle'
  let turnStart: number | undefined
  let reminder: AbortController | undefined
  let paneKind: Kind = 'done' // which of its sounds the panel lists
  let paneCols = 0
  let forest: AbortController | undefined // 'Until you're back': the bird sings now and then while the session waits on you
  let target: string | undefined // the session whose bird is on the panel's stage; none: this one
  let family: Bird['cat'] | 'liked' | undefined // the family of birds listed; none: the shown bird's own
  let open_ = '' // the bird whose whole article is open
  let wanted = '', fieldNo = 0 // what is typed in the search, and a number that empties the field
  let radioFor = 20 // minutes asked of the radio
  let stageBird: Bird | undefined // who stands on the stage, as last drawn
  let seedAt = 0 // when the last seed fell
  let skipNextDone = false // the person stopped the turn, or an error already called them

  on('session.start', async ($, e, next) => {
    await $.command.register({ name: 'bird', description: "This project's bird: hear it, change it, list them all", argumentHint: '[list | play | seed | fly | random | radio | off | on | <name>]', immediate: true })
    await $.command.register({ name: 'hush', description: 'Hush every bird for an hour (or /hush 20m, /hush 2h, /hush off)', argumentHint: '[duration | off]', immediate: true })
    await refreshPrefs($, prefs, opts).catch(() => {})
    await forgetUndrawn($).catch(() => {})
    if (await $.store.get('sky').catch(() => false)) await openSky($).catch(() => {})
    await showStatus($)
    // Test bench: a session opened in the mod's own folder shows the panel at once, so it can be looked at.
    const here = String(await $.session.root().catch(() => ''))
    probe.on = here.endsWith('/Voliere/mod/birds-in-claude')
    if (here.endsWith('/Voliere/mod/birds-in-claude')) void $.ui.open({ id: PANE, title: 'Birds in Claude' }).catch(() => {})
    return next(e)
  })

  // The bird on the top edge of the message box: it lives there, follows your keys, and can be thrown about.
  // Who stands there is asked again at most once a second: a key must not cost four trips to the app.
  let standing: { at: number; bird: Bird; asleep: boolean } | undefined
  on('ui.render', { component: 'Backdrop' }, async ($, e, next) => {
    if (e.surface !== 'desktop' || e.props.plugin !== 'birds-in-claude') return next(e)
    const { Svg } = $.ui.resolve(e), s = await read($, sky)
    const shape = s.flying ? await round($, (await projectBird($)).bird.id) : undefined
    return <Svg source={scene(shape, s.flying ? s.n : 0, s.right)} alt="A bird crossing the window" isInteractive />
  })
  on('prompt.edit', ($, e, next) => {
    stirred = { ...stirred, keys: stirred.keys + 1, back: stirred.back + (e.inputText ? 0 : 1) }
    void stirUp($)
    return next(e)
  }).catch(($, e, next) => next(e))

  on('ui.render', { component: 'BesidePrompt' }, async ($, e, next) => {
    if (e.surface !== 'desktop' || prefs.size === 'hidden') return next(e)
    const { Box, Client } = $.ui.resolve(e)
    const [p, s] = await Promise.all([read($, perch), read($, stir)])
    if (!standing || Date.now() - standing.at > 1000) {
      const { bird, root } = await projectBird($)
      const [mutedNow, hush] = await Promise.all([mutedProjects($), hushedUntil($)])
      standing = { at: Date.now(), bird, asleep: mutedNow.includes(root) || hush > 0 }
    }
    const { bird, asleep } = standing, shape = await round($, bird.id)
    if (!shape) return next(e)
    // Kept quiet, it says nothing but stays awake: it only naps when nobody has been around for long (life.ts).
    const mood: Mood = p.mood === 'idle' && e.props.isWorking ? 'work' : asleep && (p.mood === 'sing' || p.mood === 'call') ? 'idle' : p.mood
    // This place counts in cells of the app's code face, 13 points: 7.8 by 16. Half a point a pixel is one Retina pixel.
    // The bird has the whole width of the chat and all the height the app gives (fourteen rows). The region reaches
    // past the message box on its right, over the empty margin; the margin on the left is about as wide.
    const CW = 7.8, CH = 16, side = Math.max(0, Math.floor(e.props.maxColumns ?? 0)), W = Math.max(120, Math.floor(e.props.floatColumns) * CW), H = Math.max(64, Math.min(14, e.props.floatRows) * CH - 4)
    const edge = side * CW + 10
    const heard = tune?.bird === bird.id && Date.now() < tune.from + tune.dur * 1000 ? tune : undefined
    const loud = heard ? (await songsOf($, bird.id))[heard.key] : undefined, song = heard && loud ? { e: loud, from: heard.from, dur: heard.dur } : undefined
    if (!looked) void lookAround($, prefs).catch(() => { looked = false })
    const guest = around.visit ? await round($, around.visit.bird) : undefined
    const u = prefs.size === 'small' ? 0.66 : prefs.size === 'large' ? 1.02 : 0.84, vim = prefs.pace === 'calm' ? 2.6 : prefs.pace === 'lively' ? 0.35 : 1
    const live = { bird: shape, mood, u, vim, surprises: { never: 0, rare: 0.4, usual: 1, often: 2.5 }[prefs.surprises], ...(song ? { song } : {}), px: 0.5, cw: CW, ch: CH, W, H, home: W - edge - 60, edge, free: true, keys: s.keys, back: s.back, ev: { n: s.n, what: s.what }, full: prefs.grows ? around.full : 0, sky: skyOn ? CROSSING : 0, signs: prefs.signs, land: prefs.lands, trips: { never: 0, rare: 0.3, usual: 1, often: 2.5 }[prefs.flights], ...(prefs.nest && around.nest ? { nest: around.nest } : {}), ...(guest && around.visit ? { visit: { bird: guest, id: around.visit.id } } : {}) }
    return (
      <Box width={0}>
        <Box position="absolute" anchor="above" right={-side}>
          {W - 2 * edge >= 320 && H >= 150 ? <Client key="perch" module="./wild.ts" props={live} width={W / CW} height={H / CH} /> : <Client key="perch" module="./perch.ts" props={live} width={W / CW} height={H / CH} />}
        </Box>
      </Box>
    )
  })
  on('ui.message', async ($, e, next) => {
    probe.msgAt = Date.now(); probe.msgs++
    note(`${String(e.module).split('/').pop()}:${JSON.stringify(e.data)}`)
    const data = e.data as { open?: unknown } | undefined
    const fromBird = /(perch|wild)\.ts$/.test(e.module)
    const seg = e.data as { seg?: unknown; value?: unknown } | undefined
    if (/(seg|slider|switch)\.ts$/.test(e.module) && typeof seg?.seg === 'string' && typeof seg.value === 'string') {
      await segPicks.get(seg.seg)?.(seg.value)
      return {}
    }
    const ended = (e.data as { ended?: unknown } | undefined)?.ended
    if (e.module.endsWith('play.ts') && typeof ended === 'string') { await endTake($, ended); return {} }
    const play = (e.data as { play?: unknown } | undefined)?.play
    if (e.module.endsWith('play.ts') && typeof play === 'string' && play.startsWith('bird:')) {
      const other = byId(play.slice(5))
      // another session's bird: its call, so you learn which bird is which session
      if (other) void $.audio.play({ asset: `sounds/${other.id}/call-1.m4a` }, { gain: Math.min(4, prefs.volume) }).catch(() => {})
      return {}
    }
    if (e.module.endsWith('play.ts') && typeof play === 'string') {
      const [kind, n] = play.split('-')
      const { bird: own } = await projectBird($), bird = stageBird ?? own
      if ((kind === 'done' || kind === 'call' || kind === 'visit') && Number(n) >= 1) {
        await playTake($, bird, kind, Number(n), prefs.volume, bird.id === own.id)
      }
      return {}
    }
    if (fromBird && (e.data as { hello?: unknown } | undefined)?.hello === true) {
      const { bird: own } = await projectBird($), bird = stageBird ?? own
      await playTake($, bird, bird.call.length ? 'call' : 'done', 1, prefs.volume, bird.id === own.id)
      return {}
    }
    if (fromBird && (e.data as { look?: unknown } | undefined)?.look === true) { await welcomeBack($, prefs).catch(() => {}); await lookAround($, prefs); return {} }
    if (fromBird && (e.data as { news?: unknown } | undefined)?.news === 'fed') { // a seed eaten also feeds the young one in the nest
      if ((await nestOf($)).chick) { await nestGrows($); await lookAround($, prefs) }
      return {}
    }
    if (fromBird && typeof (e.data as { who?: unknown } | undefined)?.who === 'string') {
      const v = around.visit
      if (v) await $.ui.toast(`${plainName(byId(v.bird)!)}: ${projectName(v.root)} ${v.done ? 'is done' : 'needs you'}${v.topic ? `, ${v.topic}` : ''}`)
      return {}
    }
    if (fromBird && typeof (e.data as { sky?: unknown } | undefined)?.sky === 'string') { if (skyOn) void crossSky($, (e.data as { sky: string }).sky === 'right').catch(() => {}); return {} }
    if (fromBird && data?.open === true) {
      await $.ui.open({ id: PANE, title: 'Birds in Claude' })
      return {}
    }
    return next(e)
  })

  // Right click anywhere in the app: a way to the panel without typing.
  on('ui.render', { component: 'ContextMenu' }, ($, e, next) => {
    if (e.props.link || e.props.selection) return next(e)
    const { Button, Text } = $.ui.resolve(e)
    return (
      <Button key="birds-in-claude" onPress={() => { void $.ui.open({ id: PANE, title: 'Birds in Claude' }) }}>
        Birds <Text dimColor>settings and garden</Text>
      </Button>
    )
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const t0 = Date.now(); probe.renders++
    if (probe.msgAt) { probe.wait = t0 - probe.msgAt; probe.msgAt = 0 }
    const { Box, Text, Button, Select } = $.ui.resolve(e)
    const Client = 'Client' in $.ui.resolve(e) ? ($.ui.resolve(e) as { Client: any }).Client : undefined
    // Each $ call is a round trip to the app: the independent ones go out together.
    const [, , { bird: own, root }, mutedList, hush, chorusNow, sid, now, seatsStore] = await Promise.all([
      read($, tick), // redrawn after every press
      refreshPrefs($, prefs, opts), projectBird($), mutedProjects($), hushedUntil($), chorus($), $.session.id(), $.clock.now(), $.store.get('sessions'),
    ])
    const project = projectName(root)
    const muted = mutedList.includes(root)
    const voices = chorusNow.voices
    // The other open sessions and their birds: one bird per session, at a glance.
    const seats = Object.entries((seatsStore as Seats | undefined) ?? {})
      .filter(([id, s]) => id !== sid && now - s.at < LIVE_MS && byId(s.bird) && s.status) // no status: a seat left by a version before 0.15.8
      .sort(([, x], [, y]) => (y.status === 'waiting' ? 1 : 0) - (x.status === 'waiting' ? 1 : 0) || y.at - x.at).slice(0, 8)
    // On the stage: this session's bird, or the one of the session picked in the list, or a bird being tried.
    const seat = seats.find(([id]) => id === target)?.[1]
    if (target && !seat) target = undefined
    const mine = seat ? byId(seat.bird)! : own, where = seat?.root ?? root
    const bird = mine
    stageBird = bird
    // A press redraws the pane, and the app then shows it from the top (seen in the app, 17/12): bring
    // back into view what was pressed, so the page stays where the person is.
    const redraw = async (_keep?: string) => { await update($, tick, n => n + 1) }
    const set = async (key: string, value: string) => {
      await $.store.set('settings', { ...(await overrides($)), [key]: value === 'true' ? true : value === 'false' ? false : value })
      await refreshPrefs($, prefs, opts)
      await redraw(`r-${key}`)
      const heard: Record<string, Kind | undefined> = {
        volume: 'done', presence: 'done', motion: 'done',
        when_done: value === 'visit' ? 'visit' : value === 'phrase' || value === 'forest' ? 'done' : undefined,
        when_helper: value === 'call' ? 'call' : undefined,
        when_waiting: value === 'silent' ? undefined : 'call',
      }
      const kind = heard[key]
      if (kind && !muted) void sing($, own, kind, 1, prefs.volume, false)
    }
    const hushFor = async (minutes: number) => {
      if (minutes) {
        await $.store.set('hush_until', (await $.clock.now()) + minutes * 60_000)
        stopSinging(); stopRadio(); reminder?.abort()
      } else await $.store.delete('hush_until')
      await showStatus($); await redraw()
    }
    const playNow = async (kind: Kind, n: number) => { await playTake($, bird, kind, n, prefs.volume, bird.id === own.id) }
    const els = $.ui.resolve(e)
    const Svg = 'Svg' in els ? els.Svg : undefined
    const widget = e.props.placement === 'widget'
    const [p, ink, sonos, lastDone, offStore, liked, moving_, facts, articles, brood, photo] = await Promise.all([
      read($, perch), inkOf($, bird.id), songsOf($, bird.id), $.store.get(`last:${bird.id}:done`), $.store.get('takes_off'), favouritesOf($),
      aliveOf($), factsOf($), articlesOf($), nestOf($), widget || e.surface !== 'desktop' ? undefined : photoOf($, bird.id),
    ])
    const mood: Mood = p.mood
    const alt = `${bird.name}, ${mood === 'sing' ? 'singing' : mood === 'call' ? 'calling you' : 'perched'}`
    // Minimized: the bird alone, at a glance.
    if (widget) {
      return (
        <Box flexDirection="column" alignItems="center">
          {Svg ? (await aliveOf($))[bird.id] ? <Svg source={aliveSvg((await aliveOf($))[bird.id]!, 'idle', 1, 90, 100)} alt={alt} width={90} height={100} /> : <Text>{short(bird)}</Text> : <Text>{short(bird)}</Text>}
          <Text dimColor size="caption">{short(bird)}</Text>
        </Box>
      )
    }
    // ---- the panel: ordinary settings on dark cards, in as many narrow columns as the pane is wide.
    // It stands at the right of a chat and is dragged to any width, so nothing here has a width of its own.
    const cols = Math.max(24, Math.floor(Number(e.props.bodyColumns) || 44))
    if (cols !== paneCols) { paneCols = cols; void $.store.set('pane_cols', cols).catch(() => {}) }
    const GAP = 2, many = cols >= 112 ? 3 : cols >= 60 ? 2 : 1
    const colC = Math.floor((cols - GAP * (many - 1)) / many), colW = colC * CW_PT, room = colW - 32 // a column in cells and in points, and what a card leaves inside
    const live = Client && e.surface === 'desktop'
    const accent = vivid(ink)
    const pt = (n: number) => n / CH_PT, px = (n: number) => n / CW_PT
    const seatMuted = mutedList.includes(where), place = projectName(where)
    const plain = (b: Bird) => plainName(b)

    const title = (t: string, more: RenderChildren = null) => (
      <Box key={`t-${t}`} flexDirection="row" alignItems="center" justifyContent="space-between" height={pt(26)} paddingLeft={px(2)}>
        <Text weight="semibold" wrap="truncate-end">{t}</Text>{more}
      </Box>
    )
    const corners = (ground = GROUND) => Svg && live ? ([[0, 0], [0, 1], [1, 1], [1, 0]] as const).map(([v, u], i) => (
      <Box key={`k${i}`} position="absolute" width={px(12)} height={pt(12)} {...(v ? { bottom: 0 } : { top: 0 })} {...(u ? { right: 0 } : { left: 0 })}><Svg source={cornerSvg(i as 0 | 1 | 2 | 3, ground)} alt="" width={12} height={12} /></Box>
    )) : null
    const card = (key: string, kids: RenderChildren, fill = CARD) => (
      <Box key={key} position="relative" flexDirection="column" width={colC} backgroundColor={live ? fill : undefined}>{kids}{corners()}</Box>
    )
    const rule = (k: string) => <Box key={`l-${k}`} flexDirection="row" height={pt(1)} paddingLeft={px(16)}><Box flexGrow={1} height={pt(1)} backgroundColor={LINE} /></Box>
    const group = (t: string, rows: RenderChildren[]) => (
      <Box key={`g-${t}`} flexDirection="column">
        {title(t)}
        {card(`c-${t}`, rows.filter(Boolean).flatMap((r, i) => i ? [rule(`${t}${i}`), r] : [r]))}
      </Box>
    )

    // the controls
    const choice = (key: string, options: Choice, value: string, pick: (v: string) => unknown, w = room) => {
      const opts = options.map(([v, t]) => [v, t] as [string, string])
      segPicks.set(key, pick)
      if (live && segMin(opts) <= w) return <Client key={`seg-${key}`} module="./seg.ts" props={{ id: key, options: opts, value, cw: CW_PT, ch: CH_PT, w }} width={px(w)} height={pt(30)} />
      // too narrow for one track: the app's own menu, every option one press away
      if (e.surface === 'desktop' && Select) return <Select key={`menu-${key}`} options={opts.map(([v, t]) => ({ value: v, label: t }))} value={value} onSelect={v => { void pick(v) }} />
      return (
        <Box key={`c-${key}`} flexDirection="row" gap="xs" flexWrap="wrap">
          {opts.map(([v, t]) => <Button key={`${key}-${v || 'none'}`} dimColor={v !== value} variant={v === value ? 'primary' : undefined} onPress={async () => { await pick(v) }}>{t}</Button>)}
        </Box>
      )
    }
    const toggle = (key: string, isOn: boolean, pick: (v: string) => unknown, colour = accent) => {
      segPicks.set(key, pick)
      return live
        ? <Client key={`seg-${key}`} module="./switch.ts" props={{ id: key, on: isOn, yes: 'true', no: 'false', ink: colour, cw: CW_PT, ch: CH_PT }} width={px(SWITCH_W)} height={pt(SWITCH_H)} />
        : <Button key={`${key}-${!isOn}`} dimColor={!isOn} onPress={async () => { await pick(String(!isOn)) }}>{isOn ? 'On' : 'Off'}</Button>
    }
    const slide = (key: string, value: number, min: number, max: number, step: number, w: number, pick: (v: string) => unknown) => {
      segPicks.set(key, pick)
      return live
        ? <Client key={`slider-${key}`} module="./slider.ts" props={{ id: key, value, min, max, step, ink: accent, width: w, cw: CW_PT, ch: CH_PT }} width={px(w)} height={pt(22)} />
        : choice(key, [min, (min + max) / 4, (min + max) / 2, max].map(n => [String(n), String(n)] as const), String(value), pick)
    }
    const beside = (key: string, label: string, control: RenderChildren) => (
      <Box key={`r-${key}`} flexDirection="row" alignItems="center" justifyContent="space-between" gap="sm" minHeight={pt(50)} paddingX={px(16)}>
        <Box flexShrink={1}><Text>{label}</Text></Box>
        <Box flexShrink={0} flexDirection="row" alignItems="center" gap="xs">{control}</Box>
      </Box>
    )
    const under = (key: string, label: string, control: RenderChildren, right: RenderChildren = null) => (
      <Box key={`r-${key}`} flexDirection="column" gap={pt(8)} paddingX={px(16)} paddingTop={pt(12)} paddingBottom={pt(14)}>
        <Box flexDirection="row" justifyContent="space-between" gap="sm"><Text>{label}</Text>{right}</Box>
        {control}
      </Box>
    )
    const row = (key: string) => {
      const [, label, options] = ROWS.find(([k]) => k === key)!
      if (YES_NO.has(key)) { const [yes, no] = options; return beside(key, label, toggle(key, current(prefs, key) === yes![0], v => set(key, v === 'true' ? yes![0] : no![0]))) }
      return under(key, label, choice(key, options, current(prefs, key), v => set(key, v)))
    }

    // the takes, played from the panel
    const nowT = now
    const playingKey = listening?.bird === bird.id ? listening.key : undefined
    const playAt = (key: string) => playingKey === key && listening ? { at: (nowT - listening.from) / 1000, dur: listening.dur } : undefined
    const playButton = (id: string, size: number, spot: string, fill: string, glyph: string, label: string) => live ? (
      <Client key={`round-${spot}-${id}${playingKey === id ? '-on' : ''}`} module="./play.ts" props={{ id, size, ink: fill, glyph, cw: CW_PT, ch: CH_PT, playing: playingKey === id, left: playingKey === id && listening ? Math.max(0, listening.dur * 1000 - (nowT - listening.from)) : 0, boxW: Math.ceil(size / CW_PT) * CW_PT, boxH: Math.ceil(size / CH_PT) * CH_PT }}
        width={Math.ceil(size / CW_PT)} height={Math.ceil(size / CH_PT)} />
    ) : <Button key={`play-${spot}-${id}`} plain label={label} onPress={() => { const [k, n] = id.split('-'); return playNow(k as Kind, Number(n)) }}>Play</Button>

    // ---- volume and pause, first: what is reached for in a hurry
    const VOL = many > 1 ? 150 : cols >= 44 ? 100 : 0
    const volume = (w: number) => (
      <Box key="vol" flexDirection="row" alignItems="center" gap={px(10)}>
        {Svg ? <Svg source={speakerSvg} alt="Volume" width={16} height={16} /> : <Text>Volume</Text>}
        {slide('volume', Number(current(prefs, 'volume')), 0, 100, 5, w, x => set('volume', x))}
        <Box width={px(34)}><Text size="footnote" tabular color={MID}>{`${current(prefs, 'volume')}%`}</Text></Box>
      </Box>
    )
    const pauses = hush
      ? <Box key="pause" flexDirection="row" alignItems="center" gap={px(12)}><Text wrap="truncate-end" color={MID}>{`Paused until ${clock(hush)}`}</Text><Button key="hush-off" variant="primary" onPress={() => hushFor(0)}>Resume</Button></Box>
      : <Box key="pause" flexDirection="row" alignItems="center" gap={px(8)}>
          <Button key="hush-20" variant="secondary" label="Pause every bird for 20 minutes" onPress={() => hushFor(20)}>Pause 20 min</Button>
          <Button key="hush-60" variant="secondary" label="Pause every bird for 1 hour" onPress={() => hushFor(60)}>1 hour</Button>
        </Box>
    const bar = VOL
      ? <Box key="bar" flexDirection="row" alignItems="center" justifyContent="space-between" gap="sm">{volume(VOL)}{pauses}</Box>
      : <Box key="bar" flexDirection="column" gap={pt(10)}>{volume(cols * CW_PT - 70)}{pauses}</Box>

    // ---- the sessions: a press picks whose bird the panel shows, the switch makes that project quiet
    const mover = (id: string) => moving_[id]
    const muteFor = (at: string) => async (v: string) => {
      const list = await mutedProjects($), quietNow = list.includes(at)
      if ((v === 'false') === quietNow) return
      await $.store.set('muted', quietNow ? list.filter(r => r !== at) : [...list, at])
      if (at === root && !quietNow) stopSinging()
      await redraw()
    }
    const ago = (t: number | undefined) => { const m = t ? Math.floor((now - t) / 60_000) : 0; return !t || m < 1 ? '' : m < 60 ? ` ${m} min ago` : ` ${Math.floor(m / 60)} h ago` }
    const sessionRow = (id: string, who: Bird, at: string, st: string | undefined, about: string | undefined, picked: boolean, ended?: number) => {
      const off = mutedList.includes(at), asks = st === 'waiting', m = mover(who.id), name = projectName(at)
      const how: Manner = off || hush ? 'sleep' : asks ? 'call' : st === 'busy' ? 'work' : 'idle'
      const line = `${plain(who)}, ${off ? 'muted' : stateWord(st).replace(/^\w/, c => c.toLowerCase()) + (st === 'idle' ? ago(ended) : '')}`
      return (
        <Box key={`seat-${id}`} flexDirection="row" alignItems="center" justifyContent="space-between" height={pt(60)} paddingRight={px(16)} backgroundColor={picked && live ? PICKED : undefined}>
          <Box flexGrow={1} flexShrink={1}>
            <Button key={`seat-open-${id}`} plain label={`${name}: ${line}`} onPress={async () => { target = id === sid ? undefined : id; family = undefined; wanted = ''; await redraw() }}>
              <Box flexDirection="row" alignItems="center" gap={px(10)} height={pt(56)} paddingLeft={px(6)}>
                {Svg && m ? <Svg source={aliveSvg(m, how, seedOf(id + who.id), 52, 50)} alt={plain(who)} width={52} height={50} /> : null}
                <Box flexDirection="column" flexShrink={1} width={px(colW - 52 - 22 - 38 - 26)} alignItems="flex-start">
                  <Text wrap="truncate-end" weight="medium" color={off ? MID : undefined}>{name}</Text>
                  <Text size="footnote" wrap="truncate-end" color={asks && !off ? WARM : MID}>{line}</Text>
                  {about && !off ? <Text size="caption" wrap="truncate-end" color={LOW}>{about}</Text> : null}
                </Box>
              </Box>
            </Button>
          </Box>
          {toggle(id === sid ? 'mute' : `mute-${id}`, !off, muteFor(at))}
        </Box>
      )
    }
    const rows: { id: string; who: Bird; at: string; st?: string; about?: string; ended?: number }[] = [
      { id: sid, who: own, at: root, st: session },
      ...seats.map(([id, s]) => ({ id, who: byId(s.bird)!, at: s.root, st: s.status, about: s.topic, ended: s.ended }))]
    rows.sort((a, b) => Number(b.st === 'waiting') - Number(a.st === 'waiting')) // whoever waits for you comes first
    const shownId = seat ? target! : sid
    const sessions = (
      <Box key="sessions" flexDirection="column">
        {title('Sessions')}
        {card('c-sessions', rows.flatMap((r, i) => [
          ...(i ? [rows[i - 1]!.id === shownId || r.id === shownId ? <Box key={`l-s${i}`} height={pt(1)} /> : rule(`s${i}`)] : []),
          sessionRow(r.id, r.who, r.at, r.st, r.about, r.id === shownId, r.ended)]))}
      </Box>
    )

    // ---- the bird: a photograph of the real one, ours standing on its lower edge, then what there is to know
    const about = facts[bird.id], last = { kind: 'done' as Kind, n: Number(lastDone ?? 1) || 1 }
    const mainKey = playingKey ?? `${last.kind}-${last.n}`
    const heroMood: Mood = playingKey ? (playingKey.startsWith('call') ? 'call' : 'sing') : seat ? (seat.status === 'waiting' ? 'call' : seat.status === 'busy' ? 'work' : 'idle') : mood
    const shape = await round($, bird.id)
    const fullH = colW / 1.5, photoH = Math.round(Math.min(fullH, 250)), photoRows = Math.ceil(fullH / CH_PT)
    const Picture = 'Image' in els ? (els as { Image: any }).Image : undefined
    const heroSong = playingKey && listening && sonos[playingKey] ? { e: sonos[playingKey]!, from: listening.from, dur: listening.dur } : undefined
    const BW = 84, BH = 76
    const small = live && shape
      ? <Client key={`hero-${bird.id}`} module="./perch.ts" props={{ bird: shape, mood: heroMood, ...(heroSong ? { song: heroSong } : {}), u: 0.84, px: 0.8, cw: CW_PT, ch: CH_PT, W: BW, H: BH, home: Math.round(BW * 0.47), free: false }} width={px(BW)} height={pt(BH)} />
      : null
    const scene = photo && Picture && live ? (
      <Box key="scene" position="relative" height={pt(photoH)} width={colC} overflow="hidden">
        <Box position="absolute" left={0} top={pt(-((photoRows * CH_PT - photoH) * 0.42))}><Picture key={`photo-${bird.id}`} source={{ png: photo }} columns={colC} rows={photoRows} alt={`${bird.name}, photographed by ${about?.photo?.by ?? 'unknown'}`} /></Box>
      </Box>
    ) : null
    // the article: its lead, and the short chapters once asked for
    const story = articles[bird.id], lead = story?.lead ?? about?.note ?? '', reading = open_ === bird.id
    const chapter = (name: string, text: string) => (
      <Box key={`a-${name}`} flexDirection="column" gap={pt(3)} paddingX={px(16)} paddingTop={pt(16)}>
        <Text weight="semibold">{name}</Text>
        <Text color="#c9c6bd">{text}</Text>
      </Box>
    )
    const chapters: [string, string][] = story ? story.sections.flatMap(([n, t]) => n === 'Behaviour' && about ? [[n, t], ['Diet', `${about.eats}.`]] as [string, string][] : [[n, t]] as [string, string][]) : about ? [['Range', `${about.where}.`], ['Diet', `${about.eats}.`]] : []
    if (about && STATUS[about.status]) chapters.push(['Conservation', `${STATUS[about.status]} on the IUCN Red List.`])
    // things to do with it, on the message box
    const does = (what: string, label: string) => <Button key={`do-${what}`} variant="secondary" onPress={() => birdSees($, what)}>{label}</Button>
    const deeds = !seat && prefs.size !== 'hidden' ? (
      <Box key="deeds" flexDirection="row" flexWrap="wrap" gap={px(8)} paddingX={px(16)} paddingTop={pt(14)}>
        {does('seed', 'Seed')}{does('fly', 'Fly')}{does('do:own2', 'Trick')}{does('do:sun', 'Sunbathe')}
      </Box>
    ) : null
    // the nest, one line of the card
    const kid = byId(brood.chick), raised = Object.keys(brood.raised).filter(id => byId(id)).length
    const nestInk = brood.egg ? { egg: await inkOf($, brood.egg) } : brood.chick ? { chick: await inkOf($, brood.chick) } : {}
    const young = kid ? `Young ${plain(kid).toLowerCase()}` : brood.egg ? 'An egg' : brood.twigs >= FULL ? 'Nest ready' : `Nest, ${brood.twigs} of ${FULL} twigs`
    const nestLine = prefs.nest && brood.twigs ? (
      <Box key="nest" flexDirection="row" alignItems="center" gap={px(12)} paddingX={px(16)} paddingTop={pt(16)}>
        {Svg ? <Box width={px(60)} flexShrink={0}><Svg source={nestSvg(nestDots({ twigs: brood.twigs, warm: brood.warm / (kid ? FLEDGE : HATCH), ...nestInk }, 2), 56, 35)} alt="" width={56} height={35} /></Box> : null}
        <Text color={MID} wrap="truncate-end">{raised ? `${young}, ${raised} raised` : young}</Text>
      </Box>
    ) : null
    const Link_ = 'Link' in els ? (els as { Link: any }).Link : undefined
    const hero = (
      <Box key="now" flexDirection="column">
        {title(`Bird for ${place}`, <Button key="bird-random" plain dimColor label={`Another bird for ${place}, at random`} onPress={() => chooseAny()}>Random</Button>)}
        {probe.on ? <Text key="probe" dimColor size="caption">{`probe · ${cols} columns · press to draw ${probe.wait} ms · last draw ${probe.draw} ms · draws ${probe.renders} · ${probe.log.join(' | ')}`}</Text> : null}
        {card('c-bird', [
          scene,
          <Box key="name" flexDirection="row" alignItems="flex-end" justifyContent="space-between" gap="sm" paddingLeft={px(16)} paddingRight={px(10)} paddingTop={pt(8)}>
            <Box flexDirection="column" flexShrink={1} paddingBottom={pt(4)}>
              <Box flexDirection="row" alignItems="center" gap={px(10)}>
                <Text weight="semibold" size="title">{plain(bird)}</Text>
                <Button key="favourite" plain label={liked.includes(bird.id) ? `${plain(bird)} is a favourite; press to remove it` : `Add ${plain(bird)} to your favourites`} onPress={async () => { const was = await favouritesOf($); await $.store.set('favourites', was.includes(bird.id) ? was.filter(k => k !== bird.id) : [...was, bird.id]); await redraw() }}>{Svg ? <Svg source={heartSvg(liked.includes(bird.id))} alt="" width={18} height={18} /> : <Text>{liked.includes(bird.id) ? 'Favourite' : 'Add to favourites'}</Text>}</Button>
              </Box>
              <Text italic color={MID} wrap="truncate-end">{bird.latin}</Text>
              {story ? <Text size="footnote" color={LOW} wrap="truncate-end">{story.family}</Text> : null}
            </Box>
            {small}
          </Box>,
          deeds,
          nestLine,
          <Box key="lead" paddingX={px(16)} paddingTop={pt(16)}><Text>{lead}</Text></Box>,
          ...(reading ? chapters.map(([n, t]) => chapter(n, t)) : []),
          chapters.length ? <Box key="more" flexDirection="row" paddingX={px(16)} paddingTop={pt(10)}><Button key="read-more" variant="secondary" label={reading ? `Show less about the ${plain(bird).toLowerCase()}` : `Read more about the ${plain(bird).toLowerCase()}`} onPress={async () => { open_ = reading ? '' : bird.id; await redraw() }}>{reading ? 'Show less' : 'Read more'}</Button></Box> : null,
          about && Link_ ? (
            <Box key="credit" flexDirection="row" flexWrap="wrap" columnGap={px(14)} rowGap={pt(2)} paddingX={px(16)} paddingTop={pt(14)} paddingBottom={pt(16)}>
              <Text size="footnote"><Link_ href={about.wiki}>Wikipedia</Link_></Text>
              {about.photo ? <Text size="footnote" color={LOW}><Link_ href={about.photo.page}>{`Photo ${about.photo.by}, ${about.photo.lic}`}</Link_></Text> : null}
            </Box>
          ) : <Box key="credit" height={pt(16)} />,
        ])}
      </Box>
    )

    // ---- every bird: by family, or by name
    const choose = async (b: Bird) => {
      await setProjectBird($, where, b.id)
      standing = undefined
      await playTake($, b, 'done', 1, prefs.volume, where === root)
      if (where === root) void birdSees($, 'love')
      await redraw()
    }
    const chooseAny = async () => {
      const taken = new Set([mine.id, ...rows.map(r => r.who.id)]), free = BIRDS.filter(b => DRAWN_IDS.includes(b.id) && !taken.has(b.id))
      const b = free[Math.floor(Math.random() * free.length)]
      if (b) { family = undefined; wanted = ''; await choose(b) }
    }
    const fam = family === 'liked' && !liked.length ? bird.cat : family ?? bird.cat, seek = fold(wanted)
    const listed = BIRDS.filter(b => DRAWN_IDS.includes(b.id) && (seek ? fold(`${b.name} ${b.latin}`).includes(seek) : fam === 'liked' ? liked.includes(b.id) : b.cat === fam))
    const per = Math.max(2, Math.floor(colW / 92)), TW = Math.floor(colW / per) - 8
    const Field = 'Input' in els ? (els as { Input: any }).Input : undefined
    const grid = (
      <Box key="grid-bird" flexDirection="column" gap={pt(10)}>
        {choice('family', liked.length ? [...FLOCKS, ['liked', 'Favourites']] : FLOCKS, seek ? '' : fam, async v => { family = v as Bird['cat'] | 'liked'; if (wanted) { wanted = ''; fieldNo++ } await redraw() }, colW)}
        {Field ? <Field key={`find-${fieldNo}`} placeholder="Search a bird" onInput={async (v: string) => { wanted = v; await redraw() }} onSubmit={async (v: string) => { wanted = v; await redraw() }} /> : null}
        <Box flexDirection="column">
          {Array.from({ length: Math.ceil(listed.length / per) }, (_, n) => (
            <Box key={`line-${n}`} flexDirection="row" height={pt(TILE_H + 4)}>
              {listed.slice(n * per, n * per + per).map(b => {
                const m = mover(b.id), chosen = b.id === mine.id
                return (
                  <Button key={`bird-pick-${b.id}`} plain label={chosen ? `${plain(b)}, chosen` : plain(b)} onPress={() => choose(b)}>
                    {Svg && m ? <Svg source={tileSvg(m, plain(b), seedOf(b.id), TW, chosen)} alt={plain(b)} width={TW} height={TILE_H} /> : <Text>{plain(b)}</Text>}
                  </Button>
                )
              })}
            </Box>
          ))}
          {listed.length ? null : <Text color={MID}>No bird by that name</Text>}
        </Box>
      </Box>
    )

    // ---- its recordings: hear each, and untick the ones you would rather not hear again
    const offAll = (offStore as Record<string, number[]> | undefined) ?? {}
    const takes = ([['done', 'Song'], ['call', 'Call'], ['visit', 'Long']] as [Kind, string][]).flatMap(([kind, word]) => bird[kind].map((secs, i) => {
      const n = i + 1, key = `${kind}-${n}`, set_ = `${bird.id}:${kind}`, off = offAll[set_] ?? [], kept = !off.includes(n), sound = sonos[key]
      const flip = async () => {
        const next = kept ? [...off, n] : off.filter(k => k !== n)
        if (next.length >= bird[kind].length) { await $.ui.toast(`${plain(bird)} keeps at least one ${word.toLowerCase()}`); return }
        await $.store.set('takes_off', { ...offAll, [set_]: next })
        await redraw()
      }
      const w = colW - 10 - 32 - 80 - 40 - 34 - 24
      return (
        <Box key={`take-${key}`} flexDirection="row" alignItems="center" height={pt(44)} paddingLeft={px(10)} paddingRight={px(8)}>
          <Box width={px(36)} flexShrink={0}>{playButton(key, 26, 'take', '#403f3b', kept ? '#f7f6f2' : '#8f8d85', `Play ${word} ${n}`)}</Box>
          <Box width={px(78)} flexShrink={0}><Text color={kept ? undefined : LOW} wrap="truncate-end">{`${word} ${n}`}</Text></Box>
          <Box flexGrow={1} flexShrink={1}>{Svg && sound && w > 24 ? <Svg source={barsSvg(sound, w, 18, playingKey === key ? accent : kept ? '#8f8d85' : '#4d4c47', CARD, playAt(key))} alt="" width={w} height={18} /> : null}</Box>
          <Box width={px(38)} flexShrink={0} justifyContent="flex-end"><Text size="footnote" tabular color={kept ? MID : LOW}>{`${Math.round(secs)} s`}</Text></Box>
          <Box width={px(34)} flexShrink={0} alignItems="center"><Button key={`keep-${key}`} plain label={kept ? `${word} ${n} is sung; leave it out` : `${word} ${n} is left out; sing it again`} onPress={flip}>{Svg ? <Svg source={tickSvg(kept)} alt="" width={18} height={18} /> : <Text>{kept ? 'Kept' : 'Skipped'}</Text>}</Button></Box>
        </Box>
      )
    }))
    const voice = (
      <Box key="voice" flexDirection="column">
        {title(`${plain(bird)} recordings`)}
        {card('c-takes', takes.flatMap((r, i) => i ? [rule(`v${i}`), r] : [r]))}
      </Box>
    )

    // ---- the settings
    const nights = /^(\d{1,2})(?::\d\d)?-(\d{1,2})(?::\d\d)?$/.exec(current(prefs, 'quiet_hours')), from = nights?.[1] ?? '22', to = nights?.[2] ?? '7'
    const hourly = (key: string, value: string, pick: (v: string) => unknown) => {
      const o = Array.from({ length: 24 }, (_, h) => [String(h), `${String(h).padStart(2, '0')}:00`] as const)
      return Select ? <Select key={key} options={o.map(([v, t]) => ({ value: v, label: t }))} value={String(Number(value))} onSelect={(v: string) => { void pick(v) }} /> : <Text>{`${value}:00`}</Text>
    }
    const sings = group('Sounds', [row('when_done'), row('when_waiting'), row('when_helper'),
      under('min_turn', 'Ignore tasks under', slide('min_turn', Math.min(120, Number(current(prefs, 'min_turn'))), 0, 120, 5, room, v => set('min_turn', v)), <Text tabular color={MID}>{Number(current(prefs, 'min_turn')) ? `${current(prefs, 'min_turn')} s` : 'None'}</Text>)])
    const silence = group('Quiet', [
      beside('quiet_hours', 'Quiet at night', toggle('quiet_hours', !!nights, v => set('quiet_hours', v === 'true' ? '22-7' : ''))),
      nights ? beside('hours', 'Hours', [hourly('quiet-from', from, v => set('quiet_hours', `${v}-${to}`)), <Text key="to" color={MID}>to</Text>, hourly('quiet-to', to, v => set('quiet_hours', `${from}-${v}`))]) : null,
      row('quiet_in_calls'), row('quiet_in_focus')])
    const listen = group('Listening', [row('presence'), row('motion'), row('in_front')])
    const air = group('Radio', [
      under('radio', 'Birdsong for', choice('radio', [['0', 'Off'], ['20', '20 min'], ['60', '1 hour'], ['120', '2 hours']], radio ? String(radioFor) : '0', async v => {
        stopRadio()
        radioFor = Number(v)
        if (radioFor) void playRadio($, prefs, radioFor).catch(() => {})
        else await showStatus($)
        await redraw()
      }), radio ? <Text color={MID}>{`until ${clock(radio.until)}`}</Text> : null)])
    const perched_ = group('On the message box', [row('size'), row('pace'), row('flights'), row('nest'), row('new_bird')])
    const extras = group('Small surprises', [row('surprises'), row('lands'), row('seeds'), row('visitors'), row('grows'), row('signs')])
    const seen = group('Alerts', [row('notify'), row('missed'), row('show_name')])
    // ---- the aviary: the same sessions, all together on their branches; only when there are several
    const W = cols * CW_PT, each = W < 340 ? 2 : W < 560 ? 3 : W < 820 ? 4 : 5, rowH = 126, seatH = 58, perched = [...rows].sort((a, b) => a.id < b.id ? -1 : 1) // each keeps its place, whatever its state
    const aviary = Svg && live && rows.length > 1 ? (
      <Box key="aviary" flexDirection="column">
        {title('Aviary')}
        {Array.from({ length: Math.ceil(perched.length / each) }, (_, i) => {
          const here = perched.slice(i * each, i * each + each), left = i % 2 === 0, col = W / each
          const b = branch(W, rowH, 66, Math.min(W * 0.97, (here.length + 0.35) * col), left, 3 + i)
          return (
            <Box key={`branch-${i}`} position="relative" flexDirection="row" justifyContent={left ? 'flex-start' : 'flex-end'} width={cols} height={pt(rowH)}>
              <Box position="absolute" top={0} left={0} width={cols} height={pt(rowH)}><Svg source={b.svg} alt="" width={W} height={rowH} /></Box>
              {(left ? here : [...here].reverse()).map(r => {
                const j = here.indexOf(r)
                const m = mover(r.who.id), off = mutedList.includes(r.at), y = b.top((left ? j + 0.5 : each - j - 0.5) * col), name = projectName(r.at)
                const how: Manner = off || hush ? 'sleep' : r.st === 'waiting' ? 'call' : r.st === 'busy' ? 'work' : 'idle'
                return (
                  <Box key={`nook-${r.id}`} width={px(col)} height={pt(rowH)} flexShrink={0}>
                    <Button key={`nook-open-${r.id}`} plain label={`${name}: ${plain(r.who)}`} onPress={async () => { target = r.id === sid ? undefined : r.id; family = undefined; wanted = ''; await redraw() }}>
                      <Box flexDirection="column" alignItems="center" width={px(col)} height={pt(rowH)}>
                        <Box height={pt(Math.max(0, y - seatH + 1.5))} />
                        {m ? <Svg source={aliveSvg(m, how, seedOf(r.id + r.who.id), 60, seatH)} alt={plain(r.who)} width={60} height={seatH} /> : <Box height={pt(seatH)} />}
                        <Box height={pt(Math.max(0, 92 - y))} />
                        <Text size="footnote" wrap="truncate-end" color={r.st === 'waiting' && !off ? WARM : r.id === shownId ? undefined : MID}>{name}</Text>
                      </Box>
                    </Button>
                  </Box>
                )
              })}
            </Box>
          )
        })}
      </Box>
    ) : null
    const changed = Object.keys((await overrides($))).length > 0
    const reset = changed ? <Box key="reset" flexDirection="row"><Button key="reset-all" plain dimColor onPress={async () => { await $.store.delete('settings'); await refreshPrefs($, prefs, opts); await redraw() }}>Reset settings</Button></Box> : null

    const stack = (key: string, ...kids: RenderChildren[]) => <Box key={key} width={colC} flexShrink={0} flexDirection="column" gap={pt(22)}>{kids}</Box>
    probe.draw = Date.now() - t0
    return (
      <Box flexDirection="column" gap={pt(18)}>
        {bar}
        {many === 1 ? stack('one', sessions, hero, grid, perched_, extras, voice, air, sings, silence, listen, seen, reset) : (
          <Box key="many" flexDirection="row" gap={GAP} alignItems="flex-start">
            {many === 3 ? [stack('a', sessions, hero), stack('b', grid, perched_, extras), stack('c', voice, air, sings, silence, listen, seen, reset)] : [stack('a', sessions, hero, voice, air, sings), stack('b', grid, perched_, extras, silence, listen, seen, reset)]}
          </Box>
        )}
        {aviary}
      </Box>
    )
  })

  // The person pressed Esc or Stop: they are right there, no need to sing.
  // What the session is about, for the line and the notification.
  on('prompt.submit', async ($, e, next) => {
    try {
      const kind = e.origin?.kind
      void birdSees($, 'sent')
      if (!e.command && (kind === 'composer' || kind === 'bridge')) topic = topicOf(e.text ?? '') || topic
    } catch { /* never in the way */ }
    return next(e)
  }).catch(($, e, next) => next(e))

  on('session.stop', async ($, e, next) => {
    if (e.isTurnRunning) skipNextDone = true
    return next(e)
  })

  // The person's wheel is never answered with another place. An older version held the page where it was
  // after each draw, but a scroll itself draws the pane: every fast move upward was refused (Tristan, 22/12).
  // The jumps to the top it fought came from opening the pane with `focus: true`: the app then keeps the
  // focused control, the first one, in view at every draw. The pane opens without it.
  on('ui.scroll', { requestId: PANE }, ($, e, next) => {
    if (probe.on) note(`moved ${e.origin.kind} ${e.offset}/${e.contentRows}`)
    return next(e)
  }).catch(($, e, next) => next(e))

  // A helper (a subagent) is done: a single call from far off, softly, at most once in 45 seconds
  // (Tristan, 17/12: the main task gets the song, a subagent just a call).
  let helperAt = 0
  on('classic.SubagentStop', async ($, e, next) => {
    try {
      const now = await $.clock.now()
      if (prefs.whenHelper === 'call' && state === 'busy' && now - helperAt > 45_000) {
        helperAt = now
        const { bird, root } = await projectBird($)
        if (!(await quietReason($, prefs, root)) && !(await holdReason($, prefs, 'done'))) void sing($, bird, 'call', 2, prefs.volume * 0.5).catch(() => {})
      }
    } catch { /* never in the way */ }
    return next(e)
  }).catch(($, e, next) => next(e))

  // What Claude answered last, and what still runs, for the notification.
  on('classic.Stop', async ($, e, next) => {
    try {
      saidFirst = firstSentence(String(e.last_assistant_message ?? ''))
      const bg = (e.background_tasks ?? []) as { description?: string }[]
      busyAfter = bg.length ? (bg.length === 1 ? String(bg[0]!.description ?? '1 task').slice(0, 60) : `${bg.length} tasks`) : ''
    } catch { /* never in the way */ }
    return next(e)
  }).catch(($, e, next) => next(e))

  // The turn ended on an API error (rate limit, overload...): that needs the person.
  on('classic.StopFailure', async ($, e, next) => {
    skipNextDone = true
    reminder?.abort()
    void birdSees($, 'error')
    if (prefs.whenWaiting !== 'silent') {
      const why = String(e.error ?? 'error').replace(/_/g, ' ')
      void announce($, prefs, 'call', `stopped: ${why}`).catch(() => {})
    }
    return next(e)
  })

  // Watch where Claude works, to tell projects apart in sessions started in home.
  // Only watches: whatever goes wrong here, the tool call goes on untouched.
  let sawAt = 0
  on('tool.call', async ($, e, next) => {
    try {
      homeDir ??= (await $.env.get('HOME')) ?? ''
      noteWork(pathsOf(e as unknown as Record<string, unknown>))
      const what = TOOLS[String(e.tool)]
      if (what && Date.now() - sawAt > 3500) { sawAt = Date.now(); void birdSees($, what) } // the bird follows the work, not every call
    } catch { /* never in the way of a tool */ }
    const r = await next(e)
    if (r.isError) void birdSees($, 'error')
    return r
  }).catch(($, e, next) => next(e))

  on('classic.CwdChanged', async ($, e, next) => {
    try {
      homeDir ??= (await $.env.get('HOME')) ?? ''
      noteWork([e.new_cwd, e.new_cwd])
    } catch { /* ignore */ }
    return next(e)
  }).catch(($, e, next) => next(e))

  on('session.end', async ($, e, next) => {
    try {
      const sid = await $.session.id()
      for (let attempt = 0; attempt < 3; attempt++) {
        const read = await $.store.get('sessions', { isVersioned: true })
        const seats: Seats = { ...((read.value as Seats) ?? {}) }
        if (!seats[sid]) break
        delete seats[sid]
        if ((await $.store.set('sessions', seats, { ifVersion: read.version })).isSet) break
      }
    } catch { /* never in the way */ }
    return next(e)
  })

  on('session.state', async ($, e, next) => {
    const before = state
    state = e.status
    session = e.status
    if (e.status !== 'busy') void touchSeat($).catch(() => {})
    if (e.status !== before) void seatStatus($, e.status, topic).catch(() => {})
    if (!singing && e.status !== before) void perchMood($, e.status === 'busy' ? 'work' : e.status === 'waiting' ? 'call' : 'idle')
    if (before === 'busy' && e.status === 'idle') {
      void birdSees($, 'done')
      const took = turnStart === undefined ? 0 : (await $.clock.now()) - turnStart
      void (async () => {
        if (prefs.nest && !skipNextDone) await nestGrows($)
        await lookAround($, prefs)
        // after a long task, now and then, a seed falls beside the bird: throw it, or let it eat
        if (prefs.seeds && took > 90_000 && Date.now() - seedAt > 12 * 60_000 && Math.random() < 0.6) { seedAt = Date.now(); await $.clock.sleep(5000); await birdSees($, 'seed') }
      })().catch(() => {})
    }
    if (e.status !== 'busy') await refreshPrefs($, prefs, opts).catch(() => {})
    if (e.status === 'busy') {
      reminder?.abort()
      forest?.abort(); forest = undefined
      if (before !== 'busy') stopSinging() // the person is back: let the bird go
      if (before === 'idle') { turnStart = await $.clock.now(); skipNextDone = false; worked = new Map() }
    } else if (e.status === 'waiting') {
      if (e.waitingFor !== 'dialog open' && before !== 'waiting' && prefs.whenWaiting !== 'silent') {
        reminder?.abort()
        const r = new AbortController()
        reminder = r
        void (async () => {
          await announce($, prefs, 'call', 'needs you')
          if (prefs.whenWaiting !== 'call') return
          await $.clock.sleep(REMINDER_MS, { signal: r.signal })
          if (!r.signal.aborted && state === 'waiting') await announce($, prefs, 'call', 'still needs you', REMINDER_GAIN)
        })().catch(() => {})
      }
    } else {
      reminder?.abort()
      if (before === 'waiting') stopSinging() // answered: a call still singing would be a lie
      const end: number = await $.clock.now()
      const long = turnStart !== undefined && end - turnStart >= prefs.minTurnMs
      if (before !== 'idle' && long && !skipNextDone && prefs.whenDone !== 'silent') {
        const kind: Kind = prefs.whenDone === 'visit' ? 'visit' : 'done'
        turnMs = end - turnStart!
        void $.clock.sleep(250).then(() => announce($, prefs, kind, 'is done')).catch(() => {})
        if (prefs.whenDone === 'forest') {
          // Tristan, 17/12: a finished session you should look at keeps its bird singing, rarely and
          // never alike, from further each time, like a wood; it stops the moment you are back, and
          // after an hour at most
          forest?.abort()
          const f = new AbortController()
          forest = f
          void (async () => {
            const until = end + 60 * 60_000
            for (let n = 1; n <= 12; n++) {
              await $.clock.sleep(Math.round(between(70_000, 200_000) * (1 + n * 0.25)), { signal: f.signal })
              if (f.signal.aborted || state !== 'idle' || (await $.clock.now()) > until || prefs.whenDone !== 'forest') return
              await announce($, prefs, 'done', 'is still done', Math.max(0.45, 0.85 - n * 0.06))
            }
          })().catch(() => {})
        }
      }
      turnStart = undefined
      skipNextDone = false
    }
    void showStatus($).catch(() => {})
    return next(e)
  })

  on('command.run', { command: 'bird' }, async ($, e) => {
    const { bird, root } = await projectBird($)
    const project = projectName(root)
    const args = e.args.trim()
    const [first = '', ...rest] = args.split(/\s+/)
    const word = fold(first)

    if (!args) {
      void perchOpen($, 'command')
      void sing($, bird, 'done', 1, prefs.volume, false)
      const muted = (await mutedProjects($)).includes(root)
      return { text: `${bird.name} keeps this session company in ${project}${muted ? ', quiet here' : ''}. Its panel is open beside the chat; /bird help lists the commands.` }
    }

    if (word === 'help') {
      return { text: [
        '/bird list              all the birds, and which project has which',
        '/bird <name>            give this project another bird',
        '/bird seed              a seed for it: pick it up and throw it, or let it eat',
        '/bird fly               a turn over the chat',
        '/bird sky [off]         let it cross the whole window, far behind the text (an experiment)',
        '/bird play [done | call | visit] [name]   listen',
        '/bird random            a bird no other project has',
        '/bird off | on          mute or unmute this project',
        '/bird radio [30m | off] the birds of your projects around you, near and far',
        '/hush [20m | 2h | off]  hush every project for a while',
      ].join('\n') }
    }

    if (word === 'seed' || word === 'feed') { await birdSees($, 'seed'); return { text: `A seed for ${short(bird)}.` } }
    if (word === 'sky') {
      const to = fold(rest[0] ?? '')
      if (to === 'off') {
        await $.store.set('sky', false); skyOn = false
        await $.theme.clear(); await stirUp($)
        return { text: `${short(bird)} stays near the message box.` }
      }
      const set = await openSky($)
      if (!set.isDrawn) { skyOn = false; return { text: `The sky needs the desktop app: ${set.reason}` } }
      await $.store.set('sky', true)
      await birdSees($, 'fly')
      return { text: `${short(bird)} now crosses the whole window when it takes a turn. An experiment: it stands in for the window's background. /bird sky off to stop.` }
    }
    if (word === 'fly') { await birdSees($, 'fly'); return { text: `${short(bird)} takes a turn over the chat.` } }

    if (word === 'list' || word === 'all') {
      const projects: Projects = ((await $.store.get('projects')) as Projects) ?? {}
      const owners = new Map<string, string[]>()
      for (const [r, id] of Object.entries(projects)) owners.set(id, [...(owners.get(id) ?? []), projectName(r)])
      const lines: string[] = []
      let cat = ''
      for (const b of BIRDS) {
        if (b.cat !== cat) { cat = b.cat; lines.push('', HEADINGS[cat] ?? cat) }
        const who = owners.get(b.id)
        lines.push(`  ${b.id === bird.id ? '>' : ' '} ${b.name}${who ? `  (${who.join(', ')})` : ''}`)
      }
      return { text: lines.join('\n').trim() }
    }

    if (['play', 'listen', 'hear', 'try'].includes(word)) {
      const k = fold(rest[0] ?? '')
      const kind: Kind | undefined = k.startsWith('c') ? 'call' : k.startsWith('v') ? 'visit' : k.startsWith('d') ? 'done' : undefined
      const name = (kind ? rest.slice(1) : rest).join(' ')
      const who = name ? findBird(name) : bird
      if (!who) return { text: `No bird called "${name}". /bird list shows them all.` }
      void sing($, who, kind ?? 'done', 1, prefs.volume, false)
      return { text: `${who.name}, ${kind ?? 'done'}.${who.id === bird.id ? '' : ` /bird ${who.id} to keep it for ${project}.`}` }
    }

    if (word === 'radio') {
      const minutes = parseDuration(rest.join(' '))
      if (minutes === undefined) return { text: 'Try /bird radio, /bird radio 2h or /bird radio off.' }
      if (minutes === 0) {
        stopRadio()
        await showStatus($)
        return { text: 'Radio off.' }
      }
      const birds = await cast($, bird)
      void playRadio($, prefs, minutes === 60 && !rest.length ? 30 : minutes).catch(() => {})
      return { text: `Bird radio for ${minutes === 60 && !rest.length ? 30 : minutes} min: ${birds.map(short).join(', ')}. /bird radio off to stop.` }
    }

    if (word === 'off' || word === 'mute') {
      const muted = await mutedProjects($)
      if (!muted.includes(root)) await $.store.set('muted', [...muted, root])
      stopSinging()
      return { text: `${short(bird)} is quiet in ${project}. /bird on to hear it again.` }
    }
    if (word === 'on' || word === 'unmute') {
      await $.store.set('muted', (await mutedProjects($)).filter(r => r !== root))
      void sing($, bird, 'done', 1, prefs.volume, false)
      return { text: `${short(bird)} sings again in ${project}.` }
    }

    let chosen: Bird | undefined
    if (word === 'random' || word === 'another') {
      const taken = new Set(Object.values(((await $.store.get('projects')) as Projects) ?? {}))
      const free = BIRDS.filter(b => !taken.has(b.id))
      const pool = free.length ? free : BIRDS.filter(b => b.id !== bird.id)
      chosen = pool[Math.floor(Math.random() * pool.length)]
    } else {
      chosen = findBird(args)
    }
    if (!chosen) return { text: `No bird called "${args}". /bird list shows them all.` }
    await setProjectBird($, root, chosen.id)
    void sing($, chosen, 'done', 1, prefs.volume, false)
    return { text: `${project} now has a ${chosen.name.toLowerCase()} (${chosen.latin}).` }
  })

  on('command.run', { command: 'hush' }, async ($, e) => {
    const minutes = parseDuration(e.args)
    if (minutes === undefined) return { text: 'Try /hush, /hush 20m, /hush 2h or /hush off.' }
    if (minutes === 0) {
      await $.store.delete('hush_until')
      await showStatus($)
      return { text: 'The birds are back.' }
    }
    const until = (await $.clock.now()) + minutes * 60_000
    await $.store.set('hush_until', until)
    stopSinging()
    stopRadio()
    reminder?.abort()
    await showStatus($)
    return { text: `Hushed until ${clock(until)}, in every project. /hush off to bring them back.` }
  })
}
