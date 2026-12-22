import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, RenderChildren } from 'claude-code'
import { BIRDS, type Bird } from './birds'
import { birdSvg, type Mood } from './bird-svg'
import { DRAWN_IDS } from './drawn'
import { segWidths } from './seg'
import { decodePng, frameRects } from './png'

// The Boule birds (round, three-quarter, big eyes): one PNG sprite sheet a mood in assets/boule,
// read here into the perch's runs (x.y.w.c a stretch of one colour) once a mood, a few kept.
type Sprite = { W: number; H: number; pal: string[]; frames: string[]; seq: number[] }
type BouleIndex = Record<string, Record<string, { w: number; h: number; n: number; seq: number[] }>>
let bouleIndex: BouleIndex | null | undefined
const bouleCache = new Map<string, Promise<Sprite | null>>()
function boule($: EngineInterface, id: string, mood: string): Promise<Sprite | null> {
  const key = `${id}-${mood}`
  let got = bouleCache.get(key)
  if (!got) {
    got = (async () => {
      if (bouleIndex === undefined) {
        const text = await $.fs.read(`${$.plugin.root}/assets/boule/index.json`).catch(() => '')
        bouleIndex = text ? JSON.parse(String(text)) as BouleIndex : null
      }
      const m = bouleIndex?.[id]?.[mood]
      if (!m) return null
      const r = await $.fs.read(`${$.plugin.root}/assets/boule/${key}.png`, { as: 'bytes' }).catch(() => null)
      if (!r) return null
      const bin = atob(r.base64), bytes = new Uint8Array(bin.length)
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
      const s = decodePng(bytes)
      const col = Math.floor(s.w / m.w)
      return { W: m.w, H: m.h, pal: s.pal, frames: Array.from({ length: m.n }, (_, f) => frameRects(s, col, f, m.w, m.h)), seq: m.seq }
    })().catch(() => null)
    if (bouleCache.size >= 6) bouleCache.delete(bouleCache.keys().next().value!)
    bouleCache.set(key, got)
  }
  return got
}

