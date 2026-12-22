// @ts-nocheck: byte work on typed arrays, where every index is in range by construction and
// noUncheckedIndexedAccess would ask for a check on each of them.
// Reads the birds' PNG sprite sheets. The mod's environment has no image decoder and no
// zlib, so this is a small inflate (RFC 1951) and the PNG filters (8-bit palette or RGBA only:
// the sheets are written that way).

// Huffman tables read in one look-up: index = the next `bits` bits of the stream, entry = symbol << 4 | length
type Table = { t: Int32Array; bits: number }
function table(lens: Uint8Array, off: number, n: number): Table {
  let max = 0
  for (let i = 0; i < n; i++) if (lens[off + i] > max) max = lens[off + i]
  const count = new Uint16Array(16), next = new Uint16Array(16)
  for (let i = 0; i < n; i++) count[lens[off + i]]++
  count[0] = 0
  for (let code = 0, b = 1; b < 16; b++) { code = (code + count[b - 1]) << 1; next[b] = code }
  const bits = Math.max(1, max), t = new Int32Array(1 << bits)
  for (let i = 0; i < n; i++) {
    const len = lens[off + i]; if (!len) continue
    let code = next[len]++, r = 0
    for (let k = 0; k < len; k++) { r = (r << 1) | (code & 1); code >>= 1 }
    for (let j = r; j < t.length; j += 1 << len) t[j] = (i << 4) | len
  }
  return { t, bits }
}
const LBASE = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258]
const LEXTRA = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0]
const DBASE = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577]
const DEXTRA = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13]
const CLORDER = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]
const FIX = (() => {
  const l = new Uint8Array(320)
  for (let i = 0; i < 288; i++) l[i] = i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8
  for (let i = 288; i < 318; i++) l[i] = 5
  return { L: table(l, 0, 288), D: table(l, 288, 30) }
})()

/** Inflates a raw deflate stream (no zlib header) into `size` bytes. */
export function inflate(src: Uint8Array, size: number): Uint8Array {
  const out = new Uint8Array(size)
  let p = 0, buf = 0, nb = 0, o = 0
  const need = (n: number) => { while (nb < n) { buf |= (src[p++] ?? 0) << nb; nb += 8 } }
  const take = (n: number) => { need(n); const v = buf & ((1 << n) - 1); buf >>>= n; nb -= n; return v }
  const sym = (T: Table) => { need(T.bits); const e = T.t[buf & ((1 << T.bits) - 1)]; const len = e & 15; buf >>>= len; nb -= len; return e >> 4 }
  const lens = new Uint8Array(320)
  let last = 0
  do {
    last = take(1)
    const type = take(2)
    if (type === 0) {
      buf = 0; nb = 0
      const len = src[p] | (src[p + 1] << 8); p += 4
      out.set(src.subarray(p, p + len), o); p += len; o += len
      continue
    }
    let L = FIX.L, D = FIX.D
    if (type === 2) {
      const hl = take(5) + 257, hd = take(5) + 1, hc = take(4) + 4
      lens.fill(0, 0, 19)
      for (let i = 0; i < hc; i++) lens[CLORDER[i]] = take(3)
      const C = table(lens, 0, 19)
      const all = new Uint8Array(hl + hd)
      for (let n = 0; n < hl + hd;) {
        const s = sym(C)
        if (s < 16) { all[n++] = s; continue }
        let c = 0, prev = 0
        if (s === 16) { prev = all[n - 1]; c = take(2) + 3 } else if (s === 17) c = take(3) + 3; else c = take(7) + 11
        while (c--) all[n++] = prev
      }
      L = table(all, 0, hl); D = table(all, hl, hd)
    }
    for (;;) {
      let s = sym(L)
      if (s < 256) { out[o++] = s; continue }
      if (s === 256) break
      s -= 257
      const len = LBASE[s] + take(LEXTRA[s]); const ds = sym(D); const back = o - (DBASE[ds] + take(DEXTRA[ds]))
      for (let i = 0; i < len; i++) out[o++] = out[back + i]
    }
  } while (!last)
  return out
}

export type Sheet = { w: number; h: number; pal: string[]; idx: Uint8Array } // idx: one palette entry a pixel, 255 = see-through

