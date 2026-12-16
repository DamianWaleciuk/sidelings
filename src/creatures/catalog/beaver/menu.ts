import type { Dish, Menu } from '../../model/creature'

const TWIG: Dish = {
  id: 'twig',
  palette: { B: '#a9825a', G: '#7bc96f' },
  grid: [
    '.......GGG..',
    '......G..G..',
    '......G.G...',
    '......GG....',
    '.GGG..BB....',
    'G..G..BB....',
    'G.G..BB.....',
    '.GG..BB.....',
    '...BBB......',
    '....BB......',
    '...BB.......',
    '...BB.......',
  ],
}

/** A slab torn off the trunk, pale where it split. */
const BARK: Dish = {
  id: 'bark',
  palette: { B: '#c47a4a', R: '#f2d388' },
  grid: [
    '....B...B...',
    '..BB.BBB.BR.',
    '..B.......R.',
    '..B.B..B..R.',
    '..B.B..B..R.',
    '..B..B..B.R.',
    '..B..B..B.R.',
    '..B.B..B..R.',
    '..B.B..B..R.',
    '..B.......R.',
    '..B.BB.BB.R.',
    '...B..B..B..',
  ],
}

const BIRCH: Dish = {
  id: 'birch',
  palette: { W: '#dfe7f2', G: '#7bc96f' },
  grid: [
    '....WWWW....',
    '...W....W.GG',
    '...WW...W.GG',
    '...W....WWG.',
    'GG.W..WWW...',
    'GG.W....W...',
    '.GWWW...W...',
    '...W....W.GG',
    '...W..WWW.GG',
    '...W....WWG.',
    '...WWW..W...',
    '...WWWWWW...',
  ],
}

const LOG: Dish = {
  id: 'log',
  palette: { B: '#a9825a', R: '#f2d388' },
  grid: [
    '............',
    '............',
    '..RRBBBBBBB.',
    '.R..R......B',
    'R....R.BBB.B',
    'R.RR.R.....B',
    'R.RR.R.....B',
    'R....R..BB.B',
    '.R..R......B',
    '..RRBBBBBBB.',
    '............',
    '............',
  ],
}

export const MENU: Menu = [TWIG, BARK, BIRCH, LOG]