// The hand-drawn bird when there is one, scaled to `px` screen points a pixel; else the old sprite.
const drawnCache = new Map<string, string>()
// A Boule bird drawn at px points an old pixel is drawn at px * BOULE_SCALE an own pixel: as wide on screen.
const BOULE_SCALE = 0.7
// The Boule bird still, first picture of the mood, as an SVG cut to the bird.
async function bouleStill($: EngineInterface, id: string, mood: Mood, px: number): Promise<string | null> {
  const d = await boule($, id, mood)
  if (!d) return null
  const rects = (d.frames[d.seq[0] ?? 0] ?? '').split(' ').filter(Boolean).map(r => r.split('.').map(Number))
  if (!rects.length) return null
  let x0 = d.W, y0 = d.H, x1 = 0, y1 = 0
  for (const [x = 0, y = 0, w = 1, , h = 1] of rects) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x + w); y1 = Math.max(y1, y + h) }
  const q = px * BOULE_SCALE, vw = x1 - x0, vh = y1 - y0
  const body = rects.map(([x, y, w, c, h = 1]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${d.pal[c ?? 0]}"/>`).join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(vw * q)}" height="${Math.round(vh * q)}" viewBox="${x0} ${y0} ${vw} ${vh}" shape-rendering="crispEdges">${body}</svg>`
}
const art = async ($: EngineInterface, id: string, mood: Mood, px: number, bg?: string) => {
  const round = await bouleStill($, id, mood, px)
  if (round) return round
  if (!DRAWN_IDS.includes(id)) return birdSvg(id, mood, px, bg)
  const key = `${id}-${mood}`
  let svg = drawnCache.get(key)
  if (svg === undefined) {
    svg = String(await $.fs.read(`${$.plugin.root}/assets/drawn/${key}.svg`).catch(() => ''))
    drawnCache.set(key, svg)
  }
  if (!svg) return birdSvg(id, mood, px, bg)
  return svg.replace(/ width="(\d+)" height="(\d+)"/, (_, w, h) => ` width="${+w * px}" height="${+h * px}"`)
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
  space: Space
  movement: Movement
  notify: 'calls' | 'all' | 'none'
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
    notify: pick(options.notify, ['calls', 'all', 'none'] as const, 'all'),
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

type Seat = { bird: string; root: string; at: number; status?: 'busy' | 'waiting' | 'idle'; topic?: string }
type Seats = Record<string, Seat>
const LIVE_MS = 12 * 3600_000 // a session not heard from for this long no longer holds its bird
const KEEP_MS = 7 * 24 * 3600_000

/**
 * The bird of this session. Every open session has its own, so a song says which one
 * finished: the project's bird for the first session there, a free one for the others.
 */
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
    if (known && !clash) return { bird: known, root, isNew: false }
    const taken = new Set(Object.entries(seats).filter(([id, s]) => id !== sid && now - s.at < LIVE_MS).map(([, s]) => s.bird))
    const projects: Projects = ((await $.store.get('projects')) as Projects) ?? {}
    const own = byId(projects[root])
    // A free bird, and one no other project already has where possible, so each place keeps its own voice.
    const others = new Set(Object.entries(projects).filter(([r]) => r !== root).map(([, id]) => id))
    // shortcut: only the hand-drawn birds are handed out until every species is drawn
    const order = [...GENTLE_FIRST, ...BIRDS.map(b => b.id)].filter(id => !taken.has(id) && byId(id) && DRAWN_IDS.includes(id))
    const free = order.find(id => !others.has(id)) ?? order[0]
    const chosen = own && !taken.has(own.id) ? own : byId(free) ?? DEFAULT
    const kept: Seats = Object.fromEntries(Object.entries(seats).filter(([, s]) => now - s.at < KEEP_MS))
    const { isSet } = await $.store.set('sessions', { ...kept, [sid]: { bird: chosen.id, root, at: now } }, { ifVersion: read.version })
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
    const { isSet } = await $.store.set('sessions', { ...seats, [sid]: { ...mine, status, topic: about, at: await $.clock.now() } }, { ifVersion: read.version })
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
  const sid = await $.session.id()
  for (let attempt = 0; attempt < 4; attempt++) {
    const read = await $.store.get('sessions', { isVersioned: true })
    const seats: Seats = (read.value as Seats) ?? {}
    const { isSet } = await $.store.set('sessions', { ...seats, [sid]: { bird: id, root, at: await $.clock.now() } }, { ifVersion: read.version })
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
  const placed = !asWav && space !== 'off' && (await placedPlay($, bird, kind, asset, gain, far, signal))
  if (!placed && !signal.aborted) {
    try {
      await $.audio.play({ asset }, { gain: Math.min(4, gain), signal })
    } catch { /* no player here (a Linux or Windows terminal): stay silent */ }
  }
  if (shared) await leaveChorus($, me)
}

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
  void showStatus($)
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
    void showStatus($)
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
const CALLING = '#f0a35e' // the warm word for a session that needs you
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
const perch = atom({ plugin: 'birds-in-claude', key: 'perch' } as const, { mood: 'idle' as Mood, beat: 0 })
/** What the perched bird does now; a new beat restarts its gesture. */
async function perchMood($: EngineInterface, mood: Mood) {
  await update($, perch, p => ({ mood, beat: p.beat + 1 })).catch(() => {})
}

type Choice = readonly (readonly [string, string])[]
/** The settings the panel shows, in the words of the settings file; the panel's pick wins. */
// The bird's real takes, drawn from their sound (assets/waves, made by ecoute/directions/peaks.py).
const wavesCache = new Map<string, Record<string, number[]>>()
async function wavesOf($: EngineInterface, id: string): Promise<Record<string, number[]>> {
  if (!wavesCache.has(id)) {
    const text = await $.fs.read(`${$.plugin.root}/assets/waves/${id}.json`).catch(() => '')
    wavesCache.set(id, text ? JSON.parse(String(text)) : {})
  }
  return wavesCache.get(id)!
}
/** The drawing cut to the columns the bird uses in any frame (the canvas has room for hops). */
const leftCache = new Map<string, number>()
/** The first pose of an animated drawing alone: no style, one group, for small tiles. */
export function still(svg: string): string {
  const head = /^<svg[^>]*>/.exec(svg)?.[0]
  const first = /<g class="[^"]*">([\s\S]*?)<\/g>/.exec(svg)?.[1]
  return head && first !== undefined ? `${head}${first}</svg>` : svg
}
async function trimmed($: EngineInterface, id: string, svg: string): Promise<string> {
  if (!leftCache.has(id)) {
    let min = 0
    const text = await $.fs.read(`${$.plugin.root}/assets/perch/${id}-idle.json`).catch(() => '')
    if (text) {
      const d = JSON.parse(String(text)) as { frames: string[] }
      min = Math.min(...d.frames.flatMap(f => f.split(' ').filter(Boolean).map(r => Number(r.split('.')[0]))))
    }
    leftCache.set(id, Number.isFinite(min) ? min : 0)
  }
  const left = leftCache.get(id)!
  if (!left) return svg
  return svg.replace(/ width="(\d+)" height="(\d+)" viewBox="0 0 (\d+) (\d+)"/, (_, w, h, vw, vh) =>
    ` width="${Math.round(+w * (+vw - left) / +vw)}" height="${h}" viewBox="${left} 0 ${+vw - left} ${vh}"`)
}

// The bird's real takes as sonograms (assets/sono, made by ecoute/directions/sono.py): 48 rows of
// 240 digits 0 to 7 per take, the top row the highest pitch.
const SONO_W = 960 // wider than any pane: the Svg shrinks it to its slot
const sonoCache = new Map<string, Record<string, string[]>>()
async function sonoOf($: EngineInterface, id: string): Promise<Record<string, string[]>> {
  if (!sonoCache.has(id)) {
    const text = await $.fs.read(`${$.plugin.root}/assets/sono/${id}.json`).catch(() => '')
    sonoCache.set(id, text ? JSON.parse(String(text)) : {})
  }
  return sonoCache.get(id)!
}
/** The pitch range the bird uses across all its takes, so its notes fill the strip. */
export function bandOf(takes: Record<string, string[]>): [number, number] {
  const all = Object.values(takes), F = all[0]?.length ?? 1
  const used = Array.from({ length: F }, (_, r) => all.reduce((n, t) => n + [...(t[r] ?? '')].filter(c => c >= '4').length, 0))
  const total = used.reduce((a, b) => a + b, 0) || 1
  let r0 = 0, r1 = F - 1, acc = 0
  while (r0 < F - 1 && (acc += used[r0]!) < total * 0.04) r0++
  acc = 0
  while (r1 > r0 && (acc += used[r1]!) < total * 0.04) r1--
  return [Math.max(0, r0 - 2), Math.min(F - 1, r1 + 2)]
}
/** Time left to right, pitch bottom to top, rows merged to fit; silent ends trimmed. */
// `play`: the take is sounding, `at` seconds in, of `dur`: the part still to come is dimmed and a
// playhead crosses the picture by CSS, so it moves with no redraw of ours.
// The picture without its playhead is the same at every redraw: kept, so a redraw costs no drawing.
const sonoMemo = new WeakMap<string[], Map<string, string>>() // per take: its rows are cached in sonoCache, so the same array
export function sonoSvg(all: string[], band: [number, number], w: number, h: number, ink: string, wanted: number, play?: { at: number; dur: number }): string {
  if (play) return sonoDraw(all, band, w, h, ink, wanted, play)
  let m = sonoMemo.get(all)
  if (!m) sonoMemo.set(all, m = new Map())
  const k = `${band}|${w}|${h}|${ink}|${wanted}`
  let v = m.get(k)
  if (v === undefined) m.set(k, v = sonoDraw(all, band, w, h, ink, wanted))
  return v
}
function sonoDraw(all: string[], [r0, r1]: [number, number], w: number, h: number, ink: string, wanted: number, play?: { at: number; dur: number }): string {
  const rows = all.slice(r0, r1 + 1), R = Math.max(1, Math.min(wanted, rows.length)), k = rows.length / R, T = rows[0]?.length ?? 0
  const loud = (x: number) => rows.some(r => r[x]! > '2') // the same gate as the drawing below
  let a = 0, z = T - 1
  while (a < z && !loud(a)) a++
  while (z > a && !loud(z)) z--
  a = Math.max(0, a - 1); z = Math.min(T - 1, z + 1)
  // whole pixels per cell, so nothing blurs; columns merged when the strip is narrower than the take
  const span = z - a + 1, merge = Math.max(1, Math.ceil(span / w)), cols = Math.ceil(span / merge)
  const steps = [0, 0, 0, 0.3, 0.48, 0.66, 0.84, 1]
  const X = (c: number) => Math.round(c * w / cols), Y = (r: number) => Math.round(r * h / R)
  let out = ''
  for (let r = 0; r < R; r++) {
    const level = (c: number) => {
      let v = 0
      for (let j = Math.floor(r * k); j < Math.floor((r + 1) * k); j++) for (let x = a + c * merge; x < Math.min(z + 1, a + (c + 1) * merge); x++) v = Math.max(v, Number(rows[j]![x]))
      return v >= 3 ? v : 0
    }
    // one rect per run of a level, so a long take stays under the 131072 characters an Svg may hold
    for (let c = 0; c < cols;) {
      const v = level(c)
      let e = c + 1
      while (e < cols && level(e) === v) e++
      if (v) out += `<rect x="${X(c)}" y="${Y(r)}" width="${X(e) - X(c)}" height="${Y(r + 1) - Y(r)}" fill-opacity="${steps[v]}"/>`
      c = e
    }
  }
  let head = '', style = ''
  if (play && T) {
    const W = Math.round(w), t0 = (a / T) * play.dur, t1 = ((z + 1) / T) * play.dur
    // the style first, as in the birds' own drawings, which the app animates
    style = `<style>.ph{animation:ph ${Math.max(0.1, t1 - t0).toFixed(2)}s linear ${(t0 - play.at).toFixed(2)}s both}@keyframes ph{from{transform:translateX(0px)}to{transform:translateX(${W}px)}}</style>`
    head = `<g class="ph"><rect width="${W}" height="${h}" fill="#212120" fill-opacity=".62"/><rect width="2" height="${h}" fill="#f4f4f1"/></g>`
  }
  // drawn wide and stretched to whatever the slot gives (Tristan, 17/12: the waves stopped short of the card)
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(w)}" height="${h}" viewBox="0 0 ${Math.round(w)} ${h}" preserveAspectRatio="none" fill="${ink}" shape-rendering="crispEdges">${style}${out}${head}</svg>`
}

/** The bird's own main colour, light enough to read on a dark pane. */
const inkCache = new Map<string, string>()
// the black birds have no light colour of their own: their sheen, or the blackbird's beak
const DARK_INK: Record<string, string> = { blackbird: '#e8b020', 'carrion-crow': '#8d9ad0', magpie: '#78aec4' }
async function inkOf($: EngineInterface, id: string): Promise<string> {
  if (DARK_INK[id]) return DARK_INK[id]!
  if (inkCache.has(id)) return inkCache.get(id)!
  let ink = '#c8b48f'
  const text = await $.fs.read(`${$.plugin.root}/assets/perch/${id}-idle.json`).catch(() => '')
  if (text) {
    const d = JSON.parse(String(text)) as { pal: string[]; frames: string[] }
    const area = new Map<number, number>()
    for (const r of (d.frames[0] ?? '').split(' ')) { const [, , w, c] = r.split('.').map(Number); area.set(c!, (area.get(c!) ?? 0) + w!) }
    const light = (hex: string) => { const n = parseInt(hex.slice(1, 7), 16); return (0.3 * (n >> 16) + 0.59 * ((n >> 8) & 255) + 0.11 * (n & 255)) / 255 }
    const best = [...area].filter(([c]) => /^#[0-9a-f]{6}/i.test(d.pal[c] ?? '') && light(d.pal[c]!) > 0.4).sort((x, y) => y[1] - x[1])[0]
    if (best) ink = d.pal[best[0]]!.slice(0, 7)
  }
  inkCache.set(id, ink)
  return ink
}
/** Bars, square like the bird's pixels; height follows loudness (square root, so quiet notes show). */
export function waveSvg(peaks: number[], width: number, height: number, ink: string): string {
  const n = peaks.length, step = width / n, bar = Math.max(1, Math.floor(step * 0.6))
  const rects = peaks.map((p, i) => {
    const h = Math.round(Math.sqrt(p / 9) * height)
    if (h < 1) return ''
    return `<rect x="${Math.round(i * step)}" y="${Math.round((height - h) / 2)}" width="${bar}" height="${h}"/>`
  }).join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(width)}" height="${height}" viewBox="0 0 ${Math.round(width)} ${height}" fill="${ink}" shape-rendering="crispEdges">${rects}</svg>`
}
/** One take, chosen by the person, at their volume. */
// Timings, shown only in the test bench session (the mod's own folder), to find what makes the pane slow.
const probe = { on: false, msgAt: 0, wait: 0, ipc: 0, draw: 0, renders: 0, msgs: 0, log: [] as string[] }
const note = (w: string) => { probe.log.push(w); if (probe.log.length > 8) probe.log.shift() }

// The take the person is listening to from the panel, if any: the panel draws its playhead and a
// stop sign, and the bird on the message box sings along.
let listening: { bird: string; key: string; from: number; dur: number; ctl: AbortController } | undefined
async function playTake($: EngineInterface, bird: Bird, kind: Kind, i: number, volume: number) {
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
  if (again) { note('stop'); await perchMood($, 'idle'); return }
  note(`play ${key}`)
  const me = { bird: bird.id, key, from: now, dur: bird[kind][i - 1] ?? 5, ctl: new AbortController() }
  listening = me
  await $.store.set(`last_sung:${bird.id}`, { kind, n: i, at: now }).catch(() => {})
  await perchMood($, kind === 'call' ? 'call' : 'sing') // redraws the pane too, once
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
  listening = undefined
  await perchMood($, 'idle')
}

const ROWS: readonly (readonly [string, string, Choice])[] = [
  ['when_done', 'Claude is done', [['forest', 'Until you\'re back'], ['phrase', 'A phrase'], ['visit', 'A visit'], ['silent', 'Nothing']]],
  ['when_helper', 'A helper is done', [['call', 'A call'], ['silent', 'Nothing']]],
  ['when_waiting', 'Claude needs you', [['call', 'Calls twice'], ['once', 'Once'], ['silent', 'Nothing']]],
  ['min_turn', 'Only after', [['0', 'Any turn'], ['10', '10 s'], ['20', '20 s'], ['45', '45 s'], ['90', '90 s']]],
  ['in_front', 'Claude in front', [['softer', 'Further'], ['silent', 'Silent'], ['same', 'Same']]],
  ['volume', 'Volume', [['20', '20'], ['40', '40'], ['60', '60'], ['80', '80'], ['100', '100']]],
  ['presence', 'Distance', [['desk', 'Desk'], ['window', 'Window'], ['garden', 'Garden']]],
  ['motion', 'Movement', [['wide', 'Wide'], ['natural', 'Natural'], ['subtle', 'Subtle'], ['fixed', 'Still'], ['off', 'Centred']]],
  ['quiet_hours', 'Quiet hours', [['', 'None'], ['12-14', '12 to 14'], ['20-8', '20 to 8'], ['22-7', '22 to 7']]],
  ['quiet_in_calls', 'During calls', [['true', 'Wait'], ['false', 'Sing']]],
  ['quiet_in_focus', 'During Focus', [['true', 'Wait'], ['false', 'Sing']]],
  ['notify', 'Notifications', [['all', 'Always'], ['calls', 'Needs you'], ['none', 'Never']]],
  ['show_name', 'Line in the bar', [['true', 'Shown'], ['false', 'Hidden']]],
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
    case 'quiet_in_calls': return String(prefs.quietInCalls)
    case 'quiet_in_focus': return String(prefs.quietInFocus)
    case 'min_turn': return String(Math.round(prefs.minTurnMs / 1000))
    case 'quiet_hours': return prefs.quietHours.replace(/\s/g, '')
    case 'show_name': return String(prefs.showName)
    default: return ''
  }
}

