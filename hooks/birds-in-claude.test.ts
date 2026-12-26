import { expect, test } from 'claude-code/testing'
import { findBird, flight, nextPerch, focusIsOn, frontBundle, inQuietHours, parseDuration, pathsOf, projectName, projectUnderHome, missedLine } from './register'
import { DRAWN_IDS } from './drawn'
import { born, drag, grab, live, release } from './life'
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
    expect((await ui.find({ type: 'Text', text: /^Blackbird$/ }))?.text).toBe('Blackbird')
    await ui.unmount()
  }
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' } as any)
  await pick(ui, 'motion', 'off')
  await ui.press({ key: 'bird-pick-robin' } as any)
  await settle()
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

for (const widths of [[24, 37], [59, 60], [111, 180]]) test(`the panel fits its column (${widths})`, async ($, on) => {
  const w = world(); engine(on, w)
  for (const bodyColumns of widths) {
    const ui = await $.ui.mount({ ...PANE, surface: 'desktop', props: { ...PANE.props, bodyColumns } } as any)
    expect(await ui.find({ type: 'Text', text: 'Blackbird' })).toBeTruthy()
    for (const k of ['when_done', 'size', 'pace', 'new_bird']) expect(await ui.find({ key: `seg-${k}` } as any) ?? await ui.find({ key: `menu-${k}` } as any)).toBeTruthy() // settings open, every option in sight
    expect(await ui.find({ key: 'round-take-done-1' } as any)).toBeTruthy()
    await ui.unmount()
  }
})

test('the other sessions draw; every take is listed, can be left out, and plays', async ($, on) => {
  const w = world(); engine(on, w)
  w.store.set('sessions', { v: { other1: { bird: 'robin', root: '/x/a', at: w.t, status: 'waiting' }, other2: { bird: 'herring-gull', root: '/x/b', at: w.t } }, n: 1 })
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' } as any)
  expect(await ui.find({ type: 'Text', text: 'Robin, needs you' })).toBeTruthy() // the other sessions draw, with what they are doing
  await ui.press({ key: 'keep-done-2' })
  expect((w.store.get('takes_off')!.v as any)['blackbird:done']).toEqual([2])
  await ui.post({ play: 'done-1' }, { in: 'round-take-done-1' } as any)
  await settle()
  expect(w.played.at(-1)?.asset).toBe('sounds/blackbird/done-1.m4a')
  await ui.post({ seg: 'min_turn', value: '45' }, { in: 'slider-min_turn' } as any)
  await settle()
  expect((w.store.get('settings')!.v as any).min_turn).toBe('45')
  await ui.unmount()
})

test('the article opens on demand, and the session that waits comes first', async ($, on) => {
  const w = world(); engine(on, w)
  w.store.set('sessions', { v: { other1: { bird: 'robin', root: '/x/a', at: w.t, status: 'waiting' } }, n: 1 })
  const text = JSON.stringify({ blackbird: { lead: 'A thrush.', family: 'Thrushes', sections: [['Voice', 'It sings.']] } })
  on('fs.read', ($: any, e: any, next: any) => /articles\.json$/.test(String(e.path)) ? { value: text } : next(e))
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' } as any)
  const drawn = JSON.stringify(await ui.drawn())
  expect(drawn.indexOf('seat-open-other1')).toBeGreaterThan(-1)
  expect(drawn.lastIndexOf('seat-open-')).toBeGreaterThan(drawn.indexOf('seat-open-other1'))
  expect(await ui.find({ type: 'Text', text: 'Voice' })).toBeFalsy()
  await ui.press({ key: 'read-more' })
  await settle()
  expect(await ui.find({ type: 'Text', text: 'Voice' })).toBeTruthy()
  await ui.press({ key: 'read-more' })
  await settle()
  expect(await ui.find({ type: 'Text', text: 'Voice' })).toBeFalsy()
  await ui.unmount()
})

test("another session's row brings its bird to the panel: the one pressed there is for that project, and it can be made quiet", async ($, on) => {
  const w = world(); engine(on, w)
  w.store.set('sessions', { v: { other1: { bird: 'robin', root: '/x/a', at: w.t, status: 'idle' } }, n: 1 })
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' } as any)
  await ui.press({ key: 'seat-open-other1' })
  await settle()
  expect(await ui.find({ type: 'Text', text: 'Bird for a' })).toBeTruthy()
  await ui.press({ key: 'bird-pick-wren' })
  await settle()
  expect((w.store.get('projects')!.v as any)['/x/a']).toBe('wren')
  expect(w.played.at(-1)?.asset).toBe('sounds/wren/done-1.m4a') // it introduces itself
  await ui.post({ seg: 'mute-other1', value: 'false' }, { in: 'seg-mute-other1' } as any)
  await settle()
  expect(w.store.get('muted')!.v).toEqual(['/x/a'])
  await ui.unmount()
})

