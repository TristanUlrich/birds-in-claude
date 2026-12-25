// A yes or no, drawn by the mod: a round track that fills in the bird's colour, a knob that slides.
// A press posts { seg, value } with the other value, like the choices of seg.ts.
import type { ClientModule } from 'claude-code'

type Switch = { id: string; on: boolean; yes: string; no: string; ink: string; cw: number; ch: number }
export const SWITCH_W = 38, SWITCH_H = 22

const SwitchControl: ClientModule<any, { x: number; hover: boolean }> = (p: Switch, s) => {
  const { Box } = s.elements
  const X = 1 / p.cw, Y = 1 / p.ch, W = SWITCH_W, H = SWITCH_H, end = p.on ? 1 : 0
  const st = s.state ?? { x: end, hover: false }
  if (s.state === undefined) s.setState(st)
  // the knob slides to where it belongs, then nothing moves
  if (s.state === undefined) s.every(16, () => {
    const now = s.state, to = goal.get(s) ?? 0
    if (!now || Math.abs(now.x - to) < 0.004) { if (now && now.x !== to) s.setState({ ...now, x: to }); return }
    s.setState({ ...now, x: s.isMotionReduced ? to : now.x + (to - now.x) * 0.28 })
  })
  goal.set(s, end)
  s.onPointer(e => {
    const now = s.state ?? st
    if (e.type === 'down') s.post({ seg: p.id, value: p.on ? p.no : p.yes })
    else if (e.type === 'enter' || e.type === 'leave') s.setState({ ...now, hover: e.type === 'enter' })
  })
  const off = st.hover ? '#55544f' : '#45443f', rows: any[] = []
  const disc = (cx: number, r: number, c: string, k: string, wide = 0) => {
    for (let y = 0; y < H; y++) {
      const half = Math.sqrt(Math.max(0, r * r - (y + 0.5 - H / 2) ** 2))
// each line reaches the middle, so no seam of the background shows between two of them
      const up = y < H / 2
      if (half > 0.3) rows.push({ key: k + y, position: 'absolute', left: (cx - half) * X, top: (up ? y : H / 2 - 0.5) * Y, width: (half * 2 + wide) * X, height: (up ? H / 2 - y : y + 1.5 - H / 2) * Y, backgroundColor: c })
    }
  }
  const r = H / 2 - 1
  disc(r, r, st.x > 0.5 ? p.ink : off, 't', W - 2 * r)
  disc(r + st.x * (W - 2 * r), r - 3, '#f7f6f2', 'k')
  return Box({ width: W * X, height: H * Y, children: rows.map(q => Box(q)) })
}
const goal = new WeakMap<object, number>()
export default SwitchControl
