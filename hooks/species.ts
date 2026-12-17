// What each bird looks like: its colours, the markings that place them, and its build.
import type { Species, Spot } from './pixel-bird'

type Plumage = Record<string, string> & { head: string; back: string; breast: string; belly: string; wing: string; tail: string; beak: string }
type Build = Omit<Species, 'colors' | 'mark'> & { roundBreast?: boolean; barred?: boolean }

/** One rule for every songbird; a colour that a species does not have leaves its marking out. */
function songbird(c: Plumage, build: Build = {}): Species {
  const mark = (s: Spot): string => {
    const has = (k: string) => k in c
    if (s.part === 'head') {
      const { u, v } = s
      if (has('cap') && v < -0.28 && u < 0.8) return 'cap'
      if (has('brow') && Math.abs(v + 0.5) < 0.13 && u > -0.85) return 'brow'
      if (has('stripe') && Math.abs(v + 0.2) < 0.17 && u > -0.75) return 'stripe'
      if (has('lore') && u > 0.5 && v > -0.42 && v < 0.08) return 'lore'
      if (has('cheek') && u > -0.55 && u < 0.45 && v > -0.05 && v < 0.5) return 'cheek'
      if (has('throat') && u > 0.05 && v > 0.45) return 'throat'
      if (has('face') && u > -0.22 && v > -0.4 + Math.max(0, -u) * 0.6) return 'face'
      if (has('faceEdge') && u > -0.42 && v > -0.55 + Math.max(0, -u) * 0.6) return 'faceEdge'
      return 'head'
    }
    if (s.part === 'body') {
      const { x, y, u, v } = s
      let k: string
      if (build.roundBreast) {
        const d = Math.hypot(x + 4.6, y - 0.4)
        k = d < 5.3 ? 'breast' : d < 6.3 && y > -3.2 && has('faceEdge') ? 'faceEdge' : y > 1.6 ? 'belly' : 'back'
      } else {
        k = v > 0.62 ? 'belly' : v > 0.02 ? (u < 0.05 ? 'breast' : 'belly') : u < -0.55 && v > -0.35 ? 'breast' : 'back'
      }
      if (k === 'back' && has('rump') && u > 0.55) return 'rump'
      if (has('belStripe') && k !== 'back' && Math.abs(x + 3 - y * 0.25) < 1.1) return 'belStripe'
      if (has('spot') && k !== 'back' && x < 3 && (((Math.round(x) * 7 + Math.round(y) * 3) % 5) + 5) % 5 === 0) return 'spot'
      if (has('bar') && k === 'belly' && Math.round(y) % 2 === 0) return 'bar'
      return k
    }
    if (s.part === 'wing') {
      const { u, v } = s
      if (has('wingBar') && u < 0.3 && v > -0.25 && v < 0.55 && (Math.abs(u - 0.05) < 0.12 || (has('wingBar2') && Math.abs(u + 0.38) < 0.12))) return 'wingBar'
      if (build.barred && Math.round(u * 6) % 2 === 0) return 'wingDark'
      // primaries: dark feathers with a paler edge every other row
      if (u > 0.4) return Math.round(v * 4) % 2 === 0 ? 'wingDark' : 'wing'
      if (v < -0.55) return 'wingLight'
      return 'wing'
    }
    if (s.part === 'tail') {
      if (has('tailTip') && s.u > 0.82) return 'tailTip'
      if (has('tailEdge') && Math.abs(s.v) > 0.62) return 'tailEdge'
      if (build.barred && Math.round(s.u * 7) % 2 === 0) return 'tailDark'
      return 'tail'
    }
    return s.part
  }
  const colors: Record<string, string> = { ...c }
  colors.wingDark ??= c.wing
  colors.wingLight ??= c.wing
  colors.tailDark ??= c.tail
  return { ...build, colors, mark }
}