test('the birds are listed by family, or by name', async ($, on) => {
  const w = world(); engine(on, w)
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' } as any)
  expect(await ui.find({ key: 'bird-pick-tawny-owl' } as any)).toBeFalsy()
  await pick(ui, 'family', 'eerie')
  await settle()
  expect(await ui.find({ key: 'bird-pick-tawny-owl' } as any)).toBeTruthy()
  await ui.input({ key: 'find-0', text: 'eagle' } as any)
  await settle()
  expect(await ui.find({ key: 'bird-pick-golden-eagle' } as any)).toBeTruthy()
  expect(await ui.find({ key: 'bird-pick-tawny-owl' } as any)).toBeFalsy()
  await ui.unmount()
})

test('quiet hours by the hour, and back to the first settings', async ($, on) => {
  const w = world(); engine(on, w)
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' } as any)
  await pick(ui, 'quiet_hours', 'true')
  await settle()
  await ui.select({ key: 'quiet-from', value: '23' } as any)
  await settle()
  expect((w.store.get('settings')!.v as any).quiet_hours).toBe('23-7')
  await ui.press({ key: 'reset-all' } as any)
  await settle()
  expect(w.store.get('settings')).toBeUndefined()
  await ui.unmount()
})

test('the radio plays for as long as asked, until it is turned off', async ($, on) => {
  const w = world(); engine(on, w)
  w.hold = true
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' } as any)
  await pick(ui, 'radio', '120')
  await settle()
  expect(await ui.find({ type: 'Text', text: /^until \d\d:\d\d$/ })).toBeTruthy()
  await pick(ui, 'radio', '0')
  await settle()
  expect(await ui.find({ type: 'Text', text: /^until \d\d:\d\d$/ })).toBeFalsy()
  await ui.unmount()
})

test('the volume slider changes the volume', async ($, on) => {
  const w = world(); engine(on, w)
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' } as any)
  await ui.post({ seg: 'volume', value: '25' }, { in: 'slider-volume' } as any)
  await settle()
  expect(((await ui.find({ key: 'slider-volume' } as any)) as any).props.props.value).toBe(25)
  await ui.unmount()
})

test('a bird made quiet stays awake on the message box', async ($, on) => {
  const w = world(); engine(on, w); roundBirds(on)
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' } as any)
  await pick(ui, 'mute', 'off')
  await settle()
  await ui.unmount()
  const box = await $.ui.mount(beside)
  expect(((await box.find({ key: 'perch' } as any)) as any).props.props.mood).toBe('idle')
  await box.unmount()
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
  expect(await ui.find({ key: 'round-take-done-2-on' } as any)).toBeTruthy()
  await ui.post({ play: 'done-2' }, { in: 'round-take-done-2-on' } as any) // the same click arriving twice: ignored
  await settle()
  expect(await ui.find({ key: 'round-take-done-2-on' } as any)).toBeTruthy()
  w.t += 1000
  await ui.post({ play: 'done-2' }, { in: 'round-take-done-2-on' } as any) // stop
  await settle()
  expect(await ui.find({ key: 'round-take-done-2' } as any)).toBeTruthy()
  expect(await ui.find({ key: 'round-take-done-2-on' } as any)).toBeFalsy()
  // played to its end: the button says so and the pane lets it go
  await ui.post({ play: 'done-3' }, { in: 'round-take-done-3' } as any)
  await settle()
  await ui.post({ ended: 'done-3' }, { in: 'round-take-done-3-on' } as any) // too early: ignored
  await settle()
  expect(await ui.find({ key: 'round-take-done-3-on' } as any)).toBeTruthy()
  w.t += 10_000
  await ui.post({ ended: 'done-3' }, { in: 'round-take-done-3-on' } as any)
  await settle()
  expect(await ui.find({ key: 'round-take-done-3-on' } as any)).toBeFalsy()
  expect(w.played.length).toBe(2) // the stop played nothing
  await ui.unmount()
})

