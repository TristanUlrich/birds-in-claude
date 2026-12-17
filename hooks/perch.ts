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
    children: (() => {
      // At 125 % or 250 % the 1.5 pt boxes fall between screen pixels and the background shows through
      // in thin lines between rows (seen as a line across the bird). A box reaches one point further
      // under its neighbour, right and below, wherever that neighbour covers it, never past the bird.
      const cells = runs.map(r => r.split('.').map(Number) as [number, number, number, number])
      const filled = new Set<string>()
      for (const [x, y, w] of cells) for (let i = 0; i < w; i++) filled.add(`${x + i},${y}`)
      return cells.flatMap(([x, y, w, c], k) => {
        const right = filled.has(`${x + w},${y}`)
        const out = [Box({ key: String(k), position: 'absolute', left: x * X, top: y * Y,
          width: w * X + (right ? 1 / p.cw : 0), height: Y, backgroundColor: p.pal[c] })]
        // and one point down under each stretch of the run that the row below covers
        for (let i = 0; i < w;) {
          if (!filled.has(`${x + i},${y + 1}`)) { i++; continue }
          let j = i
          while (j < w && filled.has(`${x + j},${y + 1}`)) j++
          out.push(Box({ key: `${k}d${i}`, position: 'absolute', left: (x + i) * X, top: y * Y,
            width: (j - i) * X, height: Y + 1 / p.ch, backgroundColor: p.pal[c] }))
          i = j
        }
        return out
      })
    })(),
  })
}
export default Bird
