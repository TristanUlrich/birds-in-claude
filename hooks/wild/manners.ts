// @ts-nocheck: number work on small records, written by a script from the workbench where the bird's life is made.
import { G } from "./gestures";
const rep = (n, ...a) => Array.from({ length: n }, () => a).flat(),
 Z = { lean: 0, sway: 0, sq: 0, ft: 0, fx: 0, fy: 0, turn: 0, wing: 0, tail: 0, puff: 0, lid: 0, beak: 0, fan: 0, gx: 0, gy: 0 };
Object.assign(G, {
 coupdaile: () => [[0.1, { wing: 0.7, sq: -0.04 }], [0.12, { wing: 0 }], [0.1, { wing: 0.75 }], [0.16, { wing: 0, sq: 0 }], [0.5, { ft: 0.1 }], [0.16, { tail: 0.62 }], [0.4, { tail: 0.5 }], [0.4, { tail: 0.34 }], [0.4, { tail: 0.16 }], [0.4, { tail: 0, ft: 0 }]],
 hochequeue: r => [...rep(2 + (r() * 2 | 0), [0.13, { tail: 0.55, lean: 0.07 }], [0.2, { tail: -0.06, lean: 0 }]), [0.2, { tail: 0 }]],
 alarme: () => [[0.14, { tail: 0.7, wing: 0.34, sq: -0.05, lean: 0.12 }], ...rep(3, [0.16, { tail: 0.5, sq: 0.03 }], [0.14, { tail: 0.72, sq: -0.04 }]), [0.8, { tail: 0.45, wing: 0.2, sq: 0 }], [0.7, Z]],
 crete: () => [[0.5, { crest: 1.7, sq: -0.07, ft: 0.14, turn: 0.5 }], [0.5, {}], [0.3, { crest: 0.5, sq: 0 }], [0.25, { crest: 1.6 }], [0.7, { turn: 1.2 }], [0.5, { crest: 1, ft: 0, turn: 0 }]],
 tourdetete: r => [[0.5, { turn: 1.4, fx: 4 }], [0.9 + r(), { turn: 1.9, fx: 6 }], [0.09, { lid: 1 }], [0.1, { lid: 0 }], [0.6, { ft: 0.3 }], [0.22, { turn: -0.3, fx: -1, ft: 0 }], [0.8 + r() * 0.6, { ft: -0.26 }], [0.4, { turn: 0, fx: 0, ft: 0 }]],
 branche: r => [[0.8, { sq: -0.05, ft: 0.2, lid: 0.5 }], [0.9, { sq: -0.11, ft: 0.42, lid: 0.7, fy: -3, tail: -0.05 }], [3 + r() * 3, { sq: -0.14, ft: 0.55, lid: 0.86 }], [0.4, { lid: 0.5 }], [0.8, { gx: 0.8 }], [0.8, { gx: -0.8 }], [1.6 + r(), { lid: 0.86, gx: 0 }], [0.9, { sq: -0.04, ft: 0.2, lid: 0.4, fy: 0 }], [0.6, Z]],
 roseau: r => [[0.5, { sq: -0.12, ft: 0.62, fy: -4 }], ...rep(2 + (r() * 2 | 0), [1.1, { sway: 0.12 }], [1.1, { sway: -0.1 }]), [0.7, { sway: 0 }], [0.3, { gx: -0.6, gy: 1 }], [0.7, {}], [0.7, { ...Z }]],
 feuillemorte: r => [[0.25, { sq: 0.3, rentre: 1, dy: 4, lid: 0.55, fy: 3 }], [2.5 + r() * 2, { lid: 0.72 }], [0.4, { lid: 0.3 }], [0.7, { gx: 0.8 }], [0.7, { gx: -0.8 }], [1.4 + r(), { lid: 0.72, gx: 0 }], [0.5, { ...Z, rentre: 0, dy: 0 }]],
 salut: r => [[0.3, { ft: 0.16, sq: 0.08 }], ...rep(3 + (r() * 2 | 0), [0.2, { lean: 0.42, ft: -0.3, beak: 0.7, tail: 0.4, wing: 0.24, puff: 0.06 }], [0.12, { beak: 0 }], [0.34, { lean: 0.02, ft: 0.14, tail: 0, wing: 0, puff: 0.02 }]), [0.35, Z]],
 jabot: () => [[0.4, { puff: 0.13, sq: -0.04, ft: 0.12 }], [0.42, { lean: 0.46, ft: -0.3, fy: 3, tail: 0.3, fan: 0.7 }], [0.5, { lean: 0.02, ft: 0.16, fy: 0, tail: -0.1 }], [0.4, { lean: 0.44, ft: -0.3, fy: 3, tail: 0.3 }], [0.45, { lean: 0, ft: 0.1, fy: 0, tail: 0, fan: 0.2 }]],
 martele: r => [[0.2, { sq: 0.12, sway: -0.05 }], ...rep(2, [0.2, { lean: 0.5, ft: -0.3 }], ...rep(3 + (r() * 3 | 0), [0.09, { lean: 0.66 }], [0.1, { lean: 0.4, tail: 0.24 }]), [0.45, { lean: 0.04, ft: 0.24, tail: 0 }]), [0.14, { beak: 0.35 }], [0.14, { beak: 0 }], [0.3, Z]],
 calotte: () => [[0.3, { crest: 1.8, sq: -0.05, fan: 1, tail: 0.3 }], ...rep(3, [0.36, { fly: 1, flap: 1.1, sq: -0.07 }], [0.4, { flap: -0.2, sq: 0.03 }]), [0.3, { fly: 0, flap: 0.3, sq: 0.06 }], [0.5, { ...Z, crest: 1 }]],
 statue: r => [[0.1, { sq: -0.06, rond: 1, lean: 0.1, tail: 0.2 }], [2.6 + r() * 2, {}], [0.5, { gx: 0.9 }], [0.9, { gx: -0.9 }], [0.3, { gx: 0, rond: 0, ...Z }]],
 bizarre: r => [[0.16, { une: 1, lean: 0.36, ft: 0.44, sway: 0.1, tail: 0.3, rond: 1 }], [3 + r() * 2, {}], [0.09, { lid: 1 }], [0.1, { lid: 0 }], [1 + r(), {}], [0.4, { ...Z, une: 0, rond: 0 }]],
 pivote: () => [[0.3, { wing: 0.34, tail: 0.34, lean: 0.14 }], ...rep(2, [0.34, { sway: 0.16, tail: 0.55, ft: -0.1 }], [0.34, { sway: -0.14, tail: 0.15, ft: 0.1 }], [0.36, { hop: 3, flip: 1 }], [0.34, { sway: 0.14, tail: 0.55 }], [0.34, { sway: -0.14, tail: 0.15 }], [0.36, { hop: 3, flip: 0 }]), [0.4, Z]],
 deuxtemps: () => [[0.16, { wing: 0.5, sq: -0.04 }], [0.42, {}], [0.14, { fly: 1, flap: 1.15, sq: -0.07 }], [0.6, {}], [0.3, { fly: 0, wing: 0, flap: 0.2, sq: 0 }], [0.18, { lean: 0.62, ft: -0.34, fy: 5, tail: 0.2 }], [0.24, { lean: 0.1, ft: 0.2, fy: 0, tail: 0 }], [0.3, Z]],
 litiere: r => [[0.3, { lean: 0.26, ft: -0.2, gy: 1 }], ...rep(3 + (r() * 2 | 0), [0.13, { etend: 1, dust: 3, sway: 0.09, sq: 0.06 }], [0.15, { etend: 0, sway: 0 }], [0.13, { etend: 1, dust: 3, sway: -0.07 }], [0.17, { etend: 0, sway: 0, sq: 0 }]), [0.7, { lean: 0.42, ft: -0.36 }], [0.18, { lean: 0.62, fy: 5 }], [0.3, Z]],
 rire: () => [[0.35, { tail: 0.4, ft: 0.2, puff: 0.05 }], [0.3, { ft: 0.6, beak: 0.5 }], ...rep(7, [0.1, { sq: 0.07, beak: 0.9, tail: 0.5 }], [0.1, { sq: -0.05, beak: 0.5, tail: 0.32 }]), [0.4, { beak: 0.2, ft: 0.4 }], [0.6, { beak: 0, ft: 0.1, tail: 0.1 }], [0.3, Z]],
 bascule: () => [[0.3, { lean: 0.16 }], [0.3, { lean: -0.14 }], [0.3, { lean: 0.3, tail: 0.2 }], [0.3, { lean: -0.26, tail: -0.1 }], [0.26, { lean: 0.46, ft: -0.2, tail: 0.4 }], [0.6, { lean: -0.32, ft: 0.6, beak: 0.9, tail: -0.1, sq: -0.06 }], [0.12, { beak: 0.4 }], [0.24, { beak: 1 }], [0.5, Z]],
 rengorge: () => [[0.5, { puff: 0.17, ft: 0.2, lid: 0.3 }], ...rep(3, [0.2, { ft: 0.36, sway: 0.09, beak: 0.5 }], [0.2, { ft: -0.12, sway: -0.09, beak: 0 }]), [0.6, { shk: 1, ft: 0, sway: 0 }], [0.4, { ...Z, shk: 0 }]],
 choeur: () => [[0.35, { lean: -0.16, ft: 0.4, wing: 0.24 }], [0.5, { ft: 0.78, puff: 0.1, beak: 0.8, sq: -0.05 }], [0.2, { beak: 0.3 }], [0.4, { beak: 0.9 }], [0.18, { beak: 0.35 }], [0.6, { beak: 0.8 }], [0.4, { beak: 0, ft: 0.3, puff: 0.03 }], [0.4, Z]],
 serres: () => [[0.4, { une: 1, sway: 0.06 }], [0.6, { ft: -0.5, fy: 7, lean: 0.12 }], [0.7, { gx: 0.5 }], [0.5, { gx: -0.4, beak: 0.25 }], [0.3, { beak: 0, ft: 0.1, fy: 0, lean: 0 }], [0.3, { une: 0, sway: 0 }], [0.3, Z]],
 herisse: () => [[0.3, { sq: 0.1, lean: 0.1, crest: 1.7 }], [0.5, { fly: 1, flap: 0.9, puff: 0.12, sq: -0.04, lean: 0.06, crest: 2 }], [0.9, { ft: -0.12, beak: 0.5 }], [0.3, { beak: 0 }], [0.4, { fly: 0, flap: 0.3 }], [0.7, { ...Z, puff: 0.05, crest: 1 }], [0.6, { shk: 0.8, puff: 0.08 }], [0.3, { shk: 0, puff: 0 }]],
 gorge: () => [[0.5, { ft: 0.12, lean: 0.12 }], ...rep(2, [0.5, { puff: 0.15, sq: 0.03, beak: 0.2, tail: 0.24 }], [0.6, { puff: 0.03, sq: 0, beak: 0, tail: 0 }]), [0.4, Z]],
 secouepatte: () => [[0.3, { sway: 0.1 }], [0.3, { une: 1, etend: 1 }], ...rep(4, [0.09, { etend: 0.5 }], [0.09, { etend: 1 }]), [0.5, { lid: 0.6 }], [0.35, { une: 0, etend: 0, sway: 0, lid: 0 }]],
 pingouin: () => [[0.3, { sq: 0.16 }], [0.9, { sq: -0.13, lean: -0.2, ft: 0.3, fly: 1, beats: 1 }], [0.4, { sq: 0.12, lean: 0, ft: 0, fly: 0, beats: 0, flap: 0.3 }], [0.5, { shk: 0.7, sq: 0 }], [0.3, { ...Z, shk: 0 }]],
 sonde: r => rep(2, [0.22, { lean: 0.5, ft: -0.2, fy: 3, gy: 1 }], ...rep(2 + (r() * 2 | 0), [0.14, { lean: 0.6, sway: 0.03 }], [0.16, { lean: 0.44, sway: -0.03 }]), [0.3, { lean: 0.2, ft: 0, fy: 0, sway: 0 }]).concat([[0.3, { lean: -0.1, ft: 0.4, gy: 0 }], [0.12, { beak: 0.4 }], [0.12, { beak: 0 }], [0.12, { beak: 0.4 }], [0.3, Z]]),
 balancier: () => [[0.3, { sq: -0.08, crest: 1.6, tail: 0.1 }], ...rep(3, [0.3, { fx: 6, ft: 0.24, sway: 0.08, wing: 0.3 }], [0.3, { fx: -5, ft: -0.18, sway: -0.08, wing: 0.1 }]), [0.4, { ...Z, crest: 1 }]],
 pietine: r => [...rep(7 + (r() * 4 | 0), [0.12, { une: 0.7, sway: 0.05, sq: 0.03 }], [0.12, { une: 0, sway: -0.05, sq: 0 }]), [0.7, { sway: 0, lean: 0.2, ft: -0.3, gy: 1 }], [0.18, { lean: 0.62, ft: -0.36, fy: 5 }], [0.3, Z]],
 plaque: r => [[0.5, { sq: 0.14, ft: 0.3, rentre: 1, dy: 4 }], [0.5, { sq: 0.24, drape: 1, fan: 1, ft: 0.5, lid: 0.6 }], [2 + r() * 2, { lid: 0.86, beak: 0.2 }], [0.5, { lid: 0.4, beak: 0 }], [0.4, { ...Z, drape: 0, rentre: 0, dy: 0 }], [0.6, { shk: 0.9 }], [0.2, { shk: 0 }]],
 grandevoix: () => [[0.3, { sq: 0.1, tail: 0.1 }], [0.5, { sq: -0.13, ft: 0.4, beak: 0.9, tail: 0.3, wing: 0.3, trem: 1 }], [0.14, { beak: 0.3 }], [0.4, { beak: 1 }], [0.14, { beak: 0.3 }], [0.5, { beak: 0.95 }], [0.3, { trem: 0, beak: 0, wing: 0 }], [0.3, { ...Z, trem: 0 }]]
});
const BOULE = [{ sq: 0.05, puff: 0.09, fy: 3, rentre: 1, dy: 5 }, 3],
 SOMNOLE = [{ sq: 0.06, puff: 0.11, fy: 4, rentre: 1, dy: 5, lid: 0.86 }, 3],
 DROIT = [{ sq: -0.06, lean: -0.05 }, 3],
 UNE = [{ une: 1, puff: 0.07, sway: 0.04 }, 2];
