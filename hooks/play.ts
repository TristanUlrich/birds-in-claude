// A round play button in the bird's colour, drawn as one-point rows (the pane has no rounded boxes).
// A press posts { play: id } to the hooks module, which plays the take, or stops it when it is playing.
// Under the pointer it lightens; pressed, it darkens and shrinks a point; playing, it shows a stop square.
import type { ClientModule } from 'claude-code'

type Play = { size: number; ink: string; glyph: string; cw: number; ch: number; id: string; playing?: boolean; left?: number; boxW?: number; boxH?: number }

const mix = (hex: string, to: string, k: number) => {
  const a = parseInt(hex.slice(1, 7), 16), b = parseInt(to.slice(1, 7), 16)
  const ch = (s: number) => Math.round(((a >> s) & 255) * (1 - k) + ((b >> s) & 255) * k).toString(16).padStart(2, '0')
  return `#${ch(16)}${ch(8)}${ch(0)}`
}

const PlayButton: ClientModule<any, { hover: boolean; down: boolean }> = (p: Play, s) => {
  const { Box } = s.elements
  s.onPointer(e => {
    if (e.type === 'down') { s.setState({ hover: true, down: true }); s.post({ play: p.id }) }
    else if (e.type === 'up') s.setState({ hover: true, down: false })
    else if (e.type === 'enter') s.setState({ hover: true, down: false })
    else if (e.type === 'leave') s.setState({ hover: false, down: false })
  })
  // Playing (the pane draws it anew, under a key of its own): count the take's length down here,
  // in ticks, then tell the hooks module it has ended. Registered once, at the first drawing.
  if (s.state === undefined && p.playing) {
    let n = Math.ceil(((p.left ?? 0) + 150) / 200), sent = false
    s.every(200, () => { if (--n <= 0 && !sent) { sent = true; s.post({ ended: p.id }) } })
  }
  const hover = s.state?.hover ?? false, down = s.state?.down ?? false
  const S = p.size, inset = down ? 1.5 : 0, r = S / 2 - inset, X = 1 / p.cw, Y = 1 / p.ch
  const fill = down ? mix(p.ink, '#000000', 0.18) : hover ? mix(p.ink, '#ffffff', 0.22) : p.ink
  const rows: { y: number; x: number; w: number; c: string; k: string }[] = []
  for (let y = 0; y < S; y++) {
    const half = Math.sqrt(Math.max(0, r * r - (y + 0.5 - S / 2) ** 2))
    if (half > 0.3) rows.push({ y, x: S / 2 - half, w: half * 2, c: fill, k: `c${y}` })
  }
  if (p.playing) {
    // stop: a square with the pixel corners of the birds
    const q = Math.round(S * 0.3), top = (S - q) / 2
    for (let y = 0; y < q; y++) rows.push({ y: top + y, x: (S - q) / 2, w: q, c: p.glyph, k: `t${y}` })
  } else {
    // the triangle, nudged right of centre as a play sign looks centred
    const t = S * 0.36, top = S / 2 - t / 2, left = S / 2 - t * 0.32
    for (let y = 0; y < t; y++) {
      const w = (1 - Math.abs(y + 0.5 - t / 2) / (t / 2)) * t * 0.86
      if (w > 0.4) rows.push({ y: top + y, x: left, w, c: p.glyph, k: `t${y}` })
    }
  }
  // the whole box answers the pointer: whole cells round the circle, which sits in its middle
  const BW = p.boxW ?? S, BH = p.boxH ?? S, ox = (BW - S) / 2, oy = (BH - S) / 2
  return Box({
    width: BW * X, height: BH * Y,
    // each row reaches a point into the next one of its shape, so no line of background shows between
    // two rows when they fall between screen pixels (a thin line across the big button, seen 17/12),
    // only toward a neighbour at least as wide, which hides it: the outline does not grow
    children: rows.map((q, i) => {
      const nx = rows[i + 1], pv = rows[i - 1]
      const down = !!nx && nx.k[0] === q.k[0] && nx.x <= q.x && nx.x + nx.w >= q.x + q.w
      const up = !down && !!pv && pv.k[0] === q.k[0] && pv.x <= q.x && pv.x + pv.w >= q.x + q.w
      return Box({ key: q.k, position: 'absolute', left: (q.x + ox) * X, top: (q.y + oy - (up ? 1 : 0)) * Y, width: q.w * X,
        height: (down || up ? 2 : 1) * Y, backgroundColor: q.c })
    }),
  })
}
export default PlayButton