test('another session\'s bird can be heard from its row', async ($, on) => {
  const w = world(); engine(on, w)
  w.store.set('sessions', { v: { other1: { bird: 'robin', root: '/x/a', at: w.t, status: 'waiting' } }, n: 1 })
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' } as any)
  await ui.press({ key: 'seat-open-other1' })
  await settle()
  await ui.post({ play: 'call-1' }, { in: 'round-take-call-1' } as any)
  await settle()
  expect(w.played.at(-1)?.asset).toBe('sounds/robin/call-1.m4a')
  expect(await ui.find({ type: 'Text', text: 'Playing' })).toBeFalsy()
  await ui.unmount()
})

test('the session bird shows small in the desktop widget', async ($, on) => {
  const w = world(); engine(on, w)
  on('fs.read', ($: any, e: any, next: any) => String(e.path).endsWith('/assets/alive.json') ? { value: JSON.stringify({ blackbird: { w: 80, h: 90, foot: 40, g: [[127, '<path fill="#222" d="M1 1h4v4h-4z"/>']] } }) } : next(e))
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop', props: { ...PANE.props, placement: 'widget', anchoredEdges: ['bottom', 'right'] } } as any)
  expect(await ui.find({ type: 'Svg' })).toBeTruthy()
  await ui.unmount()
})

// a bird of three shapes: enough for the live module, which draws it itself
const ROUND = { box: [100, 100], outline: '#221100', layers: [['b', '#aa5500', 'ell', [50, 54, 35, 36]], ['l', '#ddaa66', 'line', [44, 88, 44, 96, 40, 96], 2.6], ['k', '#333333', 'cr', [18, 42, 9, 45, 18, 48]], ['e', '#14121c', 'ell', [30, 40, 6, 6]]],
  vol: { L: 50, C: 26, doigts: 0.1, c: '#884400', r: '#663300', k: '#995511' }, vif: 1, style: 'gazouille', q: 0, sig: [[3, { ft: 0.2 }]], song: [[3, { beak: 0.6 }]], job: [[3, { lean: 0.4 }]] }
const roundBirds = (on: any) => on('fs.read', ($: any, e: any, next: any) => String(e.path).endsWith('/assets/birds.json') ? { value: JSON.stringify(Object.fromEntries(DRAWN_IDS.map(id => [id, ROUND]))) } : next(e))
const beside = { plugin: 'birds-in-claude', component: 'BesidePrompt', requestId: 'beside', surface: 'desktop', props: { maxColumns: 40, floatRows: 10, floatColumns: 80, isWorking: false, view: {} } } as any

test('the bird lives on the message box: one module draws it in boxes, with room to fly', async ($, on) => {
  const w = world(); engine(on, w); roundBirds(on)
  const ui = await $.ui.mount(beside)
  const bird = await ui.find({ type: 'Client' }) as any
  expect(bird.props.props.bird.layers).toHaveLength(4)
  expect(bird.props.props.W).toBeGreaterThan(400)
  expect((await ui.findAll({ type: 'Box', in: 'perch' } as any)).length).toBeGreaterThan(20)
  await ui.unmount()
})

test('with room enough the bird lives its whole life there; surprises can be turned off', async ($, on) => {
  const w = world(); engine(on, w); roundBirds(on)
  w.store.set('settings', { v: { surprises: 'never' }, n: 1 })
  const ui = await $.ui.mount({ ...beside, props: { ...beside.props, maxColumns: 5, floatRows: 14, floatColumns: 110 } } as any)
  const bird = await ui.find({ type: 'Client' }) as any
  expect(bird.props.module).toContain('wild')
  expect((await ui.findAll({ type: 'Box', in: 'perch' } as any)).length).toBeGreaterThan(5)
  await ui.unmount()
})

test('typing reaches the bird, and the text stays as typed', async ($, on) => {
  const w = world(); engine(on, w); roundBirds(on)
  const ui = await $.ui.mount(beside)
  const r = await ($ as any).fire?.('prompt.edit', { text: 'a', cursor: 1, start: 1, end: 1, inputText: 'b' })
  if (r) { expect(r.text ?? 'ab').toBe('ab'); await settle(); expect((await ui.find({ type: 'Client' }) as any).props.props.keys).toBe(1) }
  await ui.unmount()
})

