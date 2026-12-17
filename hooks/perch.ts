// The bird standing on the top edge of the message box. The place beside the prompt draws
// boxes, not images, so each run of one colour in a row is a small coloured box.
import type { ClientModule } from 'claude-code'

type Perch = {
  W: number; H: number; pal: string[]; frames: string[]; seq: number[]
  px: number; cw: number; ch: number // screen points a bird pixel, and a cell's width and height in points
}

const Bird: ClientModule<any, { i: number }> = (p: Perch, s) => {
  const { Box } = s.elements
  if (s.state === undefined) {
    let i = 0
    // 15 frames a second while the window is in view; it rests otherwise
    s.every(1000 / 15, () => { if (s.isWindowFocused && !s.isMotionReduced) s.setState({ i: ++i }) })
    s.onPointer(e => { if (e.type === 'down') s.post({ open: true }) })
  }
  const at = s.isMotionReduced ? 0 : (s.state?.i ?? 0) % p.seq.length
  const runs = (p.frames[p.seq[at] ?? 0] ?? '').split(' ').filter(Boolean)
  const X = p.px / p.cw, Y = p.px / p.ch
  return Box({
    width: p.W * X, height: p.H * Y,
    children: runs.map((r, k) => {
      const [x, y, w, c] = r.split('.').map(Number) as [number, number, number, number]
      return Box({ key: String(k), position: 'absolute', left: x * X, top: y * Y, width: w * X, height: Y, backgroundColor: p.pal[c] })
    }),
  })
}
export default Bird
