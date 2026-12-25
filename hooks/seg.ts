// A choice drawn by the mod: one dark track, every option in sight, and a raised pill that slides to the one
// in force. A press posts { seg, value }; the pill leaves at once, before the panel has drawn itself again.
import type { ClientModule } from 'claude-code'

type Seg = { id: string; options: [string, string][]; value: string; cw: number; ch: number; w: number }

// points: height, inset, a character of the footnote face, room each side of a word
const H = 30, PAD = 2, CHAR = 6.5
export const segMin = (options: [string, string][], side = 6) => options.reduce((n, [, t]) => n + t.length * CHAR + side * 2, PAD * 2)
/** Each option's width: its word, and an even share of what is left. */
const widths = (o: [string, string][], w: number) => { const spare = Math.max(0, (w - segMin(o, 0)) / o.length); return o.map(([, t]) => t.length * CHAR + spare) }

const aim = new WeakMap<object, { x: number; w: number }>()
const SegControl: ClientModule<any, { x: number; w: number; hover: number; went?: string; from?: string }> = (p: Seg, s) => {
  const { Box, Text } = s.elements, X = 1 / p.cw, Y = 1 / p.ch
  const ws = widths(p.options, p.w), left = ws.map((_, i) => PAD + ws.slice(0, i).reduce((a, b) => a + b, 0))
  const st = s.state
  // what was pressed holds until the panel answers with another value
  const value = st?.went !== undefined && st.from === p.value ? st.went : p.value
  const at = p.options.findIndex(([v]) => v === value), to = at < 0 ? { x: -1, w: 0 } : { x: left[at]!, w: ws[at]! }
  aim.set(s, to)
  if (st === undefined) {
    s.setState({ ...to, hover: -1 })
    s.every(16, () => {
      const q = s.state, g = aim.get(s)
      if (!q || !g || (q.x === g.x && q.w === g.w)) return
      const near = Math.abs(q.x - g.x) + Math.abs(q.w - g.w) < 0.4
      s.setState({ ...q, ...(near || s.isMotionReduced || g.x < 0 || q.x < 0 ? g : { x: q.x + (g.x - q.x) * 0.3, w: q.w + (g.w - q.w) * 0.3 }) })
    })
  }
  s.onPointer(e => {
    const x = (e.fine?.x ?? e.x + 0.5) * p.cw, q = s.state ?? { ...to, hover: -1 }
    const i = Math.max(0, left.findIndex((l, k) => x < l + ws[k]!) < 0 ? ws.length - 1 : left.findIndex((l, k) => x < l + ws[k]!))
    if (e.type === 'down') { const v = p.options[i]![0]; s.setState({ ...q, went: v, from: p.value }); s.post({ seg: p.id, value: v }) }
    else if (e.type === 'move' || e.type === 'enter') { if (q.hover !== i) s.setState({ ...q, hover: i }) }
    else if (e.type === 'leave') s.setState({ ...q, hover: -1 })
  })
  const now = st ?? { ...to, hover: -1 }, kids: any[] = []
  const pill = (k: string, x: number, y: number, w: number, h: number, r: number, c: string) => {
    // one line of the corner each, reaching the middle: no seam of the background between two of them
    for (let i = 0; i < r; i++) {
      const in_ = r - Math.sqrt(r * r - (r - i - 0.5) ** 2)
      kids.push(Box({ key: `${k}${i}`, position: 'absolute', left: (x + in_) * X, top: (y + i) * Y, width: (w - in_ * 2) * X, height: (h - i * 2) * Y, backgroundColor: c }))
    }
  }
  pill('t', 0, 0, p.w, H, 9, '#181817')
  if (now.x >= 0) pill('i', now.x, PAD, now.w, H - PAD * 2, 7, '#464541')
  p.options.forEach(([v, t], i) => kids.push(Box({ key: `o${i}`, position: 'absolute', left: left[i]! * X, top: 0, width: ws[i]! * X, height: H * Y, alignItems: 'center', justifyContent: 'center',
    children: [Text({ size: 'footnote', weight: v === value ? 'medium' : undefined, color: v === value ? '#f7f6f2' : i === now.hover ? '#e2e0d8' : '#b7b5ab', wrap: 'clip', children: t })] })))
  return Box({ width: p.w * X, height: H * Y, children: kids })
}
export default SegControl
