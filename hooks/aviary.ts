// The aviary at the foot of the panel: a branch or two, and on them the bird of every open session.
// A branch is painted dot by dot, like the birds: it waves, thins out, has knots, moss, twigs and leaves.
const BARK = ['#b58a55', '#94703f', '#7a5838', '#5f432c', '#46301f'], MOSS = ['#8c9a5a', '#6d7a45'], LEAF = [['#93a55c', '#6f8246', '#54653a'], ['#a9a85a', '#838344', '#626236'], ['#7f9a5e', '#5f7a48', '#48603a']]
const S = 2 // a dot, in half points
const dice = (seed: number) => { let s = (seed * 2654435761) >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }

export type Branch = { svg: string; top: (x: number) => number } // `top`: how far down the branch lies at x; all in points
const made = new Map<string, Branch>()
/** A branch from one side of a picture w by h, as long as `long`, about `y` down. */
export function branch(w: number, h: number, y: number, long: number, left: boolean, seed: number): Branch {
  const key = [w, h, y, long, left, seed].join(), had = made.get(key)
  if (had) return had
  const r = dice(seed * 101 + 5), s = left ? 1 : -1, x0 = left ? -6 : w * 2 + 6, L = long * 2, Y = y * 2, dots = new Map<number, string>(), wide = w + 40
  const put = (px: number, py: number, c: string) => { const a = Math.round(px / S), b = Math.round(py / S); if (a >= 0 && a * S < w * 2 && b >= 0 && b * S < h * 2) dots.set(b * wide + a, c) }
  const f = [r() * 6, r() * 6], N = Array.from({ length: 256 }, r)
  const noise = (a: number, b: number) => { const i = Math.floor(a), t = a - i, q = (n: number) => N[(n * 37 + Math.floor(b) * 91) & 255]!; return q(i) * (1 - t) + q(i + 1) * t }
  const mid = (u: number) => Y + Math.sin(u * 0.0052 + f[0]!) * 7 + Math.sin(u * 0.017 + f[1]!) * 3 - 18 * (u / L) ** 2.6 + 6 * (u / L)
  const knots = Array.from({ length: 3 + Math.floor(L / 260) }, () => [L * (0.06 + 0.8 * r()), 9 + r() * 8, 2 + r() * 2.6] as const)
  const thick = (u: number) => { let t = 19 * (1 - u / L) ** 0.95 + 3.4; for (const [k, z, n] of knots) t += n * Math.exp(-(((u - k) / z) ** 2)) * (1 - 0.5 * u / L); return t + (noise(u / 13, 1) - 0.5) * 2.4 }
  const X = (u: number) => x0 + s * u
  const leaf = (x: number, y: number, a: number, l: number) => {
    const c = Math.cos(a), q = Math.sin(a), set = LEAF[Math.floor(r() * 3)]!
    for (let i = 0; i <= l; i += S * 0.7) { const z = Math.sin(Math.PI * Math.min(1, (i / l) ** 0.8)) * l * 0.3; for (let j = -z; j <= z; j += S * 0.8) put(x + c * i - q * j, y + q * i + c * j, Math.abs(j) < 1 && i > 2 ? set[1]! : j * (c > 0 ? 1 : -1) < 0 ? set[0]! : set[2]!) }
  }
  const twig = (x: number, y: number, a: number, l: number, z: number, more: boolean) => { // it leaves at a slant, turns to the light, forks and ends in leaves
    const bend = (r() - 0.5) * 0.03, every = 13 + r() * 8; let next = 9 + r() * 8, side = r() < 0.5 ? 1 : -1
    for (let t = 0; t < l; t += S * 0.7) {
      const n = Math.max(1, z * (1 - t / l)); for (let j = -n / 2; j <= n / 2; j += S * 0.8) put(x, y + j, BARK[j < 0 ? 1 : 3]!)
      x += Math.cos(a) * S * 0.7; y += Math.sin(a) * S * 0.7; a += bend - 0.004 * s
      if (t > next && t / l < 0.94) { next += every; side = -side; if (more && r() < 0.4) twig(x, y, a + side * (0.5 + r() * 0.4), l * 0.45, Math.max(1, z * 0.6), false); else if (r() < 0.8) leaf(x, y, a + side * (0.7 + r() * 0.4), 14 + r() * 6) }
    }
    leaf(x, y, a, 16 + r() * 5); if (r() < 0.7) leaf(x, y, a + side * 0.9, 12 + r() * 4)
  }
  for (let u = L * 0.12; u < L * 0.95; u += 60 + r() * 80) twig(X(u), mid(u) + thick(u) * 0.6, left ? 0.35 + r() * 0.5 : Math.PI - 0.35 - r() * 0.5, 24 + r() * 24, 4, true) // beneath, behind the branch
  const tops: number[] = []
  for (let u = 0; u < L; u += S) {
    const t = thick(u), n = mid(u); tops.push(n)
    for (let j = 0; j < t; j += S) {
      const v = j / t, g = noise(u / 26 + j * 0.09, j / 3.2 + 3); let dk = 9; for (const q of knots) dk = Math.min(dk, Math.hypot((u - q[0]) / 5, (j - t * 0.5) / 3.4))
      let c = t < 8 ? v < 0.3 ? 1 : v < 0.7 ? 2 : 3 : v < 0.16 ? 0 : v < 0.5 ? 1 : v < 0.8 ? 2 : 3
      if (g > 0.74) c++; else if (g < 0.2 && c > 0) c--
      if (dk < 0.5) c = 4; else if (dk < 1) c = 1
      if (j + S >= t) c = Math.max(c, 3)
      put(X(u), n + j, BARK[Math.min(4, c)]!)
    }
    if (t > 8 && noise(u / 34, 7) > 0.66) { put(X(u), n, MOSS[r() < 0.5 ? 0 : 1]!); if (r() < 0.55) put(X(u), n + S, MOSS[1]!) }
  }
  twig(X(L - 3), mid(L - 3) + 1, left ? -0.2 : Math.PI + 0.2, 28, 4, true)
  // one path a colour, its dots joined along each row
  const paths = new Map<string, string>(), keys = [...dots.keys()].sort((a, b) => a - b)
  for (let i = 0; i < keys.length;) { const k = keys[i]!, c = dots.get(k)!; let n = 1; while (keys[i + n] === k + n && dots.get(k + n) === c) n++; paths.set(c, (paths.get(c) ?? '') + `M${k % wide} ${Math.floor(k / wide)}h${n}v1h-${n}z`); i += n }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges">${[...paths].map(([c, d]) => `<path fill="${c}" d="${d}"/>`).join('')}</svg>`
  const out: Branch = { svg, top: x => tops[Math.max(0, Math.min(tops.length - 1, Math.round(Math.abs(x * 2 - x0) / S)))]! / 2 }
  if (made.size > 12) made.clear()
  made.set(key, out)
  return out
}