test('a bird thrown away always comes home, whatever the bird does', () => {
  const l = born({ ...ROUND, id: 'robin' } as any, 0.42, 600, 200, 560, true)
  for (let k = 0; k < 6; k++) {
    grab(l, 560, 20)
    for (let i = 0; i < 20; i++) { drag(l, 560 - i * 7 * k, 20 + i * 5); live(l, 1 / 60) }
    release(l)
    for (let i = 0; i < 60 * 14 && l.mode !== 'perch'; i++) live(l, 1 / 60)
    expect(l.mode).toBe('perch')
    expect(Math.abs(l.x - l.home)).toBeLessThan(25)
  }
})

test('a new bird every day, among the favourites; a bird picked by hand stays for the day', async ($, on) => {
  const w = world(); engine(on, w)
  w.store.set('settings', { v: { new_bird: 'day' }, n: 1 })
  w.store.set('favourites', { v: ['robin', 'wren'], n: 1 })
  const seen = async () => { const ui = await $.ui.mount({ ...PANE, surface: 'desktop' } as any); await ui.unmount(); return Object.values(w.store.get('sessions')!.v as any).map((s: any) => s.bird)[0] }
  await $.ui.mount({ ...PANE, surface: 'desktop' } as any).then((u: any) => u.unmount())
  const first = await seen()
  expect(await seen()).toBe(first)
  w.t += 24 * 3600_000
  const second = await seen()
  expect(['robin', 'wren']).toContain(second); expect(second === first).toBe(false)
  expect(await seen()).toBe(second)
})

test('the heart keeps a favourite, the message box can be left empty, and the bird sings along with its take', async ($, on) => {
  const w = world(); engine(on, w)
  const birds = JSON.stringify({ blackbird: ROUND })
  on('fs.read', ($: any, e: any, next: any) => /birds\.json$/.test(String(e.path)) ? { value: birds } : /songs\.json$/.test(String(e.path)) ? { value: JSON.stringify({ blackbird: { 'done-1': '0123456789'.repeat(24) } }) } : next(e))
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' } as any)
  await ui.press({ key: 'favourite' })
  expect(w.store.get('favourites')!.v).toEqual(['blackbird'])
  await ui.press({ key: 'favourite' })
  expect(w.store.get('favourites')!.v).toEqual([])
  w.t = Date.now(); w.hold = true
  await ui.post({ play: 'done-1' }, { in: 'round-take-done-1' } as any)
  const box = await $.ui.mount(beside)
  expect((await box.find({ type: 'Client' }) as any).props.props.song.e.length).toBe(240)
  await box.unmount()
  await ui.post({ seg: 'size', value: 'hidden' }, { in: 'seg-size' } as any).catch(() => ui.press({ key: 'size-hidden' }))
  await settle()
  expect((w.store.get('settings')!.v as any).size).toBe('hidden')
  const none = await $.ui.mount(beside)
  expect(await none.find({ type: 'Client' })).toBeFalsy()
  w.release?.(); w.hold = false
})

test('back after a while: one line says what the other sessions did meanwhile, once, and never for a short absence', async ($, on) => {
  const seats = { me: { root: '/x/nonet', ended: 50 }, a: { root: '/x/uptick', status: 'idle', ended: 60 }, b: { root: '/x/garden', status: 'waiting', ended: 70 }, c: { root: '/x/old', status: 'idle', ended: 5 }, d: { root: '/x/quiet', status: 'idle', ended: 60 }, e: { root: '/x/still', status: 'busy', ended: 60 } }
  expect(missedLine(seats, 'me', ['/x/quiet'], 10, 100)).toEqual({ line: `While you were away: ${projectName('/x/garden')} needs you, ${projectName('/x/uptick')} is done`, id: 'a' })
  expect(missedLine(seats, 'me', [], 80, 100).line).toBe('')
  const w = world(); engine(on, w); roundBirds(on)
  const ui = await $.ui.mount(beside)
  const back = async (gone: number) => { w.toasts.length = 0; w.store.set('last_seen', { v: w.t - gone, n: 1 }); w.store.set('sessions', { v: { a: { bird: 'robin', root: '/x/uptick', at: w.t - 90_000, status: 'idle', ended: w.t - 90_000 } }, n: 1 }); await ui.post({ look: true }, { in: 'perch' } as any); await settle(); return w.toasts.filter(t => t.startsWith('While you were away')).length }
  expect(await back(20 * 60_000)).toBe(1)
  w.toasts.length = 0; await ui.post({ look: true }, { in: 'perch' } as any); await settle()
  expect(w.toasts.length).toBe(0)
  expect(await back(2 * 60_000)).toBe(0)
  await ui.unmount()
})

