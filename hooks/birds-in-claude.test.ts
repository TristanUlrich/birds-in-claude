import { expect, test } from 'claude-code/testing'
import { findBird, flight, nextPerch, focusIsOn, frontBundle, inQuietHours, parseDuration, pathsOf, projectName, projectUnderHome } from './register'
import { birdSvg, frame } from './bird-svg'
import { SPRITES } from './sprites'
import { DRAWN_IDS } from './drawn'
import { SONO as BENCH_SONO } from './bench-data'

// The engine is faked beneath the mod: a clock that sleeps by moving forward, a store,
// the app in front, and a record of every sound and line.
type World = {
  t: number
  front: string
  zoom: boolean
  mic?: boolean
  focus: boolean
  platform: string
  played: { asset: string; gain: number }[]
  hold?: boolean; release?: () => void
  flights: string[]
  toasts: string[]
  status: (string | undefined)[]
  store: Map<string, { v: unknown; n: number }>
}

function engine(on: any, w: World, root = '/Users/test/nonet') {
  on('session.root', () => ({ value: root }))
  on('session.id', () => ({ value: `s-${root}` }))
  on('session.surfaces', () => ({ value: [] }))
  on('clock.now', () => ({ value: w.t }))
  // Short waits move the clock; the long timer that clears the hush line does not.
  on('clock.sleep', (_: any, e: any) => {
    if (e.ms === 8000) { w.t += e.ms; return new Promise(r => { setTimeout(() => r({ value: undefined }), 10) }) } // the queue's check: slow enough to watch
    if (w.hold && e.ms > 1000) return new Promise(() => {}) // a held take: its length never runs out
    if (e.ms <= 120_000) w.t += e.ms
    return { value: undefined }
  })
  on('session.state', (_: any, e: any) => ({ status: e.status }))
  on('session.stop', (_: any, e: any) => ({ isTurnRunning: e.isTurnRunning }))
  on('classic.StopFailure', () => ({}))
  on('classic.Stop', () => ({}))
  on('classic.SubagentStop', () => ({}))
  on('tool.call', () => ({ result: {} }))
  // macOS's own player, as the mod starts it: record the take, its volume and its flight.
  on('process.spawn', async function* (_: any, e: any) {
    const a = e.argv as string[]
    w.played.push({ asset: a[4]!.slice(a[4]!.indexOf('sounds/')), gain: Number(a[5]) })
    w.flights.push(a[6]!)
    yield { stream: 'stderr', text: '.' }
    return { value: { code: 0 } }
  })
  on('store.get', (_: any, e: any) => {
    const x = w.store.get(e.key)
    return { value: x?.v, version: x?.n ?? 0 }
  })
  on('store.set', (_: any, e: any) => {
    const x = w.store.get(e.key), v = x?.n ?? 0
    if (e.ifVersion !== undefined && e.ifVersion !== v) return { value: { isSet: false, version: v } }
    w.store.set(e.key, { v: e.value, n: v + 1 })
    return { value: { isSet: true, version: v + 1 } }
  })
  on('store.delete', (_: any, e: any) => { w.store.delete(e.key); return { value: { isDeleted: true, version: 0 } } })
  on('audio.play', (_: any, e: any) => {
    w.played.push({ asset: e.clip.asset, gain: e.gain ?? 1 })
    // held: the clip sounds until the test lets it end (w.release)
    return w.hold ? new Promise(res => { w.release = () => res({ value: undefined }) }) : { value: undefined }
  })
  on('ui.toast', (_: any, e: any) => { w.toasts.push(e.text); return { value: undefined } })
  on('ui.status', (_: any, e: any) => { w.status.push(e.text); return { value: undefined } })
  on('session.info', () => ({ value: { platform: w.platform, isHosted: false } }))
  on('env.get', (_: any, e: any) => ({ value: e.name === '__CFBundleIdentifier' ? 'com.anthropic.claudefordesktop' : e.name === 'HOME' ? '/Users/test' : undefined }))
  on('process.run', (_: any, e: any) => {
    if (e.argv[0].endsWith('osascript')) return { value: { exitCode: 0, stdout: w.mic ? '1\n' : '0\n', stderr: '' } }
    if (e.argv[0].endsWith('pgrep')) return { value: { exitCode: w.zoom ? 0 : 1, stdout: '', stderr: '' } }
    if (e.argv[0].endsWith('cat')) return { value: { exitCode: 0, stdout: JSON.stringify({ data: [{ storeAssertionRecords: w.focus ? [{}] : [] }] }), stderr: '' } }
    const list = ` 3) "App" ASN:0x0-1: (in front) \n    bundleID="${w.front}"\n`
    return { value: { exitCode: 0, stdout: list, stderr: '' } }
  })
}