/** Decodes a PNG (8-bit palette or RGBA) into palette indices: colours a bird uses, and which each pixel is. */
export function decodePng(b: Uint8Array): Sheet {
  let p = 8, w = 0, h = 0, type = 0
  let plte: Uint8Array | null = null, trns: Uint8Array | null = null
  const parts: Uint8Array[] = []
  while (p < b.length) {
    const len = (b[p] << 24 | b[p + 1] << 16 | b[p + 2] << 8 | b[p + 3]) >>> 0
    const name = String.fromCharCode(b[p + 4], b[p + 5], b[p + 6], b[p + 7])
    const d = b.subarray(p + 8, p + 8 + len)
    if (name === 'IHDR') { w = (d[0] << 24 | d[1] << 16 | d[2] << 8 | d[3]) >>> 0; h = (d[4] << 24 | d[5] << 16 | d[6] << 8 | d[7]) >>> 0; type = d[9]; if (d[8] !== 8) throw new Error('8-bit PNG only') }
    else if (name === 'PLTE') plte = d
    else if (name === 'tRNS') trns = d
    else if (name === 'IDAT') parts.push(d)
    else if (name === 'IEND') break
    p += 12 + len
  }
  const bpp = type === 3 ? 1 : type === 6 ? 4 : type === 2 ? 3 : 0
  if (!bpp) throw new Error('palette or RGB(A) PNG only')
  let n = 0; for (const x of parts) n += x.length
  const z = new Uint8Array(n); n = 0; for (const x of parts) { z.set(x, n); n += x.length }
  const stride = w * bpp
  const raw = inflate(z.subarray(2), h * (stride + 1))
  const px = new Uint8Array(h * stride)
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)], s = y * (stride + 1) + 1, d = y * stride, u = d - stride
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? px[d + x - bpp] : 0, up = y ? px[u + x] : 0, c = x >= bpp && y ? px[u + x - bpp] : 0
      let v = raw[s + x]
      if (f === 1) v += a; else if (f === 2) v += up; else if (f === 3) v += (a + up) >> 1
      else if (f === 4) { const q = a + up - c, pa = Math.abs(q - a), pb = Math.abs(q - up), pc = Math.abs(q - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? up : c }
      px[d + x] = v
    }
  }
  const hex = (r: number, g: number, bl: number) => '#' + ((1 << 24) | (r << 16) | (g << 8) | bl).toString(16).slice(1)
  const idx = new Uint8Array(w * h)
  if (type === 3) {
    const pal: string[] = []
    for (let i = 0; i * 3 < plte!.length; i++) pal.push(hex(plte![i * 3], plte![i * 3 + 1], plte![i * 3 + 2]))
    for (let i = 0; i < w * h; i++) { const c = px[i]; idx[i] = trns && c < trns.length && trns[c] < 128 ? 255 : c }
    return { w, h, pal, idx }
  }
  const pal: string[] = [], seen = new Map<number, number>()
  for (let i = 0; i < w * h; i++) {
    const o = i * bpp
    if (bpp === 4 && px[o + 3] < 128) { idx[i] = 255; continue }
    const k = (px[o] << 16) | (px[o + 1] << 8) | px[o + 2]
    let j = seen.get(k)
    if (j === undefined) { j = pal.length; if (j >= 255) j = 254; else { seen.set(k, j); pal.push(hex(px[o], px[o + 1], px[o + 2])) } }
    idx[i] = j
  }
  return { w, h, pal, idx }
}

/** One frame of a sheet as the perch's runs, "x.y.w.c" for each stretch of one colour in a row. */
export function frameRuns(s: Sheet, col: number, f: number, fw: number, fh: number): string {
  const x0 = (f % col) * fw, y0 = Math.floor(f / col) * fh, out: string[] = []
  for (let y = 0; y < fh; y++) {
    const row = (y0 + y) * s.w + x0
    for (let x = 0; x < fw;) {
      const c = s.idx[row + x]
      let e = x + 1
      while (e < fw && s.idx[row + e] === c) e++
      if (c !== 255) out.push(`${x}.${y}.${e - x}.${c}`)
      x = e
    }
  }
  return out.join(' ')
}

/** The same frame as rectangles: runs of one colour stacked with the same left, width and colour
 *  in the rows below become one "x.y.w.c.h" (h left out when 1), so the perch draws fewer boxes. */
export function frameRects(s: Sheet, col: number, f: number, fw: number, fh: number): string {
  const x0 = (f % col) * fw, y0 = Math.floor(f / col) * fh
  const done: number[][] = [] // [x, y, w, c, h]
  let open = new Map<string, number[]>()
  for (let y = 0; y < fh; y++) {
    const row = (y0 + y) * s.w + x0, next = new Map<string, number[]>()
    for (let x = 0; x < fw;) {
      const c = s.idx[row + x]
      let e = x + 1
      while (e < fw && s.idx[row + e] === c) e++
      if (c !== 255) {
        const k = `${x}.${e - x}.${c}`, r = open.get(k)
        if (r) { r[4]++; open.delete(k); next.set(k, r) } else { const n = [x, y, e - x, c, 1]; done.push(n); next.set(k, n) }
      }
      x = e
    }
    open = next
  }
  return done.map(([x, y, w, c, h]) => h > 1 ? `${x}.${y}.${w}.${c}.${h}` : `${x}.${y}.${w}.${c}`).join(' ')
}