test('what you missed can be turned off', { options: { missed: false } }, async ($, on) => {
  const w = world(); engine(on, w); roundBirds(on)
  const ui = await $.ui.mount(beside)
  w.store.set('last_seen', { v: w.t - 20 * 60_000, n: 1 }); w.store.set('sessions', { v: { a: { bird: 'robin', root: '/x/uptick', at: w.t - 90_000, status: 'idle', ended: w.t - 90_000 } }, n: 1 })
  await ui.post({ look: true }, { in: 'perch' } as any); await settle()
  expect(w.toasts.length).toBe(0)
  await ui.unmount()
})

// Not a check: prints the panel's tree at three widths for the local bench (ecoute/banc, run by ecoute/banc/dump.sh),
// which draws it as the desktop app does, so the panel can be looked at without the app.
declare const console: { log: (s: string) => void }
async function benchTree($: any, on: any, bird: string, widths: number[]) {
  if (!(BENCH_SONO['birds.json'] ?? '').includes(`"${bird}":`)) return // only from ecoute/banc/dump.sh, which fills bench-data.ts with one bird a run
  {
    const w = world(); engine(on, w)
    // the sonograms, which the test kit cannot read from disk: ecoute/banc/dump.sh writes them into bench-data.ts for the run
    const data = BENCH_SONO
    on('fs.read', ($: any, e: any, next: any) => { if (/photos\//.test(String(e.path))) return { value: { base64: 'iVBORw0KGgo=' } }; const m = /assets\/(.+)$/.exec(String(e.path)); return m && data[m[1]!] !== undefined ? { value: data[m[1]!] } : next(e) })
    w.store.set('projects', { v: { '/Users/test/nonet': bird }, n: 1 })
    w.store.set(`last_sung:${bird}`, { v: { kind: 'done', n: 3, at: w.t - 120_000 }, n: 1 })
    w.store.set('sessions', { v: {
      a: { bird: bird === 'robin' ? 'wren' : 'robin', root: '/x/Garde-mots', at: w.t - 30_000, status: 'waiting', topic: 'fix the share button' },
      b: { bird: 'great-tit', root: '/x/Police-pixel', at: w.t - 60_000, status: 'busy' },
      c: { bird: 'nightingale', root: '/x/Sound-md', at: w.t - 3_600_000, status: 'idle' },
    }, n: 1 })
    w.store.set('nest', { v: { twigs: 12, warm: 3, chick: 'nightingale', raised: { robin: 2, wren: 1, 'great-tit': 1 } }, n: 1 })
    // the message box with the real birds: the app drops a drawing past 100,000 characters
    const perchUi = await $.ui.mount(beside)
    const real = await perchUi.find({ type: 'Client' }) as any
    expect(real.props.props.bird.id).toBe(bird)
    const boxes = JSON.stringify(await perchUi.drawn({ in: 'perch' } as any)).length
    console.log(`@@PERCH ${bird} props ${JSON.stringify(real.props.props).length} drawn ${boxes}`)
    expect(boxes).toBeGreaterThan(5000)
    expect(boxes).toBeLessThan(100000)
    await perchUi.unmount()
    for (const bodyColumns of widths) {
      const ui = await $.ui.mount({ ...PANE, surface: 'desktop', props: { ...PANE.props, bodyColumns } } as any)
      const t9 = Date.now()
      const tree = await ui.drawn()
      console.log(`@@TIME ${bodyColumns} redraw ${Date.now() - t9} size ${JSON.stringify(tree).length}`)
      const clients: Record<string, unknown> = {}
      for (const c of await ui.findAll({ type: 'Client' } as any)) {
        const key = (c as any).key ?? (c as any).props?.key
        if (key) clients[key] = await ui.drawn({ in: key } as any).catch(() => null)
      }
      console.log(`@@TREE ${bird} ${bodyColumns} ${JSON.stringify({ tree, clients })}`)
      if (bodyColumns === 83) {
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
        console.log(`@@TREE ${bird} 83p ${JSON.stringify({ tree: playing, clients: {} })}`)
        w.release?.(); w.hold = false
      }
      await ui.unmount()
    }
  }
}
for (const widths of [[30, 42], [58, 83], [124, 180]]) for (const bird of ['robin', 'raven', 'kookaburra']) test(`bench: the panel tree (${bird} ${widths})`, ($, on) => benchTree($, on, bird, widths))