const world = (): World => ({
  t: Date.parse('2026-12-09T15:00:00'), front: 'com.apple.Safari', zoom: false, focus: false, platform: 'macos',
  played: [], flights: [], toasts: [], status: [], store: new Map<string, any>([['settings', { v: { when_done: 'phrase' }, n: 1 }]]), // the old default, for the tests written before 'forest'
})
declare const setTimeout: (f: () => void, ms: number) => unknown
const settle = () => new Promise<void>(r => { setTimeout(r, 60) })
const cmd = (command: string, args: string) => ({ command, args }) as any
const near = (a: number, b: number) => expect(Math.abs(a - b) < 1e-6).toBe(true)

async function turn($: any, w: World, seconds: number) {
  await $.session.state({ status: 'busy' })
  w.t += seconds * 1000
  await $.session.state({ status: 'idle' })
  await settle()
}

test('a long turn ends in a song, a short one stays quiet', async ($, on) => {
  const w = world(); engine(on, w)
  await turn($, w, 5)
  expect(w.played.length).toBe(0)
  await turn($, w, 60)
  expect(w.played.length).toBe(1)
  expect(w.played[0]!.asset).toMatch(/^sounds\/blackbird\/done-\d\.m4a$/)
  near(w.played[0]!.gain, 0.6)
  expect(w.toasts.some(t => t.includes('keeps this session company in nonet'))).toBe(true)
  expect(w.toasts).toContain('Common blackbird · nonet is done')
})

test("'until you're back' keeps a finished session singing now and then, softer, and stops when you are back", async ($, on) => {
  const w = world(); engine(on, w)
  w.store.set('settings', { v: { when_done: 'forest' }, n: 1 })
  await turn($, w, 60)
  await settle()
  const songs = w.played.filter(p => /\/done-\d\.m4a$/.test(p.asset))
  expect(songs.length).toBeGreaterThan(2) // the first song, then more while nobody came back
  expect(songs.at(-1)!.gain).toBeLessThan(songs[0]!.gain)
  const n = w.played.length
  await $.session.state({ status: 'busy' }) // you are back
  await settle()
  expect(w.played.length).toBe(n)
})

test('a helper finishing mid-turn gets one soft call from far off, never two close together', async ($, on) => {
  const w = world(); engine(on, w)
  await $.session.state({ status: 'busy' })
  await $.classic.SubagentStop({} as any)
  await settle()
  expect(w.played.length).toBe(1)
  expect(w.played[0]!.asset).toMatch(/\/call-\d/)
  w.t += 10_000
  await $.classic.SubagentStop({} as any)
  await settle()
  expect(w.played.length).toBe(1)
})

test('waiting brings the bird twice at most, the second softer, never the same take', async ($, on) => {
  const w = world(); engine(on, w)
  await $.session.state({ status: 'busy' })
  await $.session.state({ status: 'waiting', waitingFor: 'permission prompt' })
  await settle()
  expect(w.played.length).toBe(2)
  expect(w.played.every(p => /\/call-\d\.m4a$/.test(p.asset))).toBe(true)
  expect(w.played[0]!.asset).not.toBe(w.played[1]!.asset)
  expect(w.played[1]!.gain).toBeLessThan(w.played[0]!.gain)
})

test('a dialog the person opened is not a call', async ($, on) => {
  const w = world(); engine(on, w)
  await $.session.state({ status: 'busy' })
  await $.session.state({ status: 'waiting', waitingFor: 'dialog open' })
  await settle()
  expect(w.played.length).toBe(0)
})

test('pressing Stop means the person is there: no song', async ($, on) => {
  const w = world(); engine(on, w)
  await $.session.state({ status: 'busy' })
  w.t += 60_000
  await $.session.stop({ isTurnRunning: true })
  await $.session.state({ status: 'idle' })
  await settle()
  expect(w.played.length).toBe(0)
})

test('an API error calls the person instead of singing done', async ($, on) => {
  const w = world(); engine(on, w)
  await $.session.state({ status: 'busy' })
  w.t += 60_000
  await $.classic.StopFailure({ error: 'rate_limit' } as any)
  await $.session.state({ status: 'idle' })
  await settle()
  expect(w.played.length).toBe(1)
  expect(w.played[0]!.asset).toMatch(/\/call-\d\.m4a$/)
  expect(w.toasts.some(t => t.endsWith('stopped: rate limit'))).toBe(true)
})

test('with Claude in front the song comes from further away; calls stay full', async ($, on) => {
  const w = world(); engine(on, w)
  w.front = 'com.anthropic.claudefordesktop'
  await turn($, w, 60)
  expect(w.played[0]!.asset).toMatch(/\/done-\d-far\.m4a$/)
  near(w.played[0]!.gain, 0.6 * 1.6)
  await $.session.state({ status: 'busy' })
  await $.session.state({ status: 'waiting', waitingFor: 'input needed' })
  await settle()
  near(w.played[1]!.gain, 0.6)
})