const seul = (dit, g, cool = 170, p = 1.5) => ({
 dit,
 cool,
 p,
 *go(a, h) {
  yield* h.act(a, g);
 }
});
const fouille = (dit, g, {
 pas = [14, 34],
 n = 3,
 cool = 150,
 p = 1.7,
 h: haut = 5
} = {}) => ({
 dit,
 cool,
 p,
 *go(a, h) {
  let s = h.cote(a);
  for (let i = 0; i < n; i++) {
   const x = a.l.x + s * h.between(...pas);
   if (x < h.LO + 8 || x > h.HI - 8 || h.taken(a, x, 0) || !h.clear(a, x)) s = -s;else yield* h.hop(a, x, haut);
   yield* h.act(a, typeof g === 'string' ? g : h.one(g));
  }
  h.sat(a, 'faim', 0.3);
 }
});
const vol = (dit, L, d = 40, cool = 380, p = 1.1) => ({
 dit,
 cool,
 p,
 *go(a, h) {
  const s = h.cote(a),
   x = h.free(a, a.l.x + s * d);
  if (x === null) return;
  yield* h.act(a, 'leve');
  yield* h.fly(a, x, 0, L(a.l.x, s, h.H, x).map(q => ({
   ...q,
   x: Math.max(h.LO + 6, Math.min(h.HI - 6, q.x))
  })));
  h.sat(a, 'ennui', 0.8);
 }
});
const chanteEnVol = vol("on", (x, s, H) => [{ x: x + s * 14, y: H * 0.4, v: 120, trick: 'sing' }, { x: x - s * 10, y: H * 0.6, v: 90, trick: 'sing' }, { x: x + s * 26, y: H - 74, v: 60, trick: 'sing' }, { x: x + s * 2, y: H - 70, v: 46, trick: 'sing' }, { x: x + s * 34, y: H - 74, v: 46, trick: 'sing' }, { x: x + s * 12, y: H - 72, v: 46, trick: 'sing' }, { x: x + s * 30, y: H * 0.3, v: 130, trick: 'glide' }], 30);
const roucoule = {
 dit: "on",
 cool: 150,
 p: 1.8,
 *go(a, h) {
  const s = h.cote(a);
  for (const q of [s, -s]) {
   const x = h.free(a, a.l.x + q * h.between(26, 44));
   if (x === null || !h.clear(a, x)) continue;
   yield* h.run(a, x, 60);
   yield* h.act(a, 'jabot');
  }
 }
};
const jeu = { roulade: 2.4, galipette: 2, saqueue: 1.8, joue: 1.8, caillou: 2 };
export const MANIERES = {
 blackbird: {
  mini: [['hochequeue', 2]],
  actes: {
   alarme: {
    dit: "on",
    cool: 170,
    p: 1.5,
    *go(a, h) {
     const x = h.free(a, a.l.x + h.cote(a) * h.between(26, 60));
     if (x !== null && h.clear(a, x)) yield* h.run(a, x, 90);
     yield* h.act(a, 'alarme');
    }
   }
  }
 },
 robin: {
  mini: [['peer', 3], ['hochequeue', 1.5]],
  gout: { cherche: 1.5 },
  actes: {
   bombe: {
    dit: "on",
    cool: 170,
    p: 1.5,
    *go(a, h) {
     yield* h.act(a, 'fier');
     a.l.face = 1 - a.l.face;
     yield 0.5;
     yield* h.act(a, 'fier');
    }
   }
  }
 },
 wren: {
  mini: [['hochequeue', 5], ['glances', 4]],
  actes: {
   fouille: fouille("on", ['picore', 'hochequeue', 'penche'], {
    pas: [18, 40],
    n: 4,
    h: 3
   }),
   voix: seul("on", 'grandevoix')
  }
 },
 'musician-wren': {
  mini: [['hochequeue', 3]],
  actes: {
   litiere: fouille("on", ['litiere', 'picore'], { h: 3 }),
   voix: seul("on", 'grandevoix', 260)
  }
 },
 'great-tit': {
  mini: [['tilt', 4], ['glances', 4]],
  actes: {
   martele: {
    dit: "on",
    cool: 150,
    p: 1.8,
    *go(a, h) {
     const x = h.free(a, a.l.x + h.cote(a) * h.between(18, 40));
     if (x !== null) yield* h.hop(a, x);
     yield* h.act(a, 'picore');
     yield* h.act(a, 'martele');
     h.sat(a, 'faim', 0.4);
    }
   }
  }
 },
 chaffinch: {
  actes: {
   graines: fouille("on", 'picore', {
    pas: [8, 18],
    n: 4
   })
  }
 },
 goldfinch: {
  mini: [['sway', 1.5], ['tilt', 3]],
  actes: {
   pince: fouille("on", ['martele', 'picore'], {
    pas: [8, 22],
    n: 2
   })
  }
 },
 nightingale: {
  mini: [['hochequeue', 3]],
  gout: { chante: 2 },
  actes: {
   fige: seul("on", 'statue', 200)
  }
 },
 blackcap: {
  actes: {
   calotte: seul("on", 'calotte')
  }
 },
 'song-thrush': {
  gout: { cherche: 1.6, feuilles: 2, chante: 1.5 },
  actes: {
   enclume: fouille("on", ['martele', 'penche'], {
    pas: [24, 50],
    n: 2
   })
  }
 },
 'wood-thrush': {
  gout: { cherche: 1.4, feuilles: 2 },
  mini: [['tail', 2]],
  actes: {
   litiere: fouille("on", ['litiere', 'penche'], {
    pas: [20, 44],
    n: 2
   })
  }
 },
 'hermit-thrush': {
  mini: [['coupdaile', 6]],
  actes: {
   leve: {
    dit: "on",
    cool: 150,
    p: 1.7,
    *go(a, h) {
     yield* h.act(a, 'penche');
     yield* h.act(a, 'coupdaile');
     yield 0.8;
     yield* h.act(a, 'coupdaile');
    }
   }
  }
 },
 skylark: {
  mini: [['crete', 4]],
  actes: {
   ciel: chanteEnVol,
   poussiere: seul("on", 'poussiere', 320, 1.1)
  }
 },
 woodlark: {
  mini: [['crete', 3]],
  actes: { ciel: chanteEnVol }
 },
 'golden-oriole': {
  mini: [['sway', 1]],
  actes: {
   fige: seul("on", 'statue', 240)
  }
 },
 cuckoo: {
  poses: [[{ wing: 0.28, tail: 0.34, lean: 0.08 }, 5]],
  actes: {
   pivote: seul("on", 'pivote')
  }
 },
 hoopoe: {
  mini: [['crete', 4]],
  actes: {
   sonde: fouille("on", 'sonde'),
   plaque: seul("on", 'plaque', 300, 1.1)
  }
 },
 'wood-pigeon': {
  poses: [BOULE, BOULE],
  actes: {
   jabot: roucoule,
   claque: vol("on", (x, s, H) => [{ x: x + s * 40, y: H - 80, v: 190, trick: 'clap' }, { x: x + s * 74, y: H - 72, v: 130, trick: 'glide' }], 130)
  }
 },
 'rock-dove': {
  poses: [BOULE, UNE],
  actes: { jabot: roucoule }
 },
 'collared-dove': {
  poses: [BOULE],
  actes: {
   jabot: { ...roucoule, p: 1 },
   plane: vol("on", (x, s, H) => [{ x: x + s * 6, y: H - 74, v: 170 }, { x: x + s * 60, y: H * 0.5, v: 95, trick: 'glide' }, { x: x + s * 20, y: H * 0.3, v: 95, trick: 'glide' }], 40)
  }
 },
 'carrion-crow': {
  gout: jeu,
  actes: {
   salut: seul("on", 'salut', 140, 1.8),
   arpente: fouille("on", ['picore', 'ecoute'], {
    pas: [44, 90]
   })
  }
 },
 raven: {
  gout: { ...jeu, roulade: 4 },
  actes: {
   salut: seul("on", 'salut', 200),
   tonneau: vol("on", (x, s, H) => [{ x: x + s * 70, y: H - 84, v: 200, trick: 'roll' }, { x: x + s * 130, y: H * 0.5, v: 190 }], 170)
  }
 },
 magpie: {
  mini: [['hochequeue', 5]],
  gout: jeu,
  actes: {
   bondit: {
    dit: "on",
    cool: 170,
    p: 1.6,
    *go(a, h) {
     const s = h.cote(a);
     yield* h.act(a, [[0.4, { fan: 1, tail: 0.4, wing: 0.3, sq: -0.06, crest: 1.6 }], [0.5, {}]]);
     for (let i = 0; i < 3; i++) {
      const x = h.free(a, a.l.x + s * 22);
      if (x !== null) yield* h.hop(a, x, 11);
      yield* h.act(a, 'hochequeue');
     }
    }
   }
  }
 },
 'australian-magpie': {
  gout: { ...jeu, galipette: 3 },
  actes: {
   choeur: seul("on", 'choeur'),
   arpente: fouille("on", 'ecoute', {
    pas: [34, 70]
   })
  }
 },
 'pied-butcherbird': {
  poses: [DROIT, DROIT],
  actes: {
   guet: {
    dit: "on",
    cool: 170,
    p: 1.7,
    *go(a, h) {
     yield* h.act(a, 'statue');
     const x = h.free(a, a.l.x + h.cote(a) * h.between(30, 60));
     if (x !== null) yield* h.hop(a, x, 9);
     yield* h.act(a, 'picore');
    }
   },
   choeur: seul("on", 'choeur', 260, 1)
  }
 },
 mockingbird: {
  mini: [['tail', 3]],
  actes: {
   ailes: {
    dit: "on",
    cool: 140,
    p: 1.9,
    *go(a, h) {
     const s = h.cote(a);
     for (let i = 0; i < 2; i++) {
      const x = h.free(a, a.l.x + s * h.between(22, 40));
      if (x !== null) yield* h.hop(a, x);
      yield* h.act(a, 'deuxtemps');
     }
    }
   }
  }
 },
 lyrebird: {
  gout: { feuilles: 2 },
  actes: {
   gratte: fouille("on", 'litiere', { n: 2 }),
   voile: {
    dit: "on",
    cool: 420,
    p: 1.6,
    *go(a, h) {
     yield* h.act(a, [[0.4, { sq: 0.06, lean: 0.06 }], [1, { veil: 1, sq: 0, lean: 0.12, wing: 0.15, tail: 0.2 }], [1.2, { trem: 1, beak: 0.5 }], [0.3, { beak: 0.15 }], [0.5, { hop: 4 }], [0.8, { beak: 0.6 }], [0.5, { hop: 4 }], [0.8, { beak: 0.4 }], [0.35, { trem: 0, beak: 0 }], [1, { veil: 0, lean: 0, wing: 0, tail: 0 }]]);
     yield* h.act(a, 'sesecoue');
    }
   }
  }
 },
 kookaburra: {
  calme: 1.3,
  poses: [[{ puff: 0.06, ft: -0.08, fy: 2 }, 5]],
  actes: {
   rire: seul("on", 'rire', 150, 1.9),
   assomme: {
    dit: "on",
    cool: 200,
    p: 1.4,
    *go(a, h) {
     yield* h.act(a, 'statue');
     const x = h.free(a, a.l.x + h.cote(a) * h.between(24, 50));
     if (x !== null) yield* h.hop(a, x, 10);
     yield* h.act(a, 'martele');
     h.sat(a, 'faim', 0.4);
    }
   }
  }
 },
 bellbird: {
  calme: 1.35,
  gout: { toilette: 2.5 },
  actes: {
   coup: {
    dit: "on",
    cool: 200,
    p: 1.5,
    *go(a, h) {
     yield* h.act(a, [[0.6, { ft: 0.2, lean: -0.12 }], [0.3, { sq: 0.12, ft: -0.1 }], [0.12, { ft: 0.6, lean: -0.24, beak: 1, sq: -0.12, tail: 0.3 }], [0.7, {}], [0.2, { beak: 0 }], [1.2, { ft: 0.2, lean: 0, sq: 0, tail: 0 }], [0.3, Z]]);
    }
   }
  }
 },
 'screaming-piha': {
  actes: {
   bascule: seul("on", 'bascule', 150, 1.8)
  }
 },
 tui: {
  actes: {
   rengorge: seul("on", 'rengorge'),
   pique: vol("on", (x, s, H) => [{ x: x + s * 24, y: H - 72, v: 210 }, { x: x + s * 50, y: H * 0.3, v: 280 }, { x: x + s * 84, y: H - 76, v: 230 }, { x: x + s * 110, y: H * 0.26, v: 280 }], 130)
  }
 },
 'green-woodpecker': {
  gout: { cherche: 1.6 },
  actes: {
   balancier: seul("on", 'balancier'),
   sonde: fouille("on", 'sonde', { n: 2 })
  }
 },
 'red-tailed-hawk': {
  calme: 1.4,
  poses: [DROIT, DROIT, UNE],
  mini: [['behind', 3]],
  actes: {
   serres: seul("on", 'serres', 200),
   jauge: seul("on", 'jauge', 200)
  }
 },
 'golden-eagle': {
  calme: 1.5,
  poses: [DROIT, DROIT],
  mini: [['behind', 3]],
  actes: {
   herisse: seul("on", 'herisse', 220),
   montagnes: vol("on", (x, s, H) => [{ x: x + s * 40, y: H - 86, v: 190 }, { x: x + s * 80, y: H * 0.34, v: 230 }, { x: x + s * 125, y: H - 86, v: 200 }, { x: x + s * 165, y: H * 0.36, v: 220 }], 210, 420)
  }
 },
 'bald-eagle': {
  calme: 1.5,
  poses: [DROIT, DROIT],
  mini: [['behind', 3]],
  actes: {
   choeur: seul("on", 'choeur', 200),
   serres: seul("on", 'serres', 220)
  }
 },
 'tawny-owl': {
  calme: 1.4,
  nuit: 1,
  poses: q => q.night() ? [DROIT] : [SOMNOLE, SOMNOLE, SOMNOLE],
  mini: [['tourdetete', 6]],
  actes: {
   tour: seul("on", 'tourdetete', 140, 1.9),
   jauge: seul("on", 'jauge', 170)
  }
 },
 'eagle-owl': {
  calme: 1.4,
  nuit: 1,
  poses: q => q.night() ? [DROIT] : [SOMNOLE, SOMNOLE],
  mini: [['tourdetete', 5]],
  actes: {
   gorge: seul("on", 'gorge', 150, 1.7),
   jauge: seul("on", 'jauge', 170)
  }
 },
 'scops-owl': {
  calme: 1.3,
  nuit: 1,
  poses: q => q.night() ? [DROIT] : [SOMNOLE, SOMNOLE],
  mini: [['tourdetete', 5]],
  actes: {
   branche: seul("on", 'branche', 170),
   jauge: seul("on", 'jauge', 170)
  }
 },
 nightjar: {
  calme: 1.7,
  nuit: 1,
  poses: q => q.night() ? [BOULE] : [[{ sq: 0.15, lid: 0.72, rentre: 1, dy: 4, fy: 3 }, 9]],
  actes: {
   feuille: seul("on", 'feuillemorte', 140, 1.9)
  }
 },
 potoo: {
  calme: 1.8,
  nuit: 1,
  poses: [[{ sq: -0.1, ft: 0.4, lid: 0.86, fy: -2 }, 6], [{ lid: 0.6 }, 3]],
  actes: {
   branche: seul("on", 'branche', 130, 2)
  }
 },
 loon: {
  calme: 1.2,
  poses: [[{ sq: 0.1, rentre: 1, dy: 6, puff: 0.04 }, 6]],
  actes: {
   patte: seul("on", 'secouepatte', 150, 1.7),
   pingouin: seul("on", 'pingouin', 220)
  }
 },
 bittern: {
  calme: 1.6,
  poses: [[{ sq: -0.12, ft: 0.55, fy: -4 }, 6], [{ sq: 0.05, puff: 0.06, fy: 4 }, 3]],
  actes: {
   roseau: seul("on", 'roseau', 140, 2),
   affut: fouille("on", ['statue', 'picore'], {
    pas: [12, 24],
    n: 2
   })
  }
 },
 curlew: {
  poses: [UNE, UNE],
  actes: {
   sonde: fouille("on", 'sonde', {
    pas: [18, 40]
   }),
   parachute: vol("on", (x, s, H) => [{ x: x + s * 40, y: H - 76, v: 160 }, { x: x + s * 76, y: H - 90, v: 70, trick: 'sing' }, { x: x + s * 110, y: H * 0.4, v: 64, trick: 'glide' }], 140)
  }
 },
 'stone-curlew': {
  calme: 1.5,
  poses: [[{ une: 1, lean: 0.16, ft: 0.2 }, 3], [{ sq: -0.1, ft: -0.2, lean: 0.1 }, 3], UNE],
  actes: {
   bizarre: fouille("on", 'bizarre', {
    pas: [20, 44],
    n: 2,
    cool: 140,
    p: 2
   }),
   ailes: seul("on", 'herisse', 300, 1)
  }
 },
 'ground-hornbill': {
  actes: {
   arpente: fouille("on", ['picore', 'ecoute'], {
    pas: [50, 100]
   })
  }
 },
 kea: {
  mini: [['tilt', 5]],
  gout: { ...jeu, roulade: 5, danse: 2 },
  actes: {
   bonds: {
    dit: "on",
    cool: 160,
    p: 1.8,
    *go(a, h) {
     const s = h.cote(a);
     for (let i = 0; i < 4; i++) {
      const x = h.free(a, a.l.x + s * (i % 2 ? -14 : 26));
      if (x !== null) yield* h.hop(a, x, 10);
      if (i === 1) yield* h.act(a, 'balance');
     }
     yield* h.act(a, 'joie');
    }
   }
  }
 },
 'herring-gull': {
  poses: [UNE],
  actes: {
   pietine: fouille("on", 'pietine', {
    pas: [16, 34],
    n: 2,
    p: 2
   }),
   choeur: seul("on", 'choeur', 240, 1.1)
  }
 }
};
G.poussiere = () => [[0.4, { lean: 0.3, sq: 0.05 }], ...rep(2, [0.18, { lean: 0.42, etend: 0.8, dust: 2 }], [0.18, { lean: 0.32, etend: 0 }]), [0.45, { lean: 0, sq: 0.15, puff: 0.08, dy: 3, lid: 0.5, fan: 0.6 }], ...rep(3, [0.55, { shk: 0.9, drape: 0.55, dust: 5 }], [0.35, { shk: 0.15, drape: 0.25, sway: 0.08 }], [0.1, { sway: -0.04 }]), [0.4, { shk: 0, drape: 0, sway: 0, sq: 0.03, dy: 0, lid: 0 }], [0.8, { shk: 1.2, puff: 0.1, sq: 0, dust: 6 }], [0.4, { ...Z, shk: 0 }]];
G.jauge = r => [[0.45, { rond: 1, turn: 0.75, sq: -0.05, lean: 0.06 }], [0.55, { fx: -6, dx: -3, ft: 0.05 }], [0.5, { fx: 7, dx: 3, ft: -0.05 }], [0.45, { fx: 0, dx: 0, fy: -5, sq: -0.09 }], [0.4, { fx: -5, fy: 0, ft: 0.2 }], [0.4, { fx: 0, fy: 5, ft: 0, sq: 0.04 }], [0.4, { fx: 5, fy: 0, ft: -0.2 }], [0.5, { fx: 0, ft: 0, sq: 0 }], [0.6 + r() * 0.6, { ft: 0.4 }], [0.3, { ...Z, rond: 0, dx: 0 }]];
export function manieres(X, h) {
 for (const id in MANIERES) for (const k in MANIERES[id].actes ?? {}) {
  const q = MANIERES[id].actes[k];
  X[`m_${id}_${k}`] = {
   dit: q.dit,
   cool: q.cool,
   w: a => a.kind === id && a.level === 0 && a.grown >= 1 && !h.w.sky.busy && !(h.S.deep > 2) ? q.p : 0,
   go: a => q.go(a, h)
  };
 }
}
