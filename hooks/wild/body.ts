// @ts-nocheck: number work on small records, written by a script from the workbench where the bird's life is made.
import { G } from "./gestures";
const rep = (n, ...a) => Array.from({ length: n }, () => a).flat(),
 ZERO = { lean: 0, sway: 0, sq: 0, ft: 0, fx: 0, fy: 0, turn: 0, wing: 0, tail: 0, puff: 0, lid: 0, beak: 0, fan: 0, gx: 0, gy: 0 };
Object.assign(G, {
 danse: r => [[0.2, { sq: 0.2 }], ...rep(3 + (r() * 2 | 0), [0.2, { sq: -0.1, sway: 0.36, ft: -0.3, wing: 0.55, tail: 0.45, lid: 0.6 }], [0.13, { sq: 0.17, sway: 0.05, wing: 0.1 }], [0.2, { sq: -0.1, sway: -0.36, ft: 0.34, tail: -0.25 }], [0.13, { sq: 0.17, sway: 0, ft: 0 }]), [0.26, { ...ZERO, sq: 0.28 }], [0.44, { hop: 16, flip: 1, wing: 1, sq: -0.1, joie: 1, tail: 0.5 }], [0.12, { sq: 0.2 }], [0.8, { lean: -0.42, wing: 1, sq: -0.04, tail: 0.6, ft: 0.2 }], [0.3, { ...ZERO, joie: 0 }]],
 balance: r => [...rep(2 + (r() * 2 | 0), [0.42, { sway: 0.38, ft: -0.32, lid: 0.7, tail: 0.3, sq: 0.03 }], [0.1, { sq: 0.12 }], [0.42, { sway: -0.38, ft: 0.32, tail: -0.2, sq: 0.03 }], [0.1, { sq: 0.12 }]), [0.35, ZERO]],
 equilibre: r => [[0.35, { une: 1, sq: -0.08, sway: 0.1 }], [0.5, { wing: 0.5, sway: -0.12, tail: 0.3 }], [0.45, { sway: 0.2, wing: 0.7, tail: -0.2 }], [0.4, { sway: -0.24, wing: 0.9, tail: 0.5 }], [0.9 + r(), { sway: 0.02, wing: 1, tail: 0, lid: 0.5 }], [0.3, { sway: 0.4, rond: 1, lid: 0, tail: -0.4 }], [0.28, { sway: -0.38, tail: 0.6 }], [0.7, { sway: 0.3, fly: 1, beats: 1, shk: 0.3 }], [0.34, { hop: 9, fly: 0, beats: 0, shk: 0, une: 0, sway: 0, wing: 0.6, tail: 0 }], [0.22, { sq: 0.24, wing: 0 }], [0.6, { sq: -0.06, rond: 0, puff: 0.12, ft: 0.22, lid: 0.4 }], [0.3, ZERO]],
 hic: () => [[0.08, { sq: 0.14 }], [0.09, { sq: -0.2, beak: 1, rond: 1, ft: 0.4, wing: 0.6, crest: 1.6 }], [0.36, { hop: 9, beak: 0.1 }], [0.16, { sq: 0.18, wing: 0, ft: -0.05, beak: 0 }], [0.45, { sq: 0, gx: 1, rond: 1 }], [0.3, { gx: 0, rond: 0, ft: 0, crest: 1 }]],
 pompes: r => [[0.35, { lean: 0.72, ft: -0.2, tail: 0.35, wing: 0.25 }], ...rep(2 + (r() * 2 | 0), [0.3, { sq: 0.32, lid: 0.6 }], [0.3, { sq: -0.06, lid: 0.1 }]), [0.34, { sq: 0.32, lid: 0.7 }], [1, { sq: 0.12, trem: 1, lid: 0.9, beak: 0.5, puff: 0.05 }], [0.1, { sq: 0.38, trem: 0, lean: 0.2, rentre: 1, tail: -0.1, ft: 0, wing: 0.5, lid: 1, beak: 0.6 }], ...rep(4, [0.24, { sq: 0.31 }], [0.24, { sq: 0.38 }]), [0.35, { ...ZERO, rentre: 0 }]],
 toilette: r => [[0.36, { lean: 0.14, ft: -0.62, fy: 8, lid: 0.5, puff: 0.06 }], ...rep(3 + (r() * 3 | 0), [0.12, { fy: 12, ft: -0.76, beak: 0.4 }], [0.14, { fy: 6, ft: -0.56, beak: 0 }]), [0.34, { lean: -0.16, ft: -0.36, fy: 4, fx: 11, turn: 2, wing: 0.8 }], ...rep(3 + (r() * 3 | 0), [0.12, { fx: 14, fy: 8, beak: 0.4, wing: 0.95 }], [0.13, { fx: 9, fy: 3, beak: 0, wing: 0.75 }]), [0.36, { wing: 1.15, fy: 11, fx: 14, ft: -0.62, sway: 0.24, lid: 1 }], ...rep(3, [0.14, { fy: 14, sway: 0.28 }], [0.14, { fy: 9, sway: 0.2 }]), [0.4, { wing: 0, sway: 0.42, fx: 13, fy: 2, ft: -0.2, turn: 2.4, tail: 0.75, fan: 1, lid: 0.5 }], ...rep(3, [0.15, { fy: 7, beak: 0.4, tail: 0.55 }], [0.16, { fy: 0, beak: 0, tail: 0.85 }]), [0.4, { ...ZERO, puff: 0.28, sq: -0.05, lid: 0.8 }], [0.75, { shk: 1.4 }], [0.2, { shk: 0 }], [0.5, { puff: 0, sq: 0, lid: 0 }]],
 aile: r => [[0.34, { lean: -0.16, ft: -0.36, fy: 4, fx: 11, turn: 2, wing: 0.8, lid: 0.5 }], ...rep(4 + (r() * 3 | 0), [0.12, { fx: 14, fy: 8, beak: 0.4, wing: 0.95 }], [0.13, { fx: 9, fy: 3, beak: 0, wing: 0.75 }]), [0.25, { ...ZERO, wing: 0.7 }], [0.2, { wing: 0.1 }], [0.15, { wing: 0.6 }], [0.25, { wing: 0 }]],
 baille: () => [[0.35, { ft: -0.12, sq: 0.08, lid: 0.5 }], [0.4, { beak: 0.6, ft: 0.35, sq: -0.1, lid: 0.8 }], [0.75, { beak: 1, ft: 0.58, sq: -0.19, lid: 1, wing: 0.7, tail: 0.35 }], [0.16, { beak: 0, ft: -0.12, sq: 0.15, wing: 0, tail: 0 }], [0.14, { beak: 0.3 }], [0.14, { beak: 0 }], [0.45, { lid: 0.4, shk: 0.6, sq: 0 }], [0.3, { shk: 0, ft: 0, lid: 0 }]],
 etire: () => [[0.25, { sq: 0.16, lid: 0.5 }], [0.4, { lean: 0.34, wing: 1.1, fan: 1, tail: 0.2, etend: 1, une: 1, sq: -0.06, ft: 0.16 }], [0.7, { trem: 0.6, lid: 0.9 }], [0.25, { trem: 0, wing: 0.2, etend: 0, une: 0, lean: 0, fan: 0, tail: 0, sq: 0.16 }], [0.4, { sq: -0.2, ft: 0.5, lean: -0.14, wing: 0.9, tail: -0.3 }], [0.5, { lid: 1 }], [0.2, { ...ZERO, sq: 0.12 }], [0.25, { sq: 0 }]],
 etourdi: () => [[0.3, { sway: 0.36, gx: 1, une: 0.4 }], [0.32, { sway: -0.32, gx: -1, gy: 1, une: 0 }], [0.32, { sway: 0.28, gx: 1, gy: -1, wing: 0.5 }], [0.3, { sway: -0.22, gx: -1, gy: 1 }], [0.28, { sway: 0.14, gx: 0.6, wing: 0.1 }], [0.14, { lean: -0.5, sway: 0, sq: 0.16, tail: 0.6, rentre: 1, rond: 1, dust: 2 }], [0.9, { gx: 0, gy: 0 }], [0.3, { lean: 0, tail: 0, sq: 0, rentre: 0, rond: 0, wing: 0 }], [0.35, { shk: 0.9 }], [0.25, { shk: 0 }]],
 sursaut: () => [[0.07, { sq: 0.2, rond: 1 }], [0.44, { hop: 17, sq: -0.18, wing: 1, tail: 0.5, crest: 1.6, beak: 0.7, ft: 0.2 }], [0.14, { sq: 0.24, wing: 0.4, beak: 0 }], [0.6, { sq: -0.1, wing: 0, turn: 0.9, tail: 0, puff: -0.03 }], [0.3, { ...ZERO, rond: 0, crest: 1 }]],
 joie: () => [[0.12, { joie: 1, sq: 0.18 }], [0.38, { hop: 11, wing: 0.9, sq: -0.1, ft: 0.2 }], [0.1, { sq: 0.18, wing: 0.2 }], [0.4, { hop: 13, wing: 1, sq: -0.1 }], [0.14, { sq: 0.18, wing: 0 }], [0.25, { sq: 0, ft: 0, joie: 0 }]],
 fier: () => [[0.3, { sq: 0.1, lid: 0.4 }], [0.35, { sq: -0.1, puff: 0.18, ft: 0.34, lean: -0.2, lid: 0.6, tail: 0.3 }], [0.8, { turn: 0.7 }], [0.14, { tail: -0.1 }], [0.2, { tail: 0.35 }], [0.35, ZERO]],
 soupir: () => [[0.45, { puff: 0.14, ft: 0.2, sq: -0.08, lid: 0.3 }], [0.6, { puff: -0.02, sq: 0.22, ft: -0.3, fy: 6, lid: 0.7, beak: 0.25, tail: -0.25 }], [0.5, { beak: 0 }], [0.35, ZERO]],
 gratte: () => [[0.3, { patte: 1, sway: -0.2, ft: -0.3, lid: 0.5, wing: 0.4, tail: 0.3 }], [0.8, { scr: 1, lid: 0.9 }], [0.22, { scr: 0, lid: 0.1, gx: 1 }], [0.9, { scr: 1, lid: 1, sway: -0.36, gx: 0, beak: 0.3 }], [0.14, { scr: 0, sway: 0.36, rond: 1, lid: 0, wing: 1, beak: 0 }], [0.3, { patte: 0, sway: -0.16, hop: 5 }], [0.2, { ...ZERO, sq: 0.18, rond: 0 }], [0.3, { sq: 0 }]],
 atchoum: () => [[0.35, { ft: 0.16, beak: 0.25, lid: 0.4, sq: -0.05 }], [0.28, { ft: 0.04, gx: 1 }], [0.34, { ft: 0.36, beak: 0.55, lid: 0.75, sq: -0.11, gx: 0 }], [0.24, { ft: 0.26 }], [0.45, { ft: 0.62, beak: 1, lid: 1, sq: -0.2, puff: 0.12, lean: -0.24 }], [0.3, {}], [0.08, { lean: 0.8, ft: -0.5, sq: 0.28, puff: 0, tail: 0.8, wing: 0.7 }], [0.22, {}], [0.4, { ...ZERO, rond: 1, sq: -0.06, crest: 1.8 }], [0.5, { turn: 0.7 }], [0.4, { shk: 0.8, rond: 0 }], [0.25, { shk: 0, crest: 1, turn: 0, sq: 0 }]],
 crepe: () => [[0.4, { sq: -0.08, ft: 0.2, lid: 0.4 }], [0.11, { sq: 0.4, rentre: 1, drape: 0.8, fan: 0.6, lid: 0.7, ft: 0, tail: -0.1, dust: 5 }], [0.9, { sq: 0.37 }], [0.7, { gx: 1, lid: 0.4 }], [0.7, { gx: -1 }], [0.5, { puff: 0.1, sq: 0.3, gx: 0 }], [0.7, { puff: 0, sq: 0.4, lid: 0.8, beak: 0.2 }], [0.25, { wing: 0.8, beak: 0 }], [0.12, { wing: 0 }], [0.9, { lid: 1 }], [0.5, { sq: 0.2, lid: 0.5 }], [0.4, { ...ZERO, drape: 0, rentre: 0 }]],
 installe: () => [[0.35, { ft: -0.4, fy: 5, gy: 1 }], [0.5, { gx: -0.6 }], [0.3, { ft: -0.1, gx: 0 }], [0.2, { hop: 4, flip: 1 }], [0.35, { ft: -0.4, fy: 5 }], [0.2, { hop: 4, flip: 1 }], [0.35, { sq: 0.08, ft: 0, fy: 2, puff: 0.05 }], ...rep(3, [0.17, { sway: 0.15, rentre: 1, dy: 4, sq: 0.06 }], [0.17, { sway: -0.15 }]), [0.5, { sway: 0, sq: 0.07, puff: 0.1, fy: 4, dy: 5, lid: 0.35 }], [1.1, { lid: 0.9 }], [2.4, { lid: 1, puff: 0.13 }], [0.5, { lid: 0.3 }], [3.2, {}], [0.4, { rentre: 0, dy: 0, sq: -0.05, puff: 0.08, lid: 0 }], [0.35, { shk: 0.7, sq: 0 }], [0.3, { ...ZERO, shk: 0 }]],
 pattes: () => [[0.4, { ft: -0.6, fy: 9, lean: 0.2, gy: 1 }], [0.5, { patte: 0.6, sway: -0.12 }], [0.35, { gx: 0.5 }], [0.3, { patte: 0, sway: 0, gx: 0 }], [0.3, { une: 1, sway: 0.13, gx: -0.8 }], [0.6, {}], [0.3, { une: 0, sway: 0, gx: 0 }], [0.5, { ft: -0.2, fy: 3, lean: 0.05, gy: 0 }], [0.45, { ft: 0.24, gy: -1, turn: 0.3 }], [0.3, { ft: -0.6, fy: 9, lean: 0.2, gy: 1, turn: 0 }], [0.5, {}], [0.16, { ft: 0.12, fy: 0, lean: 0, sq: -0.06 }], [0.14, { ft: -0.1, sq: 0.05 }], [0.4, ZERO]],
 cri: () => [[0.25, { ft: -0.1, sq: 0.14 }], [0.12, { beak: 1, ft: 0.4, sq: -0.14, tail: 0.5, wing: 0.3 }], [0.14, { beak: 0.1 }], [0.13, { beak: 0.9 }], [0.2, { beak: 0, ft: 0, sq: 0, tail: 0, wing: 0 }]],
 tendloreille: () => [[0.45, { ft: -0.45, sq: -0.13, lean: 0.42, tail: 0.4 }], [1.3, { gx: 0.4 }], [0.35, { ft: 0.3, lean: 0.1, tail: 0.1 }], [1.1, {}], [0.4, ZERO]],
 patteglisse: () => [[0.9, { lid: 0.4, sq: 0.06, puff: 0.05 }], [0.1, { sway: 0.42, une: 1, rond: 1, lid: 0, sq: 0.14 }], [0.3, { wing: 1, fly: 0.7, beats: 1, sway: 0.24, tail: 0.6 }], [0.3, { sway: -0.22 }], [0.26, { hop: 5, une: 0, fly: 0, beats: 0, sway: 0.06, wing: 0.4 }], [0.18, { sq: 0.18, wing: 0.1, sway: 0, tail: 0 }], [0.8, { sq: -0.04, wing: 0 }], [0.4, { turn: 1, rond: 0 }], [0.8, { gx: -0.6 }], [0.4, { turn: 0.1, ft: 0.26, lid: 0.5, gx: 0 }], [0.9, {}], [0.4, ZERO]],
 unoeil: () => [[0.8, { lid: 0.7, puff: 0.08, fy: 3, rentre: 1, dy: 5, sq: 0.05 }], [2.6, { lid: 1, puff: 0.12, fy: 5, sq: 0.08 }], [0.35, { lid: 0.42 }], [0.6, { gx: 0.9 }], [0.8, { gx: -0.9 }], [0.4, { gx: 0, lid: 0.7 }], [2.4, { lid: 1 }], [0.4, { lid: 0.2, sq: -0.04, rentre: 0, dy: 0 }], [0.4, { ...ZERO, puff: 0.04 }], [0.5, { shk: 0.5 }], [0.25, { shk: 0, puff: 0 }]],
 endort: () => [[0.7, { lid: 0.6, puff: 0.06, fy: 3 }], [0.9, { lid: 1, puff: 0.11, fy: 5, sq: 0.07, rentre: 1, dy: 5 }], [1.6, {}]],
 revevol: () => [...rep(3, [0.13, { wing: 0.42 }], [0.15, { wing: 0.08 }]), [0.7, { wing: 0 }], [0.2, { gx: 0.4, ft: 0.06 }], ...rep(5, [0.1, { wing: 0.62, sq: 0.03 }], [0.11, { wing: 0.12, sq: 0.08 }]), [0.5, { wing: 0, ft: 0 }]],
 revever: () => [[0.3, { beak: 0.3 }], [0.16, { beak: 0 }], [0.24, { beak: 0.35 }], [0.16, { beak: 0 }], [0.9, { ft: -0.12, fy: 8 }], [0.14, { fy: 5, beak: 0.4 }], [0.13, { beak: 0 }], [0.13, { beak: 0.3 }], [0.13, { beak: 0 }], [0.8, { ft: 0.06 }]],
 revepeur: () => [[0.5, { trem: 0.5 }], [0.3, { sway: 0.09, trem: 0 }], [0.3, { sway: -0.09 }], [0.4, { trem: 0.9, wing: 0.2 }], [0.3, { trem: 0, wing: 0, sway: 0 }]],
 reveille: () => [[0.5, { lid: 0.45, rentre: 0, dy: 0 }], [0.4, { gx: -0.7 }], [0.5, { gx: 0.7 }], [0.12, { lid: 1 }], [0.14, { lid: 0.2 }], [0.4, { ...ZERO, gx: 0, puff: 0.05 }], [0.5, { shk: 0.6 }], [0.25, { shk: 0, puff: 0 }]],
 vise: r => [[0.3, { ft: 0.1, gx: -0.5 }], [0.45, { lean: 0.34, sq: 0.13, ft: -0.05, tail: 0.32, rond: 1, gx: 0 }], [0.5, {}], ...rep(3 + (r() * 2 | 0), [0.11, { sway: 0.07, tail: 0.44 }], [0.11, { sway: -0.07, tail: 0.24 }]), [0.35, { sway: 0, sq: 0.18, lean: 0.4 }]],
 renonce: () => [[0.5, { sq: 0.05, lean: 0.1, rond: 0, tail: 0.05 }], [0.5, { ft: 0.24, gy: -1, lid: 0.3 }], [0.7, { turn: 0.8, gx: 0.6 }], [0.5, { ...ZERO, lid: 0.3 }], [0.3, { lid: 0 }]],
 ailecoincee: () => [[0.25, { sq: 0.12 }], [0.4, { sq: -0.08, wing: 1, lid: 0.7, ft: 0.16 }], [0.5, { trem: 0.4 }], [0.35, { trem: 0, sq: 0, wing: 0.78, lid: 0, ft: 0 }], [0.7, {}], [0.35, { turn: 1.5, fx: 6, gx: 0.8 }], [0.6, { rond: 1 }]],
 pousseaile: () => [[0.22, { turn: 1.8, fx: 10, fy: 4, rond: 0 }], [0.16, { fx: 13, fy: 8, wing: 0.5 }], [0.4, { wing: 0.12 }], [0.45, { turn: 0.6, fx: 2, fy: 0 }]],
 ressort: () => [[0.09, { wing: 0.95, sway: 0.05 }], [0.12, { wing: 0.72, sway: 0, rond: 1 }], [0.6, { turn: 1.5, fx: 6 }]],
 prendsouffle: () => [[0.3, { sq: 0.08, ft: -0.06 }], [0.5, { sq: -0.11, puff: 0.1, ft: 0.3, lean: -0.1, lid: 0.3 }], [0.35, {}]],
 couac: () => [[0.09, { beak: 1, ft: 0.5, sq: -0.15 }], [0.16, { beak: 0.15 }], [0.1, { sq: 0.1, ft: 0.05, puff: 0, beak: 0, lean: 0, rond: 1, lid: 0 }], [0.9, {}], [0.3, { gx: 0.9 }], [0.5, { gx: -0.9 }], [0.3, { gx: 0 }]],
 gorgeclaire: () => [[0.3, { ft: -0.2, fy: 4, rond: 0 }], ...rep(2, [0.11, { beak: 0.4, sq: 0.07, ft: -0.28 }], [0.18, { beak: 0, sq: 0, ft: -0.16 }]), [0.35, { ft: 0.12, fy: 0, sq: -0.05 }]],
 colleloreille: () => [[0.3, { ft: -0.3, gy: 1 }], [0.6, { lean: 0.52, ft: 0.62, sq: 0.1, tail: 0.4, gy: 0, turn: 0.5 }], [0.9, { lid: 0.5 }], [0.3, { lid: 0.1, gx: 0.7 }], [0.7, {}]],
 toque: () => [[0.3, { lean: 0.4, ft: -0.25, gx: 0, turn: 0, lid: 0 }], ...rep(2, [0.09, { lean: 0.66, ft: -0.34, fy: 5 }], [0.13, { lean: 0.42, fy: 0 }]), [0.35, { lean: 0.34 }]],
 rentretete: () => [[0.8, { puff: 0.12, fy: 5, sq: 0.04, ft: -0.05 }], [0.5, { fy: 11, sq: 0.05, puff: 0.2, rentre: 1, dy: 5, lid: 0.35 }], [0.5, { trem: 0.5 }], [1.9, { trem: 0, lid: 0.6 }], [0.35, { gx: 0.8, lid: 0.2 }], [1.4, { gx: 0, lid: 0.8 }], [0.4, { fy: 0, dy: 0, sq: -0.09, rentre: 0, lid: 0, puff: 0.06 }], [0.6, { shk: 0.9 }], [0.3, { ...ZERO, shk: 0 }]]
});
export function corps(X, h) {
 const { w, F, S, r, between, odds, one, act, turn, side, note, sat, W, LO, HI, nx, here, bout, taken, free, clear, day, night } = h;
 const { scene, cote, front, dans, bouffee, mene } = h,
  calme = a => a.level === 0 && !w.sky.busy && S.deep < 2,
  RB = 15;
 const roule0 = (a, q) => {
   const l = a.l;
   l.p.roll = l.to.roll = q;
   l.v.roll = 0;
  },
  tours = a => {
   const l = a.l,
    n = Math.round(l.p.roll / (2 * Math.PI));
   l.p.roll -= n * 2 * Math.PI;
   l.to.roll = 0;
  };
 const BOULE = { fy: 7, rentre: 1, sq: 0, dy: 4, wing: 0, tail: 0.5, ft: -0.2 };
 function* rouler(a, v, { frein = 0.9, fin = 14, yeux = 1 } = {}) {
  const l = a.l,
   R = RB * a.size;
  let x0 = l.x,
   q = l.p.roll ?? 0;
  const f = l.face ? 1 : -1;
  a.busy = true;
  a.hold = { ...BOULE, lid: yeux, roll: q };
  a.boule = v;
  while (here(a) && Math.abs(a.boule) > fin) {
   a.boule *= 1 - frein / 60;
   let x = l.x + a.boule / 60;
   if (x < LO || x > Math.min(HI, w.nest ? nx - 50 : HI) || taken(a, x, 0)) {
    a.boule *= -0.6;
    x = l.x;
    l.v.sq = 1.6;
    F.eclats(x + Math.sign(-a.boule) * R, 8, 3, '#8f8d85', 40);
   }
   l.x = l.home = a.goal = x;
   q -= f * (x - x0) / R;
   x0 = x;
   a.hold.roll = q;
   roule0(a, q);
   yield 1 / 60;
  }
  a.boule = 0;
  return q;
 }
 function* bascule(a, but, { k = 60, c = 9, secs = 0.9 } = {}) {
  let q = a.l.p.roll,
   v = 0,
   t = 0;
  while (t < secs && here(a)) {
   t += 1 / 60;
   v += ((but - q) * k - v * c) / 60;
   const d = v / 60;
   q += d;
   a.l.x = a.l.home = a.goal = Math.max(LO, Math.min(HI, a.l.x - (a.l.face ? 1 : -1) * d * RB * a.size * 0.6));
   a.hold = {
    ...(a.hold ?? {}),
    roll: q
   };
   roule0(a, q);
   yield 1 / 60;
  }
  roule0(a, but);
 }
 function* debout(a) {
  const T = 2 * Math.PI;
  a.hold = { ...a.hold, lid: 0, rond: 1, wing: 0.7 };
  yield* bascule(a, Math.round(a.l.p.roll / T) * T, { secs: 0.7 });
  tours(a);
  a.hold = null;
  a.busy = false;
  a.l.to.rentre = a.l.to.fy = a.l.to.dy = a.l.to.wing = a.l.to.tail = a.l.to.ft = a.l.to.lid = 0;
  a.l.v.sq = 2;
  yield 0.25;
 }
 scene('roulade', "on", 500, () => 1.5, null, [['loin', 1.4, function* (a) {
  const s = cote(a);
  a.l.face = s > 0 ? 1 : 0;
  yield* act(a, 'affut');
  a.busy = true;
  a.hold = { sq: 0.2, fy: 6 };
  yield 0.25;
  let n = 0;
  w.clics = x => {
   if (Math.abs(x - a.l.x) > 26 || a.boule === undefined) return false;
   a.boule = (x < a.l.x ? 1 : -1) * 210;
   n++;
   return true;
  };
  yield* rouler(a, s * 230, { frein: 1.1 });
  a.hold = { ...a.hold, lid: 0, rond: 1 };
  const e = w.t + 1.6;
  yield () => w.t > e || a.boule;
  if (a.boule) yield* rouler(a, a.boule, { frein: 1.1, yeux: 0 });
  w.clics = null;
  yield* debout(a);
  yield* act(a, 'etourdi');
  if (n > 2) yield* act(a, 'joie');
 }], ['surledos', 1.5, function* (a) {
  const s = cote(a);
  a.l.face = s > 0 ? 1 : 0;
  a.busy = true;
  a.hold = { sq: 0.2, fy: 6 };
  yield 0.3;
  yield* rouler(a, s * 95, { frein: 1.5 });
  const T = 2 * Math.PI,
   dos = Math.round((a.l.p.roll - Math.PI) / T) * T + Math.PI;
  a.hold = { dy: 4, lid: 0, rond: 1, wing: 0.5 };
  yield* bascule(a, dos, { secs: 1.1 });
  a.hold = { dy: 4, roll: dos, gy: 1 };
  yield 0.8;
  for (let i = 0; i < 4; i++) {
   a.hold = { dy: 4, wing: 0.9, trem: 1, rond: 1 };
   yield* bascule(a, dos + (i % 2 ? -0.45 : 0.45) * (1 + i * 0.35), { secs: 0.34, k: 120, c: 8 });
  }
  yield* debout(a);
  yield* act(a, 'innocent');
 }], ['deuxfois', 1, function* (a) {
  const s = cote(a);
  a.l.face = s > 0 ? 1 : 0;
  for (let i = 0; i < 2; i++) {
   a.busy = true;
   a.hold = { sq: 0.22, fy: 6 };
   yield 0.25;
   yield* rouler(a, (i ? -s : s) * 150, { frein: 1.3 });
   yield* debout(a);
   if (!i) {
    yield* act(a, 'joie');
    a.l.face = 1 - a.l.face;
    yield 0.2;
   }
  }
  yield* act(a, 'fier');
 }]]);
 scene('galipette', "on", 520, () => 1.4, null, [['bascule', 1.5, function* (a) {
  yield* act(a, 'guette');
  a.busy = true;
  a.hold = { lean: 0.6, ft: -0.4, fy: 5, tail: 0.4 };
  yield 0.5;
  a.hold = { lean: 0.92, ft: -0.62, fy: 6, tail: 0.6, sq: 0.05 };
  yield 0.9;
  a.hold = { ...a.hold, rond: 1, sway: 0.08 };
  yield 0.5;
  a.hold = { ...a.hold, sway: -0.08 };
  yield 0.5;
  a.hold = { ...a.hold, trem: 0.8, wing: 0.6, sway: 0 };
  yield 0.4;
  a.hold = { ...BOULE, lid: 1 };
  a.l.p.lean = a.l.to.lean = 0;
  a.l.v.lean = 0;
  a.l.p.roll = -0.9;
  yield* rouler(a, front(a) * 125, { frein: 2.2, fin: 22 });
  a.hold = { ...a.hold, lid: 0 };
  yield* debout(a);
  a.busy = true;
  a.hold = { lean: -0.5, sq: 0.18, rentre: 1, tail: 0.6, rond: 1 };
  yield 0.9;
  a.hold = null;
  a.busy = false;
  yield* act(a, 'sesecoue');
 }], ['coucou', 1, function* (a) {
  a.busy = true;
  a.hold = { lean: 0.6, ft: -0.4, fy: 5, tail: 0.4 };
  yield 0.4;
  a.hold = { lean: 0.92, ft: -0.62, fy: 6, tail: 0.6 };
  yield 0.7;
  for (let i = 0; i < 3; i++) {
   a.hold = { lean: 0.66, ft: -0.4, fy: 5, tail: 0.5, lid: 1 };
   yield 0.3;
   a.hold = { lean: 0.96, ft: -0.64, fy: 6, tail: 0.7, rond: 1, beak: 0.6 };
   yield 0.55;
  }
  a.hold = null;
  a.busy = false;
  yield* act(a, 'joie');
 }]]);
 scene('saqueue', "on", 480, () => 1.4, null, [['tourne', 1.5, function* (a) {
  a.busy = true;
  const VU = { turn: 2.3, fx: 11, ft: -0.2, gx: 1, sway: 0.14 };
  a.hold = VU;
  yield 0.6;
  for (let i = 0; i < 3; i++) {
   a.hold = { ...VU, tail: 0.6, rond: 1 };
   yield 0.16;
   a.hold = { ...VU, tail: -0.2, rond: 1 };
   yield 0.2;
  }
  a.hold = { sq: 0.2, turn: 1.6, fx: 8 };
  yield 0.35;
  let d = 0.3;
  for (let i = 0; i < 11; i++) {
   a.l.face = 1 - a.l.face;
   a.hold = { turn: 2, fx: 9, sq: i % 2 ? 0.08 : -0.08, sway: 0.24, wing: 0.7, tail: 0.6, beak: 0.6 };
   if (i % 3 === 2) F.eclats(a.l.x, 1, 2, '#8f8d85', 40);
   yield d;
   d = Math.max(0.13, d * 0.86);
  }
  a.hold = null;
  a.busy = false;
  yield* act(a, 'etourdi');
 }], ['attrapee', 1, function* (a) {
  a.busy = true;
  a.hold = { turn: 2.3, fx: 11, ft: -0.2, gx: 1, sway: 0.14 };
  yield 0.7;
  a.hold = { sq: 0.18, turn: 1.6 };
  yield 0.3;
  a.hold = { sway: 0.46, fx: 14, fy: 5, turn: 2.4, tail: 0.95, fan: 1, beak: 0.5, ft: -0.1 };
  yield 0.35;
  a.hold = { ...a.hold, beak: 0, lid: 0.3 };
  yield 0.8;
  for (let i = 0; i < 5; i++) {
   a.hold = { ...a.hold, sway: i % 2 ? 0.5 : 0.38, une: i % 2 };
   yield 0.22;
  }
  a.hold = { sway: 0.1, rond: 1, sq: -0.14, beak: 0.9, tail: 0.3 };
  yield 0.5;
  a.hold = null;
  a.busy = false;
  yield* act(a, 'boude');
 }]]);
 scene('eternue', "on", 420, () => 1.3, null, [['fort', 1.5, function* (a) {
  side(function* () {
   yield () => a.l.p.lean > 0.35 && a.l.p.sq > 0.1;
   const [x, y] = bout(a),
    f = front(a);
   for (let i = 0; i < 9; i++) S.P.push({
    k: 'eclat',
    x,
    y,
    vx: f * between(60, 170),
    vy: between(-30, 50),
    t: 0,
    life: between(0.25, 0.5),
    c: one(['#cfd8de', '#9fb0ba'])
   });
   const p = F.add('plume', { x: a.l.x - f * 14, y: 26, life: 9 });
   p.lift = 90;
   p.push = -f * 40;
   a.busy = true;
   for (let i = 0; i < 14; i++) {
    const x1 = a.l.x - f * (3.2 - i * 0.2);
    if (x1 > LO && x1 < HI && !taken(a, x1, 0)) a.l.x = a.l.home = a.goal = x1;
    yield 1 / 60;
   }
  }(), null);
  yield* act(a, 'atchoum');
 }], ['rate', 1, function* (a) {
  yield* act(a, G.atchoum().slice(0, 6));
  a.hold = { ft: 0.5, beak: 0.6, lid: 0.8, sq: -0.14 };
  yield 0.7;
  a.hold = { ft: 0.1, gx: 1 };
  yield 0.5;
  a.hold = null;
  yield* act(a, 'penche');
  yield 0.5;
  yield* act(a, 'atchoum');
 }]]);
 scene('grattouille', "on", 300, () => 1.2, null, [['tombe', 1, function* (a) {
  yield* act(a, 'gratte');
  if (odds(0.4)) yield* act(a, 'sesecoue');
 }]]);
 scene('ennui', "on", 420, () => 1.2, null, [['crepe', 1, function* (a) {
  yield* act(a, 'soupir');
  yield* act(a, 'crepe');
  if (odds(0.4)) yield* act(a, 'etire');
 }]]);
 for (const n of ['roulade', 'galipette', 'saqueue', 'eternue', 'grattouille', 'ennui']) {
  const p = X[n].rare;
  X[n].w = a => calme(a) ? 0.55 * p() * (a.grown < 1 ? 1.4 : 1) : 0;
  X[n].rare = undefined;
 }
 const PETITS = ['installe', 'pattes', 'echo', 'patteglisse', 'unoeil', 'rentretete', 'reve', 'vise', 'coince', 'voix', 'dessous'];
 const suite = (...L) => L.flatMap(n => typeof n === 'string' ? G[n](r) : [n]);
 function* bond(a, x, h, d) {
  const l = a.l;
  a.goal = l.home = x;
  yield* act(a, [...suite('vise'), [0.1, { sq: 0.26 }], [d, {
   hop: h,
   by: (x - l.x) / (l.k / 0.42),
   sq: -0.14,
   wing: 1,
   lean: 0.22,
   tail: 0.3
  }], [0.14, { sq: 0.26, wing: 0.5, lean: 0.1 }], [0.3, { ...ZERO, rond: 0 }]]);
  a.goal = l.home = l.x;
 }
 const poursuit = (a, x) => {
  const q = free(a, x);
  return q === null || !clear(a, q) ? null : q;
 };
 scene('reve', "on", 420, () => night() ? 1.6 : 0.8, null, [['vol', 1.3, function* (a) {
  yield* act(a, suite('endort', 'revevol', ...(odds(0.5) ? [[0.9, {}], 'revevol'] : []), [1, {}], 'reveille'));
  sat(a, 'fatigue', 0.3);
 }], ['ver', 1.2, function* (a) {
  yield* act(a, suite('endort', 'revever', [0.6, {}], 'reveille'));
  yield* act(a, 'penche');
  yield* act(a, 'soupir');
 }], ['peur', 0.9, function* (a) {
  yield* act(a, suite('endort', 'revepeur', [0.5, {}], 'revepeur', [0.05, { lid: 0, rentre: 0, dy: 0, fy: 0, puff: 0 }], 'sursaut'));
  yield 0.6;
  yield* act(a, 'penche');
  yield* act(a, 'soupir');
 }]]);
 scene('vise', "on", 480, () => 0.9, null, [['petit', 1.3, function* (a) {
  a.l.face = cote(a) > 0 ? 1 : 0;
  const x = poursuit(a, a.l.x + front(a) * 9);
  if (x === null) return yield* act(a, suite('vise', 'renonce'));
  yield* bond(a, x, 4, 0.26);
  yield 0.35;
  yield* act(a, 'fier');
 }], ['grand', 1.2, function* (a) {
  const s = cote(a),
   x = poursuit(a, a.l.x + s * between(62, 90));
  a.l.face = s > 0 ? 1 : 0;
  if (x === null) return yield* act(a, suite('vise', 'renonce'));
  yield* bond(a, x, 26, 0.62);
  yield 0.3;
  yield* act(a, 'joie');
 }], ['renonce', 0.8, function* (a) {
  yield* act(a, suite('vise', [0.5, { sq: 0.06, tail: 0.1 }], 'vise', 'renonce'));
 }]]);
 scene('coince', "on", 600, () => 0.7, null, [['pousse', 1.4, function* (a) {
  yield* act(a, suite('ailecoincee', 'pousseaile', [0.5, {}], 'ressort', 'pousseaile', [0.8, { wing: 0.06 }], [0.4, { ...ZERO }]));
  yield* act(a, 'fier');
 }], ['secoue', 1, function* (a) {
  yield* act(a, suite('ailecoincee', 'pousseaile', [0.5, {}], 'ressort', [0.2, { turn: 0, fx: 0, gx: 0, rond: 0 }], 'sesecoue', [0.3, { ...ZERO }]));
  yield* act(a, 'soupir');
 }]]);
 scene('voix', "on", 480, () => day() ? 0.8 : 0.2, null, [['deraille', 1.4, function* (a) {
  yield* act(a, suite('prendsouffle', 'couac', 'gorgeclaire', [0.4, {}], 'prendsouffle', [0.2, { puff: 0, lid: 0, lean: 0 }], 'cri', [0.3, {}], 'fier'));
 }], ['tantpis', 1, function* (a) {
  yield* act(a, suite('prendsouffle', 'couac', 'gorgeclaire', 'prendsouffle', 'couac', [0.2, { rond: 0 }], 'innocent'));
 }]]);
 scene('dessous', "on", 540, () => 0.7, null, [['rien', 1.1, function* (a) {
  yield* act(a, suite('colleloreille', 'toque', 'colleloreille', 'renonce'));
 }], ['repond', 1.2, function* (a) {
  yield* act(a, suite('colleloreille', 'toque', 'colleloreille'));
  a.l.v.lift = 60;
  a.l.v.sq = -2.4;
  yield 0.12;
  yield* act(a, 'sursaut');
  yield 0.4;
  yield* act(a, 'penche');
 }]]);
 scene('installe', "on", 200, () => 1, null, [['poule', 1, function* (a) {
  yield* act(a, 'installe');
  sat(a, 'fatigue', 0.2);
 }]]);
 scene('pattes', "on", 500, () => 0.7, null, [['deux', 1, function* (a) {
  yield* act(a, 'pattes');
 }]]);
 scene('echo', "on", 420, () => 0.8, null, [['personne', 1, function* (a) {
  yield* act(a, 'cri');
  yield* act(a, 'tendloreille');
  a.l.face = 1 - a.l.face;
  yield 0.4;
  yield* act(a, 'cri');
  yield* act(a, 'tendloreille');
  if (odds(0.4)) yield* act(a, 'soupir');
 }]]);
 scene('patteglisse', "on", 600, () => 0.6, null, [['rattrape', 1, function* (a) {
  yield* act(a, 'patteglisse');
 }]]);
 scene('unoeil', "on", 300, () => 1, null, [['tour', 1, function* (a) {
  yield* act(a, 'unoeil');
  sat(a, 'fatigue', 0.3);
 }]]);
 scene('rentretete', "on", 300, () => S.kind === 'neige' || w.month === 12 || w.month < 3 ? 1.6 : 0.5, null, [['boule', 1, function* (a) {
  yield* act(a, 'rentretete');
 }]]);
 for (const n of PETITS) {
  const p = X[n].rare;
  X[n].w = a => a.level === 0 && !w.sky.busy ? 0.9 * p() : 0;
  X[n].rare = undefined;
 }
 void bouffee;
 void mene;
 void turn;
 void dans;
 void r;
 void W;
 void sat;
}