test('in_front silent keeps finishes quiet', { options: { in_front: 'silent' } }, async ($, on) => {
  const w = world(); engine(on, w)
  w.front = 'com.anthropic.claudefordesktop'
  await turn($, w, 60)
  expect(w.played.length).toBe(0)
})

test('nothing plays during a Zoom meeting, but the line still shows', async ($, on) => {
  const w = world(); engine(on, w)
  w.zoom = true
  await turn($, w, 60)
  expect(w.played.length).toBe(0)
  expect(w.toasts).toContain('Common blackbird · nonet is done')
  w.zoom = false // the meeting ends: the held song comes, once
  await settle(); await settle()
  expect(w.played.length).toBe(1)
})

test('a held song is dropped once you are back at work', async ($, on) => {
  const w = world(); engine(on, w)
  w.zoom = true
  await turn($, w, 60)
  await $.session.state({ status: 'busy' })
  w.zoom = false
  await settle(); await settle()
  expect(w.played.length).toBe(0)
  await $.session.state({ status: 'idle' })
})

test('a microphone in use anywhere counts as a call', async ($, on) => {
  const w = world(); engine(on, w)
  w.mic = true
  await turn($, w, 60)
  expect(w.played.length).toBe(0)
  expect(w.toasts).toContain('Common blackbird · nonet is done')
  w.mic = false
  await settle(); await settle()
  expect(w.played.length).toBe(1)
})

test('quiet hours keep the bird silent', { options: { quiet_hours: '14-16' } }, async ($, on) => {
  const w = world(); engine(on, w)
  await turn($, w, 60)
  expect(w.played.length).toBe(0)
})

test('visit mode plays a visit, silent mode nothing', { options: { when_done: 'visit' } }, async ($, on) => {
  const w = world(); w.store.delete('settings'); engine(on, w)
  await turn($, w, 60)
  expect(w.played[0]!.asset).toMatch(/\/visit-\d\.m4a$/)
})

const voice = (bird: string, from: number, until: number) => ({ bird, from, until })

test('another bird singing: ours joins it, from further back, a moment later', async ($, on) => {
  const w = world(); engine(on, w)
  await $.session.state({ status: 'busy' })
  w.t += 60_000
  w.store.set('chorus', { v: [voice('robin', w.t - 1000, w.t + 20_000)], n: 1 })
  const at = w.t
  await $.session.state({ status: 'idle' })
  await settle()
  expect(w.played.length).toBe(1)
  expect(w.played[0]!.asset).toMatch(/^sounds\/blackbird\/done-\d-far\.m4a$/) // window -> garden
  expect(w.t - at).toBeGreaterThan(250) // slipped in, did not start on the same beat
  expect(w.t - at).toBeLessThan(2550) // and did not wait for the robin to finish (250 ms of it wait for the Stop hook's words)
})

test('a bird about to stop gets an answer instead of an overlap', async ($, on) => {
  const w = world(); engine(on, w)
  await $.session.state({ status: 'busy' })
  w.t += 60_000
  w.store.set('chorus', { v: [voice('robin', w.t - 3000, w.t + 800)], n: 1 })
  const at = w.t
  await $.session.state({ status: 'idle' })
  await settle()
  expect(w.t - at).toBeGreaterThan(900)
})

test('three birds already singing: a fourth finish stays quiet, a call still comes, close', async ($, on) => {
  const w = world(); engine(on, w)
  const full = () => w.store.set('chorus', { v: ['robin', 'wren', 'loon'].map(b => voice(b, w.t, w.t + 30_000)), n: 5 })
  await $.session.state({ status: 'busy' })
  w.t += 60_000
  full()
  await $.session.state({ status: 'idle' })
  await settle()
  expect(w.played.length).toBe(0)
  full()
  await $.session.state({ status: 'busy' })
  await $.session.state({ status: 'waiting', waitingFor: 'permission prompt' })
  await settle()
  expect(w.played[0]!.asset).toMatch(/\/call-\d\.m4a$/)
})

test('garden presence sings far; desk sings close and louder', { options: { presence: 'garden' } }, async ($, on) => {
  const w = world(); engine(on, w)
  await turn($, w, 60)
  expect(w.played[0]!.asset).toMatch(/-far\.m4a$/)
})

test('desk presence', { options: { presence: 'desk' } }, async ($, on) => {
  const w = world(); engine(on, w)
  await turn($, w, 60)
  expect(w.played[0]!.asset).toMatch(/\/done-\d\.m4a$/)
  near(w.played[0]!.gain, 0.6 * 1.4)
})

