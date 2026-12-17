import type { Dish, Menu } from '../../model/creature'

/** Ajar, with a pearl that nobody has asked about. */
const CLAM: Dish = {
  id: 'clam',
  palette: { C: '#d9a7c7', W: '#fdf6e8' },
  grid: [
    '............',
    '....CCCC....',
    '..CC.CC.CC..',
    '.C.C.CC.C.C.',
    'C..C....C..C',
    'C.C......C.C',
    'CC..WWWW..CC',
    '....WWWW....',
    '............',
    'C..........C',
    'CCC......CCC',
    '.CCCCCCCCCC.',
  ],
}

const CRAB: Dish = {
  id: 'crab',
  palette: { R: '#ff6b4a' },
  grid: [
    'R.R......R.R',
    'RRR......RRR',
    '.RR......RR.',
    '.R..R..R..R.',
    '.R..R..R..R.',
    '..RRRRRRRR..',
    '.RRRRRRRRRR.',
    '.RR.RRRR.RR.',
    '.RRRRRRRRRR.',
    'R.RRRRRRRR.R',
    '.R.R....R.R.',
    'R.R......R.R',
  ],
}

/** A whole jug: it is for the meeting. */
const LEMONADE: Dish = {
  id: 'lemonade',
  palette: { G: '#a9d8e8', L: '#ffe25c' },
  grid: [
    'GG......G...',
    '..G.....G...',
    '..G.....GGG.',
    '..G.....G..G',
    '..LLLLLLG..G',
    '..LL..LLG..G',
    '..L.LL.LG..G',
    '..L.LL.LGGG.',
    '..LL..LLG...',
    '..LLLLLLG...',
    '..LLLLLLG...',
    '..GGGGGGG...',
  ],
}

/** The pan from the side, with a handle at each end and something in it for every arm. */
const PAELLA: Dish = {
  id: 'paella',
  palette: { K: '#8f97a8', Y: '#f7c23c', R: '#ff6b4a', G: '#7cc46a' },
  grid: [
    '............',
    '...RRR......',
    '..R..RR.GG..',
    '..RR..R.GG..',
    'KKYYYYYYYYKK',
    'K.YY.YYYYY.K',
    'K.YYYYY.YY.K',
    'KKYYYYYYYYKK',
    'KKKKKKKKKKKK',
    '.KKKKKKKKKK.',
    '............',
    '............',
  ],
}

export const MENU: Menu = [CLAM, CRAB, LEMONADE, PAELLA]