export const SPECIES: Record<string, Species> = {
  robin: songbird({
    head: '#7d6346', face: '#e3732e', faceEdge: '#aaa69e', breast: '#e3732e', belly: '#efe7da', back: '#7d6346',
    wing: '#715a3e', wingDark: '#55432e', wingLight: '#8d7454', tail: '#6b5439', beak: '#2f2620', legs: '#8f725d',
  }, { roundBreast: true }),
  blackbird: songbird({
    head: '#252224', back: '#252224', breast: '#29262a', belly: '#211f20', wing: '#1e1c1d', wingDark: '#131213', wingLight: '#322e30',
    tail: '#171617', beak: '#f2a516', legs: '#4d3c31',
  }, { size: 1.12, tail: [11, 40, 2.5], beak: [3.4, 1.3], eyeRing: '#eeae22' }),
  'great-tit': songbird({
    head: '#161616', cap: '#161616', cheek: '#f4f2eb', throat: '#161616', belStripe: '#161616', breast: '#e5c832', belly: '#ead45c',
    back: '#7c8a3d', wing: '#63798b', wingDark: '#3f4c58', wingLight: '#8296a6', wingBar: '#eef2ee', tail: '#4f606e', beak: '#1b1b1b', legs: '#6a7383',
  }, { size: 0.95, beak: [2.6, 1.2] }),
  'blue-tit': songbird({
    head: '#f2f2ee', cap: '#3c82c8', stripe: '#1f2d5c', cheek: '#f4f4f0', throat: '#1f2d5c', breast: '#efd447', belly: '#f0dc6a',
    back: '#91a74a', wing: '#3e7bbf', wingDark: '#26518b', wingLight: '#6ca2da', wingBar: '#f2f2ee', tail: '#3c70b0', beak: '#202020', legs: '#5d6b86',
  }, { size: 0.86, head: 5.1, beak: [2.2, 1.1] }),
  chaffinch: songbird({
    head: '#6f88a8', cap: '#6f88a8', face: '#c98872', breast: '#cc8a74', belly: '#e3c2b1', back: '#8a5d3f', rump: '#8aa356',
    wing: '#28272c', wingDark: '#151417', wingLight: '#3b3a41', wingBar: '#f1efe8', wingBar2: '#f1efe8', tail: '#2d2c31', tailEdge: '#ebe9e3',
    beak: '#a5b0ba', legs: '#8d7262',
  }, { beak: [3, 1.5] }),
  wren: songbird({
    head: '#8a6343', brow: '#dcc6a6', back: '#8a6343', breast: '#c9a687', belly: '#bf9a79', wing: '#7b5639', wingDark: '#553a26', wingLight: '#9a7352',
    tail: '#7d5838', tailDark: '#553a26', beak: '#5a4535', legs: '#b08a72',
  }, { size: 0.78, head: 5.1, body: [8, 6.8, -0.22], tail: [6.5, -64, 2.1], beak: [3.6, 1.0], barred: true }),
  nightingale: songbird({
    head: '#8a6a4b', back: '#8a6a4b', breast: '#d8c4a9', belly: '#e7d9c5', wing: '#7f6146', wingDark: '#5f4733', wingLight: '#9a7c5c',
    tail: '#ad6239', beak: '#6a5545', legs: '#b58e76',
  }, { body: [8.4, 6.0, -0.36], tail: [10, 34, 2.4], eyeRing: '#e6dac6' }),
  'song-thrush': songbird({
    head: '#7f6649', back: '#7f6649', breast: '#f0dcb2', belly: '#f4ecdc', spot: '#4b3524', wing: '#745c41', wingDark: '#54412d', wingLight: '#917757',
    tail: '#776045', beak: '#5b4a3a', legs: '#c69c86',
  }, { size: 1.1, beak: [3.4, 1.3] }),
  blackcap: songbird({
    head: '#868680', cap: '#1a1a1a', back: '#7f7e72', breast: '#bab8b0', belly: '#d8d6ce', wing: '#6f6e64', wingDark: '#4f4e47', wingLight: '#8d8c81',
    tail: '#615f58', beak: '#2e2e2e', legs: '#5b5753',
  }, { size: 0.92, beak: [3, 1.1] }),
  'golden-oriole': songbird({
    head: '#f1c42a', lore: '#141210', back: '#f1c42a', breast: '#f3c935', belly: '#f5d04a', wing: '#1c1b18', wingDark: '#0f0e0c', wingLight: '#2d2b26',
    wingBar: '#e8c13a', tail: '#1c1b18', tailTip: '#f1c42a', beak: '#c4485b', legs: '#5a5a5a',
  }, { size: 1.15, beak: [3.8, 1.5] }),
  cuckoo: songbird({
    head: '#7f858b', back: '#757c82', breast: '#8e9399', belly: '#efefeb', bar: '#41464a', wing: '#61686e', wingDark: '#454b50', wingLight: '#7b8288',
    tail: '#4f565b', tailTip: '#e9e9e5', beak: '#3b3a35', legs: '#e1b33a',
  }, { size: 1.18, body: [9.4, 5.6, -0.28], tail: [10.5, 26, 2.5], eyeRing: '#e7b72e', beak: [3.2, 1.3] }),
}