test('a macOS Focus keeps finishes quiet, not calls', async ($, on) => {
  const w = world(); engine(on, w)
  w.focus = true
  await turn($, w, 60)
  expect(w.played.length).toBe(0)
  await $.session.state({ status: 'busy' })
  await $.session.state({ status: 'waiting', waitingFor: 'input needed' })
  await settle()
  expect(w.played[0]!.asset).toMatch(/\/call-\d\.m4a$/)
})

test('off a Mac the app gets WAV files', async ($, on) => {
  const w = world(); engine(on, w)
  w.platform = 'windows'
  await turn($, w, 60)
  expect(w.played[0]!.asset).toBe('sounds/blackbird/done-1.wav')
})

test('/bird radio fills the garden with your birds for a while, then stops', async ($, on) => {
  const w = world()
  w.store.set('projects', { v: { '/Users/test/other': 'loon' }, n: 1 })
  engine(on, w)
  const r = await $.command.run(cmd('bird', 'radio 2m'))
  expect(r.text).toContain('Bird radio for 2 min')
  await settle(); await settle()
  expect(w.played.length).toBeGreaterThan(3)
  expect(w.played.every(p => /\/(done|visit)-\d(-far)?\.m4a$/.test(p.asset))).toBe(true)
  expect(w.played.some(p => p.asset.startsWith('sounds/loon/') || p.asset.startsWith('sounds/robin/'))).toBe(true)
  expect(w.status.some(t => t?.startsWith('bird radio until'))).toBe(true)
  expect(w.status.at(-1)).toBe(undefined)
})

test('/hush quiets every project and shows on the status line; /hush off ends it', async ($, on) => {
  const w = world(); engine(on, w)
  const r = await $.command.run(cmd('hush', '2h'))
  expect(r.text).toContain('17:00')
  expect(w.status.at(-1)).toBe('birds hushed until 17:00')
  await turn($, w, 60)
  expect(w.played.length).toBe(0)
  await $.command.run(cmd('hush', 'off'))
  expect(w.status.at(-1)).toBe(undefined)
  await settle(); await settle()
  expect(w.played.length).toBe(1) // the song kept during the hush comes now
  await turn($, w, 60)
  expect(w.played.length).toBe(2)
})

test('/bird changes the bird; /bird play tries one without keeping it; off mutes the project', async ($, on) => {
  const w = world(); engine(on, w)
  const changed = await $.command.run(cmd('bird', 'kookaburra'))
  expect(changed.text).toContain('laughing kookaburra')
  await settle()
  expect(w.played.at(-1)?.asset).toMatch(/^sounds\/kookaburra\/done-/)

  const tried = await $.command.run(cmd('bird', 'play call loon'))
  expect(tried.text).toContain('Common loon, call')
  await settle()
  expect(w.played.at(-1)?.asset).toMatch(/^sounds\/loon\/call-/)
  expect((w.store.get('projects')!.v as any)['/Users/test/nonet']).toBe('kookaburra')

  await $.command.run(cmd('bird', 'off'))
  const before = w.played.length
  await turn($, w, 60)
  expect(w.played.length).toBe(before)
  const list = await $.command.run(cmd('bird', 'list'))
  expect(list.text).toContain('> Laughing kookaburra  (nonet)')
})

