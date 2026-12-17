// Pixel birds for the perch. Each grid row is a line of pixels, one letter per
// pixel, '.' empty. Patches are [x, y, letter] changes laid over the base for a
// pose: blink, open beak, puffed breast, tail flick, hop.

export const SPRITES = {
  robin: {
    palette: {
      O: '#2b211a', // outline
      b: '#8b7353', B: '#a88d65', d: '#655239', // back, light, shade
      r: '#e57432', R: '#f7a057', q: '#bf5a22', // breast, light, shade
      g: '#a9a8a4', // grey fringe
      w: '#f2ece0', W: '#d6cdbd', // belly, shade
      k: '#0d0b09', e: '#ffffff', // eye, glint
      n: '#3b302a', m: '#9c3424', // beak, mouth
      l: '#8d7262', // legs
    },
    base: [
      '......................',
      '.....OOOO.............',
      '...OObbBBOO...........',
      '..ObbBBBBbbO..........',
      '.OrrrBBbbbbbOOO.......',
      '.OrrkrrbbbbbbbbOO.....',
      'nnrrrrrrgbbBBbbbbO....',
      '.OrRRrrrrgbBBbbbbbO...',
      '.OrRRRrrrgbbbddbbbbO..',
      '.OrRRRrrrrgbbddddbbbO.',
      '.OrrRRrrrrgbbbdddddbO.',
      '..OrrrrrrgwbbbbdddbbbO',
      '..OqrrrqgwwbbbbbdbbbbO',
      '...OqqggwwwWbbbbbOObbO',
      '....OOwwwWWWbbbOO..OOO',
      '......OOOOOOOOO.......',
      '.......l..l...........',
      '......ll.ll...........',
    ],
    patches: {
      blink: [[4, 5, 'q']],
      open: [[0, 5, 'n'], [1, 5, 'n'], [0, 6, '.'], [1, 6, 'm'], [0, 7, 'n'], [1, 7, 'n']],
      puff: [[0, 8, 'O'], [1, 8, 'r'], [0, 9, 'O'], [1, 9, 'r'], [0, 10, 'O'], [1, 10, 'r'], [1, 11, 'O']],
      flick: [[19, 14, '.'], [20, 14, '.'], [21, 14, '.'], [21, 13, '.'], [20, 13, 'O'], [19, 13, 'b'], [21, 12, 'O']],
      tuck: [[7, 16, '.'], [10, 16, '.'], [6, 17, '.'], [9, 17, '.'], [7, 17, 'l'], [10, 17, 'l']],
    },
  },
  // Same build as the robin, all black, with the orange-yellow bill and eye ring.
  blackbird: {
    like: 'robin',
    palette: {
      O: '#050505', b: '#1d1b1a', B: '#34312e', d: '#121110',
      r: '#1d1b1a', R: '#2c2926', q: '#121110', g: '#1d1b1a', w: '#1d1b1a', W: '#141312',
      k: '#000000', n: '#f2a516', m: '#b8420e', l: '#3a332e',
    },
    patches: {},
  },
}