function heldLine(): string | undefined {
  if (!held) return undefined
  return held.kind === 'call' ? 'a call is waiting for the microphone to be free' : 'a song is kept for when the microphone is free'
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
  let paneOffset = 0 // the pane's first row shown, as the person left it
  let holdScroll: { offset: number; until: number } | undefined
  let editSeat: string | undefined // the session row opened for editing in the panel
  let skipNextDone = false // the person stopped the turn, or an error already called them

  on('session.start', async ($, e, next) => {
    await $.command.register({ name: 'bird', description: "This project's bird: hear it, change it, list them all", argumentHint: '[list | play | random | radio | off | on | <name>]', immediate: true })
    await $.command.register({ name: 'hush', description: 'Hush every bird for an hour (or /hush 20m, /hush 2h, /hush off)', argumentHint: '[duration | off]', immediate: true })
    await refreshPrefs($, prefs, opts).catch(() => {})
    await forgetUndrawn($).catch(() => {})
    await showStatus($)
    // Test bench: a session opened in the mod's own folder shows the panel at once, so it can be looked at.
    const here = String(await $.session.root().catch(() => ''))
    probe.on = here.endsWith('/Voliere/mod/birds-in-claude')
    if (here.endsWith('/Voliere/mod/birds-in-claude')) void $.ui.open({ id: PANE, title: 'Birds in Claude' }).catch(() => {})
    return next(e)
  })

  // The bird standing on the top edge of the message box, small; a click on it opens the panel.
  const perchData = new Map<string, unknown>()
  on('ui.render', { component: 'BesidePrompt' }, async ($, e, next) => {
    if (e.surface !== 'desktop') return next(e)
    const { Box, Client } = $.ui.resolve(e)
    const { bird, root } = await projectBird($)
    const asleep = (await mutedProjects($)).includes(root) || (await hushedUntil($)) > 0
    const p = await read($, perch)
    const mood: Mood = asleep ? 'sleep' : e.props.isWorking ? 'work' : p.mood
    // the Boule bird: drawn at about 75 pixels, 1 point a pixel: the bird as big on screen as the old one
    const round = await boule($, bird.id, mood)
    if (round) {
      const PX = 1, CW = 8, CH = 17
      return (
        <Box width={0}>
          <Box position="absolute" anchor="above" right={4}>
            <Client key="perch" module="./perch.ts" props={{ ...round, px: PX, cw: CW, ch: CH }} width={(round.W * PX) / CW} height={(round.H * PX) / CH} />
          </Box>
        </Box>
      )
    }
    if (!DRAWN_IDS.includes(bird.id)) return next(e)
    const key = `${bird.id}-${mood}`
    if (!perchData.has(key)) {
      const text = await $.fs.read(`${$.plugin.root}/assets/perch/${key}.json`).catch(() => '')
      if (!text) return next(e)
      perchData.set(key, JSON.parse(String(text)))
    }
    const d = perchData.get(key) as { W: number; H: number }
    // shortcut: a cell's size in points is guessed (8 by 17); measure it in the app if the bird looks stretched
    const PX = 1.5, CW = 8, CH = 17
    return (
      <Box width={0}>
        <Box position="absolute" anchor="above" right={4}>
          <Client key="perch" module="./perch.ts" props={{ ...d, px: PX, cw: CW, ch: CH }} width={(d.W * PX) / CW} height={(d.H * PX) / CH} />
        </Box>
      </Box>
    )
  })
  on('ui.message', async ($, e, next) => {
    probe.msgAt = Date.now(); probe.msgs++
    note(`${String(e.module).split('/').pop()}:${JSON.stringify(e.data)}`)
    const data = e.data as { open?: unknown } | undefined
    const seg = e.data as { seg?: unknown; value?: unknown } | undefined
    if (e.module.endsWith('seg.ts') && typeof seg?.seg === 'string' && typeof seg.value === 'string') {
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
      const { bird } = await projectBird($)
      if ((kind === 'done' || kind === 'call' || kind === 'visit') && Number(n) >= 1) {
        await playTake($, bird, kind, Number(n), prefs.volume)
      }
      return {}
    }
    if (e.module.endsWith('perch.ts') && data?.open === true) {
      await $.ui.open({ id: PANE, title: 'Birds in Claude', focus: true })
      return {}
    }
    return next(e)
  })

  // Right click anywhere in the app: a way to the panel without typing.
  on('ui.render', { component: 'ContextMenu' }, ($, e, next) => {
    if (e.props.link || e.props.selection) return next(e)
    const { Button, Text } = $.ui.resolve(e)
    return (
      <Button key="birds-in-claude" onPress={() => { void $.ui.open({ id: PANE, title: 'Birds in Claude', focus: true }) }}>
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
    const [, , { bird, root }, mutedList, hush, chorusNow] = await Promise.all([
      read($, tick), // redrawn after every press
      refreshPrefs($, prefs, opts), projectBird($), mutedProjects($), hushedUntil($), chorus($),
    ])
    const project = projectName(root)
    const muted = mutedList.includes(root)
    const voices = chorusNow.voices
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
      if (kind && !muted) void sing($, bird, kind, 1, prefs.volume, false)
    }
    const hushFor = async (minutes: number) => {
      if (minutes) {
        await $.store.set('hush_until', (await $.clock.now()) + minutes * 60_000)
        stopSinging(); stopRadio(); reminder?.abort()
      } else await $.store.delete('hush_until')
      await showStatus($); await redraw()
    }
    const listen = (kind: Kind) => { void sing($, bird, kind, 1, prefs.volume, false) }
    const playNow = async (kind: Kind, n: number) => { await playTake($, bird, kind, n, prefs.volume) }
    const els = $.ui.resolve(e)
    const Svg = 'Svg' in els ? els.Svg : undefined
    const HeroClient = 'Client' in els ? (els as { Client: any }).Client : undefined
    const [p, quiet, sid, now, seatsStore, ink, sonos, lastStore, offStore] = await Promise.all([
      read($, perch), quietReason($, prefs, root), $.session.id(), $.clock.now(), $.store.get('sessions'),
      inkOf($, bird.id), sonoOf($, bird.id), $.store.get(`last_sung:${bird.id}`), $.store.get('takes_off'),
    ])
    const asleep = muted || hush > 0 || quiet !== undefined
    const mood: Mood = asleep ? 'sleep' : p.mood
    const alt = `${bird.name}, ${mood === 'sleep' ? 'asleep' : mood === 'sing' ? 'singing' : mood === 'call' ? 'calling you' : 'perched'}`
    // Minimized: the bird alone, at a glance.
    if (e.props.placement === 'widget') {
      return (
        <Box flexDirection="column" alignItems="center">
          {Svg ? <Svg source={await art($, bird.id, mood, 3)} alt={alt} /> : <Text>{short(bird)}</Text>}
          <Text dimColor size="caption">{short(bird)}</Text>
        </Box>
      )
    }
    const garden = [
      voices.length ? `${voices.length} singing now` : '',
      hush ? `hushed until ${clock(hush)}` : '',
      radio ? `radio until ${clock(radio.until)}` : '',
      heldLine() ?? '',
    ].filter(Boolean).join(' · ')
    const doing = muted ? `Quiet in ${project}` : hush ? `Hushed until ${clock(hush)}`
      : mood === 'sleep' ? 'Asleep'
      : mood === 'work' || session === 'busy' ? 'Watching Claude work'
      : mood === 'call' || session === 'waiting' ? 'Calling you'
      : mood === 'sing' ? 'Singing' : 'Perched'
    // The other open sessions and their birds: one bird per session, at a glance.
    const seats = Object.entries((seatsStore as Seats | undefined) ?? {})
      .filter(([id, s]) => id !== sid && now - s.at < LIVE_MS && byId(s.bird) && s.status) // no status: a seat left by a version before 0.15.8
      .sort(([, x], [, y]) => (y.status === 'waiting' ? 1 : 0) - (x.status === 'waiting' ? 1 : 0) || y.at - x.at).slice(0, 8)
    // the session tiles: one still frame each, a few KB, not the whole animated drawing (40 to 60 KB)
    const seatArt = new Map<string, string>()
    // a still tile of every drawn bird, for the pickers (the drawings are cached after the first read)
    const tileArt = new Map<string, string>()
    await Promise.all(DRAWN_IDS.map(async id => tileArt.set(id, still(await trimmed($, id, await art($, id, 'idle', 1))))))
    await Promise.all([...new Set(seats.map(([, s]) => s.bird))].map(async id => seatArt.set(id, still(await trimmed($, id, await art($, id, 'idle', 1))))))
    // The width the person gave the side column decides the layout: two columns when wide,
    // one when not, labels above their choices when narrow.
    const cols = Math.max(24, Number(e.props.bodyColumns) || 44)
    // measured in the app, to tune the steps below; written only on a change, as a write redraws the pane
    if (cols !== paneCols) { paneCols = cols; void $.store.set('pane_cols', cols) }
    const wide = cols >= 120, narrow = cols < 40
    const mainCols = wide ? Math.min(46, Math.floor(cols * 0.42)) : cols
    // labels go above their choices wherever the choices would wrap beside them
    const stacked = narrow || (wide ? cols - mainCols - 4 < 66 : cols < 66)
    const setCols = wide ? cols - mainCols - 4 : mainCols // the settings' column

    // A choice shows all its options at once: the one in force drawn as a button, the others dim.
    // A choice: on the desktop one drawn track (seg.ts), the picked option raised; where it would not fit, or
    // elsewhere, the app's own buttons. `room` is the columns the control may take.
    const choice = (key: string, options: Choice, value: string, pick: (v: string) => unknown, room = stacked ? setCols - 4 : setCols - 22, bars = false) => {
      segPicks.set(key, pick)
      const opts = options.map(([v, t]) => [v, t] as [string, string])
      const px = bars ? options.length * 14 - 5 : segWidths(opts).reduce((a, b) => a + b, 0) + 4
      if (Client && e.surface === 'desktop' && px / CW_PT <= room) {
        return <Client key={`seg-${key}`} module="./seg.ts" props={{ id: key, options: opts, value, ink, cw: CW_PT, ch: CH_PT, bars }}
          width={px / CW_PT} height={28 / CH_PT} />
      }
      if (Client && e.surface === 'desktop' && !bars) {
        // too long for one track: a tight track, else the same track cut into even lines, one under the other
        const side = 12, w = (l: [string, string][]) => (segWidths(l, side).reduce((a, b) => a + b, 0) + 4) / CW_PT
        for (let k = 1; k <= opts.length; k++) {
          const per = Math.ceil(opts.length / k), lines: [string, string][][] = []
          for (let i = 0; i < opts.length; i += per) lines.push(opts.slice(i, i + per))
          if (lines.every(l => w(l) <= room)) return (
            <Box key={`c-${key}`} flexDirection="column" gap="xs">
              {lines.map((l, g) => (
                <Client key={k === 1 ? `seg-${key}` : `seg-${key}-${g}`} module="./seg.ts" props={{ id: key, options: l, value, ink, cw: CW_PT, ch: CH_PT, side }}
                  width={w(l)} height={28 / CH_PT} />
              ))}
            </Box>
          )
        }
      }
      return (
        <Box key={`c-${key}`} flexDirection="row" gap="xs" flexWrap="wrap">
          {options.map(([v, t]) => (
            <Button key={`${key}-${v || 'none'}`} dimColor={v !== value} variant={v === value ? 'primary' : undefined}
              onPress={async () => { await pick(v) }}>{t}</Button>
          ))}
        </Box>
      )
    }
    // a row of a settings card: the label on the left, its control on the right (above it when narrow)
    const line = (label: string, control: RenderChildren, key = label) => stacked
      ? <Box key={`r-${key}`} flexDirection="column" gap="xs" paddingY="xs"><Text>{label}</Text>{control}</Box>
      : (
        <Box key={`r-${key}`} flexDirection="row" gap="md" alignItems="center" justifyContent="space-between" paddingY="xs">
          <Text>{label}</Text>
          {control}
        </Box>
      )
    // what the pick in force does, in one line (Tristan, 17/12: make the choice understood in the tool)
    const doneNote = () => <Box key="done-note" paddingBottom="xs"><Text size="footnote" dimColor>{({
      forest: 'A song now, then another now and then, further off each time, until you come back. An hour at most.',
      phrase: 'One short song, then quiet.',
      visit: 'The bird lands close by, sings a while, and flies off.',
      silent: 'No song. Calls still come when Claude needs you.',
    } as Record<string, string>)[prefs.whenDone]}</Text></Box>
    const row = (key: string) => {
      const r = ROWS.find(([k]) => k === key)!
      if (key === 'volume') {
        const v = current(prefs, key)
        segPicks.set(key, x => set(key, x))
        // a real slider across the room the row has (Tristan, 17/12: not five bars)
        const w = Math.max(96, ((stacked ? setCols - 4 : setCols - 22) - 5) * CW_PT)
        if (Client && e.surface === 'desktop') return line(r[1], <Box key="vol" flexDirection="row" gap="sm" alignItems="center" flexGrow={1} justifyContent="flex-end">
          <Client key="slider-volume" module="./slider.ts" props={{ id: key, value: Number(v), min: 0, max: 100, step: 5, ink, width: w, cw: CW_PT, ch: CH_PT }}
            width={w / CW_PT} height={22 / CH_PT} />
          <Box width={4} flexShrink={0}><Text dimColor size="footnote">{v}</Text></Box>
        </Box>, key)
        return line(r[1], choice(key, r[2], String(Math.round(Number(v) / 20) * 20), x => set(key, x)), key)
      }
      return line(r[1], choice(key, r[2], current(prefs, key), v => set(key, v)), key)
    }
    const section = (title: string, ...children: RenderChildren[]) => (
      <Box key={`s-${title}`} flexDirection="column" gap="sm">
        <Text weight="semibold" size="heading">{title}</Text>
        {children}
      </Box>
    )

    // ---- the look: cards on the pane's ground, each bird's own colour for its sound
    const CARD = '#212120', CHIP = '#2a2a28', WARM = '#2b2420'
    const card = (key: string, ...children: RenderChildren[]) => (
      <Box key={key} flexDirection="column" gap="sm" padding="md" backgroundColor={CARD} borderStyle="round" borderColor={CARD}>{children}</Box>
    )
    const kinds: [Kind, string][] = [['done', 'Song'], ['call', 'Call'], ['visit', 'Visit']]
    const word = (k: Kind) => kinds.find(x => x[0] === k)![1]
    const band = bandOf(sonos)
    const playButton = (id: string, size: number, where = 'take') => !Client || e.surface !== 'desktop' ? null : (
      <Client key={`round-${where}-${id}${playingKey === id ? '-on' : ''}`} module="./play.ts" props={{ id, size, ink, glyph: '#191919', cw: CW_PT, ch: CH_PT, playing: playingKey === id, left: playingKey === id && listening ? Math.max(0, listening.dur * 1000 - (nowT - listening.from)) : 0, boxW: Math.ceil(size / CW_PT) * CW_PT, boxH: Math.ceil(size / CH_PT) * CH_PT }}
        width={Math.ceil(size / CW_PT)} height={Math.ceil(size / CH_PT)} />
    )

    // ---- the take sounding from the panel, if any
    const nowT = now
    const playingKey = listening?.bird === bird.id ? listening.key : undefined
    const playAt = (key: string) => playingKey === key && listening ? { at: (nowT - listening.from) / 1000, dur: listening.dur } : undefined

    // ---- now: the take it sang last, its picture, and the bird
    const last = (lastStore as { kind: Kind; n: number; at: number } | undefined)
      ?? { kind: 'done' as Kind, n: Number((await $.store.get(`last:${bird.id}:done`)) ?? 1) || 1, at: 0 }
    const lastKey = `${last.kind}-${last.n}`
    // Tristan, 17/12: a touch smaller, the same pixels (whole device pixels at 2x)
    const heroPx = narrow ? 2.5 : 3.5, heroStacked = cols < 56
    // the bird at the top of the panel: the Boule bird moving, drawn like the perch; else the drawing
    const heroMood: Mood = playingKey ? (playingKey.startsWith('call') ? 'call' : 'sing') : mood
    const heroBird = async () => {
      const round = e.surface === 'desktop' && HeroClient ? await boule($, bird.id, heroMood) : null
      if (round) {
        const q = heroPx * BOULE_SCALE
        return <HeroClient key={`hero-${bird.id}-${heroMood}`} module="./perch.ts" props={{ ...round, px: q, cw: CW_PT, ch: CH_PT }} width={(round.W * q) / CW_PT} height={(round.H * q) / CH_PT} />
      }
      return Svg ? <Svg source={await trimmed($, bird.id, await art($, bird.id, heroMood, heroPx))} alt={alt} /> : null
    }
    const status = muted ? 'Quiet here' : hush ? `Hushed until ${clock(hush)}` : doing
    probe.ipc = Date.now() - t0
    const hero = card('now',
      probe.on ? <Text key="probe" dimColor size="caption">{`probe · press to draw ${probe.wait} ms · reads ${probe.ipc} ms · last draw ${probe.draw} ms · draws ${probe.renders} · presses ${probe.msgs} · ${probe.log.join(' | ')} · now ${playingKey ?? '-'}`}</Text> : null,
      Svg && sonos[lastKey] ? <Svg key="now-sono" source={sonoSvg(sonos[lastKey]!, band, SONO_W, 76, ink, 48, playAt(lastKey))} alt={`${word(last.kind)} ${last.n}`} height={76} /> : null,
      <Box key="now-cap" flexDirection="row" justifyContent="space-between">
        <Text dimColor size="footnote">{`${word(last.kind)} ${last.n}`}</Text>
        {playingKey === lastKey ? <Text size="footnote" color={ink}>Playing</Text>
          : last.at ? <Text dimColor size="footnote">{`Sung at ${clock(last.at)}`}</Text> : null}
      </Box>,
      // in a narrow column the larger birds leave the name too little room: the name goes under the bird
      heroStacked ? (
        <Box key="now-bird" flexDirection="column" gap="sm">
          <Box flexDirection="row" alignItems="center" justifyContent="space-between">
            {await heroBird()}
        {playButton(lastKey, 40, 'now')}
          </Box>
            <Box flexDirection="column" flexGrow={1} flexShrink={1}>
          <Text weight="semibold" size="heading">{bird.name}</Text>
          <Text dimColor italic size="footnote">{bird.latin}</Text>
          <Text size="footnote" color={mood === 'call' || session === 'waiting' ? CALLING : undefined} dimColor={!(mood === 'call' || session === 'waiting')}>
            <Text color={mood === 'call' || session === 'waiting' ? CALLING : ink}>{'● '}</Text>{topic && !narrow ? `${status} · ${topic}` : status}
          </Text>
        </Box>
      </Box>
      ) : (
      <Box key="now-bird" flexDirection="row" gap="md" alignItems="center">
        {await heroBird()}
        <Box flexDirection="column" flexGrow={1} flexShrink={1}>
          <Text weight="semibold" size="heading">{bird.name}</Text>
          <Text dimColor italic size="footnote">{bird.latin}</Text>
          <Text size="footnote" color={mood === 'call' || session === 'waiting' ? CALLING : undefined} dimColor={!(mood === 'call' || session === 'waiting')}>
            <Text color={mood === 'call' || session === 'waiting' ? CALLING : ink}>{'● '}</Text>{topic && !narrow ? `${status} · ${topic}` : status}
          </Text>
        </Box>
        {playButton(lastKey, 40, 'now')}
      </Box>
      ),
    )

    // ---- its voice: each take a card, with its picture
    const kindNow: Kind = bird[paneKind].length ? paneKind : 'done'
    const offAll = (offStore as Record<string, number[]> | undefined) ?? {}
    const offKey = `${bird.id}:${kindNow}`
    const off = new Set(offAll[offKey] ?? [])
    const toggleTake = async (n: number) => {
      const next = off.has(n) ? [...off].filter(k => k !== n) : [...off, n]
      // never all set aside: the bird must keep at least one
      if (next.length >= bird[kindNow].length) return
      await $.store.set('takes_off', { ...offAll, [offKey]: next })
      await redraw(`take-${kindNow}-${n}`)
    }
    const takes = bird[kindNow].map((secs, i) => {
      const n = i + 1, key = `${kindNow}-${n}`, kept = !off.has(n)
      const rows = sonos[key]
      return (
        <Box key={`take-${key}`} flexDirection="column" gap="xs" paddingX="md" paddingY="sm" backgroundColor={playingKey === key ? '#2a2a28' : CARD} borderStyle="round" borderColor={playingKey === key ? '#2a2a28' : CARD}
          hover={playingKey === key ? undefined : { backgroundColor: '#252524', borderColor: '#252524' }}>
          <Box flexDirection="row" justifyContent="space-between" alignItems="center">
            <Button key={`play-${key}`} plain dimColor={!kept} label={`Play ${word(kindNow).toLowerCase()} ${n}`}
              onPress={() => playNow(kindNow, n)}>{`${word(kindNow)} ${n}`} <Text dimColor>{` ${secs.toFixed(1)}″`}</Text></Button>
            {/* Skip shows under the pointer; a take set aside always says so */}
            <Box display={kept ? 'none' : 'flex'} hover={kept ? { display: 'flex' } : undefined}>
              <Button key={`keep-${key}`} plain dimColor label={kept ? `Take ${n} is sung; set it aside` : `Take ${n} is set aside; sing it again`}
                onPress={() => toggleTake(n)}>{kept ? 'Skip' : 'Skipped'}</Button>
            </Box>
          </Box>
          <Box flexDirection="row" gap="md" alignItems="center">
            <Box flexGrow={1} flexShrink={1}>
              {Svg && rows ? <Svg source={sonoSvg(rows, band, SONO_W, 30, kept ? ink : '#55524d', 15, playAt(key))} alt="" height={30} /> : null}
            </Box>
            {kept ? playButton(key, 30) : null}
          </Box>
        </Box>
      )
    })
    const voice = (
      <Box key="voice" flexDirection="column" gap="sm">
        <Box flexDirection="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap="sm">
          <Text weight="semibold" size="heading">Voice <Text dimColor>{String(bird[kindNow].length)}</Text></Text>
          {choice('kind', kinds.filter(([k]) => bird[k].length).map(([k, t]) => [k, `${t}s`] as const), kindNow,
            async v => { paneKind = v as Kind; await redraw('voice') })}
        </Box>
        {takes}
      </Box>
    )

    // ---- the sessions: one bird each, the one that needs you first and warm
    const stateWord = (st?: string) => st === 'waiting' ? 'Needs you' : st === 'busy' ? 'Working' : st === 'idle' ? 'Done' : 'Open'
    const ago = (t: number) => { const m = Math.round((now - t) / 60_000); return m < 1 ? 'now' : m < 60 ? `${m} min` : `${Math.round(m / 60)} h` }
    const meArt = still(await trimmed($, bird.id, await art($, bird.id, 'idle', 1)))
    // A bird picker that shows the birds (Tristan, 17/12: a list of names says nothing to most people):
    // every drawn bird as a card, the one in force raised; the birds not drawn yet in a menu after them.
    const fitTile = (src: string, hgt: number) => {
      const [, vw, vh] = /viewBox="[\d.-]+ [\d.-]+ ([\d.]+) ([\d.]+)"/.exec(src) ?? []
      return vw && vh ? { width: Math.round(hgt * Number(vw) / Number(vh)), height: hgt } : { height: hgt }
    }
    // the name under a tile: no 'Common' or 'Eurasian', it is the same bird and the tile is narrow
    const tileName = (b: Bird) => { const n = b.name.replace(/^(Common|Eurasian|European) /, ''); return n[0]!.toUpperCase() + n.slice(1) }
    const birdGrid = (key: string, current: string, pick: (b: Bird) => unknown) => (
      <Box key={`grid-${key}`} flexDirection="column" gap="sm">
        <Box flexDirection="row" flexWrap="wrap" gap="xs">
          {DRAWN_IDS.map(id => byId(id)).filter((b): b is Bird => !!b).map(b => (
            <Button key={`${key}-pick-${b.id}`} plain variant={b.id === current ? 'primary' : undefined} label={b.name}
              onPress={async () => { await pick(b) }}>
              <Box flexDirection="column" alignItems="center" width={10} paddingY="xs" backgroundColor={b.id === current ? '#34332f' : undefined}>
                {Svg ? <Svg source={tileArt.get(b.id) ?? ''} alt={b.name} {...fitTile(tileArt.get(b.id) ?? '', 30)} /> : null}
                <Text size="caption" wrap="truncate-end" dimColor={b.id !== current}>{tileName(b)}</Text>
              </Box>
            </Button>
          ))}
        </Box>
        <Select key={`${key}-more`} label="More birds, by ear" value={DRAWN_IDS.includes(current) ? '' : current}
          options={[{ value: '', label: DRAWN_IDS.includes(current) ? 'Choose' : '' }, ...BIRDS.filter(b => !DRAWN_IDS.includes(b.id)).map(b => ({ value: b.id, label: b.name }))].filter(o => o.label)}
          onSelect={async id => { const b = byId(id); if (b) await pick(b) }} />
      </Box>
    )
    const pickFor = (where: string, keep: string) => async (b: Bird) => {
      await setProjectBird($, where, b.id)
      void sing($, b, 'done', 1, prefs.volume, false)
      await redraw(keep)
    }
    const muteFor = (where: string, isMuted: boolean, keep: string) => async (v: string) => {
      const list = await mutedProjects($)
      if ((v === 'off') === isMuted) return
      await $.store.set('muted', isMuted ? list.filter(r => r !== where) : [...list, where])
      if (where === root && !isMuted) stopSinging()
      await redraw(keep)
    }
    const sessionRow = (id: string, who: Bird, where: string, st: string | undefined, about: string | undefined, src: string, when: string) => {
      const calling = st === 'waiting'
      // fit the tile (40 by 34 px) whatever size the drawing came at: 26 px high, its own proportions
      const [, vw, vh] = /viewBox="[\d.-]+ [\d.-]+ ([\d.]+) ([\d.]+)"/.exec(src) ?? []
      const sh = vh ? 26 : undefined, sw = vw && vh ? Math.min(36, Math.round(26 * Number(vw) / Number(vh))) : undefined
      const open = editSeat === id
      const seatRoot = id === sid ? root : (seats.find(([k]) => k === id)?.[1].root ?? '')
      return (
        <Box key={`seat-${id}`} flexDirection="column" backgroundColor={calling ? WARM : open ? '#262624' : CARD}>
        <Box flexDirection="row" gap="md" alignItems="center" paddingX="md" paddingY="sm">
          <Button key={`seat-open-${id}`} plain label={`${where}: ${who.name}`} onPress={async () => { editSeat = open ? undefined : id; await redraw(`seat-${id}`) }}>
          <Box flexDirection="row" gap="md" alignItems="center">
          {/* no round border: in the app it takes a cell each side, and the bird had none left */}
          <Box width={5} height={2} flexShrink={0} alignItems="center" justifyContent="center" backgroundColor={CHIP}>
            {Svg && src ? <Svg source={src} alt={who.name} width={sw} height={sw && vw && vh ? Math.round(sw * Number(vh) / Number(vw)) : sh} /> : null}
          </Box>
          <Box flexDirection="column" flexShrink={1}>
            <Text weight="semibold" wrap="truncate-end">{where}</Text>
            <Text size="footnote" wrap="truncate-end" color={calling ? CALLING : undefined} dimColor={!calling}>
              {`${short(who)} · ${stateWord(st)}${about && !narrow ? ` · ${about}` : ''}`}
            </Text>
          </Box>
          </Box>
          </Button>
          <Box flexGrow={1} />
          <Box flexShrink={0}><Text dimColor size="footnote" wrap="truncate-end">{when}</Text></Box>
          {Client && e.surface === 'desktop' && id === sid ? <Box width={3} flexShrink={0} /> /* this one plays from the top */ : null}
          {Client && e.surface === 'desktop' && id !== sid ? (
            <Client key={`hear-${id}`} module="./play.ts" props={{ id: `bird:${who.id}`, size: 22, ink: '#3a3a38', glyph: '#d8d8d4', cw: CW_PT, ch: CH_PT, boxW: 3 * CW_PT, boxH: 2 * CH_PT }}
              width={3} height={2} />
          ) : null}
        </Box>
        {open && seatRoot ? (
          <Box key={`seat-edit-${id}`} flexDirection="column" gap="sm" paddingX="md" paddingBottom="md">
            {birdGrid(`seat-${id}`, who.id, pickFor(seatRoot, `seat-${id}`))}
            {line(`In ${where}`, choice(`mute-${id}`, [['on', 'Sings'], ['off', 'Quiet']], mutedList.includes(seatRoot) ? 'off' : 'on', muteFor(seatRoot, mutedList.includes(seatRoot), `seat-${id}`)), `mute-${id}`)}
          </Box>
        ) : null}
        </Box>
      )
    }
    const others = (
      <Box key="sessions" flexDirection="column" gap="sm">
        <Text weight="semibold" size="heading">Sessions <Text dimColor>{String(seats.length + 1)}</Text></Text>
        <Box flexDirection="column" borderStyle="round" borderColor={CARD} gap={0}>
          {[
            ...seats.filter(([, s]) => s.status === 'waiting').map(([id, s]) => sessionRow(id, byId(s.bird)!, projectName(s.root), s.status, s.topic, seatArt.get(s.bird) ?? '', ago(s.at))),
            sessionRow(sid, bird, project, session, topic, meArt, 'This one'),
            ...seats.filter(([, s]) => s.status !== 'waiting').map(([id, s]) => sessionRow(id, byId(s.bird)!, projectName(s.root), s.status, s.topic, seatArt.get(s.bird) ?? '', s.status === 'busy' ? 'working' : ago(s.at))),
          ]}
        </Box>
      </Box>
    )

    // ---- every setting, open, grouped by the question it answers, each group a card
    const group = (title: string, ...children: RenderChildren[]) => {
      const rows = children.filter(c => c !== null && c !== undefined && c !== false)
      return (
        <Box key={`g-${title}`} flexDirection="column" gap="sm">
          <Text weight="semibold" size="heading">{title}</Text>
          <Box key={`gc-${title}`} flexDirection="column" paddingX="md" paddingY="xs" backgroundColor={CARD} borderStyle="round" borderColor={CARD}>
            {rows.flatMap((c, i) => i ? [<Box key={`hr-${title}-${i}`} height={1 / CH_PT} backgroundColor="#2e2e2c" />, c] : [c])}
          </Box>
        </Box>
      )
    }
    const hushChoice: Choice = hush ? [['0', 'Sing'], ['on', `Until ${clock(hush)}`]] : [['0', 'Off'], ['20', '20 min'], ['60', '1 h']]
    const settings = [
      group('This session',
        birdGrid('bird', bird.id, pickFor(root, 'grid-bird')),
        line(`In ${project}`, choice('mute', [['on', 'Sings'], ['off', 'Quiet']], muted ? 'off' : 'on', muteFor(root, muted, 'r-mute')), 'mute'),
      ),
      group('When it sings', row('when_done'), doneNote(), row('when_helper'), row('when_waiting'), row('min_turn'), row('in_front')),
      group('Sound', row('volume'), row('presence'), row('motion')),
      group('Quiet', line('Hush everyone', choice('hush', hushChoice, hush ? 'on' : '0', v => v === 'on' ? undefined : hushFor(Number(v))), 'hush'),
        row('quiet_hours'), row('quiet_in_calls'), row('quiet_in_focus')),
      group('Shown', row('notify'), row('show_name')),
      group('Garden',
        line('Radio', choice('radio', radio ? [['off', 'Off'], ['on', `Until ${clock(radio.until)}`]] : [['off', 'Off'], ['on', '20 min']], radio ? 'on' : 'off',
          async v => {
            if (v === 'on' && !radio) void playRadio($, prefs, 20).catch(() => {})
            if (v === 'off' && radio) { stopRadio(); await showStatus($) }
            await redraw()
          }), 'radio'),
        garden ? <Text key="garden-now" dimColor size="footnote">{garden}</Text> : null,
      ),
    ]

    const main = <Box key="main" flexDirection="column" gap="xl">{hero}{voice}{others}</Box>
    probe.draw = Date.now() - t0
    holdScroll = { offset: paneOffset, until: Date.now() + 1500 } // every draw: see the ui.scroll hook
    if (wide) {
      return (
        <Box flexDirection="row" gap="xl" alignItems="flex-start">
          <Box width={mainCols} flexShrink={0} overflow="hidden">{main}</Box>
          <Box flexDirection="column" gap="xl" flexGrow={1} flexShrink={1}>{settings}</Box>
        </Box>
      )
    }
    return <Box flexDirection="column" gap="xl">{main}{settings}</Box>
  })

  // The person pressed Esc or Stop: they are right there, no need to sing.
  // What the session is about, for the line and the notification.
  on('prompt.submit', async ($, e, next) => {
    try {
      const kind = e.origin?.kind
      if (!e.command && (kind === 'composer' || kind === 'bridge')) topic = topicOf(e.text ?? '') || topic
    } catch { /* never in the way */ }
    return next(e)
  }).catch(($, e, next) => next(e))

  on('session.stop', async ($, e, next) => {
    if (e.isTurnRunning) skipNextDone = true
    return next(e)
  })

  // bench only: where the pane's window moves, and who moves it
  // After each draw of the pane, the app slides it back to the top in jumps of several rows (seen in
  // the app, 17/12, nobody at the wheel), and the pane draws whenever any session changes. The pane
  // stays where the person had it: a jump of several rows back to the top is refused (Home too,
  // shortcut: the wheel flicked hard to the very top as well); a real wheel tick still goes through.
  on('ui.scroll', { requestId: PANE }, async ($, e, next) => {
    if (holdScroll && e.offset < holdScroll.offset && e.by < -2 && (e.offset === 0 || Date.now() < holdScroll.until)) {
      if (probe.on) note(`kept ${holdScroll.offset} (asked ${e.offset})`)
      return next({ ...e, offset: holdScroll.offset })
    }
    paneOffset = e.offset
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
    if (prefs.whenWaiting !== 'silent') {
      const why = String(e.error ?? 'error').replace(/_/g, ' ')
      void announce($, prefs, 'call', `stopped: ${why}`).catch(() => {})
    }
    return next(e)
  })

  // Watch where Claude works, to tell projects apart in sessions started in home.
  // Only watches: whatever goes wrong here, the tool call goes on untouched.
  on('tool.call', async ($, e, next) => {
    try {
      homeDir ??= (await $.env.get('HOME')) ?? ''
      noteWork(pathsOf(e as unknown as Record<string, unknown>))
    } catch { /* never in the way of a tool */ }
    return next(e)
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
        '/bird play [done | call | visit] [name]   listen',
        '/bird random            a bird no other project has',
        '/bird off | on          mute or unmute this project',
        '/bird radio [30m | off] the birds of your projects around you, near and far',
        '/hush [20m | 2h | off]  hush every project for a while',
      ].join('\n') }
    }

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
