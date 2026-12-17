// A choice drawn by the mod: one track with the picked option raised (as an iOS segmented control),
// or, for the volume, five bars that fill in the bird's colour. A press posts { seg, value }.
import type { ClientModule } from 'claude-code'

type Seg = {
  id: string; options: [string, string][]; value: string; ink: string; cw: number; ch: number
  bars?: boolean // the volume: bars rising left to right
  side?: number
}

// points: height, inset, a character of the footnote face, room each side; the raised option's round
// border takes a cell's width (8 points) each side in the app, so every option keeps that room too
const H = 28, PAD = 2, CHAR = 7.4, SIDE = 8 + 10
// `side` smaller than SIDE: a tight track, for a narrow column (the round border's cell still fits)
export const segWidths = (options: [string, string][], side = SIDE) => options.map(([, t]) => Math.round(t.length * CHAR + side * 2))

const SegControl: ClientModule<any, { hover: number }> = (p: Seg, s) => {
  const { Box, Text } = s.elements
  const X = 1 / p.cw, Y = 1 / p.ch
  if (p.bars) {
    const n = p.options.length, bw = 9, gap = 5, W = n * bw + (n - 1) * gap
    const at = p.options.findIndex(([v]) => v === p.value)
    s.onPointer(e => {
      const x = (e.fine?.x ?? e.x + 0.5) * p.cw
      const i = Math.max(0, Math.min(n - 1, Math.floor(x / (bw + gap))))
      if (e.type === 'down') s.post({ seg: p.id, value: p.options[i]![0] })
      else if (e.type === 'move' || e.type === 'enter') { if (s.state?.hover !== i) s.setState({ hover: i }) }
      else if (e.type === 'leave') s.setState({ hover: -1 })
    })
    const hover = s.state?.hover ?? -1
    return Box({
      width: W * X, height: H * Y,
      children: p.options.map((_, i) => {
        const h = 8 + i * 4.5
        const on = i <= at, lit = hover >= 0 && i <= hover
        return Box({ key: `b${i}`, position: 'absolute', left: i * (bw + gap) * X, top: (H - h) * Y, width: bw * X, height: h * Y,
          backgroundColor: on ? p.ink : lit ? '#55554f' : '#3a3a37' })
      }),
    })
  }
  const ws = segWidths(p.options, p.side), W = ws.reduce((a, b) => a + b, 0) + PAD * 2
  const lefts = ws.map((_, i) => PAD + ws.slice(0, i).reduce((a, b) => a + b, 0))
  s.onPointer(e => {
    const x = (e.fine?.x ?? e.x + 0.5) * p.cw
    let i = lefts.findIndex((l, k) => x >= l && x < l + ws[k]!)
    if (i < 0) i = x < PAD ? 0 : ws.length - 1
    if (e.type === 'down') s.post({ seg: p.id, value: p.options[i]![0] })
    else if (e.type === 'move' || e.type === 'enter') { if (s.state?.hover !== i) s.setState({ hover: i }) }
    else if (e.type === 'leave') s.setState({ hover: -1 })
  })
  const hover = s.state?.hover ?? -1
  return Box({
    width: W * X, height: H * Y, backgroundColor: '#2a2a28', borderStyle: 'round', borderColor: '#2a2a28',
    children: p.options.map(([v, t], i) => {
      const on = v === p.value
      return Box({ key: `o${i}`, position: 'absolute', left: lefts[i]! * X, top: PAD * Y, width: ws[i]! * X, height: (H - PAD * 2) * Y,
        alignItems: 'center', justifyContent: 'center',
        backgroundColor: on ? '#464643' : undefined, borderStyle: on ? 'round' : undefined, borderColor: on ? '#4a4a46' : undefined,
        children: [Text({ size: 'footnote', weight: on ? 'semibold' : undefined, color: on ? '#f4f4f1' : i === hover ? '#d6d6d2' : '#9a9a95', wrap: "truncate-end", children: t })] })
    }),
  })
}
export default SegControl
