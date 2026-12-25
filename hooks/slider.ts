// A slider drawn by the mod: a thin track filled in the bird's colour up to the value, a round knob.
// Press anywhere on it or drag: the knob follows at once here, and one { seg, value } is posted when
// the pointer lets go, so a drag plays one preview, not twenty.
import type { ClientModule } from 'claude-code'

type Slider = { id: string; value: number; min: number; max: number; step: number; ink: string; width: number; cw: number; ch: number }
type St = { drag?: number; hover?: boolean }

const H = 22, TRACK = 4, KNOB = 14

const SliderControl: ClientModule<any, St> = (p: Slider, s) => {
  const { Box } = s.elements
  const X = 1 / p.cw, Y = 1 / p.ch, W = p.width
  const at = (e: { fine?: { x: number }; x: number }) => {
    const x = (e.fine?.x ?? e.x + 0.5) * p.cw
    const k = Math.max(0, Math.min(1, (x - KNOB / 2) / (W - KNOB)))
    return Math.round((p.min + k * (p.max - p.min)) / p.step) * p.step
  }
  s.onPointer(e => {
    const st = s.state ?? {}
    if (e.type === 'down') s.setState({ ...st, drag: at(e) })
    else if (e.type === 'move') { if (st.drag !== undefined) { const v = at(e); if (v !== st.drag) s.setState({ ...st, drag: v }) } else if (!st.hover) s.setState({ ...st, hover: true }) }
    else if (e.type === 'up' || (e.type === 'leave' && st.drag !== undefined)) {
      const v = e.type === 'up' ? at(e) : st.drag!
      s.setState({ hover: e.type === 'up', drag: undefined })
      s.post({ seg: p.id, value: String(v) })
    } else if (e.type === 'enter') s.setState({ ...st, hover: true })
    else if (e.type === 'leave') s.setState({ hover: false })
  })
  const v = s.state?.drag ?? p.value
  const k = (v - p.min) / (p.max - p.min), cx = KNOB / 2 + k * (W - KNOB)
  const ty = (H - TRACK) / 2, r = KNOB / 2 + (s.state?.drag !== undefined ? 1 : s.state?.hover ? 0.5 : 0)
  const rows: Record<string, unknown>[] = [
    { key: 't', position: 'absolute', left: KNOB / 2 * X, top: ty * Y, width: (W - KNOB) * X, height: TRACK * Y, backgroundColor: '#3a3a37' },
    { key: 'f', position: 'absolute', left: KNOB / 2 * X, top: ty * Y, width: Math.max(0, cx - KNOB / 2) * X, height: TRACK * Y, backgroundColor: p.ink },
  ]
  // the knob, as one-point rows (the pane has no round boxes at this size)
  for (let y = 0; y < H; y++) {
    const half = Math.sqrt(Math.max(0, r * r - (y + 0.5 - H / 2) ** 2))
    const up = y < H / 2 // each line reaches the middle: no seam between two of them
    if (half > 0.3) rows.push({ key: `k${y}`, position: 'absolute', left: (cx - half) * X, top: (up ? y : H / 2 - 0.5) * Y, width: half * 2 * X, height: (up ? H / 2 - y : y + 1.5 - H / 2) * Y, backgroundColor: '#f4f4f1' })
  }
  return Box({ width: W * X, height: H * Y, children: rows.map(q => Box(q as any)) })
}
export default SliderControl
