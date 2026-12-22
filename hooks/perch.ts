// The bird standing on the top edge of the message box. The place beside the prompt draws
// boxes, not images, so each stretch of one colour is a small coloured box: "x.y.w.c" a run in
// one row, "x.y.w.c.h" the same run stacked h rows high.
import type { ClientModule } from 'claude-code'

type Perch = {
  W: number; H: number; pal: string[]; frames: string[]; seq: number[]
  px: number; cw: number; ch: number // screen points a bird pixel, and a cell's width and height in points
}
type Cell = { left: number; top: number; width: number; height: number; c: number }

// A frame's boxes are worked out once and kept: a redraw only hands them back.
const made = new Map<string, Cell[]>()
function cells(frame: string, p: Perch): Cell[] {
  const key = `${p.px}|${frame}`
  const got = made.get(key)
  if (got) return got
  const X = p.px / p.cw, Y = p.px / p.ch, ex = 1 / p.cw, ey = 1 / p.ch
  const rects = frame.split(' ').filter(Boolean).map(r => { const v = r.split('.').map(Number); return [v[0]!, v[1]!, v[2]!, v[3]!, v[4] ?? 1] as [number, number, number, number, number] })
  const filled = new Set<number>()
  for (const [x, y, w, , h] of rects) for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) filled.add((y + j) * 4096 + x + i)
  const out: Cell[] = []
  for (const [x, y, w, c, h] of rects) {
    // At 125 % or 250 % boxes fall between screen pixels and the background shows through in thin
    // lines. A box reaches one point under its neighbour, right and below, where that neighbour is.
    let right = true
    for (let j = 0; j < h && right; j++) right = filled.has((y + j) * 4096 + x + w)
    out.push({ left: x * X, top: y * Y, width: w * X + (right ? ex : 0), height: h * Y, c })
    const below = (y + h) * 4096
    for (let i = 0; i < w;) {
      if (!filled.has(below + x + i)) { i++; continue }
      let j = i
      while (j < w && filled.has(below + x + j)) j++
      out.push({ left: (x + i) * X, top: (y + h - 1) * Y, width: (j - i) * X, height: Y + ey, c })
      i = j
    }
  }
  if (made.size > 400) made.clear()
  made.set(key, out)
  return out
}

// the props a surface was last drawn with: the mood changes the sequence under a running clock
const latest = new WeakMap<object, Perch>()

const Bird: ClientModule<any, { i: number }> = (p: Perch, s) => {
  const { Box } = s.elements
  latest.set(s, p)
  if (s.state === undefined) {
    let i = 0, shown = ''
    // 15 steps a second while the window is in view, a redraw only when the picture changes
    s.every(1000 / 15, () => {
      if (!s.isWindowFocused || s.isMotionReduced) return
      i++
      const q = latest.get(s) ?? p
      const f = `${q.frames.length}:${q.seq[i % q.seq.length] ?? 0}`
      if (f !== shown) { shown = f; s.setState({ i }) }
    })
    s.onPointer(e => { if (e.type === 'down') s.post({ open: true }) })
  }
  const at = s.isMotionReduced ? 0 : (s.state?.i ?? 0) % p.seq.length
  const list = cells(p.frames[p.seq[at] ?? 0] ?? '', p)
  return Box({
    width: (p.W * p.px) / p.cw, height: (p.H * p.px) / p.ch,
    children: list.map((b, k) => Box({ key: String(k), position: 'absolute', left: b.left, top: b.top, width: b.width, height: b.height, backgroundColor: p.pal[b.c] })),
  })
}
export default Bird