test('two projects never get the same bird', async ($, on) => {
  const w = world()
  w.store.set('projects', { v: { '/Users/test/other': 'blackbird' }, n: 1 })
  engine(on, w)
  await turn($, w, 60)
  expect(w.played[0]!.asset).toMatch(/^sounds\/robin\//)
})

test('two open sessions in one project never share a bird', async ($, on) => {
  const w = world()
  w.store.set('projects', { v: { '/Users/test/nonet': 'blackbird' }, n: 1 })
  w.store.set('sessions', { v: { other: { bird: 'blackbird', root: '/Users/test/nonet', at: w.t } }, n: 1 })
  engine(on, w)
  await turn($, w, 60)
  expect(w.played[0]!.asset).not.toMatch(/^sounds\/blackbird\//)
})

test('a session started in home takes the bird of the project it works in', async ($, on) => {
  const w = world()
  w.store.set('projects', { v: { '/Users/test': 'blackbird' }, n: 1 })
  engine(on, w, '/Users/test')
  await $.session.state({ status: 'busy' })
  await $.tool.call({ tool: 'Read', file_path: '/Users/test/voliere/notes.md' } as any)
  await $.tool.call({ tool: 'Bash', command: 'cd /Users/test/voliere/mod && ls' } as any)
  w.t += 60_000
  await $.session.state({ status: 'idle' })
  await settle()
  expect(w.played[0]!.asset).toMatch(/^sounds\/robin\//)
  expect(w.toasts).toContain('European robin · voliere is done')
  expect((w.store.get('projects')!.v as any)['/Users/test/voliere']).toBe('robin')
})

test('birds move: a phrase from its own corner, a call flying to the window', async ($, on) => {
  const w = world(); engine(on, w)
  await turn($, w, 60)
  await turn($, w, 60)
  const perches = w.flights.map(f => Number(f.split(',')[0]!.split(':')[1]))
  expect(perches.every(x => x >= -0.9 && x <= -0.1)).toBe(true) // blackbird lives left of centre
  await $.session.state({ status: 'busy' })
  await $.session.state({ status: 'waiting', waitingFor: 'permission prompt' })
  await settle()
  expect(w.flights.at(-1)!.endsWith(',1:0')).toBe(true)
})

test('space off: plain centred playback', { options: { space: 'off' } }, async ($, on) => {
  const w = world(); engine(on, w)
  await turn($, w, 60)
  expect(w.played.length).toBe(1)
  expect(w.flights.length).toBe(0)
})

test('territories hold over hundreds of songs, and the bird does wander', async () => {
  let last: number | undefined
  const seen: number[] = []
  for (let i = 0; i < 400; i++) { last = nextPerch(0.55, last, 'moving'); seen.push(last) }
  expect(Math.min(...seen)).toBeGreaterThan(0.55 - 0.41)
  expect(Math.max(...seen)).toBeLessThan(0.91)
  expect(Math.max(...seen) - Math.min(...seen)).toBeGreaterThan(0.3)
  expect(nextPerch(0.55, 0.2, 'fixed')).toBe(0.55)
  expect(nextPerch(0.55, 0.2, 'off')).toBe(0)
  const v = flight('visit', -0.5, 'moving', false, () => 0.9)
  expect(v[0]![1]).toBe(-0.9) // flies in from its own side
  expect(flight('done', 0.4, 'moving', true, () => 0.5)[0]![1]).toBe(0.34) // far: a little nearer the middle
})

test('helpers read people the way they write', async () => {
  expect(findBird('Kookaburra')?.id).toBe('kookaburra')
  expect(findBird('owl')?.cat).toBe('eerie')
  expect(findBird('turdus merula')?.id).toBe('blackbird')
  expect(findBird('zzz')).toBe(undefined)
  expect(inQuietHours('22-8', 23 * 60)).toBe(true)
  expect(inQuietHours('22-8', 12 * 60)).toBe(false)
  expect(inQuietHours('12:30-14', 12 * 60 + 45)).toBe(true)
  expect(parseDuration('')).toBe(60)
  expect(parseDuration('20m')).toBe(20)
  expect(parseDuration('1h30')).toBe(90)
  expect(parseDuration('off')).toBe(0)
  expect(parseDuration('soon')).toBe(undefined)
  expect(focusIsOn('{"data":[{"storeAssertionRecords":[{"x":1}]}]}')).toBe(true)
  expect(focusIsOn('{"data":[{}]}')).toBe(false)
  expect(frontBundle(' 3) "Claude" ASN:0x0-c00c: (in front) \n    bundleID="com.anthropic.claudefordesktop"')).toBe('com.anthropic.claudefordesktop')
  expect(projectName('/Users/test/nonet/')).toBe('nonet')
  expect(projectUnderHome('/Users/test/nonet/src/a.ts', '/Users/test')).toBe('/Users/test/nonet')
  expect(projectUnderHome('/Users/test/.claude/x.md', '/Users/test')).toBe(undefined)
  expect(projectUnderHome('/Users/test/notes.md', '/Users/test')).toBe(undefined)
  expect(projectUnderHome('/tmp/x', '/Users/test')).toBe(undefined)
  expect(pathsOf({ command: 'cd ~/nonet && npm test; cd "/Users/test/a b"' })).toEqual(['~/nonet', '/Users/test/a b'])
})

// a choice is a drawn track (seg.ts) where it fits, which posts its pick, and the app's buttons where it does not
async function pick(ui: any, key: string, value: string) {
  if (await ui.find({ key: `seg-${key}` })) await ui.post({ seg: key, value }, { in: `seg-${key}` })
  else if (await ui.find({ key: `seg-${key}-0` })) await ui.post({ seg: key, value }, { in: `seg-${key}-0` }) // cut into lines
  else await ui.press({ key: `${key}-${value}` })
}

const PANE = {
  plugin: 'birds-in-claude', component: 'Pane', requestId: 'birds-in-claude',
  props: { title: 'Birds in Claude', isFocused: false, bodyColumns: 44, placement: 'dock', scroll: { offset: 0, bodyRows: 30 }, view: {} },
} as const

test('the panel shows the bird, and a pick there changes the settings for every session', async ($, on) => {
  const w = world(); engine(on, w)
  for (const surface of ['terminal', 'desktop'] as const) {
    const ui = await $.ui.mount({ ...PANE, surface } as any)
    expect((await ui.find({ type: 'Text', text: /Common blackbird/ }))?.text).toBe('Common blackbird')
    await ui.unmount()
  }
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' } as any)
  await pick(ui, 'motion', 'off')
  await ui.press({ key: 'bird-pick-robin' } as any)
  await ui.unmount()
  expect((w.store.get('settings')!.v as any).motion).toBe('off')
  expect((w.store.get('projects')!.v as any)['/Users/test/nonet']).toBe('robin')
  const before = w.flights.length
  await turn($, w, 60)
  expect(w.flights.length).toBe(before) // movement off: plain centred playback
  expect(w.played.at(-1)?.asset).toMatch(/^sounds\/robin\//)
})

test('notifications: a call notifies with the project and what the session is about', async ($, on) => {
  const w = world(); engine(on, w)
  const sent: any[] = []
  on('ui.notify', (_: any, e: any) => { sent.push(e); return { value: { isSent: true, channel: 'client' } } })
  on('prompt.submit', (_: any, e: any) => ({ text: e.text }))
  await $.prompt.submit({ text: 'fix the   share button on the home page, it overlaps the title', origin: { kind: 'composer' } } as any).catch(() => {})
  await $.session.state({ status: 'busy' })
  w.t += 240_000
  await $.classic.Stop({ last_assistant_message: 'The **share button** now sits under the title. I also checked it at 375 px.', background_tasks: [] } as any)
  await $.session.state({ status: 'idle' })
  await settle()
  // a finish notifies by default, with what was asked, how long, and the first sentence of the answer
  expect(sent[0]?.options?.title ?? sent[0]?.title).toBe('Common blackbird · nonet')
  const done = JSON.stringify(sent[0])
  expect(done).toContain('Done in 4 min · fix the share button on the home page')
  expect(done).toContain('The share button now sits under the title.')
  expect(done).not.toContain('375')
  await $.session.state({ status: 'busy' })
  await $.session.state({ status: 'waiting', waitingFor: 'permission prompt' })
  await settle()
  expect(JSON.stringify(sent.at(-1))).toContain('Needs you · fix the share button on the home page')
})

test('the panel fits its column: two columns when wide, one when not; every take is listed and plays', async ($, on) => {
  const w = world(); engine(on, w)
  on('fs.read', ($, e: any, next: any) => String(e.path).includes('/assets/waves/')
    ? { value: JSON.stringify({ 'done-1': [0, 9, 3], 'call-1': [1, 2] }) } : next(e))
  for (const bodyColumns of [30, 50, 110]) {
    const ui = await $.ui.mount({ ...PANE, surface: 'desktop', props: { ...PANE.props, bodyColumns } } as any)
    expect(await ui.find({ type: 'Text', text: 'Common blackbird' })).toBeTruthy()
    expect(await ui.find({ key: 'seg-when_done' } as any) ?? await ui.find({ key: 'seg-when_done-0' } as any) ?? await ui.find({ key: 'when_done-phrase' } as any)).toBeTruthy() // settings open, every option in sight
    expect(await ui.find({ key: 'play-done-1' } as any)).toBeTruthy()
    await ui.unmount()
  }
  w.store.set('sessions', { v: { other1: { bird: 'robin', root: '/x/a', at: w.t, status: 'waiting' }, other2: { bird: 'herring-gull', root: '/x/b', at: w.t } }, n: 1 })
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' } as any)
  expect(await ui.find({ type: 'Text', text: 'Needs you' })).toBeTruthy() // the other sessions draw, with what they are doing
  await ui.press({ key: 'keep-done-2' })
  expect((w.store.get('takes_off')!.v as any)['blackbird:done']).toEqual([2])
  await ui.press({ key: 'play-done-1' })
  await settle()
  expect(w.played.at(-1)?.asset).toBe('sounds/blackbird/done-1.m4a')
  await pick(ui, 'min_turn', '45')
  expect((w.store.get('settings')!.v as any).min_turn).toBe('45')
  await ui.unmount()
})

test('a take played from the panel ends on its own when its length runs out', async ($, on) => {
  const w = world(); engine(on, w)
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' } as any)
  await ui.post({ play: 'done-2' }, { in: 'round-take-done-2' } as any)
  await settle()
  expect(w.played.at(-1)?.asset).toBe('sounds/blackbird/done-2.m4a')
  expect(await ui.find({ type: 'Text', text: 'Playing' })).toBeFalsy() // the fake clock ran the take out
  expect(await ui.find({ key: 'round-take-done-2' } as any)).toBeTruthy()
  await ui.unmount()
})

test('a take played from the panel shows it is playing, and a second press stops it', async ($, on) => {
  const w = world(); engine(on, w)
  w.hold = true
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' } as any)
  await ui.post({ play: 'done-2' }, { in: 'round-take-done-2' } as any)
  await settle()
  expect(w.played.at(-1)?.asset).toBe('sounds/blackbird/done-2.m4a')
  expect(await ui.find({ key: 'round-take-done-2-on' } as any)).toBeTruthy() // drawn playing: a stop sign
  expect(await ui.find({ type: 'Text', text: 'Playing' })).toBeTruthy()
  await ui.post({ play: 'done-2' }, { in: 'round-take-done-2-on' } as any) // the same click arriving twice: ignored
  await settle()
  expect(await ui.find({ type: 'Text', text: 'Playing' })).toBeTruthy()
  w.t += 1000
  await ui.post({ play: 'done-2' }, { in: 'round-take-done-2-on' } as any) // stop
  await settle()
  expect(await ui.find({ key: 'round-take-done-2' } as any)).toBeTruthy()
  expect(await ui.find({ type: 'Text', text: 'Playing' })).toBeFalsy()
  // played to its end: the button says so and the pane lets it go
  await ui.post({ play: 'done-3' }, { in: 'round-take-done-3' } as any)
  await settle()
  await ui.post({ ended: 'done-3' }, { in: 'round-take-done-3-on' } as any) // too early: ignored
  await settle()
  expect(await ui.find({ type: 'Text', text: 'Playing' })).toBeTruthy()
  w.t += 10_000
  await ui.post({ ended: 'done-3' }, { in: 'round-take-done-3-on' } as any)
  await settle()
  expect(await ui.find({ type: 'Text', text: 'Playing' })).toBeFalsy()
  expect(w.played.length).toBe(2) // the stop played nothing
  await ui.unmount()
})

test('another session\'s bird can be heard from its row', async ($, on) => {
  const w = world(); engine(on, w)
  w.store.set('sessions', { v: { other1: { bird: 'robin', root: '/x/a', at: w.t, status: 'waiting' } }, n: 1 })
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' } as any)
  expect(await ui.find({ key: 'hear-other1' } as any)).toBeTruthy()
  await ui.post({ play: 'bird:robin' }, { in: 'hear-other1' } as any)
  await settle()
  expect(w.played.at(-1)?.asset).toBe('sounds/robin/call-1.m4a')
  expect(await ui.find({ type: 'Text', text: 'Playing' })).toBeFalsy()
  await ui.unmount()
})

test('the session bird shows small in the desktop widget', async ($, on) => {
  const w = world(); engine(on, w)
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop', props: { ...PANE.props, placement: 'widget', anchoredEdges: ['bottom', 'right'] } } as any)
  expect(await ui.find({ type: 'Svg' })).toBeTruthy()
  await ui.unmount()
})

test('on desktop the bird stands on the message box, drawn by its own small module', async ($, on) => {
  const w = world(); engine(on, w)
  on('fs.read', ($, e: any, next: any) => String(e.path).includes('/assets/perch/')
    ? { value: JSON.stringify({ W: 2, H: 1, pal: ['#000'], frames: ['0.0.1.0', '1.0.1.0'], seq: [0, 1] }) } : next(e))
  const ui = await $.ui.mount({ plugin: 'birds-in-claude', component: 'BesidePrompt', requestId: 'beside', surface: 'desktop',
    props: { maxColumns: 40, floatRows: 10, floatColumns: 80, isWorking: false, view: {} } } as any)
  const bird = await ui.find({ type: 'Client' }) as any
  expect(bird).toBeTruthy()
  expect(bird.props.props.frames.length).toBeGreaterThan(1)
  // the module draws one coloured box per run of pixels
  expect(await ui.findAll({ type: 'Box', in: 'perch' } as any)).toHaveLength(2)
  await ui.unmount()
})

test('the Boule bird stands on the message box, read from its PNG sheet', async ($, on) => {
  const w = world(); engine(on, w)
  // a sheet of two 2 by 2 pictures side by side: red, blue, see-through
  const png = 'iVBORw0KGgoAAAANSUhEUgAAAAQAAAACCAMAAABIdo1RAAADAFBMVEUAAAD/AAAAAP8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADzeQWkAAAAAXRSTlMAQObYZgAAABJJREFUeJxjYGRkYGJgYGJiAAAAMQAJXSUf/QAAAABJRU5ErkJggg=='
  on('fs.read', ($, e: any, next: any) => String(e.path).endsWith('/assets/boule/index.json')
    ? { value: JSON.stringify(Object.fromEntries(DRAWN_IDS.map(id => [id, { idle: { w: 2, h: 2, n: 2, seq: [0, 1] } }]))) }
    : /\/assets\/boule\/.*-idle\.png$/.test(String(e.path)) ? { value: { base64: png } } : next(e))
  const ui = await $.ui.mount({ plugin: 'birds-in-claude', component: 'BesidePrompt', requestId: 'beside', surface: 'desktop',
    props: { maxColumns: 40, floatRows: 10, floatColumns: 80, isWorking: false, view: {} } } as any)
  const bird = await ui.find({ type: 'Client' }) as any
  expect(bird).toBeTruthy()
  expect(bird.props.props.pal.slice(0, 3)).toEqual(['#000000', '#ff0000', '#0000ff'])
  // first picture: red on top, blue under its right half; second: one blue run, one blue run below
  expect(bird.props.props.frames).toEqual(['0.0.2.1 1.1.1.2', '1.0.1.2 0.1.1.2'])
  await ui.unmount()
})

test('the bird drawing: poses loop as CSS steps, a hop lifts it, a look back mirrors it', () => {
  const sp = SPRITES.robin as any
  const base = frame(sp, { poses: [] })
  const hop = frame(sp, { poses: ['tuck'], up: true })
  expect(hop[hop.length - 1]).toMatch(/^\.+$/)
  expect(frame(sp, { poses: [], flip: true })[6]).toBe([...base[6]!].reverse().join(''))
  for (const mood of ['idle', 'work', 'sing', 'call', 'sleep'] as const) {
    const svg = birdSvg('robin', mood)
    expect(svg.startsWith('<svg')).toBe(true)
    expect(svg.length).toBeLessThan(131072)
    expect(svg).toContain('@keyframes k0')
  }
})

// Not a check: prints the panel's tree at three widths for the local bench (ecoute/banc, run by ecoute/banc/dump.sh),
// which draws it as the desktop app does, so the panel can be looked at without the app.
declare const console: { log: (s: string) => void }
async function benchTree($: any, on: any, bird: string) {
  if (BENCH_SONO[`sono/${bird}.json`] === undefined) return // only from ecoute/banc/dump.sh, which fills bench-data.ts with one bird a run
  {
    const w = world(); engine(on, w)
    // the sonograms, which the test kit cannot read from disk: ecoute/banc/dump.sh writes them into bench-data.ts for the run
    const data = BENCH_SONO
    on('fs.read', ($: any, e: any, next: any) => { const m = /assets\/(.+)$/.exec(String(e.path)); return m && data[m[1]!] !== undefined ? { value: data[m[1]!] } : next(e) })
    w.store.set('projects', { v: { '/Users/test/nonet': bird }, n: 1 })
    w.store.set(`last_sung:${bird}`, { v: { kind: 'done', n: 3, at: w.t - 120_000 }, n: 1 })
    w.store.set('sessions', { v: {
      a: { bird: bird === 'robin' ? 'wren' : 'robin', root: '/x/Garde-mots', at: w.t - 30_000, status: 'waiting', topic: 'fix the share button' },
      b: { bird: 'great-tit', root: '/x/Police-pixel', at: w.t - 60_000, status: 'busy' },
      c: { bird: 'nightingale', root: '/x/Sound-md', at: w.t - 3_600_000, status: 'idle' },
    }, n: 1 })
    for (const bodyColumns of [36, 74, 89, 130]) {
      const ui = await $.ui.mount({ ...PANE, surface: 'desktop', props: { ...PANE.props, bodyColumns } } as any)
      await ui.press({ key: `bird-pick-${bird}` } as any)
      await settle()
      const tree = await ui.drawn()
      const clients: Record<string, unknown> = {}
      for (const c of await ui.findAll({ type: 'Client' } as any)) {
        const key = (c as any).key ?? (c as any).props?.key
        if (key) clients[key] = await ui.drawn({ in: key } as any).catch(() => null)
      }
      console.log(`@@TREE ${bird} ${bodyColumns} ${JSON.stringify({ tree, clients })}`)
      if (bodyColumns === 89) {
        // a take playing, with its real picture: the playhead must not stop the pane drawing
        w.hold = true
        const t0 = Date.now()
        await ui.post({ play: 'done-2' }, { in: 'round-take-done-2' } as any)
        const t1 = Date.now()
        await settle()
        const t2 = Date.now()
        const playing = await ui.drawn()
        console.log(`@@TIME post ${t1 - t0} settle ${t2 - t1} drawn ${Date.now() - t2}`)
        expect(JSON.stringify(playing)).toContain('class=\\"ph\\"')
        console.log(`@@TREE ${bird} 89p ${JSON.stringify({ tree: playing, clients: {} })}`)
        w.release?.(); w.hold = false
      }
      await ui.unmount()
    }
  }
}
for (const bird of ['carrion-crow', 'robin', 'blackbird']) test(`bench: the panel tree (${bird})`, ($, on) => benchTree($, on, bird))
